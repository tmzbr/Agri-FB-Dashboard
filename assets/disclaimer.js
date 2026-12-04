/* ───────────────────────────────────────────────────────────────────────────
   Compliance disclaimer — versao curta, rodape de todos os modulos
   ---------------------------------------------------------------------------
   Pedido do time de compliance ("Modelo de Disclaimer para Dashboards"):
     1. a versao curta fica visivel em todas as paginas do dashboard (rodape);
     2. o trecho "aviso legal" / "disclaimer" leva para a versao completa, que
        vive em pagina dedicada (/disclaimer.html);
     3. o idioma do texto acompanha o idioma do dashboard.

   Um unico arquivo serve os 25 modulos: cada HTML carrega
     <script src="/assets/disclaimer.js" defer></script>
   logo antes de </body>. Os modulos abrem dentro do iframe do portal, por isso
   o link usa target="_blank" — dentro do iframe ele abriria preso ao painel.

   O rodape entra no fim do <body> (fluxo normal, nao fixo): nenhum modulo tem
   barra inferior propria, mas varios tem toast em position:fixed no canto de
   baixo, e uma barra fixa ficaria por baixo dele.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var MARKER = 'compliance-disclaimer-bar';
  var HREF   = '/disclaimer.html';

  var TEXT = {
    pt: {
      before: 'Mera compilação de informações de fontes internas e externas, sem ' +
              'recomendação de investimento ou opinião do analista responsável, da ' +
              'equipe de Research ou da Instituição, cabendo ao usuário realizar suas ' +
              'próprias análises. Mais informações no ',
      link:   'aviso legal',
      after:  '.',
      aria:   'Aviso legal',
      hash:   '#pt'
    },
    en: {
      before: 'Mere compilation of information from internal and external sources, ' +
              'without any investment recommendation or opinion of the responsible ' +
              'analyst, the Research team or the Institution, with users being ' +
              'responsible for conducting their own analysis. Further information in the ',
      link:   'disclaimer',
      after:  '.',
      aria:   'Disclaimer',
      hash:   '#en'
    }
  };

  /* Idioma: <html lang="pt-BR"> -> portugues; qualquer outro -> ingles. */
  function pickLang() {
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang.indexOf('pt') === 0 ? 'pt' : 'en';
  }

  /* Tema: o portal é escuro e os modulos sao claros. Em vez de manter duas
     listas, a barra le a cor de fundo efetiva da pagina e escolhe sozinha. */
  function isDarkPage() {
    var el = document.body;
    while (el) {
      var bg = getComputedStyle(el).backgroundColor;
      var m = bg && bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.1)) {
        var lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
        return lum < 0.5;
      }
      el = el.parentElement;
    }
    return false;
  }

  function injectStyle(dark) {
    var css =
      '.' + MARKER + '{' +
        'box-sizing:border-box;width:100%;margin:32px 0 0;padding:16px 24px 20px;' +
        'border-top:1px solid ' + (dark ? '#252525' : '#E5E5E5') + ';' +
        'background:' + (dark ? 'transparent' : 'transparent') + ';' +
        'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;' +
        'font-size:11px;line-height:1.7;text-align:left;' +
        'color:' + (dark ? '#7A7A7A' : '#8A8A8A') + ';' +
      '}' +
      '.' + MARKER + ' p{margin:0;max-width:1100px;}' +
      '.' + MARKER + ' a{color:' + (dark ? '#FF7A33' : '#EC7000') + ';' +
        'text-decoration:underline;font-weight:600;}' +
      '.' + MARKER + ' a:hover{text-decoration:none;}' +
      '@media print{.' + MARKER + '{page-break-inside:avoid;}}';
    var style = document.createElement('style');
    style.setAttribute('data-' + MARKER, '');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function build() {
    if (document.querySelector('.' + MARKER)) return;      // idempotente
    if (!document.body) return;

    var t = TEXT[pickLang()];

    injectStyle(isDarkPage());

    var bar = document.createElement('footer');
    bar.className = MARKER;
    bar.setAttribute('role', 'contentinfo');

    var p = document.createElement('p');
    p.appendChild(document.createTextNode(t.before));

    var a = document.createElement('a');
    a.href = HREF + t.hash;
    a.target = '_blank';                 /* os modulos rodam dentro do iframe */
    a.rel = 'noopener';
    a.textContent = t.link;
    a.setAttribute('aria-label', t.aria);
    p.appendChild(a);

    p.appendChild(document.createTextNode(t.after));
    bar.appendChild(p);
    document.body.appendChild(bar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
