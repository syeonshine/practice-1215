export const frames = Object.freeze({
  omi: { name: '오미 한 컷', background: '#faf6ea', paper: '#ffffff', ink: '#2f6526', line: '#e7e1cd' },
  green: { name: '초록 추억', background: '#3d7a2e', paper: '#faf6ea', ink: '#ffffff', line: '#6c9c5c' },
  garden: { name: '미나리 정원', background: '#e6eddd', paper: '#fffef8', ink: '#315c33', line: '#839e68' },
  retro: { name: '복고 우표', background: '#735040', paper: '#fff5df', ink: '#fff0d3', line: '#b78b66' },
  picnic: { name: '소풍 체크', background: '#f8e5dc', paper: '#fffdf8', ink: '#874c3c', line: '#d9aa98' },
  letter: { name: '마음 한 줄', background: '#f3efdf', paper: '#fffdf7', ink: '#2f6526', line: '#cbd9b7' }
});
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const normalizeCaption = value => Array.from(String(value).replace(/[\r\n\t]+/g, ' ')).slice(0, 28).join('');
export function displayDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2100 || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return '';
  return value.replaceAll('-', '. ');
}
export const createStudio = (today = '') => ({ stage: 0, hasPhoto: false, frame: 'omi', caption: '오늘도 함께여서 좋아요', companion: '우리 가족, 오늘의 한 장', date: today, stamp: 'right', fit: 'contain', zoom: 1, panX: 0, panY: 0, rotation: 0 });
export function updateStudio(state, action) {
  switch (action.type) {
    case 'start': return { ...state, stage: 1, hasPhoto: Boolean(action.photo), fit: 'contain', zoom: 1, panX: 0, panY: 0, rotation: 0 };
    case 'finish': return state.stage === 1 ? { ...state, stage: 2 } : state;
    case 'edit': return { ...state, stage: 1 };
    case 'back': return { ...state, stage: Math.max(0, state.stage - 1) };
    case 'reset': return createStudio(action.today);
    case 'frame': return Object.hasOwn(frames, action.value) ? { ...state, frame: action.value } : state;
    case 'caption': return { ...state, caption: normalizeCaption(action.value) };
    case 'companion': return { ...state, companion: normalizeCaption(action.value) };
    case 'date': return action.value === '' || displayDate(action.value) ? { ...state, date: action.value } : state;
    case 'stamp': return ['left', 'right', 'none'].includes(action.value) ? { ...state, stamp: action.value } : state;
    case 'fit': return ['contain', 'cover'].includes(action.value) ? { ...state, fit: action.value, zoom: 1, panX: 0, panY: 0 } : state;
    case 'zoom': return Number.isFinite(action.value) ? { ...state, zoom: clamp(action.value, 1, 3) } : state;
    case 'pan': return { ...state,
      panX: Number.isFinite(action.x) ? clamp(action.x, -1, 1) : state.panX,
      panY: Number.isFinite(action.y) ? clamp(action.y, -1, 1) : state.panY };
    case 'rotate': return { ...state, rotation: (state.rotation + 1) % 4, panX: 0, panY: 0 };
    case 'center': return { ...state, zoom: 1, panX: 0, panY: 0 };
    default: return state;
  }
}
export function photoRect(width, height, box, zoom = 1, panX = 0, panY = 0, fit = 'cover') {
  if (!(width > 0 && height > 0 && box.width > 0 && box.height > 0)) throw new RangeError('Invalid image dimensions');
  const base = fit === 'contain' ? Math.min(box.width / width, box.height / height) : Math.max(box.width / width, box.height / height);
  const scale = base * clamp(Number.isFinite(zoom) ? zoom : 1, 1, 3);
  const w = width * scale, h = height * scale;
  return {
    x: box.x + (box.width - w) / 2 + clamp(Number.isFinite(panX) ? panX : 0, -1, 1) * Math.abs(w - box.width) / 2,
    y: box.y + (box.height - h) / 2 + clamp(Number.isFinite(panY) ? panY : 0, -1, 1) * Math.abs(h - box.height) / 2,
    width: w, height: h
  };
}
