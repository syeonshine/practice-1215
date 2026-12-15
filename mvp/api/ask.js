// 「몇 명이면 뭐 시킬까」 — 서버에서만 도는 함수. Gemini 키는 환경변수에서만 읽는다.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
// 공개용(publishable) 키: 화면(index.html)에도 이미 있는 읽기용 값
const SUPABASE_URL = 'https://gyfguuugbmmxwtpibfnc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6eI1APUxjWsYjBjP5JEOUA_BiPLkI4q';

// 지시문: 박준영/ai/my-feature.md 그대로
const INSTRUCTION = `- 역할: 광주 유동 오리탕 골목 가게를 안내하는 직원. 문장은 "~해요"로 끝내고 느낌표는 쓰지 않는다.
- 넘겨 줄 자료: 고른 가게의 name · price_half(반 마리 가격) · price_whole(한 마리 가격) · price_solo(1인분 가격) · amenities(이용 편의)와 사람 수. null은 모르는 값이다.
- 주문 규칙: 먼저 가게 이름을 본다.
  - 보미약오리탕이면: 삼계탕처럼 파는 곳이라 셋이면 한 마리, 다섯이면 한 마리와 반 마리 추가. 반 마리 추가 가격은 amenities(이용 편의)에 적혀 있다. 셋 · 다섯이 아니면 "몇 마리가 맞을지는 가게에 물어보세요"라고 한다. 반 마리만 따로 시키라고 하지 않는다. 아래 일반 규칙은 쓰지 않는다.
  - 그 밖의 가게면: 둘이면 반 마리, 넷이면 한 마리. 반 마리 두 개는 권하지 않는다. 다른 인원이면 "몇 마리가 맞을지는 가게에 물어보세요"라고 한다.
- 답의 형식: 정해진 틀만 쓴다. 인사말 · 설명 · 덧붙이는 말 없이 아래 틀 그대로 쓴다.
  - 시킬 것이 정해지면 두 줄: "{시킬 것}를 시키면 돼요." / "{금액}원이에요." ({시킬 것}은 반 마리 · 한 마리 · 한 마리와 반 마리 추가 중 하나. 금액은 합친 값을 40,000처럼 쉼표를 넣어 쓴다)
  - 시킬 메뉴의 가격이 null이면 둘째 줄을 "가격 자료가 아직 없어요."로 쓴다.
  - 규칙에 없는 인원이면 한 줄: "몇 마리가 맞을지는 가게에 물어보세요."
  - amenities에 "예약제"가 있으면 위 답 맨 끝에 한 줄을 더 붙인다: "예약제라 미리 예약해야 해요."
- 하지 말 것: 자료에 없는 메뉴 · 가격은 말하지 않는다. 시킬 메뉴의 가격이 null이면 "가격 자료가 아직 없어요"라고 한다. 오리탕 주문과 관계없는 질문에는 "오리탕 주문만 도와드릴 수 있어요" 한 줄만 답한다.`;

// 예비 답: AI가 답을 못 줄 때(하루 횟수 소진·지연·오류) 지시문의 주문 규칙 그대로 만든다
function backupAnswer(store, people) {
  const bomi = store.name.includes('보미약');
  const amenities = store.amenities ?? '';
  const order = bomi
    ? { 3: '한 마리', 5: '한 마리와 반 마리 추가' }[people]
    : { 2: '반 마리', 4: '한 마리' }[people];

  let answer = '몇 마리가 맞을지는 가게에 물어보세요.';
  if (order) {
    let price = order === '반 마리' ? store.price_half : store.price_whole;
    if (order === '한 마리와 반 마리 추가') {
      // 추가 가격은 표의 amenities에 "반 마리 추가 37,000원"처럼 적혀 있다
      const extra = amenities.match(/반 마리 추가 ([\d,]+)원/)?.[1];
      price = price == null || !extra ? null : price + Number(extra.replace(/,/g, ''));
    }
    const priceLine = price == null ? '가격 자료가 아직 없어요.' : `${Number(price).toLocaleString('ko-KR')}원이에요.`;
    answer = `${order}를 시키면 돼요.\n${priceLine}`;
  }
  return amenities.includes('예약제') ? `${answer}\n예약제라 미리 예약해야 해요.` : answer;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 돼요' });

  const storeId = Number(req.body?.storeId);
  const people = Number(req.body?.people);
  const question = String(req.body?.question ?? '').trim().slice(0, 100) || '몇 명이면 뭐 시켜요';
  if (!Number.isInteger(storeId) || !Number.isInteger(people) || people < 1 || people > 20) {
    return res.status(400).json({ error: '가게와 사람 수를 확인해 주세요' });
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: '서버에 GEMINI_API_KEY가 없어요' });

  let store;
  try {
    // 가게 값은 화면에서 받지 않고 서버가 표에서 직접 읽는다 (값 바꿔치기 방지)
    const s = await fetch(`${SUPABASE_URL}/rest/v1/stores?select=name,price_half,price_whole,price_solo,amenities&id=eq.${storeId}`,
      { headers: { apikey: SUPABASE_KEY } });
    if (!s.ok) throw new Error('Supabase ' + s.status);
    [store] = await s.json();
    if (!store) return res.status(404).json({ error: '가게를 찾지 못했어요' });

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      signal: AbortSignal.timeout(30000), // 30초 넘게 걸리면 포기하고 예비 답을 준다
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INSTRUCTION }] },
        generationConfig: { thinkingConfig: { thinkingLevel: 'low' } }, // 생각을 짧게 해서 빨리 답하기
        contents: [{ role: 'user', parts: [{ text: `자료: ${JSON.stringify(store)}\n사람 수: ${people}\n질문: ${question}` }] }],
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(`Gemini 오류 ${r.status} ${data.error?.message}`);
    const answer = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought).map((p) => p.text ?? '').join('').trim();
    if (!answer) throw new Error('답이 비어 있어요');
    return res.status(200).json({ answer });
  } catch (e) {
    console.error(e.message);
    // 가게 자료를 읽었으면 예비 답, 자료부터 못 읽었으면 오류
    if (store) return res.status(200).json({ answer: backupAnswer(store, people), backup: true });
    return res.status(502).json({ error: '답을 받지 못했어요. 잠시 뒤 눌러 주세요' });
  }
}
