(() => {
 const reviews=window.PLACE_REVIEWS||{};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.placeReviewHtml=key=>{
  const r=reviews[key];if(!r)return '';
  const inspected=r.inspectedCount??r.count,included=r.includedCount??r.count;
  const bodyNote=Number.isInteger(r.bodyCount)?`<p>이 중 서술 본문은 ${r.bodyCount}건이에요.</p>`:'';
  const content=`<p class="review-label">${r.limited?'후기 안내':'후기 속 좋은 점'}</p><p class="review-sentence">${esc(r.summary)}</p><p class="review-editorial-note">좋은 경험을 모아 소개하는 한줄평이에요.</p>`;
  return `<details class="place-review review-collapsible" aria-label="${esc(r.name)} 후기"><summary><span class="review-show">후기 보기</span><span class="review-hide">후기 접기</span><span class="review-place-name"> · ${esc(r.name)}</span></summary><div class="review-content">${content}</div></details>`;
 };
 document.querySelectorAll('[data-place-key]').forEach(marker=>{
  const host=marker.closest('.card.cafe .cafe-top')?.parentElement||marker.closest('.place-body');
  if(host&&!host.querySelector('.place-review'))marker.closest('.cafe-top')?marker.closest('.cafe-top').insertAdjacentHTML('afterend',window.placeReviewHtml(marker.dataset.placeKey)):marker.insertAdjacentHTML('afterend',window.placeReviewHtml(marker.dataset.placeKey));
 });
 const compareRows=[...document.querySelectorAll('.compare-table .store-card')];
 compareRows.forEach(row=>row.querySelector('th').insertAdjacentHTML('beforeend',window.placeReviewHtml(row.id)));
 // On cards, keep visiting essentials ahead of reviews; retain the desktop table.
 if(compareRows.length){
  const cardLayout=window.matchMedia('(max-width:1000px)');
  function positionCompareReviews(){
   compareRows.forEach(row=>{
    const review=row.querySelector('.place-review');
    const host=row.querySelector(cardLayout.matches?'.compare-actions':'th');
    if(review&&host&&review.parentElement!==host)host.append(review);
   });
  }
  positionCompareReviews();
  cardLayout.addEventListener('change',positionCompareReviews);
 }
 function dynamic(){
  document.querySelectorAll('.finder-store[data-store-key]').forEach(card=>{if(!card.querySelector('.place-review'))card.querySelector('h4')?.insertAdjacentHTML('afterend',window.placeReviewHtml(card.dataset.storeKey));});
  document.querySelectorAll('[data-bundle]').forEach(builder=>{
   const store=builder.querySelector('[name=store]')?.value,hotel=builder.querySelector('[name=hotel]')?.value;
   const hotelKeys={'57422':'stay-20hz','66864':'stay-havenue','83020':'stay-yeogi','56645':'stay-baobab','59246':'stay-labe','79164':'stay-easy'};
   for(const [key,target] of [[store,'[data-store-name]'],[hotelKeys[hotel],'[data-hotel-name]']]){
    const el=builder.querySelector(target);if(!el)continue;
    let holder=el.parentElement.querySelector('.bundle-review-slot');if(!holder){holder=document.createElement('div');holder.className='bundle-review-slot';el.after(holder);}
    if(holder.dataset.reviewKey!==key){holder.dataset.reviewKey=key;holder.innerHTML=window.placeReviewHtml(key);}
   }
  });
 }
 document.addEventListener('course-results-ready',dynamic);dynamic();
})();
