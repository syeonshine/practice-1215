export function createHoldGesture({onHold,onTap,setTimer=setTimeout,clearTimer=clearTimeout}){
 let timer=null,start=null,suppressUntil=0;
 function cancel(){if(timer!==null)clearTimer(timer);timer=null;start=null;}
 return {
  down(x,y){cancel();suppressUntil=0;start={x,y};timer=setTimer(()=>{timer=null;suppressUntil=Date.now()+1200;onHold();},700);},
  move(x,y){if(start&&Math.hypot(x-start.x,y-start.y)>10)cancel();},
  end:cancel,cancel,
  click(){if(Date.now()<suppressUntil){suppressUntil=0;return;}onTap();}
 };
}

export function bindLauncher({root,fab,open,close}){
 const key='omi-guide-hidden-v1';
 const page=document.body;
 const settings=document.createElement('div');settings.className='omi-settings';
 const toggle=document.createElement('button');toggle.type='button';
 settings.append(toggle);
 (document.querySelector('.footer .wrap,.chapter-footer .wrap,.experience-footer')||page).append(settings);
 const hideButton=document.createElement('button');hideButton.type='button';hideButton.className='omi-hide';hideButton.textContent='오미 숨기기';
 root.querySelector('.omi-head').after(hideButton);
 let hidden=false;
 function setHidden(value,focus=false){
  hidden=value;
  if(value)close();
  root.hidden=value;
  document.documentElement.classList.toggle('omi-is-hidden',value);
  toggle.textContent=value?'오미 다시 부르기':'오미 숨기기';
  toggle.setAttribute('aria-pressed',String(value));
  try{localStorage.setItem(key,String(value));}catch{}
  if(focus)(value?toggle:fab).focus({preventScroll:true});
 }
 try{hidden=localStorage.getItem(key)==='true';}catch{}
 setHidden(hidden);
 const gesture=createHoldGesture({onHold:()=>setHidden(true),onTap:()=>root.classList.contains('open')?close():open()});
 fab.onclick=()=>gesture.click();
 fab.title='누르면 안내 · 꾹 누르면 오미 숨기기';
 fab.setAttribute('aria-description','누르면 안내가 열려요. 꾹 누르면 숨겨져요. 전체 메뉴나 페이지 아래에서 다시 부를 수 있어요.');
 fab.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)gesture.down(e.clientX,e.clientY);});
 fab.addEventListener('pointermove',e=>gesture.move(e.clientX,e.clientY));
 for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])fab.addEventListener(name,gesture.cancel);
 fab.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('blur',gesture.cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)gesture.cancel();});
 toggle.onclick=()=>setHidden(!hidden,true);
 hideButton.onclick=()=>setHidden(true,true);
 const experienceMenu=document.querySelector('.site-menu nav');
 if(experienceMenu&&!experienceMenu.querySelector('[href="#omi-help"]')){const link=document.createElement('a');link.href='#omi-help';link.textContent='오미에게 물어보기';experienceMenu.append(link);}
 document.querySelectorAll('a[href="#omi-help"]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();setHidden(false);const menu=link.closest('details');if(menu)menu.open=false;open();}));
 window.addEventListener('storage',e=>{if(e.key===key){hidden=e.newValue==='true';if(hidden)close();root.hidden=hidden;document.documentElement.classList.toggle('omi-is-hidden',hidden);toggle.textContent=hidden?'오미 다시 부르기':'오미 숨기기';toggle.setAttribute('aria-pressed',String(hidden));}});
}
