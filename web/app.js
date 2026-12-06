/* Página de recursos de ChibchaScript: playground, vocabulario, instalación, visor de diapositivas y créditos. */
var DIAPOS = [["misterio", "¿Qué lenguaje es este?"], ["yo", "Hola, soy David"], ["descanso", "Un descanso dopamínico"], ["palabras", "Hoy dijiste una palabra muisca."], ["hunza", "Estás sentado sobre Hunza."], ["zaque", "Dos señores, un altiplano"], ["dioses", "Los dioses del altiplano"], ["muysca", "Muysca = gente"], ["familia", "Chibcha es la familia. Muisca es el pueblo."], ["rolo", "¿A ti también te han dicho rolo?"], ["perdida", "¿Cómo se pierde una lengua?"], ["s1537", "La conquista"], ["s1619", "La paradoja"], ["s1770", "La prohibición"], ["s1787", "El giro"], ["frase", "Una lengua no muere con su último hablante"], ["verdad", "Tres palabras para la verdad"], ["gueta", "Gueta: contaban en base 20"], ["facundo", "Facundo Manuel Saravia"], ["puente", "Recuperar una lengua es ingeniería inversa"], ["enigma", "Una máquina."], ["navajo", "Una lengua."], ["castigo", "Castigados por hablar navajo"], ["formal", "¿Qué es un lenguaje formal?"], ["chomsky", "La jerarquía de Chomsky"], ["todos", "¿Quién funciona así? Todos."], ["pipeline", "ChibchaScript por dentro"], ["lexico", "Una palabra de 1619 se vuelve un token"], ["acaso", "Busqué «si». Encontré «acaso»."], ["demo", "Demo: el playground"], ["error", "¿Por qué dice línea 4?"], ["cierre", "Hoy esa palabra también compila."], ["d8ddcc28", "¿Qué lenguaje es este?"], ["gracias", "Pruébalo y mejóralo"], ["comunidad", "Únete a la comunidad"], ["creditos", "Créditos de imágenes y fuentes"]];
var CREDITOS = [{"t": "Balsa Muisca BOG 03 2018 8506", "a": "Mariordo (Mario Roberto Durán Ortiz)", "l": "CC BY-SA 4.0", "u": "https://commons.wikimedia.org/wiki/File:Balsa_Muisca_BOG_03_2018_8506.jpg"}, {"t": "Santuario Iguaque 03", "a": "Petruss", "l": "CC BY 3.0", "u": "https://commons.wikimedia.org/wiki/File:Santuario_Iguaque_03.JPG"}, {"t": "Salto del Tequendama 01", "a": "Petruss", "l": "CC BY-SA 3.0", "u": "https://commons.wikimedia.org/wiki/File:Salto_del_Tequendama_01.JPG"}, {"t": "Tunjos (Votive Offering Figurine)", "a": "Cleveland Museum of Art", "l": "CC0", "u": "https://commons.wikimedia.org/wiki/File:Colombia,_Muisca_style,_10th-16th_century_-_Tunjos_(Votive_Offering_Figurine)_-_1957.25_-_Cleveland_Museum_of_Art.tif"}, {"t": "Gramatica en la lengua general del Nueuo Reyno, llamada Mosca", "a": "C3r098", "l": "CC0", "u": "https://commons.wikimedia.org/wiki/File:Gramatica_en_la_lengua_general_del_Nueuo_Reyno,_llamada_Mosca.jpg"}, {"t": "Carlos III", "a": "Anton Raphael Mengs", "l": "dominio público", "u": "https://commons.wikimedia.org/wiki/File:Charles_III_of_Spain_high_resolution.jpg"}, {"t": "Portrait of Catherine II", "a": "Alexander Roslin", "l": "dominio público", "u": "https://commons.wikimedia.org/wiki/File:Catherine_II_by_A.Roslin_(1776-7,_Hermitage).jpg"}, {"t": "Chibchan languages distribution", "a": "Texcarson", "l": "CC BY-SA 3.0", "u": "https://commons.wikimedia.org/wiki/File:Chibchan_languages_distribution.png"}, {"t": "Enigma-IMG 0487-black", "a": "Rama", "l": "CC BY-SA 2.0", "u": "https://commons.wikimedia.org/wiki/File:Enigma-IMG_0487-black.jpg"}, {"t": "Cpl. Henry Blake Jr., (left) and PFC George H. Kirk, Navajo Indians serving with a Marine Signal Unit", "a": "Signal Corps Archive", "l": "dominio público", "u": "https://commons.wikimedia.org/wiki/File:Cpl._Henry_Blake_Jr.,_(left)_and_PFC_George_H._Kirk,_Navajo_Indians_serving_with_a_Marine_Signal_Unit.jpg"}, {"t": "Templo del sol", "a": "Aizquier", "l": "CC BY 1.0", "u": "https://commons.wikimedia.org/wiki/File:Templo_del_sol.jpg"}, {"t": "Plaza de Bolívar Tunja", "a": "Jilgam569", "l": "CC BY-SA 3.0", "u": "https://commons.wikimedia.org/wiki/File:Plaza_de_Bol%C3%ADvar_Tunja.JPG"}, {"t": "Cojines del Zaque. Vista actual (2015)", "a": "Óscar Ayala Sánchez", "l": "CC BY-SA 4.0", "u": "https://commons.wikimedia.org/wiki/File:Cojines_del_Zaque._Vista_actual_(2015).JPG"}, {"t": "Ezequiel Uricoechea / A. Quinet", "a": "Alexandre Quinet", "l": "dominio público", "u": "https://commons.wikimedia.org/wiki/File:Ezequiel_Uricoechea_-_A._Quinet_-_btv1b84502820_(1_of_2).jpg"}, {"t": "La Madre (portada del Curso de aproximación a la lengua chibcha o muisca, Nivel I)", "a": "José Ismael Manco Parra; libro de Facundo Manuel Saravia", "l": "CC BY 4.0", "u": "https://zaquenzipa.org/ewExternalFiles/Nivel%20I.pdf"}];
{
  requestAnimationFrame(function () { document.documentElement.classList.add("anim"); });
  var CS = window.ChibchaScript, EJ = window.CHIBCHA_EJEMPLOS || [];
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var DIC = CS ? CS.DICCIONARIO : {};
  var TIPOS = ["int", "float", "bool", "string", "vector", "matriz"], VALS = ["true", "false"], REDS = ["sum", "prod", "max", "min"];
  function clase(k) { var e = DIC[k].es; return TIPOS.indexOf(e) > -1 ? "k-tipo" : VALS.indexOf(e) > -1 ? "k-val" : REDS.indexOf(e) > -1 ? "k-red" : "k-ctrl"; }
  var claves = Object.keys(DIC).sort(function (a, b) { return b.length - a.length; })
    .map(function (k) { return k.split(" ").map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("[ \\t]+"); });
  var RE = new RegExp('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))|("(?:[^"\\\\\\n]|\\\\.)*"?)|\\b(' + claves.join("|") + ')\\b|\\b(\\d+(?:\\.\\d+)?)\\b', "g");
  var canon = function (s) { return s.replace(/[ \t]+/g, " "); };

  /* ---------- Vocabulario ---------- */
  $("vocab").innerHTML = Object.keys(DIC).map(function (k) {
    var d = DIC[k], adap = d.tipo !== "Fiel";
    return "<tr><td>" + esc(k) + "</td><td><code>" + esc(d.es) + "</code></td><td>«" + esc(d.dice) + "»</td><td class=\"num\">" + esc(d.pag) +
      "</td><td><span class=\"tipo" + (adap ? " adap" : "") + "\">" + esc(adap ? "Adaptación" : "Fiel") + "</span></td></tr>";
  }).join("");
  document.querySelectorAll(".stack").forEach(function (t) {
    var h = Array.prototype.map.call(t.rows[0].cells, function (c) { return c.textContent; });
    t.querySelectorAll("tbody tr").forEach(function (r) { Array.prototype.forEach.call(r.cells, function (c, i) { c.dataset.l = h[i] || ""; }); });
  });

  /* ---------- Playground ---------- */
  var ta = $("codigo"), pre = $("resaltado"), actual = null, salirTab = false;
  function guardar() { try { if (actual) localStorage.setItem("cs-" + actual.id, ta.value); } catch (e) {} }
  function leer(id) { try { return localStorage.getItem("cs-" + id); } catch (e) { return null; } }

  function resaltar() {
    var src = ta.value, out = "", last = 0, m, vistas = [];
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="k-com">' + esc(m[1]) + "</span>";
      else if (m[2]) out += '<span class="k-str">' + esc(m[2]) + "</span>";
      else if (m[3]) { var k = canon(m[3]); out += '<span class="' + clase(k) + '">' + esc(m[3]) + "</span>"; if (vistas.indexOf(k) < 0) vistas.push(k); }
      else out += '<span class="k-num">' + esc(m[4]) + "</span>";
      last = RE.lastIndex;
      if (m[0] === "") RE.lastIndex++;
    }
    pre.innerHTML = out + esc(src.slice(last)) + "\n ";
    fichas(vistas);
  }
  function sincronizar() { pre.parentNode.scrollTop = ta.scrollTop; pre.parentNode.scrollLeft = ta.scrollLeft; }

  function fichas(vistas) {
    var caja = $("fichas"), previa = caja.querySelector("[aria-pressed=true]"), sel = previa && previa.dataset.k;
    caja.innerHTML = vistas.length ? vistas.map(function (k) {
      return '<button type="button" data-k="' + esc(k) + '" aria-pressed="' + (k === sel) + '">' + esc(k) + "</button>";
    }).join("") : '<p class="nota">Este programa todavía no usa palabras clave.</p>';
    if (sel && vistas.indexOf(sel) < 0) $("glosa").textContent = "";
  }
  $("fichas").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    var k = b.dataset.k, d = DIC[k], g = $("glosa");
    g.innerHTML = "<b>" + esc(k) + "</b> equivale a <code>" + esc(d.es) + "</code>. El diccionario dice «" + esc(d.dice) + "» (pág. " + esc(d.pag) + "). " +
      (d.tipo === "Fiel" ? "Es fiel: significa eso." : "Es una adaptación: la uso como metáfora.");
  });

  function cargar(ej, original) {
    actual = ej;
    var guardado = original ? null : leer(ej.id);
    ta.value = guardado != null ? guardado : ej.codigo;
    $("ejemplo-resumen").textContent = ej.resumen || ej.titulo;
    document.querySelectorAll("#ejemplos button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === ej.id); });
    ta.scrollTop = 0; resaltar(); sincronizar();
    $("consola").textContent = "Pulsa Correr para ver lo que imprime el programa.";
    $("consola").classList.remove("error");
    $("diags").innerHTML = '<li class="ok">Todavía no has corrido este programa.</li>';
  }

  function correr() {
    var c = CS.compile(ta.value), ul = $("diags"), con = $("consola");
    var errores = c.diags.filter(function (d) { return d.nivel === "error"; }).length;
    var avisos = c.diags.length - errores;
    ul.innerHTML = c.diags.length ? c.diags.map(function (d) {
      return '<li class="' + (d.nivel === "error" ? "error" : "aviso") + '"><b>' + esc(d.fase.charAt(0) + d.fase.slice(1).toLowerCase()) +
        (d.line ? ", línea " + esc(d.line) : "") + ":</b> " + esc(d.msg) + "</li>";
    }).join("") : '<li class="ok">Léxico, sintáctico y semántico sin errores. ' + c.tokens.length + " tokens.</li>";
    con.classList.remove("error");
    if (errores) {
      con.classList.add("error");
      con.textContent = "No lo corrí: el compilador encontró " + errores + (errores === 1 ? " error" : " errores") + ". Están en la lista de abajo, con su línea.";
      return;
    }
    var r = CS.run(c.ast, { limitePasos: 1000000 });
    var txt = r.salida.join("\n") || "El programa terminó sin imprimir nada.";
    if (r.error) { txt += "\n\nError al ejecutar" + (r.error.line ? " en la línea " + r.error.line : "") + ": " + r.error.msg; con.classList.add("error"); }
    if (avisos && !r.error) txt += "\n\n(" + avisos + (avisos === 1 ? " aviso" : " avisos") + " del compilador abajo.)";
    con.textContent = txt;
  }

  if (CS && EJ.length) {
    $("ejemplos").innerHTML = EJ.map(function (e) { return '<button type="button" data-id="' + esc(e.id) + '" aria-pressed="false">' + esc(e.titulo) + "</button>"; }).join("");
    $("ejemplos").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) cargar(EJ.filter(function (x) { return x.id === b.dataset.id; })[0]); });
    ta.addEventListener("input", function () { resaltar(); guardar(); });
    ta.addEventListener("scroll", sincronizar);
    ta.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); correr(); return; }
      if (e.key === "Escape") { salirTab = true; return; }
      if (e.key === "Tab" && !e.shiftKey && !salirTab) {
        e.preventDefault();
        var s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); resaltar(); guardar();
      }
      salirTab = false;
    });
    $("correr").addEventListener("click", correr);
    $("restaurar").addEventListener("click", function () { try { localStorage.removeItem("cs-" + actual.id); } catch (e) {} cargar(actual, true); });
    cargar(EJ[0]);
  }

  /* ---------- Pestañas de instalación ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".pestanas [role=tab]"));
  function elegir(t, enfocar) {
    tabs.forEach(function (x) {
      var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
      $(x.getAttribute("aria-controls")).hidden = !on;
    });
    if (enfocar !== false) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { elegir(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") elegir(tabs[(i + 1) % tabs.length]);
      if (e.key === "ArrowLeft") elegir(tabs[(i + tabs.length - 1) % tabs.length]);
    });
  });
  if (/Win/.test(navigator.platform)) elegir(tabs[2], false); else if (/Linux/.test(navigator.platform) && !/Android/.test(navigator.userAgent)) elegir(tabs[1], false);

  document.querySelectorAll(".copiar").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.previousElementSibling.textContent;
      var fin = function (m) { b.textContent = m; setTimeout(function () { b.textContent = "Copiar"; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { fin("Copiado"); }, function () { fin("Selecciónalo"); });
      else fin("Selecciónalo");
    });
  });

  /* ---------- Diapositivas ---------- */
  var carril = $("carril"), mini = $("miniaturas"), N = DIAPOS.length, idx = 0;
  var archivo = function (i) { return (i < 9 ? "0" : "") + (i + 1) + "-" + DIAPOS[i][0] + ".jpg"; };
  carril.innerHTML = DIAPOS.map(function (d, i) {
    return '<figure class="diapo"><img src="assets/diapositivas/' + archivo(i) + '" width="1600" height="900"' + (i ? ' loading="lazy"' : "") +
      ' alt="Diapositiva ' + (i + 1) + ": " + esc(d[1] || "sin título") + '"></figure>';
  }).join("");
  mini.innerHTML = DIAPOS.map(function (d, i) {
    return '<button type="button" data-i="' + i + '" aria-label="Ir a la diapositiva ' + (i + 1) + '"><img src="assets/diapositivas/min/' + archivo(i) + '" width="320" height="180" loading="lazy" alt=""></button>';
  }).join("");
  function ir(i) { i = Math.max(0, Math.min(N - 1, i)); carril.scrollTo({ left: i * carril.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  function marcar() {
    var i = Math.round(carril.scrollLeft / carril.clientWidth);
    if (i === idx && mini.querySelector("[aria-current]")) return;
    idx = i;
    $("contador").textContent = "Diapositiva " + (i + 1) + " de " + N + (DIAPOS[i][1] ? ": " + DIAPOS[i][1] : "");
    mini.querySelectorAll("button").forEach(function (b, j) { if (j === i) { b.setAttribute("aria-current", "true"); } else b.removeAttribute("aria-current"); });
    var b = mini.children[i]; if (b) mini.scrollTo({ left: b.offsetLeft - mini.clientWidth / 2 + b.clientWidth / 2, behavior: "auto" });
    $("ant").disabled = i === 0; $("sig").disabled = i === N - 1;
  }
  var espera;
  carril.addEventListener("scroll", function () { clearTimeout(espera); espera = setTimeout(marcar, 60); });
  carril.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); ir(idx - 1); }
  });
  $("ant").addEventListener("click", function () { ir(idx - 1); });
  $("sig").addEventListener("click", function () { ir(idx + 1); });
  mini.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) ir(+b.dataset.i); });
  var ro = new ResizeObserver(function () { carril.scrollLeft = idx * carril.clientWidth; });
  ro.observe(carril);
  idx = -1; marcar();

  /* ---------- Créditos ---------- */
  $("creditos-img").innerHTML = CREDITOS.map(function (c) {
    return '<li><a href="' + esc(c.u) + '">' + esc(c.t) + "</a>" + (c.a ? ", " + esc(c.a) : "") + ". " + esc(c.l) + ".</li>";
  }).join("");
}
