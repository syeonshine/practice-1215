/* =========================================================
   오미 봇 — 버튼 고르기 + 단어 알아듣기
   - 말투 규칙: 팀 brand/brand-skill.md, brand/persona.md
   - 사실 정보: 안시현/design/my-sample-walk_times.csv, my-products.md (2026-11-20 확인)
   - 답을 고치고 싶으면 아래 ANSWERS만 고치면 돼요
   ========================================================= */

/* ---------- 1. 손님 유형 (말투) ----------
   1 = 쉬운 존댓말 (처음 온 손님 · 기본)
   2 = 응원 말투 (야구 경기 날)
   3 = 사투리 정겨운 말투 (가족 · 부모님)                     */
const WHO = [
  { tone: 1, label: "처음 왔어요" },
  { tone: 3, label: "부모님이랑 왔어요" },
  { tone: 2, label: "야구 보러 왔어요" },
];

/* ---------- 2. 주제별 답 ----------
   keys : 손님 글에 이 단어가 있으면 이 답을 골라요 (많이 맞을수록 우선)
   text : 말투별 답. 1번만 있으면 모든 손님에게 1번 답을 써요
   link : 답 아래에 붙는 이동 버튼                                  */
const ANSWERS = {
  daytrip: {
    chip: "숙박 없는 당일 코스",
    keys: ["당일", "당일치기", "숙박 없이", "숙박없이", "잠깐", "한 끼만", "한끼만", "안 자고", "안자고"],
    text: { 1: "오미~ 숙박 없이 오리탕 한 끼와 커피 한 잔 즐기는 당일 코스가 있어요.\n혼자라면 영일오리탕 1인분 + 오리무중 아메리카노 1잔, 19,000원 주문 예시예요.\n둘이라면 영미오리탕 반 마리 + 오리무중 아메리카노 2잔, 총 48,000원 예시예요.\n식사와 음료는 각 매장에서 따로 결제해요. 추가 주문은 별도이고, 방문 전 가격과 영업시간을 확인해 주세요 🦆" },
    link: { label: "당일 한 그릇 보기", href: "daytrip.html#daytrip" },
  },
  usage: {
    chip: "코스 이용 방법",
    keys: ["이용 방법", "이용방법", "예약 방법", "예약방법", "결제", "한 번에", "한번에", "웰컴 키트", "웰컴키트", "키트 수령"],
    text: { 1: "오미~ 당일 코스는 식사와 카페를 각각 방문하고 결제해요.\n1박 2일 코스의 숙소는 예약 페이지에서 따로 예약하고 결제해요.\n식사비는 가게에서 결제해요.\n택배는 판매처에서 따로 주문해요.\n웰컴 키트는 기획 구성이라 숙소 예약에 자동 포함되지 않아요 🦆" },
    link: { label: "코스 이용 방법 보기", href: "bundles.html#how-to-use" },
  },
  bundle: {
    chip: "나에게 맞는 한 그릇",
    keys: ["묶음", "세트", "상품", "뭐 사", "살 거", "고르", "패키지", "한 그릇 추천", "선물", "1박 2일", "1박2일", "여행 상품"],
    text: {
      1: "오미~ 처음 오셨으면 '처음 한 그릇 1박 2일'을 추천해요.\n원하는 오리탕집에서 첫날 한 끼를 먹고, 직접 고른 숙소에서 쉬어요.\n다 먹고 푸른길까지 가볍게 걸어요.\n미나리 먼저 세트는 아직 판매 전인 기획 구성이에요 🦆",
      2: "오미~ 경기 날엔 '경기 날 한 그릇 1박 2일'!\n숙소와 오리탕집은 직접 고를 수 있어요!\n경기 전엔 반 마리로 든든하게 가요!\n경기 뒤에는 숙소에서 쉬고, 둘째 날은 자유 일정이에요! 🦆",
      3: "오미~ 부모님이랑 오셨으믄 '효도 한 그릇 1박 2일'이 딱이구만요.\n숙소는 직접 고르고, 조식 포함 여부는 객실별로 확인해요.\n첫날 오리탕집도 직접 골라요. 입식 자리가 필요하면 가게 정보를 확인해요 🦆",
    },
    link: {
      1: { label: "처음 한 그릇 보기", href: "bundles.html#first" },
      2: { label: "경기 날 한 그릇 보기", href: "bundles.html#game" },
      3: { label: "효도 한 그릇 보기", href: "bundles.html#hyodo" },
    },
  },
  hyodo: {
    keys: ["효도", "부모님께", "부모님 선물", "손편지", "입식", "어르신"],
    text: {
      1: "오미~ '효도 한 그릇'은 부모님과 함께 오는 가족을 위한 한 그릇이에요.\n골목에선 신발 안 벗는 입식 자리 효도 한 상이 있어요.\n부모님 댁엔 택배·손편지 카드를 묶는 효도 세트는 기획 단계예요 🦆",
      3: "오미~ 부모님 댁에도 뜨끈한 한 그릇 보내 드리쇼.\n택배·미나리·손편지 효도 세트는 아직 기획 중이구만요.\n골목에선 입식 자리 효도 한 상으로 편히 드시고 가쇼 🦆",
    },
    link: { label: "효도 한 그릇 보기", href: "bundles.html#hyodo" },
  },
  firstbowl: {
    keys: ["처음 한 그릇", "미나리 먼저", "미나리 세트"],
    text: {
      1: "오미~ '처음 한 그릇'은 광주식으로 처음 먹어 보는 분께 딱이에요.\n미나리 먼저 세트엔 미나리, 들깨 초장, 먹는 법 카드가 들어 있어요.\n먹는 법 카드를 곁들이는 구성은 기획 단계예요 🦆",
    },
    link: { label: "처음 한 그릇 보기", href: "bundles.html#first" },
  },
  donate: {
    keys: ["적립", "기부", "쿠폰", "할인"],
    text: {
      1: "오미~ 나눔·할인 쿠폰은 아직 협의 전인 기획 아이디어예요.\n실제 지급·할인 혜택이 확정되지는 않았어요 🦆",
    },
    link: { label: "자세히 보기", href: "bundles.html" },
  },
  ingredients: {
    chip: "재료와 맛 특징",
    keys: ["재료", "무슨 맛", "무슨맛", "어떤 맛", "어떤맛", "맛 특징", "들깨 맛", "미나리 향", "초장 맛"],
    text: { 1: "오미~ 들깨는 고소함, 미나리는 특유의 향, 초장은 새콤하고 달고 매콤한 맛을 더해요.\n들깨 초장에 미나리와 고기를 조금씩 찍어 먹으며 취향을 찾아보세요.\n가게마다 국물과 소스의 맛은 다를 수 있어요 🦆" },
    link: { label: "재료와 맛 자세히 보기", href: "ingredients.html" },
  },
  eat: {
    chip: "먹는 법",
    keys: ["먹는", "먹어", "먹나", "먹는 법", "먹법", "초장", "들깨", "찍어"],
    text: {
      1: "오미~ 처음이어도 괜찮아요! 광주식 한 그릇은 이렇게 먹어요.\n① 미나리를 국물에 살짝 데쳐요\n② 들깨가루 섞은 초장에 찍어요\n③ 고기랑 같이 콕!\n천천히 드셔도 괜찮아요 🦆",
      2: "오미~ 먹는 법은 딱 세 개!\n① 미나리 살짝 데치고\n② 들깨 초장에 찍고\n③ 고기랑 같이 콕!\n든든하게 한 그릇 하고 응원 가자!",
      3: "오미~ 미나리부터 건져서 들깨 초장에 콕 찍어 드셔 보쇼잉.\n① 미나리를 국물에 살짝 데치고\n② 들깨 초장에 찍고\n③ 고기랑 같이 드시면 된당께요.\n천천히 따숩게 한 그릇 하고 가쇼 🦆",
    },
    link: { label: "그림으로 먹는 법 보기", href: "eat.html" },
  },
  howmany: {
    chip: "몇 마리 시킬까요?",
    keys: ["마리", "몇 개", "몇개", "얼마나 시", "인원", "주문", "얼마나 먹", "둘이", "넷이", "셋이", "명이", "명 ", "사람이"],
    text: {
      1: "오미~ 둘이면 반 마리, 넷이면 한 마리가 알맞아요.\n세 분이면 가게에 한번 여쭤보세요.\n식구 챙기듯 따숩게 한 그릇 해요 🦆",
      2: "오미~ 경기 전엔 반 마리로 든든하게 가요!\n넷이면 한 마리!\n이겨도 져도 한 그릇!",
      3: "오미~ 둘이면 반 마리, 너이면 한 마리면 넉넉허당께요.\n세 분이면 가게에 한번 여쭤보쇼.\n식구 챙기듯 따숩게 한 그릇 하고 가쇼 🦆",
    },
  },
  wait: {
    chip: "덜 기다리려면?",
    keys: ["기다", "웨이팅", "줄", "대기", "붐비", "사람 많", "자리"],
    text: {
      1: "오미~ 밥때를 살짝 피해 보세요.\n한 집이 붐비면 옆집도 오리탕 골목이에요.\n가게마다 강점이 달라서 옆집 한 그릇도 좋아요 🦆",
      2: "오미~ 경기 날엔 밥때 살짝 피하자!\n한 집이 붐비면 옆집도 오리탕 골목이에요!",
      3: "오미~ 밥때 살짝 피해서 오시면 좋구만요.\n한 집이 붐비믄 옆집도 오리탕 골목이에요.\n천천히 한 그릇 하고 가쇼잉.",
    },
  },
  store: {
    chip: "가게 보기",
    keys: ["가게", "식당", "어디서 먹", "추천", "맛집", "지도", "위치", "집 알려", "골목", "배고", "배가 고", "뭐 먹"],
    text: {
      1: "오미~ 오리탕 거리에는 오리탕집이 모여 있어요.\n오리탕집 9곳을 지도에 모아 뒀어요.\n가게마다 강점이 달라요.\n한 그릇 하고 싶은 곳을 골라 보세요 🦆",
    },
    link: { label: "오리탕 거리 지도 보기", href: "street.html" },
  },
  stay: {
    chip: "근처 숙소",
    keys: ["숙소", "잠", "자고", "잘 곳", "호텔", "모텔", "1박", "묵", "하룻밤", "숙박"],
    text: {
      1: "오미~ 한 그릇 먹은 날은 골목 옆에서 푹 쉬어 가세요.\n광주역 20헤르츠는 걸어서 약 3분이에요.\n에이치에비뉴 호텔 신안점은 약 6분이에요.\n호텔여기어때 광주역점은 약 7분이에요.\n숙소 6곳을 모두 모아 뒀어요.",
      2: "오미~ 경기 끝나고 푹 쉬어 가요!\n광주역 20헤르츠는 걸어서 약 3분이에요.\n경기 뒤 1박용 객실도 있어요!",
      3: "오미~ 부모님 모시고 오셨으믄 하룻밤 쉬어 가쇼.\n호텔여기어때 광주역점은 걸어서 약 7분이에요.\n트윈 · 패밀리 객실이랑 한식 조식이 있구만요.",
    },
    link: { label: "숙소 보기", href: "stay.html" },
  },
  walk: {
    chip: "산책 코스",
    keys: ["산책", "걷", "걸어", "푸른길", "소화", "배불", "운동"],
    text: {
      1: "오미~ 다 먹고 가볍게 걸어 볼까요?\n① 골목에서 푸른길 계림동까지 약 22분이에요\n② 숲길을 보고 골목으로 돌아오면 약 21분이에요\n왕복 약 43분, 천천히 걸어도 괜찮아요 🦆",
      3: "오미~ 다 드셨으믄 소화도 시킬 겸 살살 걸어 보쇼.\n푸른길 계림동까지 약 22분이에요.\n힘드시면 카페에서 쉬어 가셔도 된당께요 🦆",
    },
    link: { label: "푸른길 코스 보기", href: "rest.html#trail" },
  },
  cafe: {
    chip: "근처 카페",
    keys: ["카페", "커피", "아메리카노", "디저트", "차 한잔", "음료", "라떼"],
    text: {
      1: "오미~ 한 그릇 먹고 커피 한 잔 어때요?\n오리무중은 걸어서 1분이에요.\n싸게 마시려면 컴포즈커피가 7분 거리예요.\n카페 7곳을 모아 뒀어요 🦆",
      2: "오미~ 경기 전에 커피 한 잔!\n메가커피가 걸어서 2분이에요!\n카페 7곳을 모아 뒀어요!",
      3: "오미~ 다 드셨으믄 따숩게 차 한잔 하고 가쇼.\n오리무중은 걸어서 1분이에요.\n카페 7곳을 모아 뒀구만요 🦆",
    },
    link: { label: "근처 카페 보기", href: "cafes.html#cafe" },
  },
  rest: {
    chip: "쉬어 갈 곳",
    keys: ["쉬", "휴식", "공원", "양림", "구경", "볼거리", "관광", "놀"],
    text: {
      1: "오미~ 한 그릇 하고 쉬어 가기 좋은 곳이에요.\n양림역사문화마을은 산책하며 즐기는 역사 골목이에요.\n광주공원은 도심 속 푸른 쉼터예요.\n푸른길공원은 가볍게 걷기 좋은 산책로예요.",
    },
    link: { label: "근처 휴식처 보기", href: "rest.html" },
  },
  baseball: {
    chip: "야구 경기 날",
    keys: ["야구", "경기", "티켓", "응원", "직관", "구장"],
    text: {
      1: "오미~ 야구 티켓 미나리 추가 혜택은 협의 전 기획안이에요.\n참여 매장·적용 날짜·인증 방법이 확정되지 않아 실제 혜택으로 이용할 수는 없어요 🦆",
      2: "오미~ 경기 날 미나리 추가 혜택은 아직 기획 중이에요!\n참여 가게와 이용 조건이 확정되면 알려드릴게요.\n지금은 첫날 오리탕 한 끼 코스를 살펴보세요 🦆",
    },
    link: { label: "경기 날 한 그릇 보기", href: "bundles.html#game" },
  },
  home: {
    chip: "집에서 먹기",
    keys: ["택배", "밀키트", "집에서", "배송", "주문해서", "온라인", "사 가", "사가"],
    text: {
      1: "오미~ 집에서도 한 그릇 할 수 있어요.\n오리탕 택배랑 밀키트를 모아 뒀어요.\n돌미나리랑 들깨가루도 있어요.\n판매처 페이지에서 확인해 보세요 🦆",
    },
    link: { label: "집에서 한 그릇 보기", href: "pantry.html#home" },
  },
  takeout: {
    keys: ["포장", "싸 가", "싸가", "남으면", "남은"],
    text: {
      1: "오미~ 남은 오리탕 포장은 가게마다 달라요.\n가게에 한번 여쭤보세요.\n집에서 먹고 싶으면 택배랑 밀키트도 있어요 🦆",
    },
    link: { label: "집에서 한 그릇 보기", href: "pantry.html#home" },
  },
  goods: {
    chip: "오미 굿즈",
    keys: ["굿즈", "성장키트", "수경제배", "성장카드", "키링", "기념품", "선물", "앞치마", "에코백", "텀블러", "스티커", "수저"],
    text: {
      1: "오미~ 미나리 모종과 수경재배 용기, 종이 성장카드를 함께 담는 미나리 성장키트를 기획 중이에요.\n오미 키링, 수저받침, 앞치마 같은 굿즈도 있어요.\n여행 기념으로 한 그릇 추억을 챙겨 가요 🦆\n(굿즈는 기획전용 가상 상품이에요)",
    },
    link: { label: "오미 굿즈 보기", href: "goods.html#goods" },
  },
  price: {
    keys: ["가격", "얼마", "비싸", "싸요", "가성비", "만원", "돈"],
    text: {
      1: "오미~ 오리탕 가격은 가게마다 달라요.\n가게에서 직접 확인해 주세요.\n택배 · 밀키트 가격은 '집에서 한 그릇'에 적어 뒀어요.",
    },
    link: { label: "집에서 한 그릇 보기", href: "pantry.html#home" },
  },
  hours: {
    keys: ["영업", "몇 시", "몇시", "문 열", "닫", "휴무", "쉬는 날", "예약", "주차", "오픈"],
    text: {
      1: "오미~ 영업시간이랑 쉬는 날은 가게마다 달라요.\n가게 공식 안내를 꼭 확인해 주세요.\n지도에서 가게를 누르면 네이버 지도로 이어져요.",
    },
    link: { label: "오리탕 거리 지도 보기", href: "street.html" },
  },
  health: {
    keys: ["몸에 좋", "효능", "건강", "보약", "기운", "면역", "다이어트", "칼로리"],
    text: {
      1: "오미~ 오미는 효능은 말하지 않아요.\n대신 뜨끈하고 든든한 한 그릇이라고 말할게요 🦆",
    },
  },
  minari: {
    keys: ["미나리 더", "리필", "추가", "더 주"],
    text: {
      1: "오미~ 미나리 추가 주문·리필 여부와 금액은 가게마다 달라요.\n매장에 먼저 문의해 주세요.\n야구 티켓 추가 혜택은 아직 협의 전 기획안이에요 🦆",
    },
  },
  story: {
    keys: ["역사", "유래", "언제부터", "왜 오리", "이야기", "옛날", "생겼"],
    text: {
      1: "오미~ 여기는 오래된 오리탕 골목이에요.\n오리 누린내를 잡으려고 들깨와 미나리를 넣기 시작했다고 전해져요.\n그래서 광주식 한 그릇엔 미나리가 듬뿍이에요 🦆",
    },
  },
  omi: {
    keys: ["오미", "누구", "이름", "너는", "넌", "캐릭터"],
    text: {
      1: "오미~ 저는 오리 + 미나리 캐릭터 오미예요.\n오리탕 거리에서 한 그릇 안내를 맡고 있어요 🦆\n(오미는 기획전 팀이 만든 캐릭터예요)",
    },
  },
  hello: {
    keys: ["안녕", "하이", "hello", "hi", "반가", "처음 뵙"],
    text: {
      1: "오미~ 반가워요!\n궁금한 걸 적어 주시거나 아래 버튼을 눌러 주세요.",
    },
  },
  thanks: {
    keys: ["고마", "감사", "땡큐", "thank", "좋아요", "알겠"],
    text: {
      1: "오미~ 천천히 한 그릇 하고 가요 🦆",
      2: "오미~ 든든하게 한 그릇 하고 응원 가자! 🦆",
      3: "오미~ 따숩게 한 그릇 하고 가쇼잉 🦆",
    },
  },
};

const GREET = {
  0: "오미~ 어서 오세요! 오리탕 거리 안내를 맡은 오미예요.\n누구랑 오셨어요? 손님께 맞게 알려 드릴게요.",
  1: "오미~ 광주 오리탕은 처음이세요?\n괜찮아요, 한 그릇 먹는 법부터 천천히 알려 드릴게요.",
  2: "오미~ 오늘 경기 날이에요?\n응원 가기 전엔 반 마리로 든든하게, 이겨도 져도 한 그릇!",
  3: "오미~ 부모님 모시고 오셨구만요!\n날도 쌀쌀한디 따숩게 한 그릇 하고 가쇼잉.",
};
const FALLBACK = "오미~ 그건 오미가 아직 잘 몰라요.\n아래에서 골라 주시면 알려 드릴게요.";
const MAIN_CHIPS = ["daytrip", "usage", "bundle", "ingredients", "eat", "howmany", "wait", "store", "stay", "walk", "cafe", "baseball", "home", "goods"];

/* =========================================================
   여기부터는 화면을 만드는 코드예요
   ========================================================= */
(function () {
  // 스타일 불러오기
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "omi-bot.css?v=floating-pot-20261202";
  document.head.appendChild(css);

  let tone = 0; // 0 = 아직 모름 → 처음엔 말투 1로 답해요
  try { tone = Number(sessionStorage.getItem("omiTone")) || 0; } catch (e) {}

  // 화면 뼈대
  const root = document.createElement("div");
  root.className = "omi-bot";
  root.id = "omi-help";
  root.innerHTML = `
    <button class="omi-fab" id="omiFab" aria-label="오미 안내 펼치기" aria-expanded="false" aria-controls="omiPanel">
      <img src="images/omi-avatar.png" alt=""><span>오미 안내 펼치기</span>
    </button>
    <section class="omi-panel" id="omiPanel" hidden aria-label="오미 봇">
      <header class="omi-head">
        <img src="images/omi-avatar.png" alt="">
        <div><b>오미 봇</b><span>오리탕 거리 안내</span></div>
        <button class="omi-reset" id="omiReset" title="처음부터">처음으로</button>
        <button class="omi-close" id="omiClose" aria-label="닫기">×</button>
      </header>
      <div class="omi-log" id="omiLog" role="log" aria-live="polite" aria-label="오미와 나눈 대화"></div>
      <div class="omi-chips" id="omiChips"></div>
      <form class="omi-input" id="omiForm">
        <input id="omiText" aria-label="오미에게 질문하기" type="text" placeholder="궁금한 걸 적어 주세요 (예: 둘이면 몇 마리?)" autocomplete="off">
        <button type="submit">보내기</button>
      </form>
    </section>`;
  const slot = document.getElementById("omi-help"), footer = document.querySelector(".footer");
  if (slot) slot.replaceWith(root); else if (footer) footer.before(root); else document.body.appendChild(root);

  const $ = (id) => root.querySelector("#" + id);
  const panel = $("omiPanel"), log = $("omiLog"), chips = $("omiChips");

  // 말풍선 하나 추가
  function say(who, text, link) {
    const row = document.createElement("div");
    row.className = "omi-msg " + who;
    if (who === "bot") row.innerHTML = '<img src="images/omi-avatar.png" alt="">';
    const bubble = document.createElement("div");
    bubble.className = "omi-bubble";
    bubble.textContent = text;
    if (link) {
      const a = document.createElement("a");
      a.className = "omi-link";
      a.href = link.href;
      a.textContent = link.label + " ›";
      bubble.appendChild(a);
    }
    row.appendChild(bubble);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  // 오미가 "입력 중…" 보여주고 답하기
  function botSay(text, link) {
    const typing = document.createElement("div");
    typing.className = "omi-msg bot";
    typing.innerHTML = '<img src="images/omi-avatar.png" alt=""><div class="omi-bubble omi-typing"><i></i><i></i><i></i></div>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => { typing.remove(); say("bot", text, link); }, 450);
  }

  // 아래 버튼들
  function showChips(keys) {
    chips.innerHTML = "";
    if (!tone) {
      WHO.forEach((w) => addChip(w.label, () => pickWho(w)));
      return;
    }
    keys.forEach((k) => addChip(ANSWERS[k].chip, () => { say("user", ANSWERS[k].chip); answer(k); }));
  }
  function addChip(label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = onClick;
    chips.appendChild(b);
  }

  function pickWho(w) {
    say("user", w.label);
    tone = w.tone;
    try { sessionStorage.setItem("omiTone", tone); } catch (e) {}
    botSay(GREET[tone]);
    showChips(MAIN_CHIPS);
  }

  // 주제 하나에 답하기 (손님 말투에 맞는 답이 없으면 1번 말투)
  function answer(key) {
    const a = ANSWERS[key];
    // 링크도 말투(손님 유형)별로 다르게 줄 수 있어요
    const link = a.link && (a.link.href ? a.link : (a.link[tone] || a.link[1]));
    botSay(a.text[tone] || a.text[1], link);
    showChips(MAIN_CHIPS);
  }

  // 손님이 쓴 글에서 주제 찾기: 맞는 단어가 가장 많은 주제
  function findTopic(msg) {
    const t = msg.toLowerCase();
    let best = null, bestScore = 0;
    for (const key in ANSWERS) {
      const score = ANSWERS[key].keys.filter((k) => t.includes(k)).reduce((sum, k) => sum + k.length, 0);
      if (score > bestScore) { best = key; bestScore = score; }
    }
    // 손님 유형도 글에서 알아듣기
    if (!tone) {
      if (/야구|경기|응원/.test(t)) tone = 2;
      else if (/부모|엄마|아빠|어머|아버|가족|할머|할아/.test(t)) tone = 3;
      else if (/처음|여행/.test(t)) tone = 1;
      if (tone) try { sessionStorage.setItem("omiTone", tone); } catch (e) {}
    }
    return best;
  }

  $("omiForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("omiText");
    const msg = input.value.trim();
    if (!msg) return;
    input.value = "";
    say("user", msg);
    const before = tone;
    const key = findTopic(msg);
    if (key) answer(key);
    else if (tone && tone !== before) { botSay(GREET[tone]); showChips(MAIN_CHIPS); } // "부모님이랑 왔어요"처럼 손님 유형만 말한 경우
    else { botSay(FALLBACK); if (!tone) tone = 1; showChips(MAIN_CHIPS); }
  });

  function start() {
    log.innerHTML = "";
    botSay(GREET[tone] || GREET[0]);
    showChips(MAIN_CHIPS);
  }

  function open() {
    panel.hidden = false;
    root.classList.add("open");
    $("omiFab").setAttribute("aria-expanded", "true");
    $("omiFab").setAttribute("aria-label", "오미 안내 접기");
    $("omiFab").querySelector("span").textContent = "오미 안내 접기";
    if (!log.children.length) start();
    $("omiText").focus({preventScroll: true});
  }
  function close() { panel.hidden = true; root.classList.remove("open"); $("omiFab").setAttribute("aria-expanded", "false"); $("omiFab").setAttribute("aria-label", "오미 안내 펼치기"); $("omiFab").querySelector("span").textContent = "오미 안내 펼치기"; $("omiFab").focus({preventScroll: true}); }

  document.querySelectorAll('a[href="#omi-help"]').forEach(link => link.addEventListener('click', event => {event.preventDefault();const menu=document.querySelector('.site-mobile-menu');if(menu)menu.open=false;open();}));
  $("omiFab").onclick = () => (panel.hidden ? open() : close());
  import("./omi-launcher.mjs?v=floating-pot-20261202").then(({bindLauncher})=>bindLauncher({root,fab:$("omiFab"),open,close}));
  // Keep the panel above the phone keyboard without changing the character asset.
  function fitViewport(){
    const v=window.visualViewport;
    root.classList.toggle('omi-compact',(v?.height||innerHeight)<450);
    root.style.setProperty('--omi-viewport-height',`${v?.height||innerHeight}px`);
    root.style.setProperty('--omi-keyboard-offset',`${Math.max(0,innerHeight-(v?.height||innerHeight)-(v?.offsetTop||0))}px`);
  }
  fitViewport();window.visualViewport?.addEventListener('resize',fitViewport);window.addEventListener('resize',fitViewport);
  document.querySelector('.site-mobile-menu')?.addEventListener('toggle',event=>{if(event.currentTarget.open&&!panel.hidden){panel.hidden=true;root.classList.remove('open');$("omiFab").setAttribute('aria-expanded','false');$("omiFab").setAttribute('aria-label','오미 안내 펼치기');}});
  $("omiClose").onclick = close;
  $("omiReset").onclick = () => {
    tone = 0;
    try { sessionStorage.removeItem("omiTone"); } catch (e) {}
    start();
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) close(); });
})();
