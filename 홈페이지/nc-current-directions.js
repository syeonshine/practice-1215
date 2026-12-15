(() => {
  // Open browser-only walking results directly; map.naver.com redirects phones to the app.
  const destination = "type^place;name^NC 광주역점;address^광주 북구 경열로 249;code^;longitude^126.9071272;latitude^35.1615571";
  const webRoute = origin => "https://m.search.naver.com/search.naver?query=%EB%B9%A0%EB%A5%B8%EA%B8%B8%EC%B0%BE%EA%B8%B0&nso_path=" + encodeURIComponent(origin + '|' + destination + '|objtype^path;by^walking');
  const manualUrl = webRoute('type^place;name^;address^;code^;longitude^;latitude^');
  let active = false, request = 0, dialog;
  function routeUrl(coords) {
    const {latitude:lat,longitude:lng} = coords;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) >= 85 || Math.abs(lng) > 180) throw Error('Invalid coordinates');
    return webRoute(`type^place;name^현재 위치;address^;code^;longitude^${lng};latitude^${lat}`);
  }
  function getDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'nc-route-dialog';
    dialog.setAttribute('aria-labelledby','nc-route-title');
    dialog.innerHTML = `<h2 id="nc-route-title">NC까지 도보 길찾기</h2><p role="status" aria-live="polite"></p><a class="btn btn-fill" href="${manualUrl}" hidden>출발지 직접 입력</a><button type="button" class="btn">취소</button>`;
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => { active = false; request++; });
    document.body.append(dialog);
    return dialog;
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-nc-directions]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (active) return;
    const box = getDialog(), status = box.querySelector('[role="status"]'), manual = box.querySelector('a');
    active = true; const id = ++request;
    manual.hidden = true;
    status.textContent = '현재 위치를 확인하고 있어요. 위치 사용을 허용해 주세요.';
    box.querySelector('button').textContent = '취소';
    box.showModal();
    const fail = () => {
      if (id !== request || !box.open) return;
      active = false;
      status.textContent = '현재 위치를 확인하지 못했어요. 위치 권한을 허용한 뒤 다시 누르거나, 지도에서 출발지를 직접 입력해 주세요.';
      manual.hidden = false;
      box.querySelector('button').textContent = '닫기';
    };
    if (!navigator.geolocation) { fail(); return; }
    navigator.geolocation.getCurrentPosition(position => {
      if (id !== request || !box.open) return;
      try { location.assign(routeUrl(position.coords)); } catch { fail(); }
    }, fail, {enableHighAccuracy:true, timeout:10000, maximumAge:30000});
  });
})();
