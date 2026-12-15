import {scenes,createGame,findItem,hintItem,isComplete,missItem,isGameOver} from './hidden-street-state.mjs?v=lives-20261203';
const $=s=>document.querySelector(s);
let activeScene=scenes[0],items=activeScene.items,state=createGame(activeScene.id),hintTimer;
const games=new Map([[activeScene.id,state]]);
const originalArt=$('.street-art').outerHTML;
const drawings={
  minari:'<g fill="none" stroke-linecap="round"><path d="m21 57 8-39m1 40 9-41m-3 41 11-29m-20 8-9-17m17 5 1-14" stroke="#70934c" stroke-width="4"/><g fill="#54824a" stroke="#3c6834" stroke-width="1.5"><ellipse cx="17" cy="21" rx="10" ry="5" transform="rotate(35 17 21)"/><ellipse cx="26" cy="17" rx="10" ry="5" transform="rotate(-48 26 17)"/><ellipse cx="38" cy="10" rx="10" ry="5" transform="rotate(-25 38 10)"/><ellipse cx="48" cy="22" rx="11" ry="6" transform="rotate(-34 48 22)"/><ellipse cx="37" cy="30" rx="10" ry="5" transform="rotate(22 37 30)"/></g><path d="m20 45 19 3" stroke="#e0b574" stroke-width="6"/></g>',
  ladle:'<path d="M43 7q8-6 9 1L35 41" fill="none" stroke="#727b71" stroke-width="6" stroke-linecap="round"/><ellipse cx="27" cy="46" rx="15" ry="12" transform="rotate(30 27 46)" fill="#b5c1b3" stroke="#646e64" stroke-width="3"/><path d="M18 42q6-7 14 0" fill="none" stroke="#eef2e7" stroke-width="3" stroke-linecap="round"/>',
  sesame:'<rect x="17" y="17" width="32" height="42" rx="9" fill="#caa478" stroke="#926c45" stroke-width="3"/><rect x="14" y="10" width="38" height="13" rx="4" fill="#947951" stroke="#715a38" stroke-width="3"/><rect x="21" y="29" width="24" height="20" rx="3" fill="#fff1ce"/><g fill="#99794d"><ellipse cx="28" cy="35" rx="2" ry="3"/><ellipse cx="37" cy="38" rx="2" ry="3"/><ellipse cx="30" cy="44" rx="2" ry="3"/></g>',
  fan:'<path d="M32 51 5 28Q30-11 59 28Z" fill="#f2d69c" stroke="#ad8456" stroke-width="3"/><path d="M32 51 17 18m15 33-3-40m3 40 14-34m-14 34 23-21M32 50v12" stroke="#b18b56" stroke-width="2.5" stroke-linecap="round"/><path d="m15 29 8-5 7 5 8-6 9 5" fill="none" stroke="#b4b979" stroke-width="4"/>',
  sprout:'<path d="M32 37V20" fill="none" stroke="#5a7839" stroke-width="4"/><path d="M31 26Q4 25 12 9q24-1 21 17M33 24Q35 3 54 9q1 18-21 15" fill="#8bad5d" stroke="#55793d" stroke-width="2.5"/><path d="m15 35 35 0-6 24H21Z" fill="#bd8763" stroke="#926845" stroke-width="3"/><rect x="12" y="32" width="41" height="8" rx="3" fill="#d6a27a" stroke="#926845" stroke-width="2"/>',
  tracks:'<g fill="#b88a4f" stroke="#99703d" stroke-width="1.5"><path d="m8 23 1-13 8 7 8-8-1 14 8 7-17 3Z"/><path d="m32 47 1-13 8 7 8-8-1 14 8 7-17 3Z"/></g>',
};
Object.assign(drawings,{
  bowl:'<ellipse cx="32" cy="25" rx="25" ry="10" fill="#dce8c2" stroke="#638254" stroke-width="3"/><path d="M7 25q3 30 25 31 22-1 25-31-25 16-50 0Z" fill="#8eab70" stroke="#638254" stroke-width="3"/>',
  teapot:'<path d="M16 27q-5 30 19 30 23 0 20-30Z" fill="#d6ad75" stroke="#98754d" stroke-width="3"/><path d="M18 30 4 17l1 21 15 7m33-16q18-1 8 18l-8 2" fill="none" stroke="#98754d" stroke-width="5"/><path d="M17 25h40M31 21v-7h11v7" fill="none" stroke="#98754d" stroke-width="4"/>',
  apron:'<path d="M23 20q-3-18 10-18 13 0 9 18M22 27 6 36m39-9 15 9" fill="none" stroke="#9b7655" stroke-width="4"/><path d="M21 17h24l-1 15 10 27H11l10-27Z" fill="#dea68b" stroke="#a47c5e" stroke-width="3"/><path d="M25 35h15v13H25Z" fill="#f2dfbb"/>',
  spoon:'<ellipse cx="17" cy="14" rx="9" ry="12" fill="#bf9865" stroke="#906c45" stroke-width="3"/><path d="M17 26v33m29-53v53M38 5v16h16V5" fill="none" stroke="#906c45" stroke-width="5" stroke-linecap="round"/>',
  basket:'<path d="M14 29q0-29 18-26 18-3 18 26" fill="none" stroke="#ab8352" stroke-width="5"/><path d="m7 26 51 0-5 32H13Z" fill="#d7b982" stroke="#a17c4e" stroke-width="3"/><path d="M12 37h42M14 47h39M24 28v28m15-28v28" stroke="#b38e5c" stroke-width="2"/>',
  mitt:'<path d="M20 56 12 29q-1-9 6-10 6-1 9 10V10q0-10 9-7 5 1 5 10v10q10-3 13 9l1 24Z" fill="#b3c59a" stroke="#6c8856" stroke-width="3"/><path d="M19 47h35M26 30l15 15m-8-24 17 17" stroke="#e8edce" stroke-width="3"/>',
  apple:'<path d="M33 18q-19-15-26 6-5 22 18 34l9-3 10 3q20-13 14-34-7-19-25-6Z" fill="#c87c65" stroke="#945a45" stroke-width="3"/><path d="M32 19 35 4" stroke="#8a7049" stroke-width="4"/><path d="M35 12q1-14 19-8-3 13-19 8" fill="#7e9d5e"/><path d="M16 29q-5 8 0 14" stroke="#eab9a2" stroke-width="4" fill="none"/>',
  bottle:'<rect x="23" y="3" width="18" height="10" rx="3" fill="#8a9a71" stroke="#60714f" stroke-width="3"/><path d="M24 13v8L17 31v24q0 6 7 6h16q7 0 7-6V31l-8-10v-8Z" fill="#b6d5cc" stroke="#658c80" stroke-width="3"/><path d="M19 35h26v16H19Z" fill="#eef2d8"/>',
  camera:'<rect x="5" y="17" width="55" height="37" rx="8" fill="#9caa8c" stroke="#5f755e" stroke-width="3"/><path d="m19 17 4-9h19l4 9" fill="#9caa8c" stroke="#5f755e" stroke-width="3"/><circle cx="32" cy="36" r="13" fill="#e8e6ce" stroke="#5f755e" stroke-width="3"/><circle cx="32" cy="36" r="7" fill="#849e9c"/><rect x="9" y="22" width="9" height="6" rx="2" fill="#e8e6ce"/>',
  hat:'<ellipse cx="32" cy="44" rx="30" ry="12" fill="#e5cd91" stroke="#a88a52" stroke-width="3"/><path d="M13 42q0-34 19-34 19 0 19 34-19 11-38 0Z" fill="#e5cd91" stroke="#a88a52" stroke-width="3"/><path d="M14 34q18 9 36 0v8q-18 9-36 0Z" fill="#a3b179"/>',
  lunchbox:'<rect x="5" y="19" width="54" height="38" rx="8" fill="#b6c498" stroke="#778b5d" stroke-width="3"/><rect x="3" y="13" width="58" height="16" rx="7" fill="#d8deb8" stroke="#778b5d" stroke-width="3"/><path d="M16 32v16m32-16v16" stroke="#f3edd2" stroke-width="5"/>',
  feather:'<path d="M15 52Q-3 13 46 5q19 40-31 47Z" fill="#f6edcf" stroke="#b4a17a" stroke-width="3"/><path d="m11 61 34-47M18 43 8 31m18 1-6-15m9 22 21-5" stroke="#b4a17a" stroke-width="2.5" fill="none"/>'
});
const icon=id=>`<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${drawings[id]}</svg>`;
function buildItems(){
$('#objects').replaceChildren();$('#item-list').replaceChildren();
for(const item of items){
  const object=document.createElement('button');object.type='button';object.className='object';object.id=`object-${item.id}`;object.style.left=`${item.x}%`;object.style.top=`${item.y}%`;object.setAttribute('aria-label',`그림 속 ${item.name}`);object.innerHTML=icon(item.id);object.addEventListener('click',()=>discover(item.id));$('#objects').append(object);
  const card=document.createElement('button');card.type='button';card.className='item-card';card.id=`card-${item.id}`;card.innerHTML=`${icon(item.id)}<strong>${item.name}</strong><span>위치 힌트</span>`;card.addEventListener('click',()=>{if(!state.found.includes(item.id))showHint(item.id);else announce(`이미 찾은 ${item.name}예요. 다른 물건도 찾아볼까요?`);});$('#item-list').append(card);
}
}
function announce(message){$('#feedback').textContent=message;}
function render(){
  const lost=isGameOver(state);
  $('#lives').textContent='♥'.repeat(state.lives)+'♡'.repeat(3-state.lives);
  $('#lives').setAttribute('aria-label',`남은 목숨 ${state.lives}개`);
  $('#game-over').hidden=!lost;
  $('#street-scene').classList.toggle('is-over',lost);
  $('#count').textContent=`${state.found.length} / ${items.length}`;$('#progress').value=state.found.length;
  for(const item of items){const found=state.found.includes(item.id);const obj=$(`#object-${item.id}`);obj.classList.toggle('found',found);obj.classList.toggle('hinted',state.hint===item.id);obj.setAttribute('aria-label',`${item.name}${found?', 찾았어요':''}`);obj.setAttribute('aria-pressed',String(found));const card=$(`#card-${item.id}`);card.classList.toggle('found',found);card.querySelector('span').textContent=found?'✓ 찾았어요':'위치 힌트';card.setAttribute('aria-label',`${item.name}, ${found?'찾았어요':'위치 힌트 보기'}`);}
  const done=isComplete(state);$('#finish-panel').hidden=!done;$('#street-complete').hidden=!done;$('#hint').disabled=done||lost;$('#hint').textContent=done?'여섯 가지를 모두 찾았어요':'어디 숨었을까? 힌트 보기';
  for(const button of document.querySelectorAll('.object,.item-card'))button.disabled=lost;
  games.set(activeScene.id,state);
  for(const scene of scenes){const button=$(`[data-scene="${scene.id}"]`),game=games.get(scene.id);button.setAttribute('aria-pressed',String(scene.id===activeScene.id));button.querySelector('small').textContent=`${game?.found.length||0} / 6${game&&isComplete(game)?' · 완성':''}`;}
  const completed=scenes.filter(scene=>games.has(scene.id)&&isComplete(games.get(scene.id))).length;
  $('#scene-total').textContent=`${completed} / ${scenes.length}판 완성`;
  $('#next-scene').hidden=completed===scenes.length;
  $('#finish-title').textContent=completed===scenes.length?'세 판 모두 찾았어요!':'함께 보니 더 잘 보이죠?';
}
function discover(id){
  if(isGameOver(state))return;
  if(state.found.includes(id)){announce('이미 찾은 물건이에요. 다른 물건도 함께 찾아볼까요?');return;}
  state=findItem(state,id);render();
  announce(isComplete(state)?(scenes.every(scene=>games.has(scene.id)&&isComplete(games.get(scene.id)))?'세 판의 열여덟 가지를 모두 찾았어요! 우리 가족의 눈썰미, 최고!':`${activeScene.name}의 여섯 가지를 모두 찾았어요! 다른 그림도 가족과 함께 찾아보세요.`):items.find(x=>x.id===id).message);
}
function showHint(id){
  if(isGameOver(state))return;
  clearTimeout(hintTimer);state=hintItem(state,id);render();if(!state.hint)return;
  const item=items.find(x=>x.id===state.hint);announce(`${item.name} 힌트: ${item.clue}`);
  if($('#scene-scroll').classList.contains('zoomed'))$(`#object-${item.id}`).scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  hintTimer=setTimeout(()=>{state={...state,hint:null};render();},7000);
}
$('#hint').addEventListener('click',()=>showHint());
$('#zoom').addEventListener('click',()=>{const enlarged=$('#scene-scroll').classList.toggle('zoomed');$('#zoom').setAttribute('aria-pressed',String(enlarged));$('#zoom').textContent=enlarged?'화면에 맞추기':'크게 보기';$('#scene-help').textContent=enlarged?'좌우로 움직여서 찾아보세요':'그림 속 물건을 콕 눌러보세요';if(!enlarged)$('#scene-scroll').scrollLeft=0;});
$('#restart').addEventListener('click',()=>$('#reset-dialog').showModal());
$('#retry').addEventListener('click',()=>{clearTimeout(hintTimer);state=createGame(activeScene.id);render();announce('하트 3개로 다시 시작해요! 여섯 가지를 찾아보세요.');$('#zoom').focus();});
let touchStart=null;
$('#street-scene').addEventListener('pointerdown',event=>{touchStart={x:event.clientX,y:event.clientY};});
$('#street-scene').addEventListener('click',event=>{
  if(event.target.closest('.object,#game-over')||isComplete(state)||isGameOver(state))return;
  if(touchStart&&Math.hypot(event.clientX-touchStart.x,event.clientY-touchStart.y)>10)return;
  clearTimeout(hintTimer);state=missItem(state);render();
  announce(isGameOver(state)?'하트를 모두 썼어요. 다시 도전해 볼까요?':`아쉽지만 여기는 아니에요! 남은 하트 ${state.lives}개예요.`);
  if(isGameOver(state))$('#retry').focus({preventScroll:true});
});
$('#reset-cancel').addEventListener('click',()=>$('#reset-dialog').close());
$('#reset-confirm').addEventListener('click',()=>{clearTimeout(hintTimer);state=createGame(activeScene.id);render();announce(`${activeScene.name}의 여섯 가지를 다시 찾아보세요. 다른 판의 기록은 그대로예요.`);$('#reset-dialog').close();$('#zoom').focus();});
function selectScene(id){
  const scene=scenes.find(s=>s.id===id);if(!scene||scene.id===activeScene.id)return;
  clearTimeout(hintTimer);games.set(activeScene.id,{...state,hint:null});
  activeScene=scene;items=scene.items;state=games.get(id)||createGame(id);
  const old=$('.street-art');
  if(scene.image){const art=document.createElement('img');art.className='street-art';art.src=scene.image;art.alt='';old.replaceWith(art);}else old.outerHTML=originalArt;
  $('.scene-omi')?.remove();
  if(scene.image){const omi=document.createElement('img');omi.className='scene-omi';omi.src='images/family-omi.png';omi.alt='';$('#street-scene').appendChild(omi);}
  $('#street-scene').dataset.scene=id;
  $('#scene-title').textContent=scene.title;$('#scene-scroll').setAttribute('aria-label',`${scene.name} 그림. 크게 보기에서는 좌우로 움직일 수 있어요.`);
  $('#scene-scroll').classList.remove('zoomed');$('#scene-scroll').scrollLeft=0;
  $('#zoom').setAttribute('aria-pressed','false');$('#zoom').textContent='크게 보기';$('#scene-help').textContent='그림 속 물건을 콕 눌러보세요';
  buildItems();render();announce(`${scene.description} 찾은 기록은 판마다 남아 있어요.`);
}
for(const scene of scenes){const button=document.createElement('button');button.type='button';button.dataset.scene=scene.id;button.innerHTML=`<strong>${scene.name}</strong><small>0 / 6</small>`;button.addEventListener('click',()=>selectScene(scene.id));$('#scene-picker').appendChild(button);}
$('#next-scene').addEventListener('click',()=>{const next=scenes.find(scene=>scene.id!==activeScene.id&&(!games.has(scene.id)||!isComplete(games.get(scene.id))));if(next){selectScene(next.id);$('#scene-title').focus();}});
for(const id of ['zoom','hint','restart'])$(`#${id}`).disabled=false;
buildItems();render();
