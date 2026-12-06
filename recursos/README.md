# Recursos de la charla ChibchaScript

Di esta charla en BoyaConf 2026, en Tunja. Después varias personas me pidieron el material, así que lo junté aquí.

La versión bonita está en [`web/`](../web): una página con el playground, el vocabulario, las diapositivas, los libros y el video. Ábrela con `web/index.html` o publícala con GitHub Pages.

## Qué hay en esta carpeta

| Carpeta | Qué tiene |
|---|---|
| `diapositivas/ChibchaScript-charla.pdf` | Las 36 diapositivas en PDF, sin notas del orador |
| `diapositivas/png/` | Cada diapositiva como imagen de 1920 × 1080 |
| `libros/Saravia-Curso-lengua-chibcha-Nivel-I.pdf` | El curso de Facundo Saravia (licencia CC BY 4.0) |

El código del compilador está en la raíz del repositorio: `src/`, `tests/` y el `Makefile`. El playground que corre en el navegador está en `playground/`.

## Cómo correr ChibchaScript

### Sin instalar nada

Abre `web/index.html` (o `playground/dist/index.html`) en el navegador. El motor en JavaScript sigue las mismas reglas del compilador en C y además ejecuta el programa, así que ahí ves lo que imprime `Muyian bgasqua`.

### El compilador en C

Necesitas `gcc` (o `clang`), `flex` y `bison`.

1. Instala las herramientas.

   macOS:

   ```bash
   xcode-select --install
   ```

   Ubuntu o Debian:

   ```bash
   sudo apt install build-essential flex bison
   ```

   Windows: instala WSL desde PowerShell como administrador, reinicia, abre Ubuntu y sigue con el comando de Linux.

   ```bash
   wsl --install
   ```

2. Descarga el código.

   ```bash
   git clone https://github.com/davidrm-dev/chibchascript.git
   cd chibchascript
   ```

3. Compila y corre las pruebas.

   ```bash
   make
   make test
   ```

4. Revisa un programa.

   ```bash
   ./chibchascript tests/test_basic_types.ch
   ./chibchascript --tokens tests/test_basic_types.ch
   ```

El compilador hace el análisis léxico (Flex), el sintáctico (Bison) y el semántico (la tabla de símbolos). Te dice si el programa está bien escrito y en qué línea falla, pero todavía no lo ejecuta. Termina con código 0 si no hay errores y con 1 si los hay.

## Libros y lecturas

- **Diccionario y gramática chibcha.** Manuscrito anónimo de la Biblioteca Nacional de Colombia. Transcripción de María Stella González de Pérez. Instituto Caro y Cuervo, 1.ª edición digital, 2019. ISBN 978-958-611-335-9. De aquí salen las 24 palabras clave. No lo incluyo porque los derechos son del Instituto; se consigue en [caroycuervo.gov.co](https://www.caroycuervo.gov.co/). Las páginas que cito son las del libro impreso; en el PDF interactivo hay que sumar 44.
- **Curso de aproximación a la lengua chibcha o muisca. Nivel I.** Facundo Manuel Saravia. Fundación Zaquenzipa, 2015. CC BY 4.0. Está en `libros/` y en [zaquenzipa.org](https://zaquenzipa.org/ewExternalFiles/Nivel%20I.pdf). Si quieres aprender la lengua, empieza por aquí.
- **Las gramáticas chibchas de Lugo y Uricoechea, dos momentos de una lengua extinta.** Archivo Histórico, Universidad del Rosario. [Leer](https://urosario.edu.co/blog-archivo-historico/libros/momentos-de-una-lengua-extinta).
- **Resumen de recursos del conversatorio Muisca.** Instituto de Lenguas, Universidad Distrital. [PDF](https://moodleilud.udistrital.edu.co/files/pdf/Resumen_recursos_conversatorio_MUISCA.pdf).

## Video de pronunciación

*Taller de aproximación a la pronunciación de la lengua Chibcha*, de Tundama Movie, en YouTube. La parte con la que practiqué empieza en el minuto 18:51:

https://www.youtube.com/watch?v=57S2t6RlllI&t=1131s

## Créditos

- Las imágenes de las diapositivas tienen su autor y licencia en `charla/img/credits.json` y en la última diapositiva.
- Las ilustraciones de la web (el mural, la laguna de Iguaque, el tunjo y la rana) las generé con Higgsfield. No son obras de artistas muiscas ni piezas de museo.
- Gracias a Facundo Manuel Saravia, al Instituto Caro y Cuervo y a las comunidades muiscas de Suba, Bosa, Cota, Chía y Sesquilé.

## Contacto

- Web: [davidrmdev.com](https://www.davidrmdev.com/)
- GitHub: [@davidrm-dev](https://github.com/davidrm-dev)
- Instagram: [@davidrm_py](https://www.instagram.com/davidrm_py/)
- AWS Student Builder Group UPTC: [linktr.ee/sbguptctunja](https://linktr.ee/sbguptctunja)
