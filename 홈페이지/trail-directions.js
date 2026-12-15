import {trailAppUrl,trailWebUrl} from './trail-directions.mjs?v=2';
const mobile=()=>/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function enhance(){
 document.querySelectorAll('[data-trail-directions]:not([data-route-ready])').forEach(link=>{
  link.dataset.routeReady='true';link.href=mobile()?trailAppUrl(location.href):trailWebUrl();link.removeAttribute('target');
 });
 document.querySelectorAll('[data-trail-manual]').forEach(link=>link.href=trailWebUrl());
}
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-trail-directions]');if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 if(mobile())return; // 출발 좌표를 생략하면 네이버 지도 앱이 현재 위치를 사용한다.
 event.preventDefault();
 const parent=link.closest('.trail-directions,.pop-links')||link.parentElement;
 let status=parent.querySelector('.route-status');if(!status){status=document.createElement('p');status.className='route-status';status.setAttribute('role','status');parent.append(status);}
 if(link.dataset.locating==='true')return;
 const failure=()=>{delete link.dataset.locating;link.removeAttribute('aria-busy');status.replaceChildren(document.createTextNode('현재 위치를 가져오지 못했어요. '));const manual=document.createElement('a');manual.href=trailWebUrl();manual.target='_blank';manual.rel='noopener';manual.textContent='출발지 직접 입력';status.append(manual);};
 if(!navigator.geolocation){failure();return;}
 link.dataset.locating='true';link.setAttribute('aria-busy','true');status.textContent='현재 위치를 확인하고 있어요. 위치 사용을 허용해 주세요.';
 navigator.geolocation.getCurrentPosition(position=>{delete link.dataset.locating;link.removeAttribute('aria-busy');location.assign(trailWebUrl(position.coords));},failure,{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
});
enhance();new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
