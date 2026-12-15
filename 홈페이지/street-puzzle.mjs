import {shuffle,swap,help,solved,correctCount} from './street-puzzle-state.mjs';
const $=s=>document.querySelector(s);let pieces=shuffle(),selected=null,moves=0;
const positions=['왼쪽 위','가운데 위','오른쪽 위','왼쪽 아래','가운데 아래','오른쪽 아래'];
const tiles=pieces.map((_,index)=>{const tile=document.createElement('button');tile.type='button';tile.className='puzzle-tile';tile.addEventListener('click',()=>choose(index));$('#board').append(tile);return tile;});
function render(){
 const done=solved(pieces);for(let i=0;i<6;i++){const piece=pieces[i],tile=tiles[i];tile.style.backgroundPosition=`${piece%3*50}% ${Math.floor(piece/3)*100}%`;tile.classList.toggle('selected',selected===i);tile.classList.toggle('correct',piece===i);tile.setAttribute('aria-pressed',String(selected===i));tile.setAttribute('aria-label',`${positions[i]} 칸, 그림 조각 ${piece+1}${piece===i?', 제자리예요':''}`);tile.disabled=done;}
 $('#puzzle-count').textContent=`${correctCount(pieces)} / 6`;$('#puzzle-hint').disabled=done;$('#puzzle-finish').hidden=!done;
 $('#turn').textContent=done?'함께 완성한 골목, 멋져요!':selected===null?(moves%2===0?'한 분이 먼저 한 조각을 골라주세요.':'이번에는 다른 가족이 한 조각을 골라주세요.'):'어느 조각과 바꿀까요? 함께 골라주세요.';
}
function finishMessage(other){$('#puzzle-status').textContent=solved(pieces)?'여섯 조각을 모두 맞췄어요! 함께 완성해서 더 즐거워요.':other;}
function choose(index){if(solved(pieces))return;if(selected===null){selected=index;render();finishMessage('바꾸고 싶은 다른 조각을 눌러주세요. 같은 조각을 누르면 취소돼요.');return;}if(selected===index){selected=null;render();finishMessage('선택을 취소했어요. 다른 조각을 골라보세요.');return;}pieces=swap(pieces,selected,index);selected=null;moves++;render();finishMessage('두 조각의 자리를 바꿨어요. 이번엔 다른 분이 골라볼까요?');}
$('#puzzle-hint').addEventListener('click',()=>{pieces=help(pieces);selected=null;render();finishMessage('한 조각이 제자리를 찾았어요. 초록 표시를 확인해보세요.');});
$('#puzzle-restart').addEventListener('click',()=>$('#puzzle-reset').showModal());$('#puzzle-reset-no').addEventListener('click',()=>$('#puzzle-reset').close());$('#puzzle-reset-yes').addEventListener('click',()=>{pieces=shuffle();moves=0;selected=null;render();$('#puzzle-status').textContent='새로 섞었어요! 가족과 천천히 맞춰보세요.';$('#puzzle-reset').close();tiles[0].focus();});
$('#puzzle-restart').disabled=false;render();
