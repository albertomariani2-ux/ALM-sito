/* Provenienza del visitatore ALM.
   Legge i parametri utm_* del link cliccato (es. da un post o dalla bio), li ricorda solo per la sessione
   (sessionStorage: nessun cookie, nessun dato inviato in automatico) e li aggiunge:
   - ai moduli, solo quando il visitatore li invia;
   - ai messaggi WhatsApp, in chiaro, tra parentesi, nel testo che il visitatore può modificare.
   Non legge il referrer e non salva nulla se il link non ha parametri utm. */
(function () {
  var KEY = 'alm_fonte';
  var CAMPI = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  function pulisci(v) {
    return String(v || '').toLowerCase().replace(/[^a-z0-9_\-]/g, '').slice(0, 40);
  }

  try {
    var p = new URLSearchParams(location.search), f = {}, trovato = false;
    CAMPI.forEach(function (k) {
      var v = pulisci(p.get(k));
      if (v) { f[k] = v; trovato = true; }
    });
    if (trovato) sessionStorage.setItem(KEY, JSON.stringify(f));
  } catch (e) {}

  function leggi() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  /* es. "instagram/bio/link_in_bio/calcolatore" oppure "" se non c'è provenienza */
  window.almFonte = function () {
    var f = leggi();
    if (!f) return '';
    return CAMPI.map(function (k) { return f[k]; }).filter(Boolean).join('/');
  };

  /* Usata dai moduli: aggiunge la provenienza ai dati che il visitatore sta inviando */
  window.almConFonte = function (data) {
    var fonte = window.almFonte();
    if (fonte) {
      data.fonte = fonte;
      if (data.strumento) data.strumento = data.strumento + ' | fonte: ' + fonte;
    }
    return data;
  };

  /* Click su un link WhatsApp: aggiunge la provenienza al testo e, se Analytics è attivo (consenso), conta il click */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="wa.me"]') : null;
    if (!a) return;
    var fonte = window.almFonte();
    if (fonte && a.href.indexOf('fonte%3A') === -1 && a.href.indexOf('fonte:') === -1) {
      var suffisso = '(fonte: ' + fonte + ')';
      if (/[?&]text=/.test(a.href)) {
        a.href = a.href + encodeURIComponent(' ' + suffisso);
      } else {
        a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent('Ciao Alberto, ti scrivo dal sito. ' + suffisso);
      }
    }
    if (typeof gtag === 'function') gtag('event', 'whatsapp_click', { page_path: location.pathname });
  }, true);
})();
