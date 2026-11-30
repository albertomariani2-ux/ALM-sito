/* Consenso cookie ALM — Google Analytics si carica solo dopo "Accetta".
   Scelta salvata nel browser (alm_cookie_consent); se rifiutata viene richiesta di nuovo dopo 6 mesi. */
(function () {
  var GA_ID = 'G-ENG3Y8VG8P';
  var KEY = 'alm_cookie_consent';
  var SEI_MESI = 182 * 24 * 60 * 60 * 1000;

  function leggi() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function salva(scelta) {
    try { localStorage.setItem(KEY, JSON.stringify({ scelta: scelta, data: Date.now() })); } catch (e) {}
  }

  function caricaAnalytics() {
    if (window.__almGaLoaded) return;
    window.__almGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function rimuoviCookieGa() {
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (/^_ga/.test(nome)) {
        var host = location.hostname.replace(/^www\./, '');
        ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
          document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function mostraBanner() {
    if (document.getElementById('alm-cookie')) return;
    var css = document.createElement('style');
    css.textContent =
      '#alm-cookie{position:fixed;left:10px;right:10px;bottom:10px;z-index:2147483000;max-width:640px;margin:0 auto;' +
      'background:#16212B;color:#F5F4F0;border-top:3px solid #F0A202;border-radius:6px;padding:10px 12px 10px;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.35);font:13px/1.4 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}' +
      '#alm-cookie p{margin:0 26px 8px 0;color:#D5DAE0}' +
      '#alm-cookie a{color:#F0A202}' +
      '#alm-cookie .b{display:flex;gap:8px}' +
      '#alm-cookie button{flex:1 1 0;font:600 14px/1 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;padding:9px 12px;border-radius:4px;cursor:pointer}' +
      '#alm-cookie .si{background:#F0A202;color:#16212B;border:2px solid #F0A202}' +
      '#alm-cookie .no{background:transparent;color:#F5F4F0;border:2px solid #F5F4F0}' +
      '#alm-cookie .x{position:absolute;top:4px;right:4px;flex:none;width:34px;height:34px;padding:0;background:transparent;border:none;color:#B9C2CB;font-size:22px;line-height:1}' +
      '#alm-cookie button:focus-visible{outline:3px solid #F0A202;outline-offset:2px}';
    document.head.appendChild(css);

    var box = document.createElement('div');
    box.id = 'alm-cookie';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Preferenze cookie');
    box.innerHTML =
      '<button class="x" type="button" aria-label="Chiudi e rifiuta">×</button>' +
      '<p>Con il tuo consenso uso Google Analytics per contare le visite in forma aggregata. ' +
      'Nessun cookie pubblicitario. <a href="/privacy.html">Privacy</a></p>' +
      '<div class="b"><button class="no" type="button">Rifiuta</button><button class="si" type="button">Accetta</button></div>';
    document.body.appendChild(box);
    /* spazio sotto il contenuto: la pagina può scorrere fino sopra il banner */
    document.body.style.paddingBottom = (box.offsetHeight + 20) + 'px';

    function chiudi(scelta) {
      salva(scelta);
      document.body.style.paddingBottom = '';
      box.parentNode.removeChild(box);
      if (scelta === 'si') caricaAnalytics(); else rimuoviCookieGa();
    }
    box.querySelector('.si').onclick = function () { chiudi('si'); };
    box.querySelector('.no').onclick = function () { chiudi('no'); };
    box.querySelector('.x').onclick = function () { chiudi('no'); };
  }

  /* Usato dal link "Modifica preferenze cookie" nella privacy policy */
  window.almPreferenzeCookie = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    rimuoviCookieGa();
    mostraBanner();
  };

  var c = leggi();
  if (c && c.scelta === 'si') {
    caricaAnalytics();
  } else if (c && c.scelta === 'no' && Date.now() - c.data < SEI_MESI) {
    /* rifiutato di recente: niente banner, niente Analytics */
  } else if (document.body) {
    mostraBanner();
  } else {
    document.addEventListener('DOMContentLoaded', mostraBanner);
  }
})();
