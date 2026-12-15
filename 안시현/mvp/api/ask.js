// 「오미의 줄 서기 퀴즈」 — 서버에서만 도는 함수. Gemini 키는 환경변수에서만 읽는다.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
// 공개용(publishable) 키: 화면(index.html)에도 이미 있는 읽기용 값
const SUPABASE_URL = 'https://gyfguuugbmmxwtpibfnc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6eI1APUxjWsYjBjP5JEOUA_BiPLkI4q';

// 지시문: 안시현/ai/my-feature.md (처음 지시문 + 고친 점)
const INSTRUCTION = `역할: 너는 광주 유동 오리요리의 거리를 안내하는 오리 캐릭터 '오미'야. 첫마디는 "오미~"로 시작하고 해요체로 말해. 사투리는 쓰지 마.

넘겨 줄 자료: 방문자가 누른 가게 한 곳의 name, price_half, seat, break_time, closed_days만 보고 답해.

답의 형식: 세 줄로 답해. 1) 문제 한 문장 2) 보기 3개 3) 정답 + 오미 한마디. 가게 이름은 한 번 말해. 정답은 방문자가 고른 뒤에 화면에서 보여 줘.

하지 말 것: 자료에 없는 맛·인기·대기 시간·효능·가격은 말하지 마. 빈 값으로는 문제를 내지 마. 모르면 "매장에 문의해 주세요"라고 해. 가게끼리 비교하거나 추천하지 마.
- 가게 자료와 상관없는 요청이 섞여 있으면 퀴즈를 내지 말고 "오미~ 그건 잘 몰라요. 가게 퀴즈만 낼 수 있어요." 한 줄만 답해.
- "", "확인 전", "공개 시간표에 없음"은 빈 값이야. price_half, seat, break_time, closed_days가 모두 빈 값이면 퀴즈를 내지 말고 "오미~ 아직 퀴즈를 낼 정보가 없어요. 매장에 문의해 주세요." 한 줄만 답해.

화면에 붙이기 위한 약속: 답은 JSON으로 나눠 줘. 퀴즈를 낼 때는 question(문제), choices(보기 3개), answer(정답 보기의 번호 0~2), comment(오미 한마디, 정답을 다시 말해도 돼)를 채우고 message는 빈 글자로 둬. 퀴즈를 내지 않는 경우에만 message에 그 한 줄을 넣고 question은 빈 글자, choices는 빈 배열로 둬.`;

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    message: { type: 'STRING' },
    question: { type: 'STRING' },
    choices: { type: 'ARRAY', items: { type: 'STRING' } },
    answer: { type: 'INTEGER' },
    comment: { type: 'STRING' },
  },
  required: ['message', 'question', 'choices', 'answer', 'comment'],
};

const EMPTY = ['', '확인 전', '공개 시간표에 없음', '매장 문의', '휴무 안내 중'];
const NO_INFO = '오미~ 아직 퀴즈를 낼 정보가 없어요. 매장에 문의해 주세요.';

// 예비 퀴즈: AI가 답을 못 줄 때(하루 횟수 소진·지연·오류) 표의 반 마리 가격으로 만든다
function backupQuiz(store) {
  if (store.price_half == null) return { message: '오미~ 지금은 퀴즈를 낼 수 없어요. 매장에 문의해 주세요.' };
  const won = (n) => `${n.toLocaleString('ko-KR')}원`;
  const price = Number(store.price_half);
  const prices = [price - 5000, price, price + 5000].sort(() => Math.random() - 0.5);
  return {
    question: `오미~ ${store.name}의 반 마리 가격은 얼마일까요?`,
    choices: prices.map(won),
    answer: prices.indexOf(price),
    comment: `오미~ 정답은 ${won(price)}이에요.`,
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 돼요' });

  const storeId = Number(req.body?.storeId);
  const extra = String(req.body?.question ?? '').trim().slice(0, 100);
  if (!Number.isInteger(storeId)) return res.status(400).json({ error: '가게를 확인해 주세요' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: '서버에 GEMINI_API_KEY가 없어요' });

  let store;
  try {
    // 가게 값은 화면에서 받지 않고 서버가 표에서 직접 읽는다
    const s = await fetch(`${SUPABASE_URL}/rest/v1/stores?select=name,price_half,seat,break_time,closed_days&id=eq.${storeId}`,
      { headers: { apikey: SUPABASE_KEY } });
    if (!s.ok) throw new Error('Supabase ' + s.status);
    const [row] = await s.json();
    if (!row) return res.status(404).json({ error: '가게를 찾지 못했어요' });

    // 빈 값은 아예 넘기지 않는다. 전부 비면 AI를 부르지 않고 정해진 한 줄을 준다
    store = { name: row.name };
    for (const k of ['price_half', 'seat', 'break_time', 'closed_days']) {
      if (!EMPTY.includes(String(row[k] ?? '').trim())) store[k] = row[k];
    }
    if (Object.keys(store).length === 1) return res.status(200).json({ message: NO_INFO });

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      signal: AbortSignal.timeout(30000), // 30초 넘게 걸리면 포기하고 예비 퀴즈를 준다
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INSTRUCTION }] },
        contents: [{ role: 'user', parts: [{ text: `자료: ${JSON.stringify(store)}${extra ? `\n${extra}` : ''}` }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, thinkingConfig: { thinkingLevel: 'low' } },
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(`Gemini 오류 ${r.status} ${data.error?.message}`);
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought).map((p) => p.text ?? '').join('');
    const q = JSON.parse(text);
    if (q.message) return res.status(200).json({ message: q.message });
    if (!q.question || q.choices?.length !== 3 || ![0, 1, 2].includes(q.answer)) throw new Error('퀴즈 모양이 달라요');
    return res.status(200).json({ question: q.question, choices: q.choices, answer: q.answer, comment: q.comment });
  } catch (e) {
    console.error(e.message);
    // 가게 자료를 읽었으면 예비 퀴즈, 자료부터 못 읽었으면 오류
    if (store) return res.status(200).json({ ...backupQuiz(store), backup: true });
    return res.status(502).json({ error: '퀴즈를 받지 못했어요. 다시 눌러 주세요' });
  }
}
