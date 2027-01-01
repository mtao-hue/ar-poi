const attendre = setInterval(() => {
  const map = window.minimap;
  if (!map) return;
  clearInterval(attendre);
  const carte = map.getContainer();
  const rond = document.createElement('div');
  rond.style.cssText = 'position:fixed;left:8px;bottom:80px;width:220px;height:220px;overflow:hidden;border-radius:50%;z-index:998;border:2px solid #fff';
  document.body.appendChild(rond);
  rond.appendChild(carte);
  carte.style.cssText += ';position:absolute;left:-50px;top:-50px;bottom:auto;width:320px;height:320px;transition:transform .5s';
  rond.insertAdjacentHTML('beforeend', '<div style="position:absolute;top:2px;width:100%;text-align:center;z-index:1000;color:red">▲</div><div style="position:absolute;bottom:4px;width:100%;text-align:center;z-index:1000;font-size:9px;color:#000">© OpenStreetMap</div>');
  map.attributionControl.remove();
  map.dragging.disable();
  map.invalidateSize();
  let angle = 0;
  navigator.geolocation.watchPosition(({ coords }) => {
    if (coords.heading === null || !(coords.speed > 0.5)) return;
    angle += ((-coords.heading - angle) % 360 + 540) % 360 - 180;
    carte.style.transform = `rotate(${angle}deg)`;
  }, null, { enableHighAccuracy: true });
}, 500);
