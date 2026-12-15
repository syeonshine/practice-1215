export const evidence = Object.freeze({
  T: 'https://tour.gwangju.go.kr/home/tour/info/village/003.cs?act=view&infoId=696',
  W: 'https://dh.aks.ac.kr/~gwangju/wiki/index.php/유동_오리탕거리',
  V: 'https://dh.aks.ac.kr/~gwangju/wiki/index.php/오리요리의_거리'
});
export const stories = [
  { id: 'supply', era: 0, title: '나주에서 이어진 한 그릇', label: '나주와의 만남', x: 25, y: 76, fact: '광주관광 자료는 오리탕거리의 시작을 1970년대 나주 지역의 오리 공급과 연결해 소개해요. 처음 만들어진 과정의 세부 이야기는 자료마다 조금씩 다르게 전해져요.', question: '어릴 때, 특별한 날에는 어떤 음식을 먹었어요?', sources: ['T', 'V'] },
  { id: 'ingredients', era: 0, title: '들깨와 미나리가 만난 맛', label: '한 냄비의 재료', x: 77, y: 64, fact: '들깻가루를 넣은 국물에 싱싱한 미나리를 곁들이는 맛. 공공 관광 소개에서도 광주식 오리탕의 특징으로 설명하는 조합이에요.', question: '우리 가족은 고소한 맛과 깔끔한 맛 중 어느 쪽을 더 좋아해요?', sources: ['T'] },
  { id: 'transit', era: 1, title: '사람들이 오가던 동네', label: '역과 옛 터미널', x: 20, y: 45, fact: '지역문화 자료에 따르면 1970~80년대 유동·신안동은 광주역과 당시 터미널이 가까워 사람들의 왕래가 많았어요.', question: '예전에 가족 외식을 하러 갈 때는 주로 무엇을 타고 갔어요?', sources: ['W', 'V'] },
  { id: 'lane', era: 1, title: '가게들이 골목이 되기까지', label: '식당이 모인 골목', x: 75, y: 57, fact: '광주관광은 1980년대 유동·신안동을 중심으로 오리탕거리가 형성됐다고 소개해요. 한 가게의 음식이 골목의 이름으로 이어진 시간이죠.', question: '가족이 자주 가던 단골 식당은 어디였어요?', sources: ['T'] },
  { id: 'table', era: 2, title: '한 골목에서 만나는 여러 맛', label: '오늘의 한 상', x: 51, y: 67, fact: '이 거리는 오리탕뿐 아니라 오리로스와 오리주물럭 등 여러 오리요리를 만날 수 있는 음식특화거리로 소개돼요.', question: '오늘 메뉴 말고, 다음에 함께 먹고 싶은 음식은 뭐예요?', sources: ['V'] },
  { id: 'today', era: 2, title: '오늘 우리가 만나는 거리', label: '지금 이 거리', x: 87, y: 46, fact: '오리요리의 거리는 광주 북구 유동과 신안동 경계 일대에 자리해요. 오래 이어진 음식 이야기에 오늘의 우리 이야기도 더해볼까요?', question: '오늘 함께한 시간을 어떤 한마디로 남기고 싶어요?', sources: ['W', 'V'] }
];
export const eras = [
  { id: '1970s', label: '1970년대', title: '한 그릇의 시작', intro: '작은 식당의 두 표시를 눌러 이야기를 열어보세요.', image: 'images/time-1970s.png', alt: '1970년대의 분위기를 상상한 수레와 작은 식당 일러스트', storyIds: ['supply', 'ingredients'] },
  { id: '1980s', label: '1980년대', title: '사람이 모이고, 골목이 되고', intro: '오가는 사람들과 식당들 사이에 어떤 이야기가 있을까요?', image: 'images/time-1980s.png', alt: '1980년대의 분위기를 상상한 교통 공간과 식당 골목 일러스트', storyIds: ['transit', 'lane'] },
  { id: 'today', label: '오늘', title: '그리고, 우리가 함께한 오늘', intro: '한 상과 골목을 누르고 가족과 오늘의 이야기를 나눠요.', image: 'images/hero-art.png', alt: '오늘의 오리거리를 표현한 기존 홈페이지의 오미와 식당 일러스트', storyIds: ['table', 'today'] }
];
export const createJourney = () => ({ era: 0, found: [], openId: null, recording: false, memo: '' });
export function updateJourney(state, action) {
  switch (action.type) {
    case 'era': return Number.isInteger(action.value) && action.value >= 0 && action.value < eras.length ? { ...state, era: action.value, openId: null, recording: false } : state;
    case 'open': {
      const story = stories.find(s => s.id === action.id);
      if (!story) return state;
      return { ...state, era: story.era, openId: story.id, recording: false, found: state.found.includes(story.id) ? state.found : [...state.found, story.id] };
    }
    case 'close': return { ...state, openId: null };
    case 'record': return { ...state, openId: null, recording: true };
    case 'closeRecord': return { ...state, recording: false };
    case 'memo': return { ...state, memo: Array.from(String(action.value).replace(/[\r\n\t]+/g, ' ')).slice(0, 40).join('') };
    case 'reset': return createJourney();
    default: return state;
  }
}
export function nextUnread(state) {
  const start = stories.findIndex(s => s.id === state.openId);
  for (let offset = 1; offset <= stories.length; offset++) {
    const story = stories[(start + offset) % stories.length];
    if (!state.found.includes(story.id)) return story.id;
  }
  return null;
}
export const visitedEras = state => eras.filter(era => era.storyIds.some(id => state.found.includes(id))).map(era => era.label);
