(() => {
  const area = document.querySelector('.store-compare');
  if (!area) return;
  const buttons = [...area.querySelectorAll('[data-store-filter]')];
  const rows = [...area.querySelectorAll('tbody .store-card')];
  const count = area.querySelector('.compare-count');
  const jump = document.createElement('form');
  jump.className = 'compare-jump';
  jump.innerHTML = '<label for="compare-store-name">가게 이름으로 바로 찾기</label><select id="compare-store-name" required><option value="">가게 선택</option></select><button type="submit">가게 보기</button>';
  const picker = jump.querySelector('select');
  let knownHash;
  rows.forEach(row => {
    const name = row.querySelector('h3').cloneNode(true);
    name.querySelector('.no')?.remove();
    picker.add(new Option(name.textContent.trim(), row.id));
  });
  area.querySelector('.compare-filters').before(jump);
  function select(value) {
    const button = buttons.find(b => b.dataset.storeFilter === value);
    let visible = 0;
    rows.forEach(row => {
      row.hidden = value !== 'all' && !row.dataset.storeFeatures.split(' ').includes(value);
      if (!row.hidden) visible++;
    });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    count.textContent = `${value === 'all' ? '전체' : button.textContent} ${visible}곳`;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.storeFilter)));
  jump.addEventListener('submit', event => {
    event.preventDefault();
    const row = rows.find(row => row.id === picker.value);
    if (!row) return;
    if (row.hidden) select('all');
    knownHash = `#${row.id}`;
    location.hash = knownHash;
    const heading = row.querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    row.scrollIntoView({behavior: 'instant', block: 'start'});
  });
  function revealLinkedStore() {
    // A delayed event from our own jump must not reset the next selection.
    if (location.hash === knownHash) return;
    knownHash = location.hash;
    const row = rows.find(row => `#${row.id}` === location.hash);
    picker.value = row?.id || '';
    if (row?.hidden) { select('all'); row.scrollIntoView({block: 'start'}); }
  }
  window.addEventListener('hashchange', revealLinkedStore);
  revealLinkedStore();
})();
