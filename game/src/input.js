export function setupInput(canvas, state, handlers) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / 64);
    const y = Math.floor((e.clientY - rect.top) / 64);
    if (x >= 0 && x < state.map.width && y >= 0 && y < state.map.height) {
      handlers.onHover(x, y);
    }
  });

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / 64);
    const y = Math.floor((e.clientY - rect.top) / 64);
    handlers.onClick(x, y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'e' || e.key === 'E') handlers.onEndTurn();
    if (e.key === 'Escape') handlers.onCancel();
    if (e.key === 'm' || e.key === 'M') handlers.onMute();
  });
}
