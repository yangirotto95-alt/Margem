// Inicialização
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gPanel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#244f93"/><stop offset=".55" stop-color="#3f7fd0"/><stop offset="1" stop-color="#7fb8f5"/></linearGradient></defs></svg>');
initMap(); initSky(); renderLayers(); renderSnd(); render(); setTimeout(()=>zoomTo(null),50); requestAnimationFrame(frame);
