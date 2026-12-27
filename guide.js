const ui = 'position:fixed;top:60px;left:10%;width:80%;z-index:999;color:#fff;text-align:center';
const liste = document.createElement('div');
const guide = document.createElement('div');
liste.style.cssText = guide.style.cssText = ui;
guide.style.display = 'none';
guide.innerHTML = '<div style="font-size:64px">⬆</div><div></div><a target="_blank" style="color:#8cf">Itinéraire à pied</a> <button>✕</button>';
document.body.append(liste, guide);
const [fleche, info, lien, fermer] = guide.children;
let cible = null;
function stop() {
  if (cible) cible.el.remove();
  cible = null;
  guide.style.display = 'none';
  liste.style.display = 'block';
}
fermer.onclick = stop;
const dessiner = renderPois;
renderPois = (elements, lat0, lon0, cat) => {
  dessiner(elements, lat0, lon0, cat);
  liste.textContent = '';
  elements.map(e => {
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    return { lat, lon, nom: e.tags?.name || cat.label, m: distM(lat0, lon0, lat, lon) };
  }).filter(x => x.lat !== undefined).sort((a, b) => a.m - b.m).slice(0, 5).forEach(x => {
    const b = document.createElement('button');
    b.textContent = x.nom + ' · ' + x.m + ' m';
    b.style.cssText = 'display:block;width:100%;margin:2px 0;padding:8px';
    b.onclick = () => {
      stop();
      const el = document.createElement('a-entity');
      el.setAttribute('gps-entity-place', `latitude: ${x.lat}; longitude: ${x.lon}`);
      document.querySelector('a-scene').appendChild(el);
      cible = { ...x, el };
      lien.href = `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}&travelmode=walking`;
      liste.style.display = 'none';
      guide.style.display = 'block';
    };
    liste.appendChild(b);
  });
};
setInterval(() => {
  const cam = document.querySelector('[camera]')?.getObject3D('camera');
  if (!cible || !cam || !cible.el.object3D || !lastCoords) return;
  const vue = cam.getWorldDirection(new THREE.Vector3());
  const d = cible.el.object3D.getWorldPosition(new THREE.Vector3()).sub(cam.getWorldPosition(new THREE.Vector3()));
  const angle = Math.atan2(d.x, -d.z) - Math.atan2(vue.x, -vue.z);
  fleche.style.transform = `rotate(${angle}rad)`;
  info.textContent = cible.nom + ' · ' + distM(lastCoords.latitude, lastCoords.longitude, cible.lat, cible.lon) + ' m';
}, 200);
