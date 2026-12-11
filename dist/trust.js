'use strict';

// Transparency controls for the browser-local prototype. No consent is bundled with marketing.
const DailyDevotionTrust = (() => {
  const es = () => typeof language === 'function' ? language() !== 'en' : true;
  const copy = (spanish, english) => es() ? spanish : english;
  const legalRoutes = ['legal-privacy','legal-terms','legal-refunds','legal-cookies'];
  const privacy = () => {
    state.privacy ??= {terms:false, privacy:false, age:false, marketing:false, cookieChoice:null};
    return state.privacy;
  };
  const hasRequiredConsent = () => {
    const p = privacy();
    return p.terms === true && p.privacy === true && p.age === true;
  };
  const date = () => new Date().toISOString();
  const link = (route, text) => `<a href="#${route}">${text}</a>`;

  function consentMarkup({compact=false}={}) {
    const p = privacy();
    return `<section class="trust-consent ${compact?'trust-consent-compact':''}" aria-labelledby="consent-title">
      <span class="eyebrow">${copy('TU CONTROL','YOUR CONTROL')}</span>
      <h3 id="consent-title">${copy('Antes de guardar información personal.','Before saving personal information.')}</h3>
      <p>${copy('Esta app guarda los datos que escribes únicamente en este navegador. No uses datos de otra persona sin su permiso.','This app stores what you enter only in this browser. Do not use another person’s information without their permission.')}</p>
      <label class="check-label"><input name="ageConsent" type="checkbox" ${p.age?'checked':''} required><span>${copy('Confirmo que tengo al menos 13 años.','I confirm I am at least 13 years old.')}</span></label>
      <label class="check-label"><input name="termsConsent" type="checkbox" ${p.terms?'checked':''} required><span>${copy('Acepto los ','I agree to the ')}${link('legal-terms',copy('Términos de servicio','Terms of Service'))}.</span></label>
      <label class="check-label"><input name="privacyConsent" type="checkbox" ${p.privacy?'checked':''} required><span>${copy('He leído el ','I have read the ')}${link('legal-privacy',copy('Aviso de privacidad','Privacy Policy'))}.</span></label>
      <label class="check-label marketing-choice"><input name="marketingConsent" type="checkbox" ${p.marketing?'checked':''}><span>${copy('Quiero recibir novedades por correo cuando exista esa opción. Es opcional; no afecta el uso de la app.','I want to receive email updates when that option exists. Optional; it does not affect using the app.')}</span></label>
    </section>`;
  }

  function recordFormConsent(form) {
    const fields = new FormData(form);
    if (!fields.get('ageConsent') || !fields.get('termsConsent') || !fields.get('privacyConsent')) return false;
    const p = privacy();
    p.age = p.terms = p.privacy = true;
    p.marketing = !!fields.get('marketingConsent');
    p.acceptedAt = date();
    return true;
  }

  function openConsentModal() {
    if (hasRequiredConsent()) return true;
    openModal(copy('Tus datos, bajo tu control.','Your data, under your control.'), `<form id="data-consent-form">${consentMarkup()}<div class="form-actions"><button type="button" class="secondary" data-action="close">${copy('Ahora no','Not now')}</button><button class="primary" type="submit">${copy('Confirmar y continuar','Confirm and continue')}</button></div></form>`);
    return false;
  }

  function renderCookieBanner() {
    const root = document.querySelector('#cookie-consent');
    if (!root) return;
    const p = privacy();
    if (p.cookieChoice) { root.hidden = true; root.innerHTML = ''; return; }
    root.hidden = false;
    root.innerHTML = `<div class="cookie-card" role="region" aria-label="${copy('Preferencias de almacenamiento','Storage preferences')}"><div><span class="eyebrow">${copy('PRIVACIDAD','PRIVACY')}</span><h2>${copy('Sin rastreo publicitario.','No ad tracking.')}</h2><p>${copy('Esta versión usa almacenamiento local esencial para conservar tus preferencias. No carga cookies analíticas, píxeles sociales ni SDKs publicitarios.','This version uses essential local storage to keep your preferences. It does not load analytics cookies, social pixels, or advertising SDKs.')}</p><a href="#legal-cookies">${copy('Ver política de cookies','View Cookie Policy')}</a></div><div class="cookie-actions"><button class="secondary" data-trust-action="cookie-essential">${copy('Solo esencial','Essential only')}</button><button class="primary" data-trust-action="cookie-acknowledge">${copy('Entendido','Got it')}</button></div></div>`;
  }

  function settingsMarkup() {
    const p = privacy();
    return `<hr class="section-divider"><section class="trust-settings"><span class="eyebrow">${copy('PRIVACIDAD Y TRANSPARENCIA','PRIVACY & TRANSPARENCY')}</span><h3>${copy('Tus datos y tus elecciones.','Your data and your choices.')}</h3><p>${copy('Tus datos se guardan en este navegador. No hay cuentas, seguimiento publicitario ni newsletter activa en esta versión.','Your data stays in this browser. This version has no accounts, advertising tracking, or active newsletter.')}</p><div class="trust-link-list"><a href="#legal-privacy">${copy('Aviso de privacidad','Privacy Policy')}</a><a href="#legal-terms">${copy('Términos de servicio','Terms of Service')}</a><a href="#legal-refunds">${copy('Política de reembolsos','Refund Policy')}</a><a href="#legal-cookies">${copy('Política de cookies','Cookie Policy')}</a></div><div class="trust-actions"><button class="secondary" data-trust-action="cookie-settings">${copy('Preferencias de almacenamiento','Storage preferences')}</button>${p.marketing?`<button class="text-button danger" data-trust-action="marketing-opt-out">${copy('Cancelar novedades','Unsubscribe from updates')}</button>`:`<span class="form-note">${copy('No estás suscrito a novedades.','You are not subscribed to updates.')}</span>`}</div></section>`;
  }

  const pageCopy = {
    'legal-privacy': {
      title:['Aviso de privacidad.','Privacy Policy.'],
      intro:['Claro, local y bajo tu control. Última actualización: 7 de noviembre de 2026.','Clear, local, and under your control. Last updated: November 7, 2026.'],
      sections:[
        ['Qué recopilamos',['Solo lo que tú ingresas para usar la app: apodo de pareja, gustos, notas, fechas, recordatorios, historial, playlist y ajustes. La información opcional de ciclo se trata como particularmente sensible.','Only what you enter to use the app: a partner nickname, preferences, notes, dates, reminders, history, playlist, and settings. Optional cycle information is treated as particularly sensitive.']],
        ['Dónde se guarda',['Esta versión guarda esos datos en el almacenamiento local de tu navegador. No crea una cuenta ni envía ese contenido a un servidor de Daily Devotion. Borrar los datos desde Ajustes los elimina de este navegador.','This version stores that data in your browser’s local storage. It does not create an account or send that content to a Daily Devotion server. Deleting data from Settings removes it from this browser.']],
        ['Ubicación y servicios externos',['Solo al tocar “Usar mi ubicación”, el navegador solicita tu ubicación para consultar OpenStreetMap/Overpass y mostrar lugares. La ubicación no se conserva. Al abrir un enlace de Maps, aplican las políticas de ese servicio.','Only when you tap “Use my location” does the browser request your location to query OpenStreetMap/Overpass and show places. The location is not retained. When you open a Maps link, that service’s policies apply.']],
        ['Información de tu pareja',['No agregues información de tu pareja sin que ella esté de acuerdo. El ciclo es opcional, se puede desactivar y se excluye de la copia descargable. Esta versión no verifica ni transmite el consentimiento de otra persona.','Do not add your partner’s information without her agreement. Cycle data is optional, can be turned off, and is excluded from downloadable backups. This version does not verify or transmit another person’s consent.']],
        ['Tus controles',['Puedes exportar una copia, restaurar una copia revisable, cambiar tus decisiones de privacidad y borrar todos tus datos desde Ajustes y privacidad. No existe un perfil de servidor que debas solicitar borrar en esta versión.','You can export a copy, restore a reviewable copy, change your privacy choices, and erase all data from Settings & privacy. In this version, there is no server profile that you need to ask us to delete.']]
      ]
    },
    'legal-terms': {
      title:['Términos de servicio.','Terms of Service.'],
      intro:['Reglas sencillas para usar Daily Devotion con respeto. Última actualización: 7 de noviembre de 2026.','Straightforward rules for using Daily Devotion respectfully. Last updated: November 7, 2026.'],
      sections:[
        ['Uso adecuado',['Daily Devotion propone ideas y herramientas de organización; no sustituye atención médica, terapia, consejo legal o apoyo de emergencia. No se debe usar para vigilar, manipular o controlar a otra persona.','Daily Devotion offers ideas and organization tools; it does not replace medical care, therapy, legal advice, or emergency support. It must not be used to monitor, manipulate, or control another person.']],
        ['Edad y consentimiento',['Debes tener al menos 13 años. Si registras información de tu pareja, obtén su permiso antes de hacerlo. Puedes dejar de usar la app y borrar tus datos cuando quieras.','You must be at least 13 years old. If you record information about your partner, get her permission first. You may stop using the app and delete your data at any time.']],
        ['Versión actual',['Esta es una versión web en vista previa. Las invitaciones entre cuentas, anuncios, pagos, reservas y notificaciones garantizadas con la app cerrada no están activos. No hay cargo por usar esta versión.','This is a preview web version. Account invitations, ads, payments, reservations, and guaranteed alerts while the app is closed are not active. There is no charge to use this version.']],
        ['Propiedad y contenido',['El código, textos y recursos de la app tienen los avisos de licencia correspondientes en Ajustes. Conservas la responsabilidad de la información que introduces y de los enlaces que compartes.','The app’s code, text, and assets carry their applicable license notices in Settings. You remain responsible for the information you enter and links you share.']],
        ['Cambios',['Si el producto llega a ofrecer pagos, cuentas o sincronización, se publicarán términos, identidad comercial, precio total y controles de cancelación antes de solicitar un cargo.','If the product later offers payments, accounts, or syncing, terms, business identity, total price, and cancellation controls will be published before any charge is requested.']]
      ]
    },
    'legal-refunds': {
      title:['Política de reembolsos.','Refund Policy.'],
      intro:['Sin letra chica: esta versión no cobra. Última actualización: 7 de noviembre de 2026.','No fine print: this version does not charge. Last updated: November 7, 2026.'],
      sections:[
        ['Estado actual',['Daily Devotion no procesa pagos, no activa suscripciones y no vende servicios en esta versión. Por ello, no existe un cargo ni un reembolso que solicitar aquí.','Daily Devotion does not process payments, activate subscriptions, or sell services in this version. Therefore, there is no charge or refund to request here.']],
        ['Antes de cobrar',['Si se ofrece Plus en el futuro, la pantalla de compra mostrará el precio total, moneda, periodicidad, qué incluye, cómo cancelar y la política de reembolso aplicable antes de confirmar cualquier pago. No se agregarán cargos ocultos.','If Plus is offered in the future, the purchase screen will show the total price, currency, billing period, inclusions, cancellation method, and applicable refund policy before any payment is confirmed. No hidden charges will be added.']],
        ['Precio mostrado',['Las cifras de Plus que aparecen en el prototipo son una vista previa, no una oferta de compra ni un cobro activo.','Any Plus prices displayed in the prototype are a preview, not an offer to purchase or an active charge.']]
      ]
    },
    'legal-cookies': {
      title:['Política de cookies y almacenamiento.','Cookie & Storage Policy.'],
      intro:['Explicamos lo que se almacena y lo que no. Última actualización: 7 de noviembre de 2026.','We explain what is stored and what is not. Last updated: November 7, 2026.'],
      sections:[
        ['Almacenamiento esencial',['La app usa almacenamiento local del navegador para conservar tus datos, idioma, sonidos y decisiones de privacidad. Es necesario para que las funciones elegidas por ti permanezcan entre visitas en este dispositivo.','The app uses browser local storage to retain your data, language, sounds, and privacy choices. It is necessary so the features you choose remain between visits on this device.']],
        ['Lo que no usamos',['Esta versión no carga cookies analíticas, píxeles de redes sociales, SDKs de publicidad ni cookies de seguimiento de terceros. No hay una opción de marketing activada por defecto.','This version does not load analytics cookies, social-media pixels, advertising SDKs, or third-party tracking cookies. No marketing option is enabled by default.']],
        ['Cómo cambiarlo',['Puedes volver a abrir tus preferencias desde Ajustes y privacidad. Para retirar el almacenamiento local de la app por completo, usa “Borrar mis datos” en Ajustes o borra los datos del sitio desde tu navegador.','You can reopen your preferences from Settings & privacy. To remove the app’s local storage completely, use “Delete my data” in Settings or clear the site’s data in your browser.']]
      ]
    }
  };

  function legalPage(route) {
    const content = pageCopy[route] || pageCopy['legal-privacy'];
    const title = copy(...content.title), intro = copy(...content.intro);
    return `<section class="legal-page"><div class="legal-hero"><a class="text-button legal-back" href="#hoy">← ${copy('Volver a la app','Back to app')}</a><span class="eyebrow">DAILY DEVOTION</span><h1>${title}</h1><p>${intro}</p></div><div class="legal-grid">${content.sections.map(([heading, body])=>`<article class="panel legal-section"><h2>${heading}</h2><p>${copy(...body)}</p></article>`).join('')}</div><section class="panel legal-business"><span class="eyebrow">${copy('DETALLES DEL NEGOCIO','BUSINESS DETAILS')}</span><h2>${copy('Vista privada, datos comerciales pendientes.','Private preview, business details pending.')}</h2><p>${copy('Antes de un lanzamiento público o de aceptar pagos, Daily Devotion publicará la razón social, domicilio comercial, correo de soporte, datos fiscales y un canal de reclamaciones. No mostramos datos de contacto inventados.','Before a public launch or accepting payments, Daily Devotion will publish its legal entity, business address, support email, tax details, and a complaints channel. We do not display made-up contact details.')}</p></section></section>`;
  }

  document.addEventListener('submit', event => {
    if (event.target.id !== 'data-consent-form') return;
    event.preventDefault();
    if (!recordFormConsent(event.target)) return;
    save(); closeModal(); render(); toast(copy('Preferencias de privacidad guardadas.','Privacy preferences saved.'), true);
  });
  document.addEventListener('click', event => {
    const control = event.target.closest('[data-trust-action]');
    if (!control) return;
    const p = privacy(), action = control.dataset.trustAction;
    if (action === 'cookie-essential' || action === 'cookie-acknowledge') { p.cookieChoice = action === 'cookie-essential' ? 'essential' : 'acknowledged'; p.cookieChoiceAt = date(); save(); renderCookieBanner(); toast(copy('Preferencia guardada.','Preference saved.'), true); }
    if (action === 'cookie-settings') { p.cookieChoice = null; save(); renderCookieBanner(); }
    if (action === 'marketing-opt-out') { p.marketing = false; p.marketingOptedOutAt = date(); save(); settingsModal(); toast(copy('No recibirás novedades promocionales.','You will not receive promotional updates.'), true); }
  });

  return {legalRoutes, hasRequiredConsent, openConsentModal, recordFormConsent, renderCookieBanner, settingsMarkup, consentMarkup, legalPage};
})();
