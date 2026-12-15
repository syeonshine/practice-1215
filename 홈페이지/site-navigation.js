(() => {
  // 예전 공유 주소와 북마크도 새 전용 페이지로 연결한다.
  const file=location.pathname.split('/').pop()||'index.html';
  const hash=location.hash;
  const stores=['youngmi','taehwa','youngyang','pungnyeon','youngil','jangseong','hyundae','younggwang','bomi'];
  function legacyTarget(){
    if(file==='bundles.html' && hash==='#course-finder')return 'finder.html'+hash;
    if(file==='bundles.html' && hash.startsWith('#daytrip'))return 'daytrip.html'+hash;
    if(file==='street.html' && (hash==='#compare-stores'||stores.includes(hash.slice(1))))return 'stores.html'+hash;
    if(file==='rest.html' && hash.startsWith('#cafe'))return 'cafes.html'+hash;
    if(file==='goods.html' && hash==='#home')return 'pantry.html'+hash;
  }
  const target=legacyTarget();if(target){location.replace(target);return;}
  const categories=[...document.querySelectorAll('.nav-category')];
  const mobile=document.querySelector('.site-mobile-menu');
  categories.forEach(category=>category.addEventListener('toggle',()=>{
    if(category.open)categories.forEach(other=>{if(other!==category)other.open=false;});
  }));
  document.addEventListener('click',event=>{
    categories.forEach(category=>{if(!category.contains(event.target))category.open=false;});
    if(mobile && !mobile.contains(event.target))mobile.open=false;
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const open=categories.find(category=>category.open);
    if(open){open.open=false;open.querySelector('summary').focus();}
    if(mobile?.open){mobile.open=false;mobile.querySelector('summary').focus();}
  });
})();
