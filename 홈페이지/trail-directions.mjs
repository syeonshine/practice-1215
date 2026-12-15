// 네이버 공식 앱 연동 문서: https://guide-gov.ncloud-docs.com/docs/naveropenapiv3-maps-url-scheme-url-scheme
export const TRAIL={name:'푸른길공원 (계림동)',latitude:35.1639582,longitude:126.9166,id:'19624942'};
export function trailAppUrl(base){
 const q=new URLSearchParams({dlat:String(TRAIL.latitude),dlng:String(TRAIL.longitude),dname:TRAIL.name,appname:new URL('rest.html',base).href});
 return 'nmap://route/walk?'+q;
}
export function trailWebUrl(position){
 if(position&&(!Number.isFinite(position.latitude)||!Number.isFinite(position.longitude)||Math.abs(position.latitude)>90||Math.abs(position.longitude)>180))throw Error('현재 위치를 확인해 주세요.');
 const point=(lat,lng)=>[6378137*lng*Math.PI/180,6378137*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))].map(n=>n.toFixed(4)).join(',');
 const origin=position?`${point(position.latitude,position.longitude)},${encodeURIComponent('현위치')},0,PLACE_POI`:'-';
 const destination=`${point(TRAIL.latitude,TRAIL.longitude)},${encodeURIComponent(TRAIL.name)},${TRAIL.id},PLACE_POI`;
 return `https://map.naver.com/p/directions/${origin}/${destination}/-/walk`;
}
