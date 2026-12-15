export const items = [
  {id:'minari',name:'미나리 묶음',x:17,y:60,clue:'식당 왼쪽 채소 상자를 살펴보세요.',message:'미나리를 찾았어요! 아삭한 줄기가 보이네요.'},
  {id:'ladle',name:'국자',x:62,y:50,clue:'식당 창가, 조리도구 옆을 살펴보세요.',message:'국자를 찾았어요! 따뜻한 한 그릇을 떠볼까요?'},
  {id:'sesame',name:'들깨통',x:43,y:54,clue:'식당 앞 식탁 위에 놓여 있어요.',message:'들깨통을 찾았어요! 고소한 한 스푼이 떠오르네요.'},
  {id:'fan',name:'부채',x:86,y:65,clue:'오른쪽 벤치에 누가 부채를 두고 갔네요.',message:'부채를 찾았어요! 우리 가족은 어떤 부채가 좋을까요?'},
  {id:'sprout',name:'새싹 화분',x:86,y:27,clue:'오른쪽 집의 작은 창문을 올려다보세요.',message:'새싹 화분을 찾았어요! 오미의 머리 위 새싹도 닮았죠?'},
  {id:'tracks',name:'오리 발자국',x:34,y:82,clue:'골목 아래쪽 디딤돌 사이를 살펴보세요.',message:'오리 발자국을 찾았어요! 오미가 먼저 다녀갔나 봐요.'},
];
export const scenes = [
  {id:'alley',name:'오미네 골목',title:'오미네 골목에 놀러 왔어요',description:'식당 앞 작은 골목에서 여섯 가지를 찾아요.',items},
  {id:'kitchen',name:'따뜻한 부엌',title:'한 그릇을 준비하는 따뜻한 부엌',description:'식탁과 찬장을 살펴보며 여섯 가지를 찾아요.',image:'images/hidden-kitchen.svg',items:[
    {id:'bowl',name:'초록 그릇',x:24,y:54,clue:'왼쪽 조리대 위를 살펴보세요.',message:'초록 그릇을 찾았어요! 따뜻한 한 그릇을 담아볼까요?'},
    {id:'teapot',name:'주전자',x:76,y:51,clue:'오른쪽 조리대, 창문 아래에 있어요.',message:'주전자를 찾았어요! 가족에게 따뜻한 차를 따라줘요.'},
    {id:'apron',name:'앞치마',x:87,y:26,clue:'오른쪽 벽의 옷걸이를 살펴보세요.',message:'앞치마를 찾았어요! 오늘의 요리사는 누구인가요?'},
    {id:'spoon',name:'나무 수저',x:45,y:75,clue:'가운데 식탁의 접시 옆을 살펴보세요.',message:'나무 수저를 찾았어요! 맛있는 식사 준비 끝!'},
    {id:'basket',name:'장바구니',x:15,y:85,clue:'왼쪽 조리대 아래, 바닥에 있어요.',message:'장바구니를 찾았어요! 장을 함께 보면 어떤 재료를 고를까요?'},
    {id:'mitt',name:'냄비 장갑',x:44,y:31,clue:'가운데 벽 선반 아래를 살펴보세요.',message:'냄비 장갑을 찾았어요! 뜨거운 냄비는 조심조심.'}
  ]},
  {id:'picnic',name:'가족 소풍',title:'오미와 함께 떠나는 가족 소풍',description:'초록빛 쉼터에서 소풍 물건 여섯 가지를 찾아요.',image:'images/hidden-picnic.svg',items:[
    {id:'apple',name:'빨간 사과',x:28,y:65,clue:'돗자리 왼쪽 가장자리를 살펴보세요.',message:'사과를 찾았어요! 아삭하게 나눠 먹어요.'},
    {id:'bottle',name:'물병',x:70,y:74,clue:'돗자리 오른쪽, 작은 돌 옆에 있어요.',message:'물병을 찾았어요! 산책 중 물 한 모금도 챙겨요.'},
    {id:'camera',name:'사진기',x:56,y:61,clue:'돗자리 위, 도시락 자리 근처를 살펴보세요.',message:'사진기를 찾았어요! 가족의 오늘을 찰칵!'},
    {id:'hat',name:'밀짚모자',x:79,y:40,clue:'오른쪽 벤치 위를 살펴보세요.',message:'모자를 찾았어요! 햇살 좋은 날 함께 걷고 싶네요.'},
    {id:'lunchbox',name:'도시락',x:38,y:77,clue:'돗자리 아래쪽, 접시 옆에 있어요.',message:'도시락을 찾았어요! 가족이 좋아하는 반찬은 뭘까요?'},
    {id:'feather',name:'오리 깃털',x:16,y:34,clue:'왼쪽 나무 아래, 덤불 사이를 살펴보세요.',message:'오리 깃털을 찾았어요! 오미가 남긴 작은 흔적이에요.'}
  ]}
];
export const createGame=sceneId=>sceneId===undefined?{found:[],hint:null,lives:3}:{sceneId:scenes.some(s=>s.id===sceneId)?sceneId:scenes[0].id,found:[],hint:null,lives:3};
export const isGameOver=state=>state.lives===0;
export function missItem(state){
  if(isGameOver(state)||isComplete(state))return state;
  return {...state,lives:Math.max(0,state.lives-1),hint:null};
}
const gameItems=state=>(scenes.find(s=>s.id===state.sceneId)||scenes[0]).items;
export function findItem(state,id){
  if(isGameOver(state)||!gameItems(state).some(item=>item.id===id)||state.found.includes(id))return state;
  return {...state,found:[...state.found,id],hint:state.hint===id?null:state.hint};
}
export function hintItem(state,id){
  if(isGameOver(state))return state;
  const target=id===undefined?gameItems(state).find(item=>!state.found.includes(item.id)):gameItems(state).find(item=>item.id===id&&!state.found.includes(id));
  if(id!==undefined&&!target)return state;
  return {...state,hint:target?.id??null};
}
export const isComplete=state=>gameItems(state).every(item=>state.found.includes(item.id));
