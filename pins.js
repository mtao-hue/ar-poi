let points = [], couche;
const avantPins = renderPois;
renderPois = (elements, lat0, lon0, cat) => {
  avantPins(elements, lat0, lon0, cat);
  points = elements.map(e => ({ lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, nom: e.tags?.name || cat.label }))
    .filter(p => p.lat !== undefined);
};
setInterval(() => {
  if (!window.minimap) return;
  couche = couche || L.layerGroup().addTo(window.minimap);
  couche.clearLayers();
  for (const p of points) { if (cible && (cible.lat !== p.lat || cible.lon !== p.lon)) continue;
    const choisi = cible && cible.lat === p.lat && cible.lon === p.lon;
    const texteBulle = document.createElement('span');
    texteBulle.textContent = p.nom;
    L.circleMarker([p.lat, p.lon], { radius: choisi ? 9 : 5, color: choisi ? 'red' : 'orange', fillOpacity: 0.9 })
      .bindTooltip(texteBulle, { permanent: !!choisi }).addTo(couche);
  }
}, 1000);
