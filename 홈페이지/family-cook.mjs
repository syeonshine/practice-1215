import { amounts, createRecipe, updateRecipe, recipeTitle } from './family-cook-state.mjs?v=ingredients-20261202';
import {drawSoup} from './family-soup-art.mjs';
import {rainIngredients} from './ingredient-rain.mjs';

const $ = id => document.getElementById(id);
let state = createRecipe();
let adding = false;
let saving = false;
let dragAngle = null;
let lastPointer = null;
const art = $('cooking-art');
const amountButtons = [...document.querySelectorAll('[data-amount]')];
const stages = [
  ['01 · 우리 가족 취향부터', '들깨는 얼마나 넣을까요?', '고소하게, 담백하게. 우리 가족의 맛을 골라요.'],
  ['02 · 초록빛 맛 더하기', '미나리는 이만큼 어때요?', '향긋한 미나리로 우리 가족의 취향을 더해요.'],
  ['03 · 번갈아 저어볼까요?', '함께 저으면 더 맛있어요', '국자를 천천히 움직이듯 냄비를 저어주세요.'],
  ['우리 가족의 한 냄비', '우리 가족 오리탕 완성!', '기다리는 동안, 함께 만든 작은 추억이에요.']
];

function dispatch(action, focus = false) {
  state = updateRecipe(state, action);
  render();
  if (focus) $('stage-title').focus({ preventScroll: true });
}

function render() {
  const [kicker, title, description] = stages[state.stage];
  $('stage-kicker').textContent = kicker;
  $('stage-title').textContent = state.stage === 3 ? `${state.name.trim() || '우리 가족'} 오리탕 완성!` : title;
  $('stage-description').textContent = description;
  document.querySelectorAll('[data-step]').forEach((el, i) => {
    const current = Math.min(state.stage, 2);
    if (i === current) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    el.classList.toggle('done', i < current || state.stage === 3);
  });
  const choosing = state.stage < 2;
  const finished = state.stage === 3;
  const key = state.stage === 0 ? 'perilla' : 'minari';
  $('amount-controls').hidden = !choosing;
  $('stir-controls').hidden = state.stage !== 2;
  $('result-controls').hidden = !finished;
  $('role-guide').hidden = finished;
  document.querySelector('.experience').classList.toggle('is-stirring', state.stage === 2);
  document.querySelector('.experience').classList.toggle('is-finished', finished);
  if (choosing) {
    $('amount').value = state[key];
    $('amount').setAttribute('aria-valuetext', amounts[state[key]]);
    document.querySelector('label[for="amount"]').textContent = `${key === 'perilla' ? '들깨' : '미나리'}의 양`;
    amountButtons.forEach(b => b.setAttribute('aria-pressed', state[key+'Added'] && Number(b.dataset.amount) === state[key] ? 'true' : 'false'));
  }
  $('stir-progress').value = Math.round(state.stir * 100);
  $('stir-percent').textContent = `${Math.round(state.stir * 100)}%`;
  $('stir-button').disabled = state.stir >= 1;
  $('stir-button').textContent = state.stir >= 1 ? '잘 섞였어요!' : '한 번 저어주기';
  $('next').disabled = adding || saving || (choosing && !state[key+'Added']) || (state.stage === 2 && state.stir < 1);
  $('next').textContent = saving ? '한 냄비를 담고 있어요…' : finished ? '우리 가족 오리탕 이미지 저장' : state.stage === 2 ? '우리 가족 오리탕 완성하기' : '좋아, 이만큼 넣자';
  $('back').disabled = adding || saving;
  $('family-name').disabled = saving;
  $('back').hidden = state.stage === 0;
  $('back').textContent = finished ? '다른 취향으로 다시 만들기' : '이전 재료로';
  $('role-guide').querySelector('span').textContent = state.stage === 2 ? '한 명은 젓고, 다른 가족은 옆에서 응원해주세요' : '한 명이 양을 고르면, 다른 가족이 눌러주세요';
  $('perilla-summary').textContent = `들깨 ${amounts[state.perilla]}`;
  $('minari-summary').textContent = `미나리 ${amounts[state.minari]}`;
  $('pause').hidden = finished;
  drawSoup($('soup'),state);
  $('soup').setAttribute('aria-label', `오리탕 냄비 · 들깨 ${state.perillaAdded?amounts[state.perilla]:'넣기 전'} · 미나리 ${state.minariAdded?amounts[state.minari]:'넣기 전'}`);
}

function chooseAmount(value) {
  if (adding) return;
  dispatch({ type: 'amount', value });
  rainIngredients(art, $('soup'), state.stage === 0 ? 'perilla' : 'minari', value);
  $('status').textContent = `${state.stage === 0 ? '들깨' : '미나리'} ${amounts[value]}, 좋아요!`;
}
$('amount').addEventListener('input', e => chooseAmount(Number(e.target.value)));
amountButtons.forEach(b => b.addEventListener('click', () => chooseAmount(Number(b.dataset.amount))));

$('next').addEventListener('click', async () => {
  if (adding || saving || (state.stage < 2 && !state[(state.stage === 0 ? 'perilla' : 'minari')+'Added']) || $('pause-dialog').open || $('restart-dialog').open) return;
  if (state.stage === 3) { await saveImage(); return; }
  if (state.stage === 2) {
    dispatch({ type: 'next' }, true);
    $('family-name').value = state.name;
    $('status').textContent = '';
    return;
  }
  adding = true;
  rainIngredients(art, $('soup'), state.stage === 0 ? 'perilla' : 'minari', state[state.stage === 0 ? 'perilla' : 'minari']);
  $('ingredient-feedback').textContent = `${state.stage === 0 ? '들깨' : '미나리'} ${amounts[state[state.stage === 0 ? 'perilla' : 'minari']]}`;
  art.classList.add('added');
  render();
  await new Promise(resolve => setTimeout(resolve, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000));
  adding = false;
  art.classList.remove('added');
  dispatch({ type: 'next' }, true);
  $('status').textContent = '';
});

$('back').addEventListener('click', () => {
  if (adding || saving) return;
  if (state.stage === 3) { $('restart-dialog').showModal(); return; }
  dispatch({ type: 'back' }, true);
  $('status').textContent = '';
  dragAngle = null;
});

function stir(value) {
  if (state.stage !== 2 || $('pause-dialog').open || state.stir >= 1) return;
  dispatch({ type: 'stir', value });
  art.classList.remove('stirred');
  void art.offsetWidth;
  art.classList.add('stirred');
  if (state.stir >= 1) $('status').textContent = '잘 섞였어요. 이제 우리 가족의 한 냄비를 완성해볼까요?';
}
$('stir-button').addEventListener('click', () => stir(0.25));
art.addEventListener('pointerdown', e => {
  if (state.stage !== 2 || $('pause-dialog').open || e.button !== 0) return;
  const r = art.getBoundingClientRect();
  const center = { x: r.left + r.width * 0.58, y: r.top + r.height * 0.5 };
  lastPointer = center;
  dragAngle = Math.atan2(e.clientY - center.y, e.clientX - center.x);
  art.setPointerCapture(e.pointerId);
});
art.addEventListener('pointermove', e => {
  if (dragAngle === null || !lastPointer || state.stage !== 2 || $('pause-dialog').open) return;
  const dx = e.clientX - lastPointer.x, dy = e.clientY - lastPointer.y;
  if (Math.hypot(dx, dy) < 22) { dragAngle = null; return; }
  const angle = Math.atan2(dy, dx);
  let delta = angle - dragAngle;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  if (Math.abs(delta) < 0.6) stir(Math.abs(delta) / (Math.PI * 2));
  dragAngle = angle;
});
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) art.addEventListener(event, () => { dragAngle = null; lastPointer = null; });
$('pause').addEventListener('click', () => { dragAngle = null; lastPointer = null; $('pause-dialog').showModal(); });
$('resume').addEventListener('click', () => $('pause-dialog').close());
$('restart-cancel').addEventListener('click', () => $('restart-dialog').close());
$('restart-confirm').addEventListener('click', () => {
  $('restart-dialog').close();
  dispatch({ type: 'reset' }, true);
  $('family-name').value = state.name;
  $('status').textContent = '';
});
$('family-name').addEventListener('input', e => dispatch({ type: 'name', value: e.target.value }));

async function loadCanvasImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

async function saveImage() {
  if (saving) return;
  const recipe = { ...state };
  saving = true;
  render();
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const [omi, logo] = await Promise.all(['family-omi.png', 'logo.png'].map(file => loadCanvasImage(`images/${file}`)));
    const soup=document.createElement('canvas');soup.width=1240;soup.height=1008;drawSoup(soup,recipe);
    ctx.fillStyle = '#faf6ea'; ctx.fillRect(0, 0, 1080, 1350);
    ctx.drawImage(logo, 66, 65, 43, 58);
    ctx.fillStyle = '#2f6526'; ctx.font = '700 42px Pretendard, sans-serif'; ctx.fillText('오리탕 거리', 128, 108);
    ctx.textAlign = 'center'; ctx.font = '500 30px Pretendard, sans-serif';
    ctx.fillText('기다리는 동안, 함께 만든 한 그릇', 540, 215);
    const name = `${recipe.name.trim() || '우리 가족'} 오리탕`;
    let fontSize = 64;
    do { ctx.font = `800 ${fontSize--}px Pretendard, sans-serif`; } while (ctx.measureText(name).width > 920 && fontSize > 20);
    ctx.fillStyle = '#2a2a22'; ctx.fillText(name, 540, 315);
    const scale = Math.min(820 / soup.width, 610 / soup.height);
    const w = soup.width * scale, h = soup.height * scale;
    ctx.drawImage(soup, (1080 - w) / 2 + 35, 380 + (610 - h) / 2, w, h);
    ctx.drawImage(omi, 40, 660, 245, 368);
    ctx.fillStyle = '#2f6526'; ctx.font = '700 37px Pretendard, sans-serif'; ctx.fillText(recipeTitle(recipe), 540, 1065);
    ctx.fillStyle = '#6b6a5c'; ctx.font = '400 30px Pretendard, sans-serif'; ctx.fillText('역할을 나누고, 함께 만든 한 그릇.', 540, 1160);
    ctx.fillText('오늘도 함께여서 맛있어요.', 540, 1210);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('image encoding failed');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = '우리-가족-오리탕.png';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    $('status').textContent = '완성 이미지를 내려받았어요. 휴대폰에서는 다운로드 폴더를 확인해주세요.';
  } catch {
    $('status').textContent = '이미지를 저장하지 못했어요. 다시 누르거나 이 화면을 캡처해주세요.';
  } finally {
    saving = false; render();
  }
}

document.addEventListener('click', e => {
  const menu = document.querySelector('.site-menu');
  if (!menu.contains(e.target)) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelector('.site-menu').open = false;
});
render();
