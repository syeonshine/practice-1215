/* 공단 공식 목록·주소 좌표 확인: research-notes/2026-12-02-parking-map.md */
(function () {
  const svg = document.querySelector('.map-stage svg.interactive');
  const bar = document.querySelector('.map-go');
  if (!svg || !bar) return;
  const source = 'https://gbfmc.or.kr/catalogProgram.es?mid=a10402010100&ecp_seq=1';
  const parking = [
    { key: 'parking-jungang', name: '중앙동쌈지 공영주차장', addr: '광주 북구 유동 103-4', latitude: 35.1608316734309, longitude: 126.905924212874, x: 1042, y: 1302, fee: '무료 · 네이버 지도 안내 기준', spaces: '총 8면 · 2025년 공단 자료 기준', kind: '골목 안 소규모 공영주차장', label: '중앙동쌈지', source: 'https://pcmap.place.naver.com/place/1963345756/home', desc: '오리거리 골목 가까이 있어요. 주소·무료 안내는 네이버 지도, 총면수는 공단 2025년 자료로 확인했어요. 현재 빈자리 수가 아니에요.' },
    { key: 'parking-sinan', name: '신안동 공영주차장', addr: '광주 북구 신안동 120-2', latitude: 35.1641747931634, longitude: 126.904974317288, x: 870, y: 563, fee: '유료 · 상세 요금은 공식 안내 확인', spaces: '총 19면', kind: '노외 주차장', label: '신안동 공영' },
    { key: 'parking-station', name: '광주역경양천 주차장', addr: '광주 북구 신안동 159', latitude: 35.1658494690686, longitude: 126.90560450652, x: 984, y: 193, fee: '무료 · 공단 안내 기준', spaces: '총 82면', kind: '노상 주차장', label: '광주역경양천' }
  ];
  const ns = 'http://www.w3.org/2000/svg';
  const shortcuts = document.createElement('section');
  shortcuts.className = 'map-parking-shortcuts';
  shortcuts.setAttribute('aria-label', '근처 주차장 바로 가기');
  shortcuts.innerHTML = '<p><span class="parking-symbol" aria-hidden="true">P</span><b>근처 주차장</b><span class="parking-help">이름을 누르면 지도에서 보여요</span></p><div class="parking-buttons"></div><small>위치 안내예요. 실시간 빈자리는 제공하지 않아요.</small>';
  bar.after(shortcuts);
  window.MAP_PLACES ||= {};
  parking.forEach(p => {
    window.MAP_PLACES[p.key] = {
      type: '공영주차장', name: p.name, addr: p.addr,
      rows: [['주차 요금', p.fee], ['전체 주차면', p.spaces], ['주차장 종류', p.kind]],
      links: [
        ['자동차 길찾기', `https://map.kakao.com/link/to/${encodeURIComponent(p.name)},${p.latitude},${p.longitude}`, true],
        ['지도에서 보기', `https://map.kakao.com/link/map/${encodeURIComponent(p.name)},${p.latitude},${p.longitude}`],
        [p.source ? '주차장 정보 확인' : '공식 주차장 안내', p.source || source]
      ],
      note: '위치는 주소 기준이며 출입구와 다를 수 있어요. 요금·개방시간은 현장 안내를 확인해 주세요.',
      desc: p.desc || '북구시설관리공단 공개 목록을 확인했어요. 전체 주차면 수는 현재 빈자리 수가 아니에요.'
    };
    const marker = document.createElementNS(ns, 'g');
    marker.setAttribute('class', 'm-parking-pin m-click');
    marker.dataset.key = p.key; marker.dataset.x = p.x; marker.dataset.y = p.y;
    marker.setAttribute('role', 'button'); marker.setAttribute('tabindex', '0');
    marker.setAttribute('aria-label', `${p.name} 주차장 정보`);
    marker.innerHTML = `<title>${p.name}</title><circle class="parking-pin-dot" cx="${p.x}" cy="${p.y}" r="15"/><text class="parking-pin-p" x="${p.x}" y="${p.y + 6}" text-anchor="middle">P</text><rect class="parking-pin-label" x="${p.x + 22}" y="${p.y - 15}" width="132" height="30" rx="15"/><text class="parking-pin-name" x="${p.x + 88}" y="${p.y + 5}" text-anchor="middle">${p.label}</text>`;
    svg.appendChild(marker);
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.mapParking = p.key;
    button.textContent = p.key === 'parking-jungang' ? `${p.name} · 골목 가까이` : p.name;
    shortcuts.querySelector('.parking-buttons').appendChild(button);
  });
  svg.setAttribute('role', 'group');
})();
