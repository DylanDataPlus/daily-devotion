'use strict';

// Browser-local product features. Billing and account syncing require a server integration.
const DailyDevotion = (() => {
  const copy = (es, en) => language() === 'en' ? en : es;
  const priceForMonth = month => Math.max(49, 149 - 10 * (Math.max(1, Math.trunc(month) || 1) - 1));
  const playlist = () => {
    if (!state.playlist || !Array.isArray(state.playlist.songs)) state.playlist = {name:'', songs:[]};
    return state.playlist;
  };
  const safeLink = value => {
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
    catch { return ''; }
  };

  function pricingMarkup() {
    const en = language() === 'en';
    return `<div class="pricing-intro"><span class="eyebrow">${copy('PLAN DE LANZAMIENTO','LAUNCH PLAN')}</span><p>${copy('Más constancia, mejor precio. Empieza en $149 MXN al mes y baja $10 por cada mes consecutivo de suscripción activa.','Consistency earns a better price. Start at MXN $149 per month, then pay MXN $10 less for each uninterrupted subscription month.')}</p></div>
      <div class="pricing-rail" aria-label="${copy('Evolución del precio mensual','Monthly price progression')}">
        ${[1,2,3,4,11].map((month,index) => `<div class="pricing-step ${index===4?'pricing-floor':''}"><small>${index===4?copy('MES 11 EN ADELANTE','MONTH 11 ONWARD'):copy('MES','MONTH')+' '+month}</small><strong>$${priceForMonth(month)}</strong><span>MXN / ${copy('mes','month')}</span></div>`).join('')}
      </div><div class="pricing-reset"><span class="pricing-reset-icon" aria-hidden="true">↺</span><p><strong>${copy('Si se interrumpe un mes, vuelves a empezar.','Miss a month, start again.')}</strong><br>${copy('Al perder una renovación o cancelar, una nueva suscripción reinicia en $149 MXN al mes. El precio mínimo es $49 MXN desde el mes 11 continuo.','If a renewal is missed or you cancel, a new subscription restarts at MXN $149 per month. The minimum is MXN $49 from uninterrupted month 11 onward.')}</p></div>
      <div class="plans-grid"><div class="plan-option"><span class="eyebrow">${copy('GRATIS','FREE')}</span><h3>$0 <small>MXN</small></h3><p>${copy('Acciones, recordatorios e ideas cercanas. Anuncios discretos cuando lancemos.','Actions, reminders and nearby ideas. Light ads when we launch.')}</p></div><div class="plan-option plan-plus"><span class="eyebrow">PLUS</span><h3>${copy('Mes 1','Month 1')} $149 <small>MXN / ${copy('mes','month')}</small></h3><p>${copy('Todo lo anterior, sin anuncios y con descuento por continuidad.','Everything above, no ads, and a loyalty discount.')}</p></div></div>
      <p class="form-note pricing-disclaimer">${copy('Vista previa del plan: todavía no hay pagos ni cargos activos en esta web. Los precios se confirmarán antes del lanzamiento.','Plan preview: payments and charges are not active on this website. Pricing will be confirmed before launch.')}</p><div class="form-actions"><button class="primary" data-action="close">${copy('Entendido','Got it')}</button></div>`;
  }

  function playlistPage() {
    const p = playlist(), songs = p.songs;
    return `<div class="page-heading"><div><div class="date-label">${copy('UN ESPACIO DE USTEDES','A SPACE FOR THE TWO OF YOU')}</div><h1>${copy('Su banda sonora.','Your soundtrack.')}</h1><p>${copy('Canciones para acordarse de momentos, y momentos para crear canciones.','Songs to remember moments, and moments that become songs.')}</p></div></div>
      <section class="playlist-hero"><div class="playlist-hero-copy"><span class="eyebrow">${copy('DOS PERSONAS · UNA HISTORIA','TWO PEOPLE · ONE STORY')}</span><h2>${copy('Ponle música a lo que están construyendo.','Put your story to music.')}</h2><p>${copy('Guarda las canciones que son de ustedes. Compártelas con ella para que también agregue las suyas.','Save the songs that feel like yours. Share the list with her so she can add hers too.')}</p></div><div class="playlist-art" aria-hidden="true"><div class="record record-back"></div><div class="record record-front"><i></i></div><div class="record-wave"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></div></section>
      <div class="playlist-layout"><section class="panel playlist-editor"><div class="playlist-section-head"><div><span class="eyebrow">${copy('LA PLAYLIST DE USTEDES','YOUR SHARED PLAYLIST')}</span><h2>${esc(p.name || copy('Canciones para nosotros','Songs for us'))}</h2></div><span class="playlist-count">${songs.length} ${copy(songs.length===1?'canción':'canciones',songs.length===1?'song':'songs')}</span></div>
        <form id="playlist-name-form" class="playlist-name-form"><label for="playlist-name">${copy('Nombre de la playlist','Playlist name')}</label><div class="playlist-inline"><input id="playlist-name" name="name" maxlength="60" value="${esc(p.name)}" placeholder="${copy('Nuestra historia en canciones','Our story in songs')}"><button class="secondary" type="submit">${copy('Guardar','Save')}</button></div></form>
        <div class="playlist-track-list">${songs.length?songs.map((song,index)=>`<article class="playlist-track"><span class="track-number">${String(index+1).padStart(2,'0')}</span><div><strong data-user-content>${esc(song.title)}</strong><span data-user-content>${esc(song.artist)}</span></div>${song.url?`<a href="${esc(song.url)}" target="_blank" rel="noopener noreferrer" aria-label="${copy('Abrir canción','Open song')}: ${esc(song.title)}">${icon('external')}</a>`:''}<button type="button" data-playlist-action="remove" data-id="${esc(song.id)}" aria-label="${copy('Quitar canción','Remove song')}: ${esc(song.title)}">${icon('trash')}</button></article>`).join(''):`<div class="playlist-empty"><span class="playlist-empty-mark" aria-hidden="true">♫</span><h3>${copy('Empiecen con esa canción.','Start with that song.')}</h3><p>${copy('La que siempre los hace mirarse y sonreír.','The one that always makes you look at each other and smile.')}</p></div>`}</div>
        <button class="text-button playlist-share" type="button" data-playlist-action="share" ${songs.length?'':'disabled'}>${icon('external')} ${copy('Compartir la lista con ella','Share the list with her')}</button></section>
        <aside class="panel playlist-add"><span class="eyebrow">${copy('AGREGA UNA CANCIÓN','ADD A SONG')}</span><h2>${copy('Un recuerdo más.','One more memory.')}</h2><p>${copy('Anota el título y artista. Si tienes un enlace, podrán abrirla en su servicio de música.','Add the title and artist. Include a link if you want to open it in your music service.')}</p><form id="playlist-song-form"><div class="field"><label for="song-title">${copy('Canción','Song')}</label><input id="song-title" name="title" maxlength="100" required placeholder="${copy('Esa que es de ustedes','The one that is yours')}"></div><div class="field"><label for="song-artist">${copy('Artista','Artist')}</label><input id="song-artist" name="artist" maxlength="100" required placeholder="${copy('Quién la canta','Who sings it')}"></div><div class="field"><label for="song-url">${copy('Enlace a la canción (opcional)','Song link (optional)')}</label><input id="song-url" name="url" type="url" maxlength="500" placeholder="https://..."></div><button class="primary" type="submit">${icon('plus')} ${copy('Agregar a nuestra lista','Add to our list')}</button></form><p class="playlist-privacy">${copy('Esta lista se guarda en este navegador. Compartir envía un texto; aún no hay edición simultánea entre cuentas.','This list is stored in this browser. Sharing sends text; live collaboration between accounts is not available yet.')}</p></aside></div>`;
  }

  let audioContext;
  function playSelectionSound() {
    if (state.uiSound === false) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audioContext ||= new Context();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime, osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(620,now); osc.frequency.exponentialRampToValueAtTime(510,now+.055);
      gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(.022,now+.008); gain.gain.exponentialRampToValueAtTime(.0001,now+.075);
      osc.connect(gain).connect(audioContext.destination); osc.start(now); osc.stop(now+.08);
    } catch { /* Sound is optional when a browser blocks audio. */ }
  }

  document.addEventListener('click', async event => {
    if (event.target.closest('button, .nav-link, .brand, .interest-choice')) playSelectionSound();
    const button = event.target.closest('[data-playlist-action]');
    if (!button) return;
    const p = playlist();
    if (button.dataset.playlistAction === 'remove') {
      p.songs = p.songs.filter(song => song.id !== button.dataset.id);
      save(); render(); toast(copy('Canción quitada.','Song removed.'),true);
    }
    if (button.dataset.playlistAction === 'share' && p.songs.length) {
      const content = `${p.name || copy('Canciones para nosotros','Songs for us')}\n\n${p.songs.map((song,i)=>`${i+1}. ${song.title} — ${song.artist}${song.url?'\n'+song.url:''}`).join('\n')}\n\n${copy('Nuestra banda sonora, por Daily Devotion.','Our soundtrack, by Daily Devotion.')}`;
      if (navigator.share) { try { await navigator.share({title:p.name||'Daily Devotion',text:content}); } catch {} }
      else { try { await navigator.clipboard.writeText(content); toast(copy('Lista copiada para compartir.','List copied to share.'),true); } catch { toast(copy('No se pudo copiar. Intenta desde un navegador seguro.','Could not copy. Try from a secure browser.'),true); } }
    }
  },true);
  document.addEventListener('change', event => {
    if (event.target.id === 'ui-sound') { state.uiSound = event.target.checked; save(); toast(copy(state.uiSound?'Sonidos activados.':'Sonidos desactivados.','Sounds '+(state.uiSound?'on.':'off.')),true); }
    else if (event.target.matches('select')) playSelectionSound();
  });
  document.addEventListener('submit', event => {
    if (!['playlist-name-form','playlist-song-form'].includes(event.target.id)) return;
    event.preventDefault();
    if (!DailyDevotionTrust.hasRequiredConsent()) { DailyDevotionTrust.openConsentModal(); return; }
    const p = playlist(), data = new FormData(event.target);
    if (event.target.id === 'playlist-name-form') { p.name = String(data.get('name')||'').trim().slice(0,60); save(); render(); toast(copy('Nombre guardado.','Name saved.'),true); return; }
    const title = String(data.get('title')||'').trim().slice(0,100), artist = String(data.get('artist')||'').trim().slice(0,100), raw = String(data.get('url')||'').trim();
    if (!title || !artist) return;
    const url = raw ? safeLink(raw) : '';
    if (raw && !url) { toast(copy('Usa un enlace http o https.','Use an http or https link.'),true); return; }
    if (p.songs.length >= 50) { toast(copy('La lista admite hasta 50 canciones.','The list holds up to 50 songs.'),true); return; }
    p.songs.push({id:uid(),title,artist,url}); save(); render(); toast(copy('Una canción más para ustedes.','One more song for you two.'),true);
  });
  return {priceForMonth,pricingMarkup,playlistPage};
})();
