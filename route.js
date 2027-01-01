const rayon = document.createElement('select');
for (const m of [500, 1000, 2000, 5000]) rayon.add(new Option('Rayon ' + m / 1000 + ' km', m));
rayon.value = RADIUS_M;
rayon.style.cssText = 'position:fixed;right:8px;bottom:80px;z-index:999;padding:8px;border-radius:8px';
rayon.onchange = () => {
  RADIUS_M = Number(rayon.value);
  if (lastCoords) fetchPois(lastCoords.latitude, lastCoords.longitude);
};
document.body.appendChild(rayon);

const cadre = document.createElement('div');
cadre.style.cssText = 'background:rgba(0,0,0,.75);border-radius:8px;padding:6px;margin-top:4px';
cadre.innerHTML = '<div style="font-size:20px"></div><a href="https://www.openstreetmap.org/fixthemap" target="_blank" style="color:#8cf;font-size:11px">© OpenStreetMap, OSRM/FOSSGIS · corriger la carte</a>';
guide.appendChild(cadre);
const dire = cadre.firstChild;
let suivi = null, trace = null, virages = [], ligne = null, dernier = 0, vise = -1, occupe = false;

const proche = (a, o) => trace.reduce((best, p, i) => distM(a, o, ...p) < distM(a, o, ...trace[best]) ? i : best, 0);

function viser(c, [lat, lon]) {
  const el = document.createElement('a-entity');
  el.setAttribute('gps-entity-place', `latitude: ${lat}; longitude: ${lon}`);
  document.querySelector('a-scene').appendChild(el);
  c.el.remove();
  c.el = el;
}

async function calculer(c) {
  occupe = true;
  dernier = Date.now();
  dire.textContent = 'Calcul du trajet…';
  try {
    const r = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${lastCoords.longitude},${lastCoords.latitude};${c.lon},${c.lat}?overview=full&geometries=geojson&steps=true`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const route = (await r.json()).routes[0];
    if (c !== cible) return;
    const pts = route.geometry.coordinates.map(([o, a]) => [a, o]);
    trace = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [a, o] = pts[i - 1], [b, p] = pts[i];
      const n = Math.max(1, Math.ceil(distM(a, o, b, p) / 5));
      for (let k = 1; k <= n; k++) trace.push([a + (b - a) * k / n, o + (p - o) * k / n]);
    }
    virages = route.legs[0].steps.slice(1).map(s => ({ i: proche(s.maneuver.location[1], s.maneuver.location[0]), sens: s.maneuver.modifier, type: s.maneuver.type }));
    ligne?.remove();
    ligne = window.minimap ? L.polyline(trace, { color: 'blue', weight: 4 }).addTo(window.minimap) : null;
    vise = -1;
  } catch (e) {
    dire.textContent = 'Trajet indisponible : ' + e.message;
  } finally {
    occupe = false;
  }
}

setInterval(() => {
  if (cible !== suivi) {
    suivi = cible; trace = null; dernier = 0; dire.textContent = '';
    ligne?.remove(); ligne = null;
  }
  if (!cible || !lastCoords || occupe) return;
  const attente = Date.now() - dernier < 15000;
  if (!trace) { if (!attente) calculer(cible); return; }
  const { latitude: a, longitude: o } = lastCoords;
  if (distM(a, o, cible.lat, cible.lon) < 15) { dire.textContent = '🏁 Tu es arrivé'; return; }
  const i = proche(a, o);
  if (distM(a, o, ...trace[i]) > 40 && !attente) { calculer(cible); return; }
  const j = Math.min(i + 4, trace.length - 1);
  if (j !== vise) {
    vise = j;
    viser(cible, j === trace.length - 1 ? [cible.lat, cible.lon] : trace[j]);
  }
  const v = virages.find(x => x.i > i);
  if (!v) { dire.textContent = 'Destination toute proche'; return; }
  const texte = v.type === 'arrive' ? '🏁 Destination'
    : v.sens?.includes('left') ? '↰ Tourne à gauche'
    : v.sens?.includes('right') ? '↱ Tourne à droite'
    : v.sens === 'uturn' ? '↶ Fais demi-tour' : '↑ Continue tout droit';
  dire.textContent = texte + ' dans ' + distM(a, o, ...trace[v.i]) + ' m';
}, 1000);
setInterval(() => {
  pois.object3D.visible = !cible;
  fleches.forEach(f => f.style.visibility = cible ? 'hidden' : '');
}, 300);
