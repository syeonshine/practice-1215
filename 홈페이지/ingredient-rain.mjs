// Bounded, disposable decoration. Recipe state stays independent of animation.
export const ingredientCount = (kind, amount) => (kind === 'minari' ? [6, 13, 23] : [18, 36, 60])[amount];
export function rainIngredients(art, soup, kind, amount) {
  art.querySelector('.ingredient-rain')?.remove();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'ingredient-rain'; layer.setAttribute('aria-hidden', 'true');
  const box = art.getBoundingClientRect(), pot = soup.getBoundingClientRect();
  // Canvas is contained in its CSS box; target the broth center in art coordinates.
  const scale = Math.min(pot.width / 620, pot.height / 504);
  const left = pot.left - box.left + (pot.width - 620 * scale) / 2;
  const top = pot.top - box.top + (pot.height - 504 * scale) / 2;
  const startY = Math.max(0, top - 12);
  for (let i = 0; i < ingredientCount(kind, amount); i++) {
    const drop = document.createElement('i'); drop.className = 'ingredient-drop ' + kind;
    const x = 180 + ((i * 73) % 260), y = 215 + ((i * 31) % 65);
    drop.style.cssText = `left:${left + x * scale}px;top:${startY}px;--fall:${Math.max(25, top + y * scale - startY)}px;--delay:${(i % 10) * 25}ms;--drift:${(i % 5 - 2) * 3}px;--spin:${i % 2 ? 110 : -100}deg`;
    layer.append(drop);
  }
  art.append(layer);
  setTimeout(() => layer.remove(), 1000);
}
