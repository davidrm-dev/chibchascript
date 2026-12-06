# Genera la PRIMERA versión del deck (project/deck.json, deck.css y slides/*.html).
# OJO: el deck se editó después en el visor de claude.ai y project/ ya refleja esa versión
# (sin portada ni lectura; con facundo y comunidad). Correr este script la sobrescribe.
import json, os, datetime
R = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(R, "project")
B = {
 "balsa": "f714ac79c1eabfda4c34afd7c508fa71", "mapa": "c66aa595d5e11c9a6abbc58ce37e5c9e",
 "cojines": "a79404eaaf9c719b074978dc4b7dee68", "navajo": "93e44681f58252f723b487b387f797ed",
 "enigma": "22eeb8ce15fbb3c540185c77b49308e7", "lugo": "f6274d3f21a92cfad0b43bfcf0f11ec2",
 "tunja": "8a97d514d07f9e24dc0d2ae54fb9e375", "catalina": "a43f1b1199f373645d73f6c768ff6426",
 "tequendama": "e9a139e6b641504751660af1e2d10156", "iguaque": "91bfe5b3c2ba401b739f36150a3c8664",
 "carlos3": "307651e45cf2613a796dff9a8e899ab3", "templo": "70cff97054a4c0c4d169b211612e3630",
 "bombe": "b4aebec08ed529bdf67040d558d75660", "tunjo": "6d8c4025b8273de69c391a1dc4ce76ae",
 "uricoechea": "2cf731d5f9afa2ae1ad8e867492ad587", "playground": "d556f412ca0d73202d8aecfa9b860db7",
 "mutis": "044523e3d13905e9f40d7f9bccecc77d",
}
def img(k): return "/_blob/" + B[k]

CSS = """
:root {
  --night: #13201a; --paramo: #23493d; --mist: #eef0e9; --gold: #d9a63e;
  --ink: #15201b; --ink-soft: #3d4a43; --mist-soft: #c3d2c9; --code-bg: #0c1511;
  --c-key: #e8b95c; --c-ctrl: #8fd2b6; --c-str: #a9d891; --c-num: #82c6dc; --c-com: #7d8a82; --c-err: #f19488;
}
section { padding: 128px; background: var(--mist); color: var(--ink); font-family: 'Archivo', Arial, sans-serif; display: flex; flex-direction: column; gap: 32px; }
section.dark { background: var(--night); color: var(--mist); }
section.paramo { background: var(--paramo); color: var(--mist); }
section.gold { background: var(--gold); color: var(--ink); }
.hero { font-size: 144px; font-weight: 800; letter-spacing: -0.035em; line-height: 0.95; margin: 0; }
.h1 { font-size: 88px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.02; margin: 0; }
.h2 { font-size: 56px; font-weight: 750; letter-spacing: -0.015em; line-height: 1.1; margin: 0; }
.h3 { font-size: 36px; font-weight: 700; line-height: 1.15; margin: 0; }
.body { font-size: 36px; line-height: 1.35; margin: 0; }
.small { font-size: 26px; line-height: 1.4; margin: 0; }
.dark .soft, .paramo .soft { color: var(--mist-soft); }
.soft { color: var(--ink-soft); }
.gold-text { color: var(--gold); }
.dark-gold { color: #8a5d0a; }
.code { font-family: 'JetBrains Mono', 'Courier New', monospace; font-size: 34px; line-height: 1.55; background: var(--code-bg); color: #e7ebe5; padding: 40px 48px; margin: 0; border-radius: 0; }
.code .k { color: var(--c-key); font-weight: 600; }
.code .c { color: var(--c-ctrl); font-weight: 600; }
.code .s { color: var(--c-str); }
.code .n { color: var(--c-num); }
.code .m { color: var(--c-com); font-style: italic; }
.code .e { color: var(--c-err); font-weight: 600; }
.mono { font-family: 'JetBrains Mono', 'Courier New', monospace; }
.bleed { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: cover; }
.pane { position: absolute; top: 0; height: 1080px; }
.scrim { background: rgba(12, 20, 16, 0.80); }
.pin { position: absolute; display: flex; flex-direction: column; gap: 28px; }
.row { display: flex; gap: 40px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 48px; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 72px; }
.tile { display: flex; flex-direction: column; gap: 14px; }
.tile img { width: 100%; height: 420px; object-fit: cover; }
.tile .blank { height: 420px; background: var(--paramo); display: flex; align-items: center; justify-content: center; }
.words { display: flex; flex-wrap: wrap; gap: 18px 56px; }
.words .w { font-size: 88px; font-weight: 800; letter-spacing: -0.02em; margin: 0; line-height: 1.05; }
.tbl { border-collapse: collapse; width: 100%; font-size: 36px; color: inherit; }
.tbl td { font-size: inherit; color: inherit; }
.dark .tbl, .paramo .tbl { color: var(--mist); }
.tbl th { text-align: left; font-size: 26px; font-weight: 600; padding: 12px 20px; color: var(--ink-soft); }
.tbl td { padding: 18px 20px; border-top: 3px solid #d3d9cd; vertical-align: top; }
.dark .tbl td { border-top-color: #2b3a33; }
.dark .tbl th { color: var(--mist-soft); }
.tbl td.big { font-weight: 800; }
.box { border: 4px solid var(--gold); padding: 26px 32px 32px; display: flex; flex-direction: column; gap: 22px; }
.box.b2 { border-color: var(--c-ctrl); }
.box.b3 { border-color: var(--c-num); }
.box.b4 { border-color: var(--mist-soft); }
.stage { background: #1b2a23; padding: 40px 36px; display: flex; flex-direction: column; gap: 18px; flex: 1; min-height: 340px; }
.stage .h3 { font-size: 44px; }
.stage .h3 { color: var(--gold); }
.foot { position: absolute; left: 128px; bottom: 64px; font-size: 24px; margin: 0; }
.year { font-size: 144px; font-weight: 800; letter-spacing: -0.04em; line-height: 0.9; margin: 0; color: var(--gold); }
.frame { background: #0a110e; }
@keyframes rise { from { opacity: 0; transform: translateY(28px); } }
@keyframes fade { from { opacity: 0; } }
.a1 { animation: rise 0.6s ease-out both; }
.a2 { animation: rise 0.6s ease-out 0.15s both; }
.a3 { animation: rise 0.6s ease-out 0.3s both; }
.a4 { animation: rise 0.6s ease-out 0.45s both; }
.fi { animation: fade 0.9s ease-out both; }
.fragment { opacity: 0; transform: translateY(16px); transition: opacity 0.4s, transform 0.4s; }
.fragment.visible { opacity: 1; transform: none; }
"""

def code(lines):
    return '<p class="code">' + "<br>".join(lines) + "</p>"

HUNZA = code([
 '<span class="k">Cubun</span> saludo = <span class="s">"Hola, Hunza"</span>;',
 '<span class="k">Ocasa</span> estamosAqui = <span class="c">Ocanxinga</span>;',
 '',
 '<span class="c">Fahacuca</span> (estamosAqui) {',
 '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">Muyian bgasqua</span>(saludo);',
 '} <span class="c">Zac</span> {',
 '&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">Muyian bgasqua</span>(<span class="s">"Yenza"</span>);',
 '}'])

def momento(sid, imgk, alt, year, title, text, n, notes):
    return (sid, f'''<section id="{sid}" class="dark" data-transition="fade">
<img class="pane fi" src="{img(imgk)}" alt="{alt}" style="left:0; width:760px; object-fit:cover;">
<div class="pin" style="left:880px; top:240px; width:912px;">
<p class="year a1">{year}</p>
<h2 class="h2 a2">{title}</h2>
<p class="body soft a3">{text}</p>
</div>
<p class="foot soft" style="left:880px;">Cómo se pierde una lengua · {n} de 4</p>
<aside>{notes}</aside>
</section>''')

S = []
S.append(("portada", f'''<section id="portada" class="dark" data-transition="fade">
<img class="pane fi" src="{img('balsa')}" alt="Balsa muisca de oro, Museo del Oro de Bogotá" style="left:800px; width:1120px; object-fit:cover;">
<div class="pin" style="left:128px; top:300px; width:760px;">
<h1 class="hero a1">ChibchaScript</h1>
<p class="body soft a2">Un lenguaje de programación con raíces muiscas</p>
<p class="small gold-text a3">David Rodríguez Medina · Tunja, Boyacá</p>
</div>
<aside>Deja esta diapositiva mientras la gente se acomoda. La balsa muisca del Museo del Oro: la ceremonia de El Dorado en la laguna de Guatavita. No digas tu nombre todavía: pasa a la siguiente.</aside>
</section>'''))

S.append(("misterio", f'''<section id="misterio" class="dark" style="justify-content:center;">
<div class="a1">{HUNZA}</div>
<h2 class="h2 gold-text a3">¿Qué lenguaje es este?</h2>
<aside>Silencio 5 segundos. «¿Alguien sabe qué lenguaje es? No es Python, no es Rust. En 30 minutos todos ustedes lo van a poder leer en voz alta.» Bucle abierto: se cierra en la diapositiva «Ahora léanlo conmigo».</aside>
</section>'''))

S.append(("yo", f'''<section id="yo" class="row" style="flex-direction:row; align-items:center; gap:96px;">
<div style="display:flex; flex-direction:column; gap:28px; flex:1;">
<h1 class="h1 a1">Hola, soy David</h1>
<p class="body a2">[Tu rol hoy]</p>
<p class="body a2">[Tu comunidad]</p>
<p class="body soft a3">Hoy no les vengo a hablar de IA.</p>
</div>
<img alt="Foto de David" style="width:560px; height:640px; object-fit:cover; background:#d3d9cd;">
<aside>Un minuto. Nombre, qué haces, UNA cosa de tu trabajo en comunidad. Lo demás va al final con tu LinkedIn. Reemplaza los corchetes y arrastra tu foto al recuadro.</aside>
</section>'''))

S.append(("descanso", '''<section id="descanso" class="gold" style="justify-content:center;">
<h1 class="h1 a1">Un descanso dopamínico</h1>
<p class="h2 a2">Levanta la mano si eres de Boyacá.</p>
<aside>«Llevamos todo el día hablando de computadoras e IA. Les propongo un descanso: algo que aprendí de nuestra cultura.» Manos arriba: ¿Boyacá? ¿Cundinamarca? ¿Quién tiene abuelos de por aquí?</aside>
</section>'''))

S.append(("palabras", '''<section id="palabras" class="dark">
<h2 class="h2 a1">Hoy dijiste una palabra muisca.</h2>
<div class="words a2">
<p class="w gold-text">Boyacá</p><p class="w gold-text">Tunja</p><p class="w gold-text">Sogamoso</p><p class="w gold-text">Duitama</p>
<p class="w gold-text">Chía</p><p class="w gold-text">Zipaquirá</p><p class="w gold-text">Guatavita</p><p class="w gold-text">Iguaque</p>
<p class="w">curuba</p><p class="w">guadua</p><p class="w">toche</p>
</div>
<aside>«Levanten la mano si hoy dijeron una palabra muisca.» Casi nadie. Lee las palabras despacio. «Ahora sí, todos.» Frase clave: hablamos muisca todos los días sin saberlo.</aside>
</section>'''))

S.append(("hunza", f'''<section id="hunza" class="dark" data-transition="fade">
<img class="bleed fi" src="{img('tunja')}" alt="Plaza de Bolívar de Tunja de noche">
<div class="scrim" style="position:absolute; left:0; top:640px; width:1920px; height:440px;"></div>
<div class="pin" style="left:128px; top:700px; width:1664px; gap:20px;">
<h1 class="h1 a1">Estás sentado sobre Hunza.</h1>
<p class="body soft a2">Tunja se fundó en 1539 sobre la capital del zaque.</p>
</div>
<aside>Antes de Tunja estaba Hunza. Gonzalo Suárez Rendón fundó la ciudad el 6 de agosto de 1539 sobre la sede del zaque.</aside>
</section>'''))

S.append(("zaque", f'''<section id="zaque">
<img class="pane fi" src="{img('cojines')}" alt="Cojines del Zaque, Tunja" style="left:0; width:860px; object-fit:cover;">
<div class="pin" style="left:980px; top:200px; width:812px; gap:36px;">
<h2 class="h2 a1">Dos señores, un altiplano</h2>
<div class="a2" style="display:flex; flex-direction:column; gap:10px;"><h3 class="h3">Zaque</h3><p class="body soft">Gobernaba el norte desde Hunza (Tunja).</p></div>
<div class="a3" style="display:flex; flex-direction:column; gap:10px;"><h3 class="h3">Zipa</h3><p class="body soft">Gobernaba el sur desde Bacatá (Bogotá).</p></div>
</div>
<p class="foot soft" style="left:980px;">Cojines del Zaque, Tunja. Se pueden visitar mañana.</p>
<aside>Los Cojines del Zaque y el Pozo de Hunzahúa (Pozo de Donato) están en Tunja. El Templo del Sol reconstruido está en Sogamoso.</aside>
</section>'''))

S.append(("dioses", f'''<section id="dioses" class="dark">
<h2 class="h2 a1">Los dioses del altiplano</h2>
<div class="grid4 a2">
<div class="tile"><img src="{img('iguaque')}" alt="Laguna de Iguaque"><h3 class="h3 gold-text">Bachué</h3><p class="small soft">La madre. Sale de la laguna de Iguaque.</p></div>
<div class="tile"><img src="{img('templo')}" alt="Templo del Sol, Sogamoso"><h3 class="h3 gold-text">Sué</h3><p class="small soft">El sol. Su templo estaba en Sogamoso.</p></div>
<div class="tile"><div class="blank"><p class="h1" style="color:var(--mist);">☾</p></div><h3 class="h3 gold-text">Chía</h3><p class="small soft">La luna, compañera de Sué.</p></div>
<div class="tile"><img src="{img('tequendama')}" alt="Salto del Tequendama"><h3 class="h3 gold-text">Bochica</h3><p class="small soft">El maestro. Abrió el Salto del Tequendama.</p></div>
</div>
<p class="small soft a3">Estos relatos nos llegaron sobre todo por cronistas españoles.</p>
<aside>Cuatro dioses, una imagen cada uno. La laguna de Iguaque está aquí en Boyacá, cerca de Villa de Leyva. Di la aclaración de los cronistas: te da credibilidad. Chiminigagua (la luz creadora) si te sobra tiempo.</aside>
</section>'''))

S.append(("muysca", '''<section id="muysca" class="paramo" style="justify-content:center;">
<h1 class="hero a1">Muysca = gente</h1>
<p class="h2 gold-text a2">Muysc cubun = la palabra de la gente</p>
<p class="small soft a3">Diccionario y gramática chibcha, Ms. 158, págs. 266 y 73</p>
<aside>Pregunta antes de mostrarla: «¿Qué creen que significa muysca?» Respuesta del diccionario: gente, hombre. Y el idioma se llama muysc cubun: la palabra de la gente. Cubun es el tipo String de ChibchaScript.</aside>
</section>'''))

S.append(("familia", f'''<section id="familia" style="flex-direction:row; gap:72px; align-items:center;">
<img class="fi" src="{img('mapa')}" alt="Mapa de las lenguas chibchas, de Honduras a Colombia" style="width:900px; height:676px; object-fit:contain; background:#ffffff;">
<div style="display:flex; flex-direction:column; gap:32px; flex:1;">
<h2 class="h2 a1">Chibcha es la familia. Muisca es el pueblo.</h2>
<p class="body soft a2">Guna, bribri, ngäbe, pech, kogui, arhuaco, u’wa, barí… y muisca.</p>
<p class="small a3">De Honduras a Colombia.</p>
</div>
<aside>Chibcha es una familia de lenguas, como «romance» es la familia del español, el portugués y el francés. Muisca es un pueblo concreto y su lengua es el muysccubun. Muchas de esas lenguas chibchas siguen vivas: el kogui y el arhuaco en la Sierra Nevada, el u’wa aquí cerca en Boyacá y Santander, el guna en Panamá.</aside>
</section>'''))

S.append(("rolo", '''<section id="rolo" style="justify-content:center;">
<h2 class="h2 a1">¿A ti también te han dicho rolo?</h2>
<table class="tbl a2">
<tr><th></th><th>Lo que dicen desde afuera</th><th>Lo que es en realidad</th></tr>
<tr><td class="big">Gente</td><td>«Todos son rolos»</td><td>Bogotanos, tunjanos, sogamoseños, duitamenses…</td></tr>
<tr><td class="big">Lenguas</td><td>«Todos son chibchas»</td><td>Muiscas, u’was, koguis, gunas, bribris…</td></tr>
</table>
<p class="body soft a3">La familia entera quedó con el nombre de la lengua más documentada: la muisca.</p>
<aside>«¿A cuántos boyacenses aquí les han dicho rolos? ¿Les gusta?» (risas). Desde afuera se mete a todo el altiplano en el mismo costal. Con las lenguas pasó igual: como el muisca fue la lengua mejor documentada por los españoles, toda la familia, de Honduras a Colombia, terminó llamándose chibcha. Por eso decimos «los muiscas», no «los chibchas».</aside>
</section>'''))

S.append(("perdida", '''<section id="perdida" class="dark" style="justify-content:center;">
<h1 class="h1 a1">¿Cómo se pierde una lengua?</h1>
<p class="body soft a2">En cuatro momentos.</p>
<aside>Pregunta abierta. Cuéntalo como historia con giros, no como lista de fechas.</aside>
</section>'''))

S.append(momento("s1537", "templo", "Templo del Sol reconstruido en Sogamoso", "1537", "La conquista",
  "Llegan los españoles a Hunza. Arde el Templo del Sol. En un siglo, la población indígena se reduce a una quinta parte.", 1,
  "Tropas de Gonzalo Jiménez de Quesada. El zaque Quemuenchatocha es capturado. El Templo del Sol de Sogamoso se quema. La foto es la reconstrucción de Eliécer Silva en el Museo Arqueológico de Sogamoso."))
S.append(momento("s1619", "lugo", "Gramática de fray Bernardo de Lugo, 1619", "1619", "La paradoja",
  "Desde 1580 hay cátedra de lengua muisca en Santafé. Fray Bernardo de Lugo publica la gramática. La lengua se escribe… para evangelizar.", 2,
  "La Corona ordenó no ordenar sacerdotes que no hablaran la lengua. Casi todo lo que sabemos hoy lo escribieron quienes querían cambiar la religión de sus hablantes. Hacia 1619, el 60 % de los indígenas ya no necesitaba intérprete."))
S.append(momento("s1770", "carlos3", "Retrato de Carlos III por Anton Raphael Mengs", "1770", "La prohibición",
  "Una Real Cédula de Carlos III ordena que se dejen de hablar las lenguas indígenas. Hacia el siglo XVIII, el muisca deja de ser lengua materna.", 3,
  "Las fuentes no coinciden en la fecha exacta en que dejó de hablarse: di «hacia el siglo XVIII»."))
S.append(momento("s1787", "catalina", "Retrato de Catalina II de Rusia por Alexander Roslin", "1787", "El giro",
  "Catalina la Grande pide las gramáticas para un diccionario de todas las lenguas. Mutis las hace copiar y guarda los originales en Santafé.", 4,
  "El giro inesperado: una emperatriz rusa quería un diccionario universal (el de Pallas). Carlos III ordenó enviar todo lo escrito sobre lenguas indígenas. Mutis hizo copias para mandar y guardó los originales. Por eso sobrevivieron manuscritos como el que usé."))

S.append(("frase", '''<section id="frase" class="gold" style="justify-content:center;">
<p class="h1 a1">Una lengua no muere con su último hablante. Empieza a morir cuando se prohíbe enseñarla.</p>
<aside>Dila despacio y deja 3 segundos de silencio.</aside>
</section>'''))

S.append(("verdad", '''<section id="verdad" class="dark">
<h2 class="h2 a1">Tres palabras para la verdad</h2>
<div class="grid3 a2" style="margin-top:40px;">
<div class="tile"><p class="h1 gold-text">ocasa</p><p class="small soft">sustantivo</p><p class="body">la verdad</p></div>
<div class="tile"><p class="h2 gold-text" style="font-size:72px;">aguesnuque</p><p class="small soft">verbo</p><p class="body">como ello es</p></div>
<div class="tile"><p class="h2 gold-text" style="font-size:72px;">ocanxinga</p><p class="small soft">adverbio</p><p class="body">ciertamente</p></div>
</div>
<p class="foot soft">Diccionario y gramática chibcha, págs. 159–160</p>
<aside>Qué se pierde con una lengua: una forma de pensar. El manuscrito explica que las tres significan verdad pero se usan distinto. Ocasa es el tipo booleano de ChibchaScript y Ocanxinga es true.</aside>
</section>'''))

S.append(("gueta", '''<section id="gueta" style="flex-direction:row; gap:96px; align-items:center;">
<div style="display:flex; flex-direction:column; gap:24px; width:760px;">
<p class="hero dark-gold a1">gueta</p>
<p class="h2 a2">veinte</p>
<p class="body soft a3">Contaban en base 20: los dedos de manos y pies.</p>
</div>
<table class="tbl a3" style="flex:1;">
<tr><td class="big">1</td><td class="mono">ata</td></tr>
<tr><td class="big">10</td><td class="mono">hubchihica</td></tr>
<tr><td class="big">11</td><td class="mono">qhicha ata</td></tr>
<tr><td class="big">21</td><td class="mono">guetas asaqy ata</td></tr>
<tr><td class="big">40</td><td class="mono">gueboza</td></tr>
</table>
<p class="foot soft">Ms. 158, págs. 161–162. En el playground: ejemplo «Contar en muisca».</p>
<aside>Asaqy quiere decir «y más». Cuarenta es gueboza: dos veintes. El playground tiene un programa que convierte cualquier número a muisca con estas reglas.</aside>
</section>'''))

S.append(("recuperacion", f'''<section id="recuperacion" class="dark">
<img class="pane fi" src="{img('uricoechea')}" alt="Ezequiel Uricoechea, fotografía de A. Quinet" style="left:0; width:620px; object-fit:cover;">
<div class="pin" style="left:740px; top:128px; width:1052px; gap:24px;">
<h2 class="h2 a1">Quienes la están devolviendo</h2>
<table class="tbl a2" style="font-size:32px;">
<tr><td class="big gold-text">1871</td><td>Ezequiel Uricoechea publica en París una gramática chibcha.</td></tr>
<tr><td class="big gold-text">1987</td><td>El Instituto Caro y Cuervo edita el manuscrito 158.</td></tr>
<tr><td class="big gold-text">2008</td><td>El grupo Muysccubun publica un diccionario en línea.</td></tr>
<tr><td class="big gold-text">Hoy</td><td>Cabildos muiscas de Suba, Bosa, Cota, Chía y Sesquilé.</td></tr>
</table>
</div>
<aside>Uricoechea, en la foto, armó su gramática con manuscritos antiguos. María Stella González de Pérez editó el manuscrito anónimo 158 que usé (reedición digital de 2019). Diego Gómez y el grupo Muysccubun: diccionario muisca–español en línea. En Cota hay un colegio que enseña la lengua. Constitución de 1991, artículo 10, y Ley 1381 de 2010. Pon 15 segundos del video del taller de pronunciación y pide que repitan «Muyian bgasqua».</aside>
</section>'''))

S.append(("puente", '''<section id="puente" class="paramo" style="justify-content:center;">
<p class="h1 a1">Recuperar una lengua es ingeniería inversa: solo quedaron los manuales.</p>
<p class="h2 gold-text a2">Un lenguaje de programación es lo contrario: es su manual.</p>
<aside>El puente al código. Una lengua natural tiene reglas que los hablantes usan sin escribirlas. Cuando se pierden los hablantes, queda la gramática escrita. Un lenguaje de programación no tiene hablantes: solo su gramática.</aside>
</section>'''))

S.append(("enigma", f'''<section id="enigma" class="dark" data-transition="fade">
<img class="pane fi" src="{img('enigma')}" alt="Máquina Enigma del ejército suizo" style="left:0; width:1100px; object-fit:cover;">
<div class="pin" style="left:1200px; top:330px; width:592px; gap:16px;">
<h1 class="h1 a1">Una máquina.</h1>
<h1 class="h1 gold-text a2">Se rompió.</h1>
<p class="small soft a3">Polonia, 1932. Bletchley Park, 1940.</p>
</div>
<aside>Enigma cifraba con rotores que giraban en cada letra. Rejewski en Polonia la rompió en 1932; Turing y Bletchley Park construyeron la Bombe. Una de sus debilidades: por el reflector, ninguna letra se cifraba como sí misma. En el playground hay una Enigma escrita en ChibchaScript que lo demuestra.</aside>
</section>'''))

S.append(("navajo", f'''<section id="navajo" class="dark" data-transition="fade">
<img class="pane fi" src="{img('navajo')}" alt="Henry Blake Jr. y George H. Kirk, code talkers navajos, 1943" style="left:1060px; width:860px; object-fit:cover;">
<div class="pin" style="left:128px; top:330px; width:840px; gap:16px;">
<h1 class="h1 a1">Una lengua.</h1>
<h1 class="h1 gold-text a2">Nunca se rompió.</h1>
<p class="small soft a3">Code talkers navajos, Marines de EE. UU., 1942–1945.</p>
</div>
<aside>En el Pacífico, los Marines usaron el navajo como código. Japón nunca lo descifró. La máquina más compleja cayó ante la matemática; la lengua indígena no, porque una lengua no es un cifrado: es una forma de pensar.</aside>
</section>'''))

S.append(("castigo", '''<section id="castigo" class="dark" style="justify-content:center;">
<p class="h1 a1">A esos mismos jóvenes los castigaban en la escuela por hablar navajo.</p>
<p class="h2 gold-text a2">Es la cédula de 1770, otra vez.</p>
<aside>Los internados de Estados Unidos castigaban a los niños navajos por hablar su lengua. Años después, esa lengua ganó una guerra. Conecta con la frase anterior: prohibir enseñar una lengua es empezar a matarla.</aside>
</section>'''))

S.append(("formal", '''<section id="formal" style="justify-content:center;">
<h2 class="h2 a1">¿Qué es un lenguaje formal?</h2>
<div class="grid2 a2" style="margin-top:24px;">
<div class="tile" style="gap:22px;"><h3 class="h3 soft">Lengua natural</h3><p class="h2">«Vi al hombre con el telescopio.»</p><p class="body soft">¿Quién tiene el telescopio?</p></div>
<div class="tile" style="gap:22px;"><h3 class="h3 soft">Lenguaje formal</h3><p class="h2 mono">2 + 3 * 4</p><p class="body soft">Siempre da 14. La gramática lo decide.</p></div>
</div>
<p class="body a3">Un alfabeto, unas reglas escritas y cero ambigüedad.</p>
<aside>Pregunta al público cuánto da 2 + 3 * 4. Si alguien dice 20, ya tienes el ejemplo de por qué la gramática define la precedencia.</aside>
</section>'''))

S.append(("chomsky", '''<section id="chomsky" class="dark">
<h2 class="h2 a1">La jerarquía de Chomsky</h2>
<div class="box b4 a2"><p class="small soft">Tipo 0 · Recursivamente enumerables</p>
<div class="box b3"><p class="small">Tipo 1 · Sensibles al contexto → <b>semántica</b>: no usar una variable sin declararla</p>
<div class="box b2"><p class="small">Tipo 2 · Libres de contexto → <b>sintaxis</b>: Bison, src/chibcha.y</p>
<div class="box"><p class="small">Tipo 3 · Regulares → <b>léxico</b>: Flex, src/chibcha.l</p></div>
</div></div></div>
<aside>Cada nivel reconoce más que el anterior. Las expresiones regulares cortan palabras. Las gramáticas libres de contexto dan estructura a las frases. Lo que depende del contexto, como «declarar antes de usar», lo resuelve la tabla de símbolos.</aside>
</section>'''))

S.append(("todos", '''<section id="todos" style="justify-content:center;">
<h2 class="h2 a1">¿Quién funciona así? Todos.</h2>
<table class="tbl a2" style="font-size:32px;">
<tr><td class="big">PHP</td><td>Bison y re2c</td><td class="big">Python</td><td>parser PEG desde la 3.9</td></tr>
<tr><td class="big">PostgreSQL</td><td>Bison y Flex</td><td class="big">Ruby</td><td>Prism desde la 3.4</td></tr>
<tr><td class="big">Bash</td><td>yacc</td><td class="big">JSON</td><td>una gramática de una página</td></tr>
<tr><td class="big">GCC</td><td>Bison hasta 2006</td><td class="big">Los LLM</td><td>tokens, y gramáticas para responder JSON</td></tr>
</table>
<p class="body soft a3">Saber esto explica por qué tu compilador se queja, cómo funciona una regex y por qué existe la inyección SQL.</p>
<aside>Conexión con la IA del resto del día: los modelos de lenguaje también parten el texto en tokens, y herramientas como llama.cpp restringen la salida con una gramática formal para garantizar JSON válido.</aside>
</section>'''))

S.append(("pipeline", '''<section id="pipeline" class="dark" style="justify-content:center;">
<h2 class="h2 a1">ChibchaScript por dentro</h2>
<div class="row a2" style="gap:24px; align-items:stretch; margin-top:40px;">
<div class="stage"><h3 class="h3">Léxico</h3><p class="body">Flex</p><p class="small soft">texto → tokens</p></div>
<div class="stage"><h3 class="h3">Sintáctico</h3><p class="body">Bison</p><p class="small soft">tokens → árbol</p></div>
<div class="stage"><h3 class="h3">Semántico</h3><p class="body">Tabla de símbolos</p><p class="small soft">ámbitos y tipos</p></div>
<div class="stage"><h3 class="h3">Ejecución</h3><p class="body">Intérprete</p><p class="small soft">en el playground</p></div>
</div>
<p class="body soft a3">En C, las tres primeras fases. En el navegador, las cuatro.</p>
<aside>El repositorio en C es el front-end de un compilador: valida programas. El playground reimplementa la misma gramática en JavaScript y además ejecuta.</aside>
</section>'''))

S.append(("lexico", '''<section id="lexico" class="dark" style="justify-content:center;">
<h2 class="h2 a1">Una palabra de 1619 se vuelve un token</h2>
<div class="a2">''' + code([
 '<span class="s">"Fahacuca"</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{ <span class="k">return</span> IF; }',
 '<span class="s">"Izone"</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{ <span class="k">return</span> WHILE; }',
 '<span class="s">"Muyian"</span>[ \\t]+<span class="s">"bgasqua"</span>&nbsp;&nbsp;{ <span class="k">return</span> PRINT; }']) + '''</div>
<p class="body soft a3">Los verbos muiscas son compuestos: el léxico tuvo que aceptar palabras clave de dos palabras.</p>
<p class="foot soft">src/chibcha.l</p>
<aside>Muestra el modo --tokens del compilador en C o la pestaña Tokens del playground: Muyian bgasqua sale como un solo token PRINT.</aside>
</section>'''))

S.append(("acaso", '''<section id="acaso" class="gold" style="justify-content:center;">
<h1 class="h1 a1">Busqué «si». Encontré «acaso».</h1>
<p class="h2 a2">En muisca, el «si» no es una palabra: es un sufijo.</p>
<p class="body a3"><b>zebquysqua-nan</b>: «si yo estoy haciendo»</p>
<aside>Fahacuca significa «acaso», en el sentido de «por casualidad» (pág. 170). El condicional es la partícula -nan pegada al verbo (pág. 89). Es como el if de Ruby que va al final: puts "hola" if listo. Este error convertido en hallazgo es el mejor momento de la charla.</aside>
</section>'''))

S.append(("demo", f'''<section id="demo" class="dark" style="gap:24px; padding:96px 128px 80px;">
<h2 class="h2 a1">Demo: el playground</h2>
<img class="frame a2" src="{img('playground')}" alt="Playground de ChibchaScript ejecutando la máquina Enigma" style="width:1664px; height:776px; object-fit:contain;">
<aside>Abre el playground. Orden sugerido: 1) Hola, Hunza. 2) Pestaña Tokens. 3) Pestaña Árbol. 4) Máquina Enigma: cifra y descifra HOLA HUNZA. 5) Errores a propósito: los mismos 8 errores que el compilador en C. Si falla internet, usa esta captura.</aside>
</section>'''))

S.append(("error", '''<section id="error" class="dark" style="justify-content:center;">
<h2 class="h2 a1">¿Por qué dice línea 4?</h2>
<div class="a2">''' + code([
 '<span class="m">1</span>&nbsp;&nbsp;<span class="k">Histuca</span> gueta = <span class="n">20</span>;',
 '<span class="m">2</span>&nbsp;&nbsp;<span class="c">Amuyiaca</span> (<span class="k">Histuca</span> i = <span class="n">0</span>; i &lt; gueta; i = i + <span class="n">1</span>) {',
 '<span class="m">3</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="k">Muyian bgasqua</span>(i)',
 '<span class="m">4</span>&nbsp;&nbsp;}',
 '',
 '<span class="e">Error en la línea 4: inesperado \'}\', se esperaba \';\'</span>']) + '''</div>
<aside>Pide al público que encuentre el error. Falta el ; en la línea 3, pero el analizador solo lo descubre cuando ve el siguiente token, en la línea 4. Por eso los compiladores a veces señalan la línea equivocada. Probado con el compilador en C.</aside>
</section>'''))

S.append(("lectura", f'''<section id="lectura" class="dark" style="justify-content:center;">
<h2 class="h2 gold-text a1">Ahora léanlo conmigo.</h2>
<div class="a2">{HUNZA}</div>
<aside>Cierra el bucle del inicio. Lean juntos en voz alta. Traduce: «Acaso estamos aquí: descubre el saludo».</aside>
</section>'''))

S.append(("cierre", f'''<section id="cierre" class="dark" data-transition="fade">
<img class="pane fi" src="{img('tunjo')}" alt="Tunjo muisca de oro" style="left:1300px; width:620px; object-fit:cover;">
<div class="pin" style="left:128px; top:250px; width:1080px; gap:28px;">
<p class="h2 a1">Muysca: gente.</p>
<p class="h2 a2">Muysc cubun: la palabra de la gente.</p>
<h1 class="h1 gold-text a3">Hoy esa palabra también compila.</h1>
</div>
<aside>«Durante 250 años esa palabra estuvo prohibida. Pero una lengua vive mientras alguien la nombre. Antes de ser ingenieros, programadores o boyacenses, somos eso: muysca, gente. Y la gente que recuerda su palabra no desaparece.» Silencio. Pasa a la siguiente.</aside>
</section>'''))

S.append(("gracias", '''<section id="gracias" class="paramo">
<h2 class="h2 a1">Pruébalo y mejóralo</h2>
<div class="a2" style="display:flex; flex-direction:column; gap:28px; margin-top:24px;">
<div><p class="small soft">Código</p><p class="h3">github.com/davidrm-dev/chibchascript</p></div>
<div><p class="small soft">Playground</p><p class="h3">claude.ai/artifact/Npn42DRfe4V1EmEq5yWCv2</p></div>
<div><p class="small soft">David Rodríguez Medina</p><p class="h3">linkedin.com/in/david-rodriguez-medina</p></div>
</div>
<p class="body gold-text a3">Propón una palabra, con su página del diccionario.</p>
<aside>Antes de la charla, comparte el playground con enlace público desde su página en claude.ai; si no, el enlace no abrirá para el público. Invita a proponer palabras con su fuente.</aside>
</section>'''))

S.append(("creditos", '''<section id="creditos" style="gap:20px;">
<h3 class="h3">Imágenes</h3>
<div class="grid2" style="gap:6px 64px;">
<p class="small" style="font-size:24px;">Balsa muisca: Mariordo, CC BY-SA 4.0</p>
<p class="small" style="font-size:24px;">Plaza de Bolívar, Tunja: Jilgam569, CC BY-SA 3.0</p>
<p class="small" style="font-size:24px;">Cojines del Zaque: Óscar Ayala Sánchez, CC BY-SA 4.0</p>
<p class="small" style="font-size:24px;">Laguna de Iguaque: Petruss, CC BY 3.0</p>
<p class="small" style="font-size:24px;">Templo del Sol: Aizquier, CC BY 1.0</p>
<p class="small" style="font-size:24px;">Salto del Tequendama: Petruss, CC BY-SA 3.0</p>
<p class="small" style="font-size:24px;">Mapa de lenguas chibchas: Texcarson, CC BY-SA 3.0</p>
<p class="small" style="font-size:24px;">Gramática de Lugo (1619): C3r098, CC0</p>
<p class="small" style="font-size:24px;">Carlos III: Anton Raphael Mengs, dominio público</p>
<p class="small" style="font-size:24px;">Catalina II: Alexander Roslin, dominio público</p>
<p class="small" style="font-size:24px;">Ezequiel Uricoechea: A. Quinet, dominio público</p>
<p class="small" style="font-size:24px;">Enigma: Rama, CC BY-SA 2.0</p>
<p class="small" style="font-size:24px;">Code talkers navajos: Signal Corps, dominio público</p>
<p class="small" style="font-size:24px;">Tunjo muisca: Cleveland Museum of Art, CC0</p>
</div>
<p class="small soft" style="font-size:24px;">Todas vía Wikimedia Commons. Vocabulario: Diccionario y gramática chibcha, Ms. 158, ed. María Stella González de Pérez, Instituto Caro y Cuervo.</p>
<aside>Las licencias CC BY y CC BY-SA piden dar el crédito: deja esta diapositiva al final.</aside>
</section>'''))

order = [s[0] for s in S]
deck = {
  "v": 5, "createdOnFiles": {"v": 1, "at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")},
  "lists": "css", "format": {"v": 1, "shared": ["project/deck.css"]},
  "title": "ChibchaScript: la charla", "order": order, "cover": "portada",
  "sections": {
    "s1": {"description": "Apertura: un programa que nadie entiende y quién soy.", "start": "portada"},
    "s2": {"description": "Bajo nuestros pies: Hunza, los dioses y qué significa muisca.", "start": "descanso"},
    "s3": {"description": "Cómo se pierde una lengua, en cuatro momentos.", "start": "perdida"},
    "s4": {"description": "La recuperación, y dos lenguas en la guerra: Enigma y el navajo.", "start": "recuperacion"},
    "s5": {"description": "Qué es un lenguaje formal y quién funciona así.", "start": "formal"},
    "s6": {"description": "ChibchaScript por dentro y la demo.", "start": "pipeline"},
    "s7": {"description": "Cierre: leer el programa juntos.", "start": "lectura"}
  },
  "faces": {
    "archivo": {"family": "Archivo", "href": "https://fonts.googleapis.com/css2?family=Archivo:wght@400..800&display=swap"},
    "jetbrains-mono": {"family": "JetBrains Mono", "href": "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap"}
  },
  "designSystems": []
}
os.makedirs(os.path.join(P, "slides"), exist_ok=True)
json.dump(deck, open(os.path.join(P, "deck.json"), "w"), ensure_ascii=False, indent=1)
open(os.path.join(P, "deck.css"), "w").write(CSS.strip() + "\n")
for sid, html in S:
    open(os.path.join(P, "slides", sid + ".html"), "w").write(html + "\n")
print(len(S), "diapositivas")
