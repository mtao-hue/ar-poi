const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const js = document.createElement('script');
js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
js.onload = () => {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;bottom:80px;width:220px;height:220px;z-index:998;border-radius:8px';
  document.body.appendChild(box);
  let map, me;
  navigator.geolocation.watchPosition(p => {
    const here = [p.coords.latitude, p.coords.longitude];
    if (!map) {
      map = L.map(box).setView(here, 15); window.minimap = map;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        { attribution: '© OpenStreetMap' }).addTo(map);
      me = L.circleMarker(here, { radius: 7 }).addTo(map);
    }
    me.setLatLng(here);
    map.panTo(here);
  }, e => alert('GPS : ' + e.message), { enableHighAccuracy: true });
};
document.head.append(css, js);
