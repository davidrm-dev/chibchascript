/* ==========================================================================
 * ChibchaScript en el navegador
 * Léxico, sintáctico, semántico e intérprete. Sigue la misma gramática que
 * src/chibcha.l y src/chibcha.y; además ejecuta los programas.
 * ========================================================================== */
(function (root) {
  "use strict";

  /* ---------------- Vocabulario ---------------- */
  var TIPOS = { Histuca: 1, Azunga: 1, Ocasa: 1, Cubun: 1, Suna: 1, Achunoca: 1 };

  var PALABRAS = {
    Histuca: "TIPO", Azunga: "TIPO", Ocasa: "TIPO", Cubun: "TIPO", Suna: "TIPO", Achunoca: "TIPO",
    Ocanxinga: "VERDADERO", Yenza: "FALSO",
    Hatan: "REDUCCION", Cuhuma: "REDUCCION", Inguezunga: "REDUCCION",
    Fahacuca: "IF", Zac: "ELSE", Izone: "WHILE", Amuyiaca: "FOR", Aquyne: "CASE",
    Bquysqua: "FUNCION", Zuhuscansuca: "RETURN"
  };
  // Palabras clave de dos palabras: aceptan espacios o tabuladores entre las partes.
  var COMPUESTAS = [
    { re: /Fiec[ \t]+agasqua/y, k: "REDUCCION", v: "Fiec agasqua" },
    { re: /Ys[ \t]+btasqua/y, k: "SWITCH", v: "Ys btasqua" },
    { re: /Bquys[ \t]+bchibysuca/y, k: "TRY", v: "Bquys bchibysuca" },
    { re: /Cam[ \t]+bquysqua/y, k: "CATCH", v: "Cam bquysqua" },
    { re: /Ocasac[ \t]+zegusqua/y, k: "ASSERT", v: "Ocasac zegusqua" },
    { re: /Muyian[ \t]+bgasqua/y, k: "PRINT", v: "Muyian bgasqua" }
  ];

  var DICCIONARIO = {
    "Histuca": { es: "int", dice: "Entero, todo entero", pag: "258", tipo: "Adaptación" },
    "Azunga": { es: "float", dice: "Poco, poco pedazo", pag: "297", tipo: "Adaptación" },
    "Ocasa": { es: "bool", dice: "Verdad", pag: "332", tipo: "Fiel" },
    "Cubun": { es: "string", dice: "Palabra; también la lengua", pag: "287", tipo: "Fiel" },
    "Suna": { es: "vector", dice: "Camellón (suna ata, suna boza…)", pag: "207", tipo: "Fiel" },
    "Achunoca": { es: "matriz", dice: "Amontonada cosa", pag: "186", tipo: "Adaptación" },
    "Ocanxinga": { es: "true", dice: "Ciertamente, verdaderamente", pag: "225", tipo: "Fiel" },
    "Yenza": { es: "false", dice: "Mentira", pag: "278", tipo: "Fiel" },
    "Hatan": { es: "sum", dice: "Juntar en uno (de ayuntar)", pag: "179", tipo: "Adaptación" },
    "Fiec agasqua": { es: "prod", dice: "Multiplicarse", pag: "281", tipo: "Fiel" },
    "Cuhuma": { es: "max", dice: "Grande", pag: "266", tipo: "Fiel" },
    "Inguezunga": { es: "min", dice: "Chica cosa", pag: "225", tipo: "Fiel" },
    "Fahacuca": { es: "if", dice: "Acaso (por casualidad). El «si» real es el sufijo -nan", pag: "170", tipo: "Adaptación" },
    "Zac": { es: "else", dice: "Sino que (negación pegada al verbo)", pag: "319", tipo: "Adaptación" },
    "Izone": { es: "while", dice: "Durar", pag: "244", tipo: "Fiel" },
    "Amuyiaca": { es: "for", dice: "Otra vez", pag: "286", tipo: "Fiel" },
    "Ys btasqua": { es: "switch", dice: "Escoger", pag: "259", tipo: "Fiel" },
    "Aquyne": { es: "case", dice: "Acaecer, lo que acontece", pag: "170", tipo: "Adaptación" },
    "Bquysqua": { es: "function", dice: "Hacer", pag: "269", tipo: "Fiel" },
    "Zuhuscansuca": { es: "return", dice: "Volver al lugar", pag: "198", tipo: "Fiel" },
    "Bquys bchibysuca": { es: "try", dice: "Probar a hacer", pag: "304", tipo: "Fiel" },
    "Cam bquysqua": { es: "catch", dice: "Asir, coger", pag: "196", tipo: "Fiel" },
    "Ocasac zegusqua": { es: "assert", dice: "Entiendo que es verdad", pag: "257", tipo: "Fiel" },
    "Muyian bgasqua": { es: "print", dice: "Descubrir, hacer que aparezca", pag: "233", tipo: "Adaptación" }
  };

  var PUNTUACION = ["==", "!=", "<=", ">=", "&&", "||", "->", "<", ">", "!", "+", "-", "*", "/", "%", "=",
    "{", "}", "(", ")", "[", "]", ",", ";", ":"];

  /* ---------------- Análisis léxico ---------------- */
  function tokenize(src, diags) {
    var toks = [], i = 0, line = 1, col = 1, n = src.length;
    function adv(k) {
      for (var j = 0; j < k; j++) {
        if (src[i] === "\n") { line++; col = 1; } else { col++; }
        i++;
      }
    }
    function push(k, v, l, c, extra) {
      var t = { k: k, v: v, line: l, col: c };
      if (extra) for (var p in extra) t[p] = extra[p];
      toks.push(t);
    }
    while (i < n) {
      var ch = src[i];
      if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") { adv(1); continue; }
      if (ch === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") adv(1); continue; }
      if (ch === "/" && src[i + 1] === "*") {
        var end = src.indexOf("*/", i + 2);
        var sl = line, sc = col;
        if (end < 0) {
          diags.push({ fase: "LÉXICO", nivel: "error", line: sl, col: sc, msg: "Comentario /* sin cerrar" });
          adv(n - i); break;
        }
        adv(end + 2 - i); continue;
      }
      var l0 = line, c0 = col;
      // Palabras clave compuestas
      var hecho = false;
      for (var q = 0; q < COMPUESTAS.length; q++) {
        var re = COMPUESTAS[q].re; re.lastIndex = i;
        var m = re.exec(src);
        if (m) {
          var after = src[i + m[0].length];
          if (!(after && /[A-Za-z0-9_]/.test(after))) {
            push(COMPUESTAS[q].k, COMPUESTAS[q].v, l0, c0); adv(m[0].length); hecho = true; break;
          }
        }
      }
      if (hecho) continue;
      if (/[A-Za-z_]/.test(ch)) {
        var s = i; while (i < n && /[A-Za-z0-9_]/.test(src[i])) adv(1);
        var w = src.slice(s, i);
        if (PALABRAS[w]) push(PALABRAS[w], w, l0, c0); else push("ID", w, l0, c0);
        continue;
      }
      if (/[0-9]/.test(ch)) {
        var s2 = i; while (i < n && /[0-9]/.test(src[i])) adv(1);
        if (src[i] === "." && /[0-9]/.test(src[i + 1] || "")) {
          adv(1); while (i < n && /[0-9]/.test(src[i])) adv(1);
          push("FLOAT", src.slice(s2, i), l0, c0, { num: parseFloat(src.slice(s2, i)) });
        } else {
          push("INT", src.slice(s2, i), l0, c0, { num: parseInt(src.slice(s2, i), 10) });
        }
        continue;
      }
      if (ch === '"') {
        var s3 = i, out = ""; adv(1);
        var cerrada = false;
        while (i < n) {
          if (src[i] === "\\" && i + 1 < n) {
            var e = src[i + 1];
            out += e === "n" ? "\n" : e === "t" ? "\t" : e; adv(2); continue;
          }
          if (src[i] === '"') { adv(1); cerrada = true; break; }
          if (src[i] === "\n") break;
          out += src[i]; adv(1);
        }
        if (!cerrada) {
          diags.push({ fase: "LÉXICO", nivel: "error", line: l0, col: c0, msg: "Cadena sin cerrar" });
          push("ERR", src.slice(s3, i), l0, c0); continue;
        }
        push("STR", src.slice(s3, i), l0, c0, { str: out });
        continue;
      }
      var p2 = null;
      for (var z = 0; z < PUNTUACION.length; z++) {
        if (src.substr(i, PUNTUACION[z].length) === PUNTUACION[z]) { p2 = PUNTUACION[z]; break; }
      }
      if (p2) { push(p2, p2, l0, c0); adv(p2.length); continue; }
      diags.push({ fase: "LÉXICO", nivel: "error", line: l0, col: c0, msg: "Caracter no reconocido '" + ch + "'" });
      push("ERR", ch, l0, c0); adv(1);
    }
    toks.push({ k: "EOF", v: "", line: line, col: col });
    return toks;
  }

  /* ---------------- Análisis sintáctico (descendente recursivo) ---------------- */
  function ParseError(msg, tok, silencioso, nota) {
    this.msg = msg; this.tok = tok; this.silencioso = silencioso; this.nota = nota;
  }

  var INICIO_SENTENCIA = { TIPO: 1, IF: 1, WHILE: 1, FOR: 1, SWITCH: 1, TRY: 1, FUNCION: 1, ASSERT: 1, PRINT: 1, RETURN: 1 };

  function nombreTok(t) {
    if (t.k === "EOF") return "fin de archivo";
    if (t.k === "ID") return "identificador '" + t.v + "'";
    if (t.k === "INT" || t.k === "FLOAT") return "número " + t.v;
    if (t.k === "STR") return "cadena " + t.v;
    if (t.k === "ERR") return "caracter inválido";
    return "'" + t.v + "'";
  }

  function parse(toks, diags) {
    var pos = 0, nodos = 0;
    function peek(o) { return toks[Math.min(pos + (o || 0), toks.length - 1)]; }
    function next() { var t = toks[pos]; if (pos < toks.length - 1) pos++; return t; }
    function is(k) { return peek().k === k; }
    function accept(k) { if (is(k)) return next(); return null; }
    function fail(msg, tok, nota) {
      tok = tok || peek();
      throw new ParseError(msg, tok, tok.k === "ERR", nota);
    }
    function expect(k, que) {
      if (is(k)) return next();
      var t = peek();
      fail("inesperado " + nombreTok(t) + ", se esperaba " + (que || "'" + k + "'"), t);
    }
    function node(o) { nodos++; return o; }
    function reportar(e) {
      if (e.silencioso) return; // el léxico ya reportó este error
      diags.push({ fase: "SINTÁCTICO", nivel: "error", line: e.tok.line, col: e.tok.col, msg: e.msg, nota: e.nota });
    }
    // Recuperación en modo pánico: salta hasta ';' (lo consume) o hasta '}'.
    function sincronizar() {
      var inicio = pos;
      while (!is("EOF")) {
        if (is(";")) { next(); return; }
        if (is("}")) { if (pos === inicio) next(); return; }
        next();
      }
    }
    function puntoYComa() {
      if (is(";")) { next(); return; }
      var t = peek(), prev = toks[pos - 1];
      var empiezaSentencia = INICIO_SENTENCIA[t.k] || t.k === "}" || t.k === "EOF" || (t.k === "ID" && prev && t.line > prev.line);
      var e = new ParseError("inesperado " + nombreTok(t) + ", se esperaba ';'", t, false,
        prev ? "probablemente falta ';' al final de la línea " + prev.line : null);
      if (empiezaSentencia) { reportar(e); return; } // no se descarta nada: el análisis sigue
      throw e;
    }

    function programa() {
      var body = [];
      while (!is("EOF")) {
        if (is("}")) {
          var t = next();
          diags.push({ fase: "SINTÁCTICO", nivel: "error", line: t.line, col: t.col, msg: "'}' sin un '{' que lo abra" });
          continue;
        }
        var s = sentenciaSegura(); if (s) body.push(s);
      }
      return node({ tipo: "Programa", body: body, line: 1 });
    }
    function sentenciaSegura() {
      var antes = pos;
      try { return sentencia(); }
      catch (e) {
        if (!(e instanceof ParseError)) throw e;
        reportar(e);
        if (pos === antes && !is("EOF") && !is(";") && !is("}")) next();
        sincronizar();
        return null;
      }
    }
    function bloque() {
      var a = expect("{", "'{'");
      var body = [];
      while (!is("}") && !is("EOF")) { var s = sentenciaSegura(); if (s) body.push(s); }
      if (is("EOF")) fail("falta '}' para cerrar el bloque de la línea " + a.line);
      next();
      return node({ tipo: "Bloque", body: body, line: a.line });
    }
    // Condición entre paréntesis con recuperación propia, para no tragarse el bloque.
    function condicion(nombre) {
      expect("(", "'('");
      try {
        var c = expresion();
        if (!is(")")) fail("inesperado " + nombreTok(peek()) + ", se esperaba ')'", peek(), "condición de " + nombre + " sin ')'");
        next();
        return c;
      } catch (e) {
        if (!(e instanceof ParseError)) throw e;
        reportar(e);
        while (!is("EOF") && !is(")") && !is("{")) next();
        accept(")");
        return null;
      }
    }

    function declaracion() {
      var t = next();
      var nombre = expect("ID", "un identificador");
      var init = null;
      if (accept("=")) {
        init = expresion();
        if ((t.v === "Suna" || t.v === "Achunoca") && init.tipo !== "Arreglo")
          fail(t.v + " solo se puede inicializar con un arreglo [ … ]", toks[pos - 1]);
      }
      return node({ tipo: "Declaracion", vtipo: t.v, nombre: nombre.v, init: init, line: t.line });
    }

    function sentencia() {
      var t = peek();
      switch (t.k) {
        case "TIPO": { var d = declaracion(); puntoYComa(); return d; }
        case "IF": {
          next();
          var c = condicion("Fahacuca");
          var b = bloque(), el = null;
          if (accept("ELSE")) el = bloque();
          return node({ tipo: "Si", cond: c, entonces: b, sino: el, line: t.line });
        }
        case "WHILE": {
          next();
          var c2 = condicion("Izone");
          return node({ tipo: "Mientras", cond: c2, cuerpo: bloque(), line: t.line });
        }
        case "FOR": {
          next(); expect("(", "'('");
          if (!is("TIPO")) fail("Amuyiaca necesita declarar su variable (por ejemplo Histuca i = 0)");
          var ini = declaracion(); expect(";", "';'");
          var co = expresion(); expect(";", "';'");
          var act = asignacionDesde(expresion()); expect(")", "')'");
          return node({ tipo: "Para", init: ini, cond: co, act: act, cuerpo: bloque(), line: t.line });
        }
        case "SWITCH": {
          next(); expect("(", "'('"); var ex = expresion(); expect(")", "')'"); expect("{", "'{'");
          var casos = [];
          while (is("CASE")) {
            var ct = next(); var v = expresion(); expect(":", "':'");
            casos.push({ valor: v, cuerpo: bloque(), line: ct.line });
          }
          if (!casos.length) fail("Ys btasqua necesita al menos un Aquyne");
          expect("}", "'}'");
          return node({ tipo: "Escoger", expr: ex, casos: casos, line: t.line });
        }
        case "TRY": {
          next(); var cuerpo = bloque();
          expect("CATCH", "'Cam bquysqua'"); expect("(", "'('");
          var id = expect("ID", "un identificador"); expect(")", "')'");
          var manejo = bloque();
          return node({ tipo: "Intentar", cuerpo: cuerpo, error: id.v, manejo: manejo, line: t.line });
        }
        case "ASSERT": case "PRINT": {
          next(); expect("(", "'('"); var e = expresion(); expect(")", "')'"); puntoYComa();
          return node({ tipo: t.k === "PRINT" ? "Imprimir" : "Asegurar", expr: e, line: t.line });
        }
        case "RETURN": {
          next(); var r = expresion(); puntoYComa();
          return node({ tipo: "Retornar", expr: r, line: t.line });
        }
        case "FUNCION": return funcion();
        case "ELSE": fail("'Zac' sin un 'Fahacuca' antes");
        case "CASE": fail("'Aquyne' fuera de un 'Ys btasqua'");
        default: {
          var ex2 = expresion();
          if (is("=")) { var a = asignacionDesde(ex2); puntoYComa(); return a; }
          puntoYComa();
          return node({ tipo: "ExprSentencia", expr: ex2, line: t.line });
        }
      }
    }
    function asignacionDesde(destino) {
      var eq = expect("=", "'='");
      if (destino.tipo !== "Variable" && !(destino.tipo === "Indice" && destino.indices.length <= 2))
        fail("solo se puede asignar a una variable o a una posición de un arreglo", eq);
      var val = expresion();
      return node({ tipo: "Asignacion", destino: destino, valor: val, line: destino.line });
    }
    function funcion() {
      var t = next();
      var nombre = expect("ID", "el nombre de la función");
      expect("(", "'('");
      var params = [], nombrados = false;
      if (!is(")")) {
        do {
          var pt = expect("TIPO", "un tipo (Histuca, Azunga, …)");
          var pn = expect("ID", "el nombre del parámetro");
          var def = null;
          if (accept("=")) { def = expresion(); nombrados = true; }
          else if (nombrados) fail("los parámetros sin valor por defecto van antes de los que tienen valor", pn);
          params.push({ vtipo: pt.v, nombre: pn.v, def: def, line: pn.line });
        } while (accept(","));
      }
      expect(")", "')'");
      var ret = null;
      if (accept("->")) ret = expect("TIPO", "el tipo de retorno").v;
      var a = expect("{", "'{'");
      var body = [];
      while (!is("}") && !is("EOF")) { var s = sentenciaSegura(); if (s) body.push(s); }
      if (is("EOF")) fail("falta '}' para cerrar la función '" + nombre.v + "' (línea " + a.line + ")");
      next();
      return node({ tipo: "Funcion", nombre: nombre.v, params: params, ret: ret, body: body, line: t.line });
    }

    /* Expresiones, de menor a mayor precedencia (igual que los %left de Bison) */
    function binaria(sub, ops) {
      return function () {
        var l = sub();
        while (ops.indexOf(peek().k) >= 0) {
          var op = next(); var r = sub();
          l = node({ tipo: "Binaria", op: op.k, izq: l, der: r, line: op.line });
        }
        return l;
      };
    }
    var unaria, multiplicativa, aditiva, relacional, igualdad, yLogico, oLogico;
    unaria = function () {
      if (is("!") || is("-")) {
        var op = next();
        return node({ tipo: "Unaria", op: op.k, expr: unaria(), line: op.line });
      }
      return primaria();
    };
    multiplicativa = binaria(function () { return unaria(); }, ["*", "/", "%"]);
    aditiva = binaria(multiplicativa, ["+", "-"]);
    relacional = binaria(aditiva, ["<", ">", "<=", ">="]);
    igualdad = binaria(relacional, ["==", "!="]);
    yLogico = binaria(igualdad, ["&&"]);
    oLogico = binaria(yLogico, ["||"]);
    function expresion() { return oLogico(); }

    function primaria() {
      var t = peek();
      switch (t.k) {
        case "INT": next(); return node({ tipo: "Numero", vtipo: "Histuca", valor: t.num, line: t.line });
        case "FLOAT": next(); return node({ tipo: "Numero", vtipo: "Azunga", valor: t.num, line: t.line });
        case "STR": next(); return node({ tipo: "Texto", valor: t.str, line: t.line });
        case "VERDADERO": next(); return node({ tipo: "Logico", valor: true, line: t.line });
        case "FALSO": next(); return node({ tipo: "Logico", valor: false, line: t.line });
        case "(": { next(); var e = expresion(); expect(")", "')'"); return e; }
        case "[": {
          next(); var items = [];
          if (!is("]")) { do { items.push(expresion()); } while (accept(",")); }
          expect("]", "']'");
          return node({ tipo: "Arreglo", items: items, line: t.line });
        }
        case "REDUCCION": {
          next(); expect("(", "'('"); var x = expresion(); expect(")", "')'");
          return node({ tipo: "Reduccion", op: t.v, expr: x, line: t.line });
        }
        case "ID": {
          next();
          if (is("(")) {
            next(); var args = [], named = [];
            if (!is(")")) {
              do {
                if (is("ID") && peek(1).k === "=") {
                  var an = next(); next();
                  named.push({ nombre: an.v, expr: expresion() });
                } else {
                  if (named.length) fail("los argumentos posicionales van antes de los nombrados");
                  args.push(expresion());
                }
              } while (accept(","));
            }
            expect(")", "')'");
            return node({ tipo: "Llamada", nombre: t.v, args: args, nombrados: named, line: t.line });
          }
          var idx = [];
          while (is("[")) {
            if (idx.length === 2) fail("ChibchaScript admite como máximo dos índices: a[i][j]");
            next(); idx.push(expresion()); expect("]", "']'");
          }
          if (idx.length) return node({ tipo: "Indice", nombre: t.v, indices: idx, line: t.line });
          return node({ tipo: "Variable", nombre: t.v, line: t.line });
        }
        default:
          fail("inesperado " + nombreTok(t) + ", se esperaba una expresión", t);
      }
    }

    var ast = programa();
    return { ast: ast, nodos: nodos };
  }

  /* ---------------- Análisis semántico (tabla de símbolos con ámbitos) ---------------- */
  var NATIVAS = { largo: { params: 1, desc: "largo(x): cantidad de letras de un Cubun o de elementos de una Suna" } };

  function analyze(ast, diags) {
    var raiz = { etiqueta: "Global", nivel: 0, line: 1, simbolos: [], hijos: [], mapa: {} };
    var actual = raiz, pila = [raiz], totalSimbolos = 0, eventos = [];
    Object.keys(NATIVAS).forEach(function (n) {
      raiz.mapa[n] = { nombre: n, clase: "funcion", vtipo: "nativa", line: 0, firmas: ["nativa"], nativa: true };
    });
    function err(line, msg) { diags.push({ fase: "SEMÁNTICO", nivel: "error", line: line, msg: msg }); }
    function warn(line, msg) { diags.push({ fase: "SEMÁNTICO", nivel: "advertencia", line: line, msg: msg }); }
    function entrar(etiqueta, line) {
      var s = { etiqueta: etiqueta, nivel: actual.nivel + 1, line: line, simbolos: [], hijos: [], mapa: {}, padre: actual };
      actual.hijos.push(s); actual = s; pila.push(s);
      eventos.push({ e: "entrar", nivel: s.nivel, etiqueta: etiqueta, line: line });
    }
    function salir() {
      eventos.push({ e: "salir", nivel: actual.nivel, etiqueta: actual.etiqueta });
      pila.pop(); actual = pila[pila.length - 1];
    }
    function buscar(nombre, clase) {
      for (var s = actual; s; s = s.padre) {
        var x = s.mapa[nombre];
        if (x && (!clase || x.clase === clase)) return x;
      }
      return null;
    }
    function declararVar(nombre, vtipo, line) {
      var previo = actual.mapa[nombre];
      if (previo) {
        err(line, "Redefinición de '" + nombre + "' en el mismo ámbito (declarado en línea " + previo.line + ")");
        return;
      }
      for (var s = actual.padre; s; s = s.padre) {
        var o = s.mapa[nombre];
        if (o && !o.nativa) {
          warn(line, "La variable local '" + nombre + "' (" + vtipo + ") oculta a la " + (o.clase === "funcion" ? "función" : "variable") +
            " '" + nombre + "' declarada en línea " + o.line + " (ámbito " + s.etiqueta.toLowerCase() + ")");
          break;
        }
      }
      var sim = { nombre: nombre, clase: "variable", vtipo: vtipo, line: line };
      actual.mapa[nombre] = sim; actual.simbolos.push(sim); totalSimbolos++;
      eventos.push({ e: "declarar", nivel: actual.nivel, nombre: nombre, vtipo: vtipo, line: line });
    }
    function declararFuncion(f) {
      var firma = f.params.length ? f.params.map(function (p) { return p.vtipo; }).join("_") : "void";
      var previo = actual.mapa[f.nombre];
      if (previo && previo.clase === "variable") {
        err(f.line, "Conflicto de nombre: '" + f.nombre + "' ya existe como variable en línea " + previo.line);
        return;
      }
      if (previo && previo.nativa) {
        err(f.line, "'" + f.nombre + "' es una función nativa del playground y no se puede redefinir");
        return;
      }
      if (previo) {
        if (previo.firmas.indexOf(firma) >= 0) {
          err(f.line, "Redefinición de la función '" + f.nombre + "' con la misma firma '" + firma + "'");
          return;
        }
        previo.firmas.push(firma);
        previo.sobrecargas.push({ firma: firma, ret: f.ret || "void", line: f.line });
        eventos.push({ e: "funcion", nivel: actual.nivel, nombre: f.nombre, firma: firma, line: f.line });
        return;
      }
      var sim = { nombre: f.nombre, clase: "funcion", vtipo: "Bquysqua", line: f.line, firmas: [firma],
        sobrecargas: [{ firma: firma, ret: f.ret || "void", line: f.line }] };
      actual.mapa[f.nombre] = sim; actual.simbolos.push(sim); totalSimbolos++;
      eventos.push({ e: "funcion", nivel: actual.nivel, nombre: f.nombre, firma: firma, line: f.line });
    }

    function sent(n) {
      if (!n) return;
      switch (n.tipo) {
        case "Declaracion": expr(n.init); declararVar(n.nombre, n.vtipo, n.line); break;
        case "Asignacion":
          if (!buscar(n.destino.nombre, "variable"))
            err(n.line, "Asignación a variable '" + n.destino.nombre + "' no declarada");
          (n.destino.indices || []).forEach(expr);
          expr(n.valor); break;
        case "Si":
          expr(n.cond); bloq(n.entonces, "Fahacuca"); if (n.sino) bloq(n.sino, "Zac"); break;
        case "Mientras": expr(n.cond); bloq(n.cuerpo, "Izone"); break;
        case "Para":
          entrar("Amuyiaca", n.line);
          sent(n.init); expr(n.cond); sent(n.act); bloq(n.cuerpo, "Cuerpo de Amuyiaca");
          salir(); break;
        case "Escoger":
          expr(n.expr); n.casos.forEach(function (c) { expr(c.valor); bloq(c.cuerpo, "Aquyne"); }); break;
        case "Intentar":
          bloq(n.cuerpo, "Bquys bchibysuca");
          entrar("Cam bquysqua", n.manejo.line);
          declararVar(n.error, "Cubun", n.manejo.line);
          n.manejo.body.forEach(sent);
          salir(); break;
        case "Asegurar": case "Imprimir": case "Retornar": case "ExprSentencia": expr(n.expr); break;
        case "Funcion":
          declararFuncion(n);
          entrar("Bquysqua " + n.nombre, n.line);
          n.params.forEach(function (p) { expr(p.def); declararVar(p.nombre, p.vtipo, p.line); });
          n.body.forEach(sent);
          salir(); break;
        case "Bloque": bloq(n, "Bloque"); break;
      }
    }
    function bloq(b, etiqueta) { entrar(etiqueta, b.line); b.body.forEach(sent); salir(); }
    function expr(e) {
      if (!e) return;
      switch (e.tipo) {
        case "Variable":
          if (!buscar(e.nombre, "variable")) err(e.line, "Variable '" + e.nombre + "' no declarada"); break;
        case "Indice":
          if (!buscar(e.nombre, "variable")) err(e.line, "Arreglo '" + e.nombre + "' no declarado");
          e.indices.forEach(expr); break;
        case "Binaria": expr(e.izq); expr(e.der); break;
        case "Unaria": case "Reduccion": expr(e.expr); break;
        case "Arreglo": e.items.forEach(expr); break;
        case "Llamada":
          if (!buscar(e.nombre, "funcion"))
            warn(e.line, "Invocación de la función '" + e.nombre + "' no declarada previamente");
          e.args.forEach(expr); e.nombrados.forEach(function (a) { expr(a.expr); }); break;
      }
    }
    ast.body.forEach(sent);
    return { ambitos: raiz, simbolos: totalSimbolos, eventos: eventos };
  }

  /* ---------------- Intérprete ---------------- */
  function V(t, v) { return { t: t, v: v }; }
  function esNum(x) { return x && (x.t === "Histuca" || x.t === "Azunga"); }

  function RuntimeError(msg, line, fatal) { this.msg = msg; this.line = line; this.fatal = !!fatal; }
  function Retorno(valor) { this.valor = valor; }
  function Fin() {}

  function formatear(x, anidado) {
    if (x === null || x === undefined) return "(nada)";
    switch (x.t) {
      case "Histuca": return String(x.v);
      case "Azunga":
        if (!isFinite(x.v)) return String(x.v);
        if (Number.isInteger(x.v)) return x.v.toFixed(1);
        return String(parseFloat(x.v.toFixed(6)));
      case "Ocasa": return x.v ? "Ocanxinga" : "Yenza";
      case "Cubun": return anidado ? JSON.stringify(x.v) : x.v;
      case "Suna": return "[" + x.v.map(function (e) { return formatear(e, true); }).join(", ") + "]";
    }
    return String(x.v);
  }
  function nombreTipo(x) {
    if (!x) return "nada";
    return x.t;
  }

  function run(ast, opciones) {
    opciones = opciones || {};
    var LIMITE = opciones.limitePasos || 2000000;
    var salida = [], pasos = 0, profundidad = 0, MAXPROF = 1200;
    var MAXLINEAS = 4000;

    function Env(padre) { this.vars = Object.create(null); this.funcs = Object.create(null); this.padre = padre; }
    Env.prototype.buscarVar = function (n) { for (var e = this; e; e = e.padre) if (n in e.vars) return e.vars[n]; return null; };

    function paso(line) {
      if (++pasos > LIMITE) throw new RuntimeError("Se superó el límite de " + LIMITE.toLocaleString("es-CO") + " pasos. ¿Un ciclo que nunca termina?", line, true);
    }
    function imprimir(texto) {
      if (salida.length >= MAXLINEAS) throw new RuntimeError("Demasiadas líneas de salida (máximo " + MAXLINEAS + ")", null, true);
      salida.push(texto);
    }

    function porDefecto(vt) {
      switch (vt) {
        case "Histuca": return V("Histuca", 0);
        case "Azunga": return V("Azunga", 0);
        case "Ocasa": return V("Ocasa", false);
        case "Cubun": return V("Cubun", "");
        default: return V("Suna", []);
      }
    }
    function convertir(vt, val, line, que) {
      if (val === null || val === undefined) throw new RuntimeError(que + ": la expresión no devuelve ningún valor", line);
      var ok = false;
      switch (vt) {
        case "Histuca": ok = val.t === "Histuca"; break;
        case "Azunga": if (esNum(val)) return V("Azunga", val.v); break;
        case "Ocasa": ok = val.t === "Ocasa"; break;
        case "Cubun": ok = val.t === "Cubun"; break;
        case "Suna": ok = val.t === "Suna"; break;
        case "Achunoca": ok = val.t === "Suna" && val.v.every(function (f) { return f.t === "Suna"; }); break;
      }
      if (!ok) throw new RuntimeError(que + ": no se puede guardar un " + nombreTipo(val) + " (" + formatear(val, true) + ") en un " + vt, line);
      return val;
    }
    function copiar(val) {
      if (val && val.t === "Suna") return V("Suna", val.v.map(copiar));
      return val;
    }

    function ejecutarLista(lista, env) { for (var i = 0; i < lista.length; i++) ejecutar(lista[i], env); }
    function comoLogico(x, line, donde) {
      if (!x || x.t !== "Ocasa") throw new RuntimeError(donde + " necesita un Ocasa (Ocanxinga o Yenza), recibió " + nombreTipo(x), line);
      return x.v;
    }
    function ejecutar(n, env) {
      paso(n.line);
      switch (n.tipo) {
        case "Declaracion": {
          var val = n.init ? convertir(n.vtipo, copiar(evaluar(n.init, env)), n.line, "Declaración de '" + n.nombre + "'") : porDefecto(n.vtipo);
          env.vars[n.nombre] = { vtipo: n.vtipo, val: val };
          return;
        }
        case "Asignacion": {
          var celda = env.buscarVar(n.destino.nombre);
          if (!celda) throw new RuntimeError("Variable '" + n.destino.nombre + "' no declarada", n.line);
          var nuevo = copiar(evaluar(n.valor, env));
          if (n.destino.tipo === "Variable") {
            celda.val = convertir(celda.vtipo, nuevo, n.line, "Asignación a '" + n.destino.nombre + "'");
            return;
          }
          var cont = celda.val, idx = n.destino.indices;
          for (var k = 0; k < idx.length - 1; k++) cont = elemento(cont, evaluar(idx[k], env), n.line, n.destino.nombre);
          var ultimo = indice(cont, evaluar(idx[idx.length - 1], env), n.line, n.destino.nombre);
          if (cont.t === "Cubun") throw new RuntimeError("Un Cubun no se puede modificar letra por letra; arma uno nuevo con +", n.line);
          if (nuevo === null) throw new RuntimeError("La expresión no devuelve ningún valor", n.line);
          cont.v[ultimo] = nuevo;
          return;
        }
        case "Si":
          if (comoLogico(evaluar(n.cond, env), n.line, "Fahacuca")) ejecutarLista(n.entonces.body, new Env(env));
          else if (n.sino) ejecutarLista(n.sino.body, new Env(env));
          return;
        case "Mientras":
          while (comoLogico(evaluar(n.cond, env), n.line, "Izone")) { paso(n.line); ejecutarLista(n.cuerpo.body, new Env(env)); }
          return;
        case "Para": {
          var penv = new Env(env);
          ejecutar(n.init, penv);
          while (comoLogico(evaluar(n.cond, penv), n.line, "Amuyiaca")) {
            paso(n.line);
            ejecutarLista(n.cuerpo.body, new Env(penv));
            ejecutar(n.act, penv);
          }
          return;
        }
        case "Escoger": {
          var x = evaluar(n.expr, env);
          for (var c = 0; c < n.casos.length; c++) {
            if (iguales(x, evaluar(n.casos[c].valor, env))) { ejecutarLista(n.casos[c].cuerpo.body, new Env(env)); return; }
          }
          return;
        }
        case "Intentar":
          try { ejecutarLista(n.cuerpo.body, new Env(env)); }
          catch (e) {
            if (!(e instanceof RuntimeError) || e.fatal) throw e;
            var cenv = new Env(env);
            cenv.vars[n.error] = { vtipo: "Cubun", val: V("Cubun", e.msg + (e.line ? " (línea " + e.line + ")" : "")) };
            ejecutarLista(n.manejo.body, cenv);
          }
          return;
        case "Asegurar":
          if (!comoLogico(evaluar(n.expr, env), n.line, "Ocasac zegusqua"))
            throw new RuntimeError("Ocasac zegusqua: la condición es Yenza", n.line);
          return;
        case "Imprimir": {
          var v = evaluar(n.expr, env);
          if (v === null) throw new RuntimeError("Muyian bgasqua: la expresión no devuelve ningún valor", n.line);
          imprimir(formatear(v)); return;
        }
        case "Retornar": throw new Retorno(evaluar(n.expr, env));
        case "ExprSentencia": evaluar(n.expr, env); return;
        case "Funcion":
          (env.funcs[n.nombre] = env.funcs[n.nombre] || []).push({ nodo: n, clausura: env });
          return;
      }
    }

    function indice(cont, i, line, nombre) {
      if (!i || i.t !== "Histuca") throw new RuntimeError("El índice de '" + nombre + "' debe ser Histuca", line);
      if (!cont || (cont.t !== "Suna" && cont.t !== "Cubun")) throw new RuntimeError("'" + nombre + "' no es una Suna ni un Cubun", line);
      var len = cont.v.length;
      if (i.v < 0 || i.v >= len) throw new RuntimeError("Índice " + i.v + " fuera de rango en '" + nombre + "' (tiene " + len + " elementos)", line);
      return i.v;
    }
    function elemento(cont, i, line, nombre) {
      var k = indice(cont, i, line, nombre);
      return cont.t === "Cubun" ? V("Cubun", cont.v[k]) : cont.v[k];
    }
    function iguales(a, b) {
      if (esNum(a) && esNum(b)) return a.v === b.v;
      if (!a || !b || a.t !== b.t) return false;
      if (a.t === "Suna") {
        if (a.v.length !== b.v.length) return false;
        for (var i = 0; i < a.v.length; i++) if (!iguales(a.v[i], b.v[i])) return false;
        return true;
      }
      return a.v === b.v;
    }
    function aplanar(x, line, op) {
      if (!x || x.t !== "Suna") throw new RuntimeError(op + " necesita una Suna, recibió " + nombreTipo(x), line);
      var out = [];
      (function rec(a) { a.v.forEach(function (e) { if (e.t === "Suna") rec(e); else out.push(e); }); })(x);
      out.forEach(function (e) { if (!esNum(e)) throw new RuntimeError(op + " solo trabaja con números; encontró un " + e.t, line); });
      return out;
    }

    function evaluar(e, env) {
      switch (e.tipo) {
        case "Numero": return V(e.vtipo, e.valor);
        case "Texto": return V("Cubun", e.valor);
        case "Logico": return V("Ocasa", e.valor);
        case "Arreglo": return V("Suna", e.items.map(function (x) {
          var v = evaluar(x, env);
          if (v === null) throw new RuntimeError("Un elemento del arreglo no devuelve valor", e.line);
          return copiar(v);
        }));
        case "Variable": {
          var c = env.buscarVar(e.nombre);
          if (!c) throw new RuntimeError("Variable '" + e.nombre + "' no declarada", e.line);
          return c.val;
        }
        case "Indice": {
          var c2 = env.buscarVar(e.nombre);
          if (!c2) throw new RuntimeError("'" + e.nombre + "' no declarado", e.line);
          var cont = c2.val;
          for (var k = 0; k < e.indices.length; k++) cont = elemento(cont, evaluar(e.indices[k], env), e.line, e.nombre);
          return cont;
        }
        case "Unaria": {
          var x = evaluar(e.expr, env);
          if (e.op === "!") return V("Ocasa", !comoLogico(x, e.line, "El operador !"));
          if (!esNum(x)) throw new RuntimeError("No se puede negar un " + nombreTipo(x), e.line);
          return V(x.t, -x.v);
        }
        case "Binaria": return binaria(e, env);
        case "Reduccion": {
          var nums = aplanar(evaluar(e.expr, env), e.line, e.op);
          var flot = nums.some(function (n) { return n.t === "Azunga"; });
          var t = flot ? "Azunga" : "Histuca";
          var vs = nums.map(function (n) { return n.v; });
          switch (e.op) {
            case "Hatan": return V(t, vs.reduce(function (a, b) { return a + b; }, 0));
            case "Fiec agasqua": return V(t, vs.reduce(function (a, b) { return a * b; }, 1));
            case "Cuhuma":
              if (!vs.length) throw new RuntimeError("Cuhuma de una Suna vacía", e.line);
              return V(t, Math.max.apply(null, vs));
            case "Inguezunga":
              if (!vs.length) throw new RuntimeError("Inguezunga de una Suna vacía", e.line);
              return V(t, Math.min.apply(null, vs));
          }
          break;
        }
        case "Llamada": return llamar(e, env);
      }
      throw new RuntimeError("Expresión desconocida", e.line);
    }

    function binaria(e, env) {
      var op = e.op;
      if (op === "&&") {
        if (!comoLogico(evaluar(e.izq, env), e.line, "&&")) return V("Ocasa", false);
        return V("Ocasa", comoLogico(evaluar(e.der, env), e.line, "&&"));
      }
      if (op === "||") {
        if (comoLogico(evaluar(e.izq, env), e.line, "||")) return V("Ocasa", true);
        return V("Ocasa", comoLogico(evaluar(e.der, env), e.line, "||"));
      }
      var a = evaluar(e.izq, env), b = evaluar(e.der, env);
      if (a === null || b === null) throw new RuntimeError("Una función sin Zuhuscansuca no devuelve valor", e.line);
      if (op === "==") return V("Ocasa", iguales(a, b));
      if (op === "!=") return V("Ocasa", !iguales(a, b));
      if (op === "+" && (a.t === "Cubun" || b.t === "Cubun")) return V("Cubun", formatear(a) + formatear(b));
      if (op === "<" || op === ">" || op === "<=" || op === ">=") {
        var compar = (esNum(a) && esNum(b)) || (a.t === "Cubun" && b.t === "Cubun");
        if (!compar) throw new RuntimeError("No se puede comparar un " + a.t + " con un " + b.t, e.line);
        var r = op === "<" ? a.v < b.v : op === ">" ? a.v > b.v : op === "<=" ? a.v <= b.v : a.v >= b.v;
        return V("Ocasa", r);
      }
      if (!esNum(a) || !esNum(b)) throw new RuntimeError("No se puede aplicar '" + op + "' a un " + a.t + " y un " + b.t, e.line);
      var t = a.t === "Azunga" || b.t === "Azunga" ? "Azunga" : "Histuca";
      switch (op) {
        case "+": return V(t, a.v + b.v);
        case "-": return V(t, a.v - b.v);
        case "*": return V(t, a.v * b.v);
        case "/":
          if (b.v === 0) throw new RuntimeError("División por cero", e.line);
          return V(t, t === "Histuca" ? Math.trunc(a.v / b.v) : a.v / b.v);
        case "%":
          if (b.v === 0) throw new RuntimeError("Módulo por cero", e.line);
          return V(t, a.v % b.v);
      }
      throw new RuntimeError("Operador desconocido " + op, e.line);
    }

    function compatible(vt, x) {
      if (!x) return -1;
      if (vt === x.t) return 2;
      if (vt === "Azunga" && x.t === "Histuca") return 1;
      if (vt === "Achunoca" && x.t === "Suna") return 2;
      return -1;
    }

    function llamar(e, env) {
      if (e.nombre === "largo" && !buscarFuncion(e.nombre, env).length) {
        if (e.args.length !== 1 || e.nombrados.length) throw new RuntimeError("largo() recibe un solo argumento", e.line);
        var x = evaluar(e.args[0], env);
        if (!x || (x.t !== "Cubun" && x.t !== "Suna")) throw new RuntimeError("largo() necesita un Cubun o una Suna", e.line);
        return V("Histuca", x.v.length);
      }
      var defs = buscarFuncion(e.nombre, env);
      if (!defs.length) throw new RuntimeError("La función '" + e.nombre + "' no existe (todavía)", e.line);
      var args = e.args.map(function (a) { return evaluar(a, env); });
      var named = e.nombrados.map(function (a) { return { nombre: a.nombre, val: evaluar(a.expr, env) }; });
      var mejor = null, mejorPuntaje = -1;
      defs.forEach(function (d) {
        var ps = d.nodo.params, puntaje = 0, ok = args.length <= ps.length;
        for (var i = 0; ok && i < args.length; i++) {
          var c = compatible(ps[i].vtipo, args[i]); if (c < 0) ok = false; else puntaje += c;
        }
        var usados = {};
        for (var j = 0; ok && j < named.length; j++) {
          var idx = -1;
          for (var q = 0; q < ps.length; q++) if (ps[q].nombre === named[j].nombre) idx = q;
          if (idx < args.length || usados[idx]) { ok = false; break; }
          var c2 = compatible(ps[idx].vtipo, named[j].val); if (c2 < 0) ok = false; else puntaje += c2;
          usados[idx] = 1;
        }
        for (var r = args.length; ok && r < ps.length; r++) if (!usados[r] && !ps[r].def) ok = false;
        if (ok && puntaje > mejorPuntaje) { mejor = d; mejorPuntaje = puntaje; }
      });
      if (!mejor) {
        var tipos = args.map(nombreTipo).join(", ");
        throw new RuntimeError("Ninguna versión de '" + e.nombre + "' acepta (" + tipos + ")", e.line);
      }
      if (++profundidad > MAXPROF) { profundidad = 0; throw new RuntimeError("Demasiada recursión en '" + e.nombre + "' (más de " + MAXPROF + " llamadas anidadas)", e.line, true); }
      var f = mejor.nodo, fenv = new Env(mejor.clausura);
      try {
        f.params.forEach(function (p, i) {
          var val;
          if (i < args.length) val = args[i];
          else {
            var nm = named.filter(function (a) { return a.nombre === p.nombre; })[0];
            val = nm ? nm.val : evaluar(p.def, fenv);
          }
          fenv.vars[p.nombre] = { vtipo: p.vtipo, val: convertir(p.vtipo, copiar(val), e.line, "Parámetro '" + p.nombre + "' de " + f.nombre) };
        });
        ejecutarLista(f.body, fenv);
      } catch (r) {
        if (r instanceof Retorno) {
          profundidad--;
          if (f.ret) return convertir(f.ret, r.valor, f.line, "Retorno de '" + f.nombre + "'");
          return r.valor;
        }
        profundidad--;
        throw r;
      }
      profundidad--;
      if (f.ret) throw new RuntimeError("'" + f.nombre + "' terminó sin Zuhuscansuca y debía devolver un " + f.ret, f.line);
      return null;
    }
    function buscarFuncion(nombre, env) {
      var out = [];
      for (var e = env; e; e = e.padre) if (e.funcs[nombre]) out = out.concat(e.funcs[nombre]);
      return out;
    }

    var global = new Env(null), error = null, t0 = Date.now();
    try { ejecutarLista(ast.body, global); }
    catch (e) {
      if (e instanceof Retorno || e instanceof Fin) { /* Zuhuscansuca en el nivel global termina el programa */ }
      else if (e instanceof RuntimeError) error = { msg: e.msg, line: e.line };
      else if (e instanceof RangeError) error = { msg: "Demasiada recursión: la pila del navegador se llenó", line: null };
      else throw e;
    }
    return { salida: salida, error: error, pasos: pasos, ms: Date.now() - t0 };
  }

  /* ---------------- Todo junto ---------------- */
  function compile(src) {
    var diags = [];
    var toks = tokenize(src, diags);
    var p = parse(toks, diags);
    var sem = analyze(p.ast, diags);
    diags.sort(function (a, b) { return (a.line || 0) - (b.line || 0); });
    var errores = diags.filter(function (d) { return d.nivel === "error"; }).length;
    return { tokens: toks, ast: p.ast, nodos: p.nodos, sem: sem, diags: diags, errores: errores };
  }

  var api = { tokenize: tokenize, parse: parse, analyze: analyze, run: run, compile: compile,
    formatear: formatear, DICCIONARIO: DICCIONARIO, TIPOS: TIPOS, NATIVAS: NATIVAS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ChibchaScript = api;
})(this);
