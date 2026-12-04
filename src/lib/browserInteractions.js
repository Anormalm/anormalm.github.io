// Setting a canvas dimension clears its drawing state, including the DPR transform.
export function resizeCanvas(canvas, bounds, pixelRatio = 1) {
  const ratio = Number.isFinite(pixelRatio) && pixelRatio > 0 ? pixelRatio : 1;
  canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
  canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
  canvas.style.width = `${bounds.width}px`;
  canvas.style.height = `${bounds.height}px`;
  canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ratio;
}

export function keepItemVisible(container, item) {
  if (!container || !item) return;
  const list = container.getBoundingClientRect();
  const option = item.getBoundingClientRect();
  if (option.top < list.top) container.scrollTop += option.top - list.top;
  else if (option.bottom > list.bottom) container.scrollTop += option.bottom - list.bottom;
}

export function scrollToPageSection(document, window, hash, behavior = 'auto') {
  let id = hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* Malformed fragments simply miss. */ }
  const target = id && document.getElementById(id);
  if (target) {
    target.scrollIntoView({ block: 'start', behavior });
    return true;
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  return false;
}

export function cursorIsPositioned(cursor, x, y, viewport) {
  if (!cursor?.isConnected || x < 0 || y < 0 || x >= viewport.innerWidth || y >= viewport.innerHeight) return false;
  const bounds = cursor.getBoundingClientRect();
  return Math.abs(bounds.left - x) < 1 && Math.abs(bounds.top - y) < 1;
}
