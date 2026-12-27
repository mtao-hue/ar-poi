const fleches = ['left', 'right'].map(cote => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;top:45%;${cote}:8px;z-index:999;padding:10px;border-radius:8px;background:rgba(0,0,0,.7);color:#fff;font-size:24px;display:none`;
  document.body.appendChild(d);
  return d;
});
setInterval(() => {
  const el = document.querySelector('[camera]');
  const cam = el && el.getObject3D('camera');
  if (!cam) return;
  const demi = Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
  let g = 0, d = 0;
  for (const poi of document.getElementById('pois').children) {
    const p = poi.object3D.getWorldPosition(new THREE.Vector3());
    cam.worldToLocal(p);
    if (p.z < 0 && Math.abs(p.x / p.z) < demi) continue;
    if (p.x < 0) g++; else d++;
  }
  [g, d].forEach((n, i) => {
    fleches[i].style.display = n ? 'block' : 'none';
    fleches[i].textContent = i ? n + ' ▶' : '◀ ' + n;
  });
}, 300);
