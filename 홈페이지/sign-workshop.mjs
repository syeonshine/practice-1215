import {createSign,updateSign,displayName} from './sign-workshop-state.mjs';
const $=s=>document.querySelector(s),canvas=$('#sign-canvas'),ctx=canvas.getContext('2d');
let state=createSign(),busy=false,omi=null;
const palettes={green:{board:'#38653c',edge:'#254a2b',ink:'#fff4d7'},brick:{board:'#914c37',edge:'#6b3526',ink:'#fff4d7'},gold:{board:'#89651e',edge:'#624914',ink:'#fff6da'}};
function round(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function textFit(text,y,maxWidth,initial,font,color){let size=initial;do{ctx.font=`700 ${size}px ${font}`;if(ctx.measureText(text).width<=maxWidth)break;size-=2;}while(size>20);ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,600,y);}
function draw(s){
 const p=palettes[s.theme],font=s.font==='serif'?"Batang, 'Times New Roman', serif":"Pretendard, 'Malgun Gothic', sans-serif";
 ctx.clearRect(0,0,1200,900);ctx.fillStyle='#e9dec4';ctx.fillRect(0,0,1200,900);
 ctx.strokeStyle='#d6c7a8';ctx.lineWidth=3;for(let y=0;y<900;y+=100){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1200,y);ctx.stroke();for(let x=(y%200?0:150);x<1200;x+=300){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+100);ctx.stroke();}}
 ctx.strokeStyle='#8d7d5d';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(370,252);ctx.lineTo(440,85);ctx.lineTo(760,252);ctx.stroke();round(155,266,900,430,26,'#70634325');round(140,248,920,430,26,p.edge);round(153,260,894,402,20,p.board);
 ctx.strokeStyle='#eadcb275';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(172,280,856,362,12);ctx.stroke();
 if(s.motif==='omi'&&omi){ctx.drawImage(omi,535,290,130,130);}else if(s.motif==='sprout'){ctx.strokeStyle='#d9e7ba';ctx.fillStyle='#c2d69e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(600,396);ctx.lineTo(600,343);ctx.stroke();ctx.beginPath();ctx.ellipse(573,339,32,15,.5,0,Math.PI*2);ctx.ellipse(626,329,32,15,-.5,0,Math.PI*2);ctx.fill();}
 textFit(displayName(s),s.motif==='none'?462:498,770,96,font,p.ink);
 if(s.caption.trim())textFit(s.caption.trim(),s.motif==='none'?535:568,740,34,"Pretendard, 'Malgun Gothic', sans-serif",p.ink);
 ctx.fillStyle='#746a55';ctx.textAlign='center';ctx.font="500 26px Pretendard, 'Malgun Gothic', sans-serif";ctx.fillText('오리거리에서 상상한 우리 가족의 식당',600,785);
 canvas.setAttribute('aria-label',`${displayName(s)} 간판. ${s.caption}`);
}
function sync(){for(const key of ['theme','font','motif'])for(const button of document.querySelectorAll(`[data-${key}]`))button.setAttribute('aria-pressed',String(button.dataset[key]===state[key]));$('#name-count').textContent=`${[...state.name].length} / 12`;$('#caption-count').textContent=`${[...state.caption].length} / 24`;draw(state);}
for(const [id,key]of [['sign-name','name'],['sign-caption','caption']]){const input=$(`#${id}`);const update=()=>{if(busy)return;state=updateSign(state,{[key]:input.value});if(input.value!==state[key])input.value=state[key];sync();};input.addEventListener('input',e=>{if(!e.isComposing)update();});input.addEventListener('compositionend',update);}
for(const key of ['theme','font','motif'])for(const button of document.querySelectorAll(`[data-${key}]`))button.addEventListener('click',()=>{if(busy)return;state=updateSign(state,{[key]:button.dataset[key]});sync();});
$('#save-sign').addEventListener('click',async()=>{if(busy)return;busy=true;$('#sign-controls').disabled=true;$('#save-sign').disabled=true;$('#sign-status').textContent='우리 가족의 간판을 저장하고 있어요.';const snapshot={...state};try{await document.fonts.ready;draw(snapshot);const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(Error('empty image')),'image/png'));const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='우리-가족-식당-간판.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);$('#sign-status').textContent='간판 이미지를 만들었어요. 다운로드 목록에서 확인해보세요.';}catch{$('#sign-status').textContent='저장하지 못했어요. 잠시 후 다시 눌러주세요.';}finally{busy=false;$('#sign-controls').disabled=false;$('#save-sign').disabled=false;}});
async function start(){await document.fonts.ready;try{omi=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src='images/omi-avatar.png';});}catch{state=updateSign(state,{motif:'sprout'});$('#sign-status').textContent='오미를 불러오지 못해 새싹 장식으로 시작해요.';document.querySelector('[data-motif="omi"]').disabled=true;}
sync();$('#sign-controls').disabled=false;$('#save-sign').disabled=false;if(omi)$('#sign-status').textContent='이름부터 지어볼까요? 꾸민 모습 그대로 저장돼요.';}
start();
