# ChibchaScript

Un lenguaje de programación con palabras clave en **muysccubun**, la lengua de los muiscas, el pueblo que habitaba el altiplano cundiboyacense. Está escrito en C con Flex y Bison.

```
Cubun saludo = "Hola, Hunza";
Ocasa estamosAqui = Ocanxinga;

Fahacuca (estamosAqui) {
    Muyian bgasqua(saludo);
} Zac {
    Muyian bgasqua("Yenza");
}
```

ChibchaScript está *inspirado* en el muisca: no es una traducción. Algunas palabras conservan su significado original y otras son metáforas; la tabla de vocabulario dice cuál es cuál y de qué página del diccionario sale cada una.

## Estado

ChibchaScript implementa hoy el **front-end** de un compilador:

| Fase | Herramienta | Archivo | Estado |
|---|---|---|---|
| Análisis léxico | Flex | `src/chibcha.l` | listo |
| Análisis sintáctico | Bison (LALR(1)) | `src/chibcha.y` | listo |
| Análisis semántico | tabla de símbolos | `src/symtab.c` | listo: ámbitos, shadowing, sobrecarga |
| Generación de código o ejecución | | | pendiente |

Es decir: valida que un programa esté bien escrito y bien tipado, pero todavía no lo ejecuta.

## Compilar y usar

Requisitos: `gcc` (o `clang`), `flex` y `bison` (funciona con el Bison 2.3 que trae macOS y con Bison 3.x).

```bash
make
./chibchascript tests/test_basic_types.ch
```

| Comando | Qué hace |
|---|---|
| `./chibchascript archivo.ch` | Análisis completo: léxico, sintáctico y semántico |
| `./chibchascript --tokens archivo.ch` | Muestra solo los tokens que produce el analizador léxico |
| `./chibchascript` | Lee el programa desde la entrada estándar |
| `make test` | Corre las 6 pruebas |
| `make clean` | Borra los archivos generados |

El programa termina con código 0 si no hay errores y con 1 si los hay. Al final indica cuántos errores encontró.

Ejemplo de `--tokens`:

```
LINEA  TOKEN            LEXEMA
1      TIPO_STRING      Cubun
1      IDENTIFICADOR    saludo
...
3      PRINT            Muyian bgasqua
```

## Pruebas

| Archivo | Qué valida |
|---|---|
| `tests/test_basic_types.ch` | Declaración de los 6 tipos, con y sin valor inicial |
| `tests/test_reducciones_aritmetica.ch` | Precedencia de operadores y reducciones (`Hatan`, `Cuhuma`…) |
| `tests/test_flow_shadowing.ch` | `Fahacuca`, `Izone`, `Amuyiaca`, `Ys btasqua` y ocultación de variables |
| `tests/test_functions_recursion.ch` | Funciones, recursión, funciones anidadas, parámetros con nombre y sobrecarga |
| `tests/test_exceptions_assert.ch` | `Bquys bchibysuca` / `Cam bquysqua` y `Ocasac zegusqua` |
| `tests/test_errors.ch` | 8 errores a propósito (léxicos, sintácticos y semánticos); debe terminar con errores |

## Vocabulario

Fuente: *Diccionario y gramática chibcha*, manuscrito anónimo 158 de la Biblioteca Nacional, edición de María Stella González de Pérez, Instituto Caro y Cuervo. Las páginas son las impresas en el libro (en el PDF interactivo de 2019 hay que sumar 44).

**Fiel**: la palabra significa eso en el diccionario. **Adaptación**: es una metáfora a partir de su significado.

| Concepto | ChibchaScript | Según el diccionario | Pág. | Tipo |
|---|---|---|---|---|
| `int` | `Histuca` | “Entero” (completo, todo entero) | 258 | Adaptación |
| `float` | `Azunga` | “Poco, poco pedazo” | 297 | Adaptación |
| `bool` | `Ocasa` | “Verdad” | 332 | Fiel |
| `string` | `Cubun` | “Palabra”; también “la lengua” | 287 | Fiel |
| `vector` | `Suna` | “Camellón” (se cuenta *suna ata, suna boza*…) | 207 | Fiel |
| `matriz` | `Achunoca` | “Amontonada cosa” | 186 | Adaptación |
| `true` | `Ocanxinga` | “Ciertamente, verdaderamente” | 225 | Fiel |
| `false` | `Yenza` | “Mentira” | 278 | Fiel |
| `sum` | `Hatan` | Partícula de “ayuntar” y “juntarse en uno” | 179, 272 | Adaptación |
| `prod` | `Fiec agasqua` | “Multiplicarse” | 281 | Fiel |
| `max` | `Cuhuma` | “Grande” | 266 | Fiel |
| `min` | `Inguezunga` | “Chica cosa” | 225 | Fiel |
| `if` | `Fahacuca` | “Acaso”, en el sentido de “por casualidad” | 170 | Adaptación* |
| `else` | `Zac` | Negación que significa “sino que” | 319 | Adaptación |
| `while` | `Izone` | “Durar” | 244 | Fiel |
| `for` | `Amuyiaca` | “Otra vez” | 286 | Fiel |
| `switch` | `Ys btasqua` | “Escoger” | 259 | Fiel |
| `case` | `Aquyne` | De “acaecer” (*acaecióme, chahas aquyne*) | 170 | Adaptación |
| `function` | `Bquysqua` | “Hacer” | 269 | Fiel |
| `return` | `Zuhuscansuca` | “Volver al lugar” | 198 | Fiel |
| `try` | `Bquys bchibysuca` | “Probar a hacer” | 304 | Fiel |
| `catch` | `Cam bquysqua` | “Asir, coger” | 196 | Fiel |
| `assert` | `Ocasac zegusqua` | “Entiendo que es verdad” | 257 | Fiel |
| `print` | `Muyian bgasqua` | “Descubrir, hacer que aparezca” | 233 | Adaptación |

\* En muisca el “si” condicional no es una palabra suelta: es la partícula *-nan* pegada al verbo (*zebquysquanan*, “si yo estoy haciendo”, pág. 89). `Fahacuca` se conserva como palabra clave por ser lo más cercano a una palabra independiente.

### Cambios respecto a la primera versión

El PDF `Términos_lenguaje_de_programación_ChibchaScript.pdf` corresponde a la primera versión. Desde entonces:

- `case`: `A!histuc` pasó a ser `Aquyne`. `A!histuc` no aparece en el diccionario, y el `!` se confundía con el operador de negación.
- `assert`: `Ocasac Zeguque` (“creí que era verdad”, en pasado) pasó a ser `Ocasac zegusqua` (“entiendo que es verdad”, en presente).

## Cómo está hecho

```
archivo.ch → [léxico: chibcha.l] → tokens → [sintáctico: chibcha.y] → [semántico: symtab.c] → reporte
```

- **Léxico.** Expresiones regulares en Flex. Las palabras clave de dos palabras (`Muyian bgasqua`, `Fiec agasqua`…) aceptan uno o más espacios o tabuladores entre las partes, porque los verbos muiscas son compuestos.
- **Sintáctico.** Gramática LALR(1) en Bison, sin conflictos. La precedencia de operadores se define con `%left` y `%right`. La recuperación de errores usa el token especial `error`: reporta el error, indica qué regla lo atrapó y sigue analizando el resto del archivo.
- **Semántico.** Una pila de ámbitos: cada bloque `{ }`, función y bucle `Amuyiaca` abre uno nuevo. Detecta redefiniciones, variables no declaradas y conflictos entre funciones y variables. Advierte cuando una variable oculta a otra (shadowing). Admite sobrecarga de funciones por firma de tipos.

## Próximos pasos

- Construir un árbol sintáctico (AST).
- Un intérprete que ejecute el árbol, para que `Muyian bgasqua` imprima de verdad.
- Comprobar tipos en expresiones (por ejemplo, que no se sume un `Cubun` con un `Histuca`).

## Recursos de la charla

Las diapositivas, el libro de Facundo Saravia, el video de pronunciación y las lecturas están en [`recursos/`](recursos/README.md). La página [`web/`](web/index.html) los reúne con un playground para probar el lenguaje en el navegador.

## Créditos y fuentes

- González de Pérez, María Stella (ed.). *Diccionario y gramática chibcha*. Instituto Caro y Cuervo, Biblioteca Ezequiel Uricoechea.
- Grupo de investigación Muysccubun y su diccionario muisca–español en línea, de Diego F. Gómez.
- Las comunidades muiscas de Suba, Bosa, Cota, Chía y Sesquilé, que hoy trabajan en la revitalización de la lengua.
