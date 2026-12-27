const box = document.createElement('input');
box.type = 'search';
box.placeholder = 'Que cherches-tu ?';
box.style.cssText = 'position:fixed;top:10px;left:10%;width:80%;padding:10px;z-index:999;border-radius:8px;border:0';
document.body.appendChild(box);
const mots = { boulangerie: 'bakery', 'supermarché': 'supermarket|convenience', 'fast food': 'fast_food', 'café': 'cafe', pharmacie: 'pharmacy', banque: 'bank' };
const parMenu = fetchPois;
let texte = '';
fetchPois = async (lat, lon) => {
  if (!texte) return setStatus('Tape ta recherche en haut');
  window.fetchedAt = { latitude: lat, longitude: lon };
  const demande = texte;
  const mot = mots[demande] || demande;
  const q = `[out:json][timeout:25];nwr(around:${RADIUS_M},${lat},${lon})[~"^(name|brand|shop|amenity|cuisine|leisure|tourism|office|craft)$"~"${mot}",i];out center 100;`;
  setStatus('Recherche ' + demande + '…');
  for (const url of ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
    try {
      const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: q }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (demande === texte) renderPois(d.elements, lat, lon, { icon: '🔎', label: demande });
      return;
    } catch (e) { setStatus('Erreur : ' + e.message); }
  }
};
box.addEventListener('change', () => {
  texte = box.value.toLowerCase().replace(/[^\p{L}\p{N} _'-]/gu, '').trim();
  clearPois();
  if (lastCoords) fetchPois(lastCoords.latitude, lastCoords.longitude);
  else setStatus('En attente du GPS…');
});
selectorEl.addEventListener('change', () => { texte = ''; box.value = ''; }, true);
selectorEl.style.display = 'none';
