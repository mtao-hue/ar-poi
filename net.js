const vraiFetch = window.fetch.bind(window);
window.fetch = async (url, opt) => {
  if (!String(url).includes('/api/interpreter')) return vraiFetch(url, opt);
  const cle = 'poi:' + decodeURIComponent(String(opt.body)).replace(/(\d+\.\d{3})\d+/g, '$1');
  for (const serveur of ['https://overpass-api.de', 'https://maps.mail.ru/osm/tools/overpass', 'https://overpass.private.coffee']) {
    const stop = new AbortController();
    const minuteur = setTimeout(() => stop.abort(), 30000);
    try {
      const r = await vraiFetch(serveur + '/api/interpreter', { ...opt, signal: stop.signal });
      if (!r.ok) continue;
      const texte = await r.text();
      JSON.parse(texte);
      try { localStorage.setItem(cle, texte); } catch (e) {}
      return new Response(texte);
    } catch (e) {
    } finally { clearTimeout(minuteur); }
  }
  const garde = localStorage.getItem(cle);
  if (garde) return new Response(garde);
  throw new Error('serveurs occupés, réessaie dans une minute');
};
