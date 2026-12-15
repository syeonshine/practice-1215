import { frames, createStudio, updateStudio, photoRect, normalizeCaption, displayDate } from './memory-studio-state.mjs?v=frames6-20261202';
import {drawFrameDecoration} from './memory-frame-art.mjs';

const $ = id => document.getElementById(id);
const WIDTH = 1080, HEIGHT = 1350;
const PHOTO_BOX = { x: 60, y: 132, width: 960, height: 900 };
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
let state = createStudio(today);
let assets = null;
let photo = null;
let loading = false;
let saving = false;
let loadToken = 0;
let drag = null;
let animationFrame = 0;
const preview = $('postcard');
const studio = $('studio');
const frameButtons = [...document.querySelectorAll('[data-frame]')];
const busy = () => loading || saving || !assets;

function dispatch(action, focus = false) {
  state = updateStudio(state, action);
  syncControls();
  scheduleDraw();
  if (focus) {
    $('studio-title').focus({ preventScroll: true });
    document.querySelector('.photo-panel').scrollIntoView({ block: 'start', behavior: 'auto' });
  }
}

function syncControls() {
  const choosing = state.stage === 0, editing = state.stage === 1, finished = state.stage === 2;
  studio.classList.toggle('is-start', choosing);
  studio.classList.toggle('is-editing', editing);
  studio.classList.toggle('is-finished', finished);
  studio.classList.toggle('has-photo', state.hasPhoto);
  $('studio-title').textContent = ['어떤 순간을 남겨볼까요?', '우리 가족답게 꾸며볼까요?', '오늘의 추억이 완성됐어요'][state.stage];
  $('studio-description').textContent = choosing ? '함께 찍은 사진을 고르거나, 사진 없이 오미 엽서로 시작해보세요.' : editing ? '프레임도, 한마디도. 함께 온 가족과 골라주세요.' : '지금의 마음을 사진 한 장으로 간직해요.';
  document.querySelector('.studio-kicker').textContent = state.companion.trim() || '함께 남기는 오늘의 추억';
  document.querySelectorAll('[data-studio-step]').forEach((el, index) => {
    if (index === state.stage) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    el.classList.toggle('done', index < state.stage);
  });
  $('start-controls').hidden = !choosing;
  $('edit-controls').hidden = !editing;
  $('result-controls').hidden = !finished;
  $('studio-actions').hidden = choosing;
  $('reset-studio').hidden = choosing;
  $('drag-hint').hidden = !editing || !state.hasPhoto;
  $('crop-controls').hidden = !state.hasPhoto;
  $('fit-controls').hidden = !state.hasPhoto;
  $('remove-photo').hidden = !state.hasPhoto;
  $('use-current').hidden = !choosing || !state.hasPhoto;
  frameButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.frame === state.frame)));
  $('photo-caption').value = state.caption;
  $('caption-count').textContent = `${Array.from(state.caption).length} / 28`;
  $('photo-companion').value = state.companion;
  $('companion-count').textContent = `${Array.from(state.companion).length} / 28`;
  // Native date controls expose partial keyboard drafts before a complete year exists.
  if (document.activeElement !== $('photo-date') && $('photo-date').validity.valid) $('photo-date').value = state.date;
  $('stamp-position').value = state.stamp;
  $('photo-fit').value = state.fit;
  $('photo-zoom').value = Math.round(state.zoom * 100);
  $('zoom-value').value = `${Math.round(state.zoom * 100)}%`;
  $('photo-x').value = Math.round(state.panX * 100);
  $('photo-y').value = Math.round(state.panY * 100);
  $('studio-next').textContent = saving ? '추억을 담고 있어요…' : finished ? '추억 사진 저장하기' : '이대로 완성하기';
  $('studio-back').textContent = finished ? '조금 더 꾸미기' : '사진 다시 고르기';
  $('preview-caption').textContent = !assets ? '오미가 사진관을 준비하고 있어요…' : state.hasPhoto ? '사진과 문구가 함께 저장되는 미리보기예요.' : '사진 없이 만드는 오미의 추억 엽서예요.';
  $('result-controls').querySelector('p').textContent = state.hasPhoto ? '함께 고른 사진에 우리 가족의 한마디를 담았어요.' : '사진 없이도, 오미와 함께 오늘의 추억을 남겼어요.';
  preview.setAttribute('aria-label', `${frames[state.frame].name} 프레임의 ${state.hasPhoto ? '가족사진' : '오미 엽서'} 미리보기. ${state.caption}. ${state.companion}`);
  for (const control of document.querySelectorAll('.studio button, .studio input, .studio select, #studio-reset-dialog button')) control.disabled = busy();
}

function clearFeedback() {
  $('studio-status').textContent = '';
  $('photo-error').hidden = true;
  $('photo-error').textContent = '';
}

function edit(action) {
  if (busy()) return;
  clearFeedback();
  dispatch(action);
}

function scheduleDraw() {
  if (!assets || animationFrame) return;
  animationFrame = requestAnimationFrame(() => {
    animationFrame = 0;
    drawCard(preview, state, photo);
  });
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function geometry(s, image) {
  const rotated = s.rotation % 2 !== 0;
  return photoRect(rotated ? image.height : image.width, rotated ? image.width : image.height, PHOTO_BOX, s.zoom, s.panX, s.panY, s.fit);
}

function drawCard(canvas, s, image) {
  if (canvas.width !== WIDTH) canvas.width = WIDTH;
  if (canvas.height !== HEIGHT) canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  const theme = frames[s.frame];
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = theme.background; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = theme.line; ctx.lineWidth = 2; ctx.strokeRect(22, 22, WIDTH - 44, HEIGHT - 44);
  ctx.fillStyle = theme.paper; ctx.fillRect(40, 112, WIDTH - 80, 1120);
  drawFrameDecoration(ctx, s.frame, theme);
  ctx.drawImage(assets.logo, 60, 43, 34, 46);
  ctx.fillStyle = theme.ink; ctx.font = '700 32px Pretendard, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('오리탕 거리', 113, 78);
  ctx.font = '500 25px Pretendard, sans-serif'; ctx.textAlign = 'right'; ctx.fillText('추억 사진관', 1018, 76);
  ctx.save(); roundedRect(ctx, PHOTO_BOX.x, PHOTO_BOX.y, PHOTO_BOX.width, PHOTO_BOX.height, 4); ctx.clip();
  ctx.fillStyle = '#f8f5e9'; ctx.fillRect(PHOTO_BOX.x, PHOTO_BOX.y, PHOTO_BOX.width, PHOTO_BOX.height);
  if (s.hasPhoto && image) {
    const r = geometry(s, image);
    ctx.translate(r.x + r.width / 2, r.y + r.height / 2);
    ctx.rotate(s.rotation * Math.PI / 2);
    const odd = s.rotation % 2 !== 0;
    const w = odd ? r.height : r.width, h = odd ? r.width : r.height;
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
  } else {
    ctx.textAlign = 'center'; ctx.fillStyle = '#2f6526'; ctx.font = '800 52px Pretendard, sans-serif';
    ctx.fillText('함께라서 좋은 오늘', 540, 280);
    const h = PHOTO_BOX.width * assets.hero.naturalHeight / assets.hero.naturalWidth;
    ctx.drawImage(assets.hero, PHOTO_BOX.x, 360, PHOTO_BOX.width, h);
    ctx.font = '400 30px Pretendard, sans-serif'; ctx.fillStyle = '#6b6a5c';
    ctx.fillText('오리거리에서 남기는 작은 추억', 540, 928);
  }
  ctx.restore();
  if (s.stamp !== 'none') {
    const stampHeight = 250, stampWidth = stampHeight * assets.omi.naturalWidth / assets.omi.naturalHeight;
    const x = s.stamp === 'left' ? 66 : WIDTH - 66 - stampWidth;
    ctx.drawImage(assets.omi, x, PHOTO_BOX.y + PHOTO_BOX.height - 230, stampWidth, stampHeight);
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#2a2a22';
  let fontSize = 48;
  const caption = s.caption.trim() || '오늘도 함께여서 좋아요';
  do { ctx.font = `750 ${fontSize--}px Pretendard, sans-serif`; } while (ctx.measureText(caption).width > 900 && fontSize > 25);
  ctx.fillText(caption, WIDTH / 2, 1120);
  if (s.frame === 'letter') {
    ctx.strokeStyle = '#d5dfc7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, 1150); ctx.lineTo(930, 1150); ctx.stroke();
  }
  ctx.fillStyle = '#6b6a5c'; ctx.font = '400 27px Pretendard, sans-serif';
  if (s.companion.trim()) ctx.fillText(s.companion.trim(), WIDTH / 2, 1190);
  ctx.fillStyle = theme.ink; ctx.font = '500 28px Pretendard, sans-serif';
  ctx.fillText(displayDate(s.date), WIDTH / 2, 1284);
  return canvas;
}

async function loadAsset(src) {
  const image = new Image(); image.src = src; await image.decode(); return image;
}

async function decodePhoto(file) {
  let source, url;
  try {
    if ('createImageBitmap' in window) {
      try { source = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* Native image decoding below also supports browser-specific photo formats. */ }
    }
    if (!source) {
      url = URL.createObjectURL(file);
      source = await loadAsset(url);
    }
    const w = source.width || source.naturalWidth, h = source.height || source.naturalHeight;
    if (!w || !h || w > 20000 || h > 20000) throw new Error('dimensions');
    const scale = Math.min(1, 2400 / Math.max(w, h));
    const normalized = document.createElement('canvas');
    normalized.width = Math.max(1, Math.round(w * scale)); normalized.height = Math.max(1, Math.round(h * scale));
    normalized.getContext('2d').drawImage(source, 0, 0, normalized.width, normalized.height);
    return normalized;
  } finally {
    source?.close?.();
    if (url) URL.revokeObjectURL(url);
  }
}

async function importPhoto(file) {
  if (!file || saving || !assets) return;
  const token = ++loadToken;
  clearFeedback();
  if (file.size > 25 * 1024 * 1024 || /\.svgz?$/i.test(file.name) || file.type === 'image/svg+xml' || (file.type && !file.type.startsWith('image/'))) {
    $('photo-error').textContent = file.size > 25 * 1024 * 1024 ? '사진이 조금 커요. 25MB보다 작은 사진을 골라주세요.' : '사진 파일을 골라주세요. JPG·PNG 사진으로 다시 시도할 수 있어요.';
    $('photo-error').hidden = false; $('photo-file').value = ''; return;
  }
  loading = true; syncControls(); $('studio-status').textContent = '사진을 불러오고 있어요. 잠시만 기다려주세요.';
  try {
    const decoded = await decodePhoto(file);
    if (token !== loadToken) return;
    photo = decoded;
    state = updateStudio(state, { type: 'start', photo: true });
    clearFeedback();
  } catch {
    if (token !== loadToken) return;
    $('photo-error').textContent = '이 사진을 열지 못했어요. JPG·PNG 사진을 골라 다시 시도해주세요.';
    $('photo-error').hidden = false;
    $('studio-status').textContent = '';
  } finally {
    if (token === loadToken) {
      loading = false; $('photo-file').value = ''; syncControls(); scheduleDraw();
      if (state.hasPhoto) $('studio-title').focus({ preventScroll: true });
    }
  }
}

async function saveCard() {
  if (busy()) return;
  const snapshot = { ...state }, image = photo;
  saving = true; syncControls(); clearFeedback(); $('studio-status').textContent = '완성한 추억을 이미지로 담고 있어요.';
  try {
    await document.fonts.ready;
    const output = drawCard(document.createElement('canvas'), snapshot, image);
    const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('encoding');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = `오리거리-추억사진-${snapshot.date || '오늘'}.png`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    $('studio-status').textContent = '추억 사진을 내려받았어요. 휴대폰에서는 다운로드 폴더를 확인해주세요.';
  } catch {
    $('studio-status').textContent = '이미지를 저장하지 못했어요. 다시 누르거나 미리보기 화면을 캡처해주세요.';
  } finally { saving = false; syncControls(); }
}

for (const id of ['choose-photo', 'replace-photo']) $(id).addEventListener('click', () => { if (!busy()) $('photo-file').click(); });
$('photo-file').addEventListener('change', e => importPhoto(e.target.files[0]));
$('without-photo').addEventListener('click', () => { if (busy()) return; photo = null; clearFeedback(); dispatch({ type: 'start', photo: false }, true); });
$('use-current').addEventListener('click', () => { if (!busy()) dispatch({ type: 'edit' }, true); });
$('remove-photo').addEventListener('click', () => { if (busy()) return; photo = null; clearFeedback(); dispatch({ type: 'start', photo: false }); });
frameButtons.forEach(button => button.addEventListener('click', () => edit({ type: 'frame', value: button.dataset.frame })));
function updateCaption(e) {
  if (e.isComposing || busy()) return;
  const safe = normalizeCaption(e.target.value);
  clearFeedback(); dispatch({ type: 'caption', value: safe });
}
$('photo-caption').addEventListener('input', updateCaption);
$('photo-caption').addEventListener('compositionend', updateCaption);
function updateCompanion(e) {
  if (e.isComposing || busy()) return;
  clearFeedback(); dispatch({ type: 'companion', value: e.target.value });
}
$('photo-companion').addEventListener('input', updateCompanion);
$('photo-companion').addEventListener('compositionend', updateCompanion);
$('photo-date').addEventListener('input', e => {
  if (busy() || !e.target.validity.valid) return;
  clearFeedback();
  state = updateStudio(state, { type: 'date', value: e.target.value });
  scheduleDraw();
});
$('stamp-position').addEventListener('change', e => edit({ type: 'stamp', value: e.target.value }));
$('photo-fit').addEventListener('change', e => edit({ type: 'fit', value: e.target.value }));
$('photo-zoom').addEventListener('input', e => edit({ type: 'zoom', value: Number(e.target.value) / 100 }));
for (const [id, axis] of [['photo-x', 'x'], ['photo-y', 'y']]) $(id).addEventListener('input', e => edit({ type: 'pan', [axis]: Number(e.target.value) / 100 }));
$('rotate-photo').addEventListener('click', () => edit({ type: 'rotate' }));
$('center-photo').addEventListener('click', () => edit({ type: 'center' }));
$('studio-next').addEventListener('click', () => {
  if (busy()) return;
  if (state.stage === 2) { saveCard(); return; }
  if (!$('photo-date').checkValidity()) {
    $('studio-status').textContent = '날짜는 1900~2100년 사이로 입력하거나 비워주세요.';
    $('photo-date').reportValidity();
    return;
  }
  clearFeedback(); dispatch({ type: 'finish' }, true);
});
$('studio-back').addEventListener('click', () => { if (!busy()) { clearFeedback(); dispatch({ type: 'back' }, true); } });
$('reset-studio').addEventListener('click', () => { if (!busy()) $('studio-reset-dialog').showModal(); });
$('reset-cancel').addEventListener('click', () => $('studio-reset-dialog').close());
$('reset-confirm').addEventListener('click', () => {
  if (busy()) return;
  loadToken++; photo = null; drag = null;
  $('studio-reset-dialog').close(); $('crop-controls').open = false; $('photo-date').value = today;
  clearFeedback(); dispatch({ type: 'reset', today }, true);
});

preview.addEventListener('pointerdown', e => {
  if (!state.hasPhoto || state.stage !== 1 || busy() || e.button !== 0) return;
  const bounds = preview.getBoundingClientRect();
  const x = (e.clientX - bounds.left) * WIDTH / bounds.width, y = (e.clientY - bounds.top) * HEIGHT / bounds.height;
  if (x < PHOTO_BOX.x || x > PHOTO_BOX.x + PHOTO_BOX.width || y < PHOTO_BOX.y || y > PHOTO_BOX.y + PHOTO_BOX.height) return;
  drag = { x: e.clientX, y: e.clientY, panX: state.panX, panY: state.panY, bounds, rect: geometry(state, photo) };
  preview.setPointerCapture(e.pointerId);
});
preview.addEventListener('pointermove', e => {
  if (!drag || busy() || state.stage !== 1 || !photo) return;
  const overflowX = Math.abs(drag.rect.width - PHOTO_BOX.width), overflowY = Math.abs(drag.rect.height - PHOTO_BOX.height);
  const scale = WIDTH / drag.bounds.width;
  dispatch({ type: 'pan', x: overflowX > .01 ? drag.panX + (e.clientX - drag.x) * scale * 2 / overflowX : 0, y: overflowY > .01 ? drag.panY + (e.clientY - drag.y) * scale * 2 / overflowY : 0 });
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) preview.addEventListener(event, () => { drag = null; });
document.addEventListener('click', e => { const menu = document.querySelector('.site-menu'); if (!menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.site-menu').open = false; });

syncControls();
try {
  const [logo, hero, omi] = await Promise.all(['logo.png', 'hero-art.png', 'family-omi.png'].map(file => loadAsset(`images/${file}`)));
  assets = { logo, hero, omi }; $('studio-status').textContent = ''; syncControls(); scheduleDraw();
  document.fonts.ready.then(scheduleDraw);
} catch {
  $('photo-error').textContent = '사진관 그림을 불러오지 못했어요. 페이지를 새로고침해서 다시 열어주세요.';
  $('photo-error').hidden = false; $('studio-status').textContent = '';
}
