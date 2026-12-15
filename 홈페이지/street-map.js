/* =========================================================
   오리탕 거리 지도 — 끌어서 이동 · 확대/축소 · 눌러서 찾아가기
   - 지도 그림(SVG) 안의 data-map 정보를 읽어서 움직여요
   - 지도 밖에 있는 곳은 가장자리에 화살표로 보여 주고, 누르면 그곳으로 이동해요
   ========================================================= */
(function () {
  const stage = document.querySelector(".map-stage");
  if (!stage) return;
  const svg = stage.querySelector("svg.interactive");
  const meta = JSON.parse(svg.getAttribute("data-map"));
  const [WW, WH] = meta.world;
  const MIN_W = 420, MAX_W = 2600;           // 확대 · 축소 한계 (보이는 폭, 지도 단위)
  const homeWidth = () => stage.clientWidth <= 760 ? Math.min(meta.init[2], 420) : meta.init[2];
  let ratio = stage.clientHeight / stage.clientWidth;
  const initialWidth = homeWidth();
  let vb = { x: meta.init[0] + (meta.init[2] - initialWidth) / 2,
    y: meta.init[1] + (meta.init[3] - initialWidth * ratio) / 2,
    w: initialWidth, h: initialWidth * ratio };

  const edges = stage.querySelector(".map-edges");
  const scaleEl = stage.querySelector(".map-scale");
  const goBar = document.querySelector(".map-go");
  // 작은 표시도 손가락으로 누를 수 있도록 보이지 않는 선택 영역을 둔다.
  const touchTargets = [...svg.querySelectorAll(".m-shop, .m-cafe, .m-stay, .m-parking-pin")].map((el) => {
    const hit = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    hit.setAttribute("class", "map-hit-target");
    hit.setAttribute("cx", el.dataset.x);
    hit.setAttribute("cy", el.dataset.y);
    hit.style.cssText = "fill:transparent;stroke:none;pointer-events:all";
    el.prepend(hit);
    return hit;
  });

  function clamp() {
    vb.w = Math.min(MAX_W, Math.max(MIN_W, vb.w));
    vb.h = vb.w * ratio;
    vb.x = Math.min(WW - vb.w * 0.5, Math.max(-vb.w * 0.5, vb.x));
    vb.y = Math.min(WH - vb.h * 0.5, Math.max(-vb.h * 0.5, vb.y));
  }
  function draw() {
    clamp();
    svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    touchTargets.forEach((hit) => hit.setAttribute("r", stage.clientWidth <= 760 ? 22 * vb.w / stage.clientWidth : 0));
    drawEdges();
    drawScale();
    placePopup();
  }

  // ---------- 장소를 누르면 뜨는 설명 카드 ----------
  const PLACES = window.MAP_PLACES || {};
  const pop = document.createElement("div");
  pop.className = "map-pop";
  pop.hidden = true;
  stage.appendChild(pop);
  let popAt = null, selEl = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function openPopup(key, el) {
    const p = PLACES[key];
    if (!p) return;
    const essentialLabels = new Set(["오리탕", "대표 메뉴", "영업시간", "1박 최저가", "가격 조건", "조회 기준", "아메리카노", "닫는 시간", "가는 길", "돌아오는 길", "왕복 거리", "주차 요금", "전체 주차면", "주차장 종류"]);
    const renderRows = (items) => items.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join("");
    const essential = (p.rows || []).filter(([label]) => essentialLabels.has(label));
    const extra = (p.rows || []).filter(([label]) => !essentialLabels.has(label));
    const renderLinks = (items) => items.map(([label, href, main], i) => {
      const ext = /^https?:/.test(href);
      const cls = main || (i === 0 && !p.links.some((l) => l[2])) ? "pop-btn main" : "pop-btn";
      return `<a ${key === "nc" && /길찾기/.test(label) ? "data-nc-directions" : key === "pureun" && label === "현위치에서 도보 길찾기" ? "data-trail-directions" : ""} class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(label === "네이버 지도에서 보기" ? "네이버 지도" : label)}</a>`;
    }).join("");
    const isQuickLink = ([label, href]) => href.startsWith("tel:") || /지도|길찾기/.test(label);
    const quickLinks = renderLinks((p.links || []).filter(isQuickLink));
    const otherLinks = renderLinks((p.links || []).filter(link => !isQuickLink(link)));
    const rows = renderRows(essential);
    const extraRows = renderRows(extra);
    const review = window.placeReviewHtml ? window.placeReviewHtml(key) : "";
    pop.innerHTML = `<button type="button" class="pop-x" aria-label="닫기">×</button>
      <span class="pop-type">${esc(p.type)}</span><h4 id="map-place-title">${esc(p.name)}</h4><p class="pop-addr">${esc(p.addr || "")}</p>
      ${quickLinks ? `<div class="pop-links pop-quick">${quickLinks}</div>` : ""}
      ${rows ? `<ul class="pop-essentials">${rows}</ul>` : ""}
      ${otherLinks ? `<div class="pop-links">${otherLinks}</div>` : ""}
      ${p.note ? `<p class="pop-note">${esc(p.note)}</p>` : ""}
      ${extraRows || p.desc || review ? `<details class="pop-more"><summary>${p.type === '공영주차장' ? '주차장 이용 정보 펼치기' : '메뉴·이용 정보와 소개 펼치기'}</summary>${extraRows ? `<ul>${extraRows}</ul>` : ""}${p.desc ? `<p class="pop-desc">${esc(p.desc)}</p>` : ""}${review}</details>` : ""}`;
    pop.setAttribute("role", "region");
    pop.setAttribute("aria-labelledby", "map-place-title");
    pop.scrollTop = 0;
    pop.querySelector(".pop-more")?.addEventListener("toggle", placePopup);
    pop.querySelector(".pop-x").onclick = closePopup;
    if (selEl) selEl.classList.remove("m-sel");
    selEl = el; el.classList.add("m-sel");
    popAt = { x: +el.dataset.x, y: +el.dataset.y };
    pop.hidden = false;
    stage.classList.add("has-popup");
    placePopup();
    if (stage.clientWidth <= 760) stage.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function closePopup() {
    pop.hidden = true; popAt = null;
    stage.classList.remove("has-popup");
    if (selEl) { selEl.classList.remove("m-sel"); selEl = null; }
  }
  function placePopup() {
    if (!popAt || pop.hidden) return;
    const cw = stage.clientWidth, ch = stage.clientHeight;
    const sx = (popAt.x - vb.x) / vb.w * cw, sy = (popAt.y - vb.y) / vb.h * ch;
    const stageTop = stage.getBoundingClientRect().top;
    const face = document.querySelector(".omi-fab");
    const faceTop = face ? face.getBoundingClientRect().top : window.innerHeight;
    const availableBottom = Math.min(ch - 8, faceTop - stageTop - 12);
    pop.style.maxHeight = Math.max(120, Math.min(ch - 16, availableBottom - 8)) + "px";
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = sx - pw / 2, top = sy - ph - 22;
    pop.classList.toggle("below", top < 8);
    if (top < 8) top = sy + 22;                       // 위에 자리가 없으면 아래에
    left = Math.min(cw - pw - 8, Math.max(8, left));
    top = Math.max(8, Math.min(availableBottom - ph, Math.max(8, top)));
    pop.style.left = left + "px"; pop.style.top = top + "px";
  }
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".map-pop, .edge-pill, .map-ctrl, .nc-restroom-map-link")) return;
    // 혹시 클릭이 지도 바탕으로 잡혀도, 마우스가 놓인 곳의 장소를 다시 찾아요
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const el = e.target.closest(".m-click") || (hit && hit.closest && hit.closest(".m-click"));
    if (el && svg.contains(el)) openPopup(el.dataset.key, el);
    else closePopup();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePopup(); });

  // ---------- 지도 밖 장소: 가장자리 화살표 ----------
  const edgeEls = meta.targets.map((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "edge-pill";
    b.innerHTML = `<i class="arw">➜</i><b>${t.label}</b>${t.sub ? `<small>${t.sub}</small>` : ""}`;
    b.addEventListener("click", () => flyTo(t));
    edges.appendChild(b);
    return { t, b };
  });
  function drawEdges() {
    const cw = stage.clientWidth, ch = stage.clientHeight;
    const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
    const placed = [];
    edgeEls.forEach(({ t, b }) => {
      const inside = t.x > vb.x + 20 && t.x < vb.x + vb.w - 20 && t.y > vb.y + 20 && t.y < vb.y + vb.h - 20;
      if (inside) { b.hidden = true; return; }
      b.hidden = false;
      const dx = (t.x - cx) / vb.w * cw, dy = (t.y - cy) / vb.h * ch;   // 화면 단위
      const hx = cw / 2 - 90, hy = ch / 2 - 30;
      const k = Math.min(hx / Math.abs(dx || 1e-6), hy / Math.abs(dy || 1e-6));
      let px = cw / 2 + dx * k, py = ch / 2 + dy * k;
      // 다른 화살표와 겹치지 않게 조금씩 밀기
      const dir = py > ch / 2 ? -1 : 1;   // 아래쪽이면 위로, 위쪽이면 아래로 밀기
      for (let i = 0; i < 6; i++) {
        const hit = placed.find((p) => Math.abs(p.x - px) < 170 && Math.abs(p.y - py) < 34);
        if (!hit) break;
        py += 36 * dir;
      }
      py = Math.min(ch - 24, Math.max(24, py));
      placed.push({ x: px, y: py });
      b.style.left = px + "px";
      b.style.top = py + "px";
      b.querySelector(".arw").style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    });
  }

  // ---------- 축척 ----------
  function drawScale() {
    const pxPerM = meta.pxPerM * stage.clientWidth / vb.w;      // 화면 1m = 몇 px
    const nice = [20, 50, 100, 200, 300, 500];
    const m = nice.find((n) => n * pxPerM >= 70) || 500;
    scaleEl.innerHTML = `<span style="width:${(m * pxPerM).toFixed(0)}px"></span>${m}m`;
  }

  // ---------- 부드럽게 이동 ----------
  let anim = null;
  function flyTo(t, w) {
    const tw = w || Math.min(vb.w, 1120);
    const from = { ...vb };
    const to = { w: tw, h: tw * ratio };
    to.x = t.x - to.w / 2; to.y = t.y - to.h / 2;
    const start = performance.now(), dur = 650;
    cancelAnimationFrame(anim);
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      vb = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      draw();
      if (p < 1) anim = requestAnimationFrame(step);
      else highlight(t.key);
    };
    anim = requestAnimationFrame(step);
  }
  function highlight(key) {
    const el = svg.querySelector(`[data-key="${key}"]`);
    if (!el) return;
    el.classList.remove("m-hit"); void el.getBBox(); el.classList.add("m-hit");
    if (el.classList.contains("m-click")) openPopup(key, el);   // 찾아간 곳의 설명 카드도 열기
  }

  // ---------- 끌어서 이동 ----------
  let drag = null, moved = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".edge-pill, .map-ctrl, .map-pop")) return;
    drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, id: e.pointerId };
    moved = false;
    // 여기서 바로 마우스를 붙잡으면(setPointerCapture) 그냥 '클릭'도 지도 배경을 누른 걸로 바뀌어서
    // 설명 카드가 안 떠요. 그래서 실제로 끌기 시작했을 때만 붙잡아요.
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) > 4) {
      moved = true;
      try { stage.setPointerCapture(drag.id); } catch (err) {}
      stage.classList.add("dragging");
    }
    if (!moved) return;
    const s = vb.w / stage.clientWidth;
    vb.x = drag.vx - dx * s; vb.y = drag.vy - dy * s;
    draw();
  });
  const end = () => { drag = null; stage.classList.remove("dragging"); };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  // 끌다가 놓을 때 가게 링크가 눌리지 않게
  stage.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  // ---------- 확대 · 축소 ----------
  function zoomAt(f, sx, sy) {
    const r = stage.getBoundingClientRect();
    const px = (sx ?? r.left + r.width / 2) - r.left, py = (sy ?? r.top + r.height / 2) - r.top;
    const wx = vb.x + px / r.width * vb.w, wy = vb.y + py / r.height * vb.h;
    vb.w *= f; vb.h = vb.w * ratio;
    clamp();
    vb.x = wx - px / r.width * vb.w; vb.y = wy - py / r.height * vb.h;
    draw();
  }
  stage.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  stage.querySelector(".zoom-in").onclick = () => zoomAt(1 / 1.3);
  stage.querySelector(".zoom-out").onclick = () => zoomAt(1.3);
  stage.querySelector(".zoom-home").onclick = () => flyTo({ key: "zone", x: meta.init[0] + meta.init[2] / 2, y: meta.init[1] + meta.init[3] / 2 }, homeWidth());

  new ResizeObserver(() => {
    const nextRatio = stage.clientHeight / stage.clientWidth;
    if (!Number.isFinite(nextRatio) || nextRatio === ratio) return;
    const centerY = vb.y + vb.h / 2;
    ratio = nextRatio;
    vb.h = vb.w * ratio;
    vb.y = centerY - vb.h / 2;
    draw();
  }).observe(stage);

  // ---------- 바로 가기 버튼 ----------
  document.querySelectorAll('[data-map-parking]').forEach(button => {
    button.addEventListener('click', () => {
      const el = svg.querySelector(`[data-key="${button.dataset.mapParking}"]`);
      if (!el) return;
      flyTo({ key: el.dataset.key, x: +el.dataset.x, y: +el.dataset.y }, homeWidth());
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  svg.querySelectorAll('.m-parking-pin').forEach(el => {
    el.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); openPopup(el.dataset.key, el);
    });
  });
  if (goBar) {
    meta.targets.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t.label;
      b.onclick = () => { flyTo(t); stage.scrollIntoView({ behavior: "smooth", block: "center" }); };
      goBar.appendChild(b);
    });
  }

  window.addEventListener("resize", draw);
  window.addEventListener("scroll", placePopup, { passive: true });
  draw();
})();
