import { eras, stories, createJourney, updateJourney, nextUnread, visitedEras } from './time-travel-state.mjs';

const $ = id => document.getElementById(id);
const tabs = [...document.querySelectorAll('[data-era]')];
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const imageCache = new Map();
let state = createJourney();
let saving = false;
let ticketRequest = 0;
const storyDialog = $('story-dialog');
const recordDialog = $('record-dialog');

function text(id, value) { if ($(id).textContent !== value) $(id).textContent = value; }

function render() {
  const era = eras[state.era];
  tabs.forEach((button, i) => {
    button.setAttribute('aria-selected', String(i === state.era));
    button.tabIndex = i === state.era ? 0 : -1;
  });
  $('time-scene').setAttribute('aria-labelledby', `era-${state.era}`);
  text('era-label', era.label); text('era-title', era.title); text('era-intro', era.intro);
  const image = $('scene-image');
  if (image.getAttribute('src') !== era.image) { $('scene-error').hidden = true; image.src = era.image; }
  image.alt = era.alt;
  document.querySelector('.scene-art').classList.toggle('is-today', state.era === 2);
  era.storyIds.forEach((id, index) => {
    const story = stories.find(s => s.id === id), read = state.found.includes(id);
    const marker = $(`hotspot-${index}`);
    marker.style.left = `${story.x}%`; marker.style.top = `${story.y}%`;
    for (const button of document.querySelectorAll(`[data-story-index="${index}"]`)) {
      button.dataset.read = String(read);
      button.setAttribute('aria-label', `${index + 1}. ${story.label}${read ? ', 읽은 이야기' : ', 이야기 열기'}`);
    }
    text(`story-label-${index}`, story.label);
    text(`story-read-${index}`, read ? '읽었어요' : '열어보기');
  });
  $('previous-era').disabled = state.era === 0;
  text('next-era', state.era === 2 ? '여행 기록 남기기' : '다음 시대로');
  text('discovery-count', `${state.found.length} / ${stories.length}`);
  $('discovery-progress').value = state.found.length;
  text('open-record', state.found.length === stories.length ? '함께한 시간여행 기록 남기기' : '우리의 여행 기록 남기기');
}

function selectEra(index, focusTab = false) {
  if (saving) return;
  state = updateJourney(state, { type: 'era', value: index });
  render();
  if (focusTab) tabs[state.era].focus();
}

function openStory(id) {
  if (saving || !stories.some(s => s.id === id)) return;
  state = updateJourney(state, { type: 'open', id }); render();
  const story = stories.find(s => s.id === id);
  text('story-era', eras[story.era].label); text('story-title', story.title); text('story-fact', story.fact); text('story-question', story.question);
  text('next-story', nextUnread(state) ? '다음 이야기' : '우리의 여행 기록 남기기');
  if (!storyDialog.open) storyDialog.showModal();
  $('story-title').focus({ preventScroll: true });
  storyDialog.scrollTop = 0;
}

function closeStory() { if (storyDialog.open) storyDialog.close(); }
storyDialog.addEventListener('close', () => { state = updateJourney(state, { type: 'close' }); render(); });
document.querySelectorAll('[data-close-story]').forEach(button => button.addEventListener('click', closeStory));
document.querySelectorAll('[data-story-index]').forEach(button => button.addEventListener('click', () => openStory(eras[state.era].storyIds[Number(button.dataset.storyIndex)])));
tabs.forEach(button => {
  button.addEventListener('click', () => selectEra(Number(button.dataset.era)));
  button.addEventListener('keydown', e => {
    let target;
    if (e.key === 'ArrowRight') target = (state.era + 1) % eras.length;
    if (e.key === 'ArrowLeft') target = (state.era + eras.length - 1) % eras.length;
    if (e.key === 'Home') target = 0;
    if (e.key === 'End') target = eras.length - 1;
    if (target === undefined) return;
    e.preventDefault(); selectEra(target, true);
  });
});
$('previous-era').addEventListener('click', () => selectEra(state.era - 1));
$('next-era').addEventListener('click', () => state.era === 2 ? openRecord() : selectEra(state.era + 1));
$('next-story').addEventListener('click', () => { const next = nextUnread(state); if (next) openStory(next); else openRecord(); });
$('scene-image').addEventListener('error', () => { $('scene-error').hidden = false; });
$('scene-image').addEventListener('load', () => { $('scene-error').hidden = true; });

function getImage(src) {
  if (!imageCache.has(src)) {
    const promise = new Promise((resolve, reject) => { const image = new Image(); image.src = src; image.decode().then(() => resolve(image), reject); });
    imageCache.set(src, promise);
    promise.catch(() => { if (imageCache.get(src) === promise) imageCache.delete(src); });
  }
  return imageCache.get(src);
}

function wrapLines(ctx, message, width) {
  const lines = []; let current = '';
  for (const character of Array.from(message)) {
    if (current && ctx.measureText(current + character).width > width) { lines.push(current); current = character; }
    else current += character;
  }
  if (current) lines.push(current);
  return lines;
}

function drawTicket(canvas, snapshot, image, logo) {
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#faf6ea'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#cbd9b7'; ctx.lineWidth = 2; ctx.strokeRect(24, 24, 1032, 1302);
  ctx.drawImage(logo, 65, 55, 36, 48);
  ctx.textAlign = 'left'; ctx.fillStyle = '#2f6526'; ctx.font = '700 35px Pretendard, sans-serif'; ctx.fillText('오리탕 거리', 120, 91);
  ctx.textAlign = 'center'; ctx.fillStyle = '#2a2a22'; ctx.font = '800 63px Pretendard, sans-serif'; ctx.fillText('그때 그 오리거리', 540, 190);
  ctx.fillStyle = '#2f6526'; ctx.font = '500 30px Pretendard, sans-serif'; ctx.fillText('우리의 시간여행 기록', 540, 244);
  ctx.fillStyle = '#f3efdf'; ctx.fillRect(60, 280, 960, 590);
  const scale = Math.min(960 / image.naturalWidth, 590 / image.naturalHeight);
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
  ctx.drawImage(image, 60 + (960 - w) / 2, 280 + (590 - h) / 2, w, h);
  ctx.fillStyle = '#6b6a5c'; ctx.font = '400 28px Pretendard, sans-serif'; ctx.fillText('시대 분위기를 상상한 그림 · 기록 사진 아님', 540, 918);
  const visited = visitedEras(snapshot);
  ctx.fillStyle = '#2f6526'; ctx.font = '700 35px Pretendard, sans-serif';
  ctx.fillText(`발견한 이야기 ${snapshot.found.length} / ${stories.length}`, 540, 985);
  ctx.font = '400 27px Pretendard, sans-serif';
  ctx.fillText(visited.length ? `이야기를 나눈 시대: ${visited.join(' · ')}` : '이제 시작하는 골목 여행', 540, 1033);
  ctx.fillStyle = '#2a2a22'; ctx.font = '700 39px Pretendard, sans-serif';
  const message = snapshot.memo.trim() || '다음에도 함께, 한 그릇의 추억을 나눠요.';
  const lines = wrapLines(ctx, message, 880);
  lines.forEach((line, i) => ctx.fillText(line, 540, 1123 + i * 51));
  ctx.fillStyle = '#6b6a5c'; ctx.font = '400 28px Pretendard, sans-serif'; ctx.fillText(today.replaceAll('-', '. '), 540, 1276);
  return canvas;
}

function renderRecordControls() {
  $('family-memo').value = state.memo;
  text('memo-count', `${Array.from(state.memo).length} / 40`);
  const n = state.found.length;
  text('record-summary', n === stories.length ? '세 시대의 이야기를 모두 살펴봤어요.' : n ? `${n}개의 이야기를 발견했어요. 이 화면에서 계속 둘러볼 수 있어요.` : '첫 장면의 느낌부터 기록으로 남겨도 좋아요.');
  for (const control of recordDialog.querySelectorAll('button, input')) control.disabled = saving;
  text('save-ticket', saving ? '여행 기록을 담고 있어요…' : '여행 기록 이미지 저장');
  $('journey-ticket').setAttribute('aria-label', `시간여행 기록: 발견한 이야기 ${n}개, ${state.memo || '직접 적은 한마디 없음'}`);
}

async function refreshTicket() {
  const request = ++ticketRequest, snapshot = { ...state, found: [...state.found] };
  try {
    const [image, logo] = await Promise.all([getImage(eras[snapshot.era].image), getImage('images/logo.png')]);
    await document.fonts.ready;
    if (request !== ticketRequest || !recordDialog.open) return;
    drawTicket($('journey-ticket'), snapshot, image, logo);
  } catch {
    if (request === ticketRequest && recordDialog.open) text('record-status', '그림을 불러오지 못했어요. 잠시 후 다시 저장해보세요.');
  }
}

function openRecord() {
  if (saving) return;
  closeStory(); state = updateJourney(state, { type: 'record' }); renderRecordControls(); text('record-status', '');
  if (!recordDialog.open) recordDialog.showModal();
  $('record-title').focus({ preventScroll: true }); recordDialog.scrollTop = 0; refreshTicket();
}

function closeRecord() { if (!saving && recordDialog.open) recordDialog.close(); }
recordDialog.addEventListener('cancel', e => { if (saving) e.preventDefault(); });
recordDialog.addEventListener('close', () => { ticketRequest++; state = updateJourney(state, { type: 'closeRecord' }); $('open-record').focus({ preventScroll: true }); });
$('open-record').addEventListener('click', openRecord);
$('close-record').addEventListener('click', closeRecord);
$('continue-travel').addEventListener('click', closeRecord);
function updateMemo(e) {
  if (saving || e.isComposing) return;
  state = updateJourney(state, { type: 'memo', value: e.target.value });
  renderRecordControls(); text('record-status', ''); refreshTicket();
}
$('family-memo').addEventListener('input', updateMemo);
$('family-memo').addEventListener('compositionend', updateMemo);
$('save-ticket').addEventListener('click', async () => {
  if (saving) return;
  const snapshot = { ...state, found: [...state.found] };
  saving = true; renderRecordControls(); text('record-status', '오늘의 이야기를 이미지로 담고 있어요.');
  try {
    const [image, logo] = await Promise.all([getImage(eras[snapshot.era].image), getImage('images/logo.png')]);
    await document.fonts.ready;
    const output = drawTicket(document.createElement('canvas'), snapshot, image, logo);
    const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('encoding');
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = `오리거리-시간여행-${today}.png`; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    text('record-status', '여행 기록을 내려받았어요. 휴대폰에서는 다운로드 폴더를 확인해주세요.');
  } catch { text('record-status', '이미지를 저장하지 못했어요. 다시 누르거나 미리보기를 캡처해주세요.'); }
  finally { saving = false; renderRecordControls(); }
});
$('journey-reset').addEventListener('click', () => { if (!saving) $('travel-reset-dialog').showModal(); });
$('cancel-reset').addEventListener('click', () => $('travel-reset-dialog').close());
$('confirm-reset').addEventListener('click', () => {
  if (saving) return;
  ticketRequest++; state = updateJourney(state, { type: 'reset' });
  $('travel-reset-dialog').close(); render(); tabs[0].focus();
});
document.addEventListener('click', e => { const menu = document.querySelector('.site-menu'); if (!menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.site-menu').open = false; });
render();
