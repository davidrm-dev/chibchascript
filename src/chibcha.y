/* ==========================================================================
 * ANALIZADOR SINTÁCTICO (BISON) - ChibchaScript
 * ========================================================================== */

%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "symtab.h"

int yylex(void);
void yyerror(const char *s);
void nota_recuperacion(const char *s);

/* El léxico pone esto en 1 cuando ya reportó un caracter inválido,
 * para que el parser no reporte el mismo error dos veces. */
int error_lexico_pendiente = 0;
extern int yylineno;
extern char* yytext;
extern FILE* yyin;
%}

/* Mensajes con "se esperaba ...". Se usa la forma antigua para que compile
 * también con el Bison 2.3 que trae macOS. */
%error-verbose

%union {
    int ival;
    float fval;
    char* sval;
}

/* ==========================================================================
 * DECLARACIÓN DE TOKENS (TERMINALES)
 * ========================================================================== */
%token END 0 "fin de archivo"
%token TIPO_INT "Histuca" TIPO_FLOAT "Azunga" TIPO_BOOL "Ocasa"
%token TIPO_STRING "Cubun" TIPO_VECTOR "Suna" TIPO_MATRIZ "Achunoca"
%token VAL_TRUE "Ocanxinga" VAL_FALSE "Yenza"
%token OP_SUM "Hatan" OP_PROD "Fiec agasqua" OP_MAX "Cuhuma" OP_MIN "Inguezunga"
%token IF "Fahacuca" ELSE "Zac" WHILE "Izone" FOR "Amuyiaca"
%token SWITCH "Ys btasqua" CASE "Aquyne"
%token DEF_FUNC "Bquysqua" RETURN "Zuhuscansuca"
%token TRY "Bquys bchibysuca" CATCH "Cam bquysqua" ASSERT "Ocasac zegusqua"
%token PRINT "Muyian bgasqua" FLECHA "->" ERROR_LEXICO "caracter invalido"

%token <sval> IDENTIFICADOR "identificador" LITERAL_CADENA "cadena"
%token <ival> NUM_ENTERO "numero entero"
%token <fval> NUM_FLOTANTE "numero decimal"

/* Operadores lógicos y de comparación */
%token OP_IGUAL "==" OP_DISTINTO "!=" OP_MENOR "<" OP_MAYOR ">"
%token OP_MENOR_IGUAL "<=" OP_MAYOR_IGUAL ">=" OP_AND "&&" OP_OR "||" OP_NOT "!"

/* ==========================================================================
 * DECLARACIÓN DE TIPOS Y PRECEDENCIA (NO TERMINALES)
 * ========================================================================== */
%type <sval> tipo parametro_list pos_params pos_param named_params named_param retorno_opt

%left OP_OR
%left OP_AND
%left OP_IGUAL OP_DISTINTO
%left OP_MENOR OP_MAYOR OP_MENOR_IGUAL OP_MAYOR_IGUAL
%left '+' '-'
%left '*' '/' '%'
%right OP_NOT UMINUS

%%
/* ==========================================================================
 * REGLAS GRAMATICALES (EBNF traducida a Bison)
 * ========================================================================== */

programa:
      sentencias_opt
    ;

sentencias_opt:
      /* vacio */
    | sentencias
    ;

sentencias:
      sentencia
    | sentencias sentencia
    ;

sentencia:
      declaracion ';'
    | asignacion ';'
    | estructura_control
    | try_catch
    | assert ';'
    | impresion ';'
    | funcion
    | RETURN expresion ';'
    | expresion ';'
    /* Reglas de error para recuperación sintáctica en sentencias */
    | tipo error ';' { nota_recuperacion("Declaracion de variable incompleta o mal formada"); yyerrok; }
    /* Falta el ';': el error se detecta en el primer token de la sentencia siguiente,
     * que no se descarta, así el resto del programa se sigue analizando. */
    | declaracion error { nota_recuperacion("Falta ';' al final de la declaracion"); yyerrok; }
    | asignacion error  { nota_recuperacion("Falta ';' al final de la asignacion"); yyerrok; }
    | impresion error   { nota_recuperacion("Falta ';' despues de Muyian bgasqua"); yyerrok; }
    | error ';' { nota_recuperacion("Sentencia mal formada o invalida"); yyerrok; }
    ;

/* --- 1. Declaraciones y Tipado Explícito --- */
declaracion:
      TIPO_INT IDENTIFICADOR '=' expresion { 
          add_variable($2, "Histuca", yylineno); 
          free($2); 
      }
    | TIPO_INT IDENTIFICADOR { 
          add_variable($2, "Histuca", yylineno); 
          free($2); 
      }
    | TIPO_FLOAT IDENTIFICADOR '=' expresion { 
          add_variable($2, "Azunga", yylineno); 
          free($2); 
      }
    | TIPO_FLOAT IDENTIFICADOR { 
          add_variable($2, "Azunga", yylineno); 
          free($2); 
      }
    | TIPO_BOOL IDENTIFICADOR '=' expresion { 
          add_variable($2, "Ocasa", yylineno); 
          free($2); 
      }
    | TIPO_BOOL IDENTIFICADOR { 
          add_variable($2, "Ocasa", yylineno); 
          free($2); 
      }
    | TIPO_STRING IDENTIFICADOR '=' expresion { 
          add_variable($2, "Cubun", yylineno); 
          free($2); 
      }
    | TIPO_STRING IDENTIFICADOR { 
          add_variable($2, "Cubun", yylineno); 
          free($2); 
      }
    | TIPO_VECTOR IDENTIFICADOR '=' array_literal { 
          add_variable($2, "Suna", yylineno); 
          free($2); 
      }
    | TIPO_VECTOR IDENTIFICADOR { 
          add_variable($2, "Suna", yylineno); 
          free($2); 
      }
    | TIPO_MATRIZ IDENTIFICADOR '=' array_literal { 
          add_variable($2, "Achunoca", yylineno); 
          free($2); 
      }
    | TIPO_MATRIZ IDENTIFICADOR { 
          add_variable($2, "Achunoca", yylineno); 
          free($2); 
      }
    /* Error recovery en declaraciones */
    ;

tipo:
      TIPO_INT     { $$ = "Histuca"; }
    | TIPO_FLOAT   { $$ = "Azunga"; }
    | TIPO_BOOL    { $$ = "Ocasa"; }
    | TIPO_STRING  { $$ = "Cubun"; }
    | TIPO_VECTOR  { $$ = "Suna"; }
    | TIPO_MATRIZ  { $$ = "Achunoca"; }
    ;

array_literal:
      '[' expr_list ']'
    | '[' ']'
    ;

expr_list:
      expresion
    | expr_list ',' expresion
    ;

/* --- 2. Asignación --- */
asignacion:
      IDENTIFICADOR '=' expresion {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Asignacion a variable '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '=' expresion {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Asignacion a vector '%s' no declarado.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '[' expresion ']' '=' expresion {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Asignacion a matriz '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    ;

/* --- 3. Control de Flujo con Alcance Léxico --- */
bloque:
      '{' { push_scope(); } sentencias_opt '}' { pop_scope(); }
    ;

estructura_control:
      IF '(' expresion ')' bloque %prec UMINUS
    | IF '(' expresion ')' bloque ELSE bloque
    | WHILE '(' expresion ')' bloque
    | FOR '(' abrir_ambito declaracion ';' expresion ';' asignacion ')' bloque { pop_scope(); }
    | SWITCH '(' expresion ')' '{' cases_list '}'
    /* Error recovery en estructuras de control */
    | IF '(' error ')' bloque { nota_recuperacion("Error en la condicion de IF"); yyerrok; }
    | WHILE '(' error ')' bloque { nota_recuperacion("Error en la condicion de WHILE"); yyerrok; }
    /* Falta el ')' antes del bloque: se recupera en el '{' sin tragarse el resto del archivo */
    | IF '(' expresion error bloque { nota_recuperacion("Condicion de IF incompleta o sin ')'"); yyerrok; }
    | WHILE '(' expresion error bloque { nota_recuperacion("Condicion de WHILE incompleta o sin ')'"); yyerrok; }
    | FOR '(' abrir_ambito error ')' bloque { pop_scope(); nota_recuperacion("Error en la definicion de bucle FOR"); yyerrok; }
    ;

/* Regla vacía que abre un ámbito. Las dos reglas del FOR usan el mismo
 * no terminal, así Bison no tiene que elegir entre dos acciones distintas. */
abrir_ambito:
      /* vacio */ { push_scope(); }
    ;

cases_list:
      case_item
    | cases_list case_item
    ;

case_item:
      CASE expresion ':' bloque
    ;

/* --- 4. Funciones y Modularidad (Recursión y Sobrecarga) --- */
funcion:
      DEF_FUNC IDENTIFICADOR '(' { push_scope(); } parametro_list ')' retorno_opt {
          add_function_parent($2, $7, $5, yylineno);
          free($2);
          free($5);
          free($7);
      } bloque_funcion {
          pop_scope();
      }
    | DEF_FUNC error bloque_funcion { nota_recuperacion("Error en definicion de funcion"); yyerrok; }
    ;

bloque_funcion:
      '{' sentencias_opt '}'
    ;

retorno_opt:
      /* vacio */     { $$ = strdup("void"); }
    | FLECHA tipo    { $$ = strdup($2); }
    ;

parametro_list:
      /* vacio */                   { $$ = strdup("void"); }
    | pos_params                    { $$ = $1; }
    | named_params                  { $$ = $1; }
    | pos_params ',' named_params   {
          char buf[512];
          sprintf(buf, "%s_%s", $1, $3);
          $$ = strdup(buf);
          free($1);
          free($3);
      }
    ;

pos_params:
      pos_param                     { $$ = $1; }
    | pos_params ',' pos_param      {
          char buf[512];
          sprintf(buf, "%s_%s", $1, $3);
          $$ = strdup(buf);
          free($1);
          free($3);
      }
    ;

pos_param:
      tipo IDENTIFICADOR {
          add_variable($2, $1, yylineno);
          $$ = strdup($1);
          free($2);
      }
    ;

named_params:
      named_param                   { $$ = $1; }
    | named_params ',' named_param  {
          char buf[512];
          sprintf(buf, "%s_%s", $1, $3);
          $$ = strdup(buf);
          free($1);
          free($3);
      }
    ;

named_param:
      tipo IDENTIFICADOR '=' expresion {
          add_variable($2, $1, yylineno);
          $$ = strdup($1);
          free($2);
      }
    ;

llamada_funcion:
      IDENTIFICADOR '(' args_list ')' {
          if (!is_function_name_exists($1)) {
              fprintf(stderr, "[SEMÁNTICO] Advertencia en linea %d: Invocacion de funcion '%s' no declarada previamente.\n", yylineno, $1);
          }
          free($1);
      }
    ;

args_list:
      /* vacio */
    | pos_args
    | named_args
    | pos_args ',' named_args
    ;

pos_args:
      expresion
    | pos_args ',' expresion
    ;

named_args:
      named_arg
    | named_args ',' named_arg
    ;

named_arg:
      IDENTIFICADOR '=' expresion {
          free($1);
      }
    ;

/* --- 5. Excepciones y Validación --- */
try_catch:
      TRY bloque CATCH '(' IDENTIFICADOR ')' '{' {
          push_scope();
          add_variable($5, "Cubun", yylineno); // Excepción local de tipo Cubun (String)
          free($5);
      } sentencias_opt '}' {
          pop_scope();
      }
    | TRY error CATCH '(' IDENTIFICADOR ')' bloque { nota_recuperacion("Error en bloque TRY"); yyerrok; free($5); }
    ;

assert:
      ASSERT '(' expresion ')'
    ;

/* --- 6. Consola --- */
impresion:
      PRINT '(' expresion ')'
    ;

/* --- 7. Evaluación de Expresiones --- */
expresion:
      NUM_ENTERO
    | NUM_FLOTANTE
    | LITERAL_CADENA { free($1); }
    | VAL_TRUE
    | VAL_FALSE
    | IDENTIFICADOR {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Variable '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    | array_literal
    | IDENTIFICADOR '[' expresion ']' {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Acceso a vector '%s' no declarado.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '[' expresion ']' {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              num_errores++;
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Acceso a matriz '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    | expresion '+' expresion
    | expresion '-' expresion
    | expresion '*' expresion
    | expresion '/' expresion
    | expresion '%' expresion
    | '(' expresion ')'
    | '-' expresion %prec UMINUS
    | expresion OP_IGUAL expresion
    | expresion OP_DISTINTO expresion
    | expresion OP_MENOR expresion
    | expresion OP_MAYOR expresion
    | expresion OP_MENOR_IGUAL expresion
    | expresion OP_MAYOR_IGUAL expresion
    | expresion OP_AND expresion
    | expresion OP_OR expresion
    | OP_NOT expresion
    | llamada_funcion
    | reduccion
    ;

reduccion:
      OP_SUM '(' expresion ')'
    | OP_PROD '(' expresion ')'
    | OP_MAX '(' expresion ')'
    | OP_MIN '(' expresion ')'
    ;

%%

/* ==========================================================================
 * CÓDIGO C ADICIONAL (FUNCIONES PRINCIPALES Y REPORTES)
 * ========================================================================== */


/* Copia src en dst cambiando cada aparición de 'de' por 'a'. */
static void reemplazar_todo(char *dst, size_t n, const char *src, const char *de, const char *a) {
    size_t len_de = strlen(de), len_a = strlen(a), usado = 0;
    while (*src && usado + 1 < n) {
        if (strncmp(src, de, len_de) == 0 && usado + len_a < n) {
            memcpy(dst + usado, a, len_a);
            usado += len_a;
            src += len_de;
        } else {
            dst[usado++] = *src++;
        }
    }
    dst[usado] = '\0';
}

/* Bison escribe sus mensajes en inglés; aquí se traducen. */
static void traducir_mensaje(const char *msg, char *salida, size_t n) {
    static const char *pares[][2] = {
        { "syntax error", "error de sintaxis" },
        { "unexpected", "inesperado" },
        { "expecting", "se esperaba" },
        { " or ", " o " },
        { "memory exhausted", "memoria agotada" },
    };
    char a[512], b[512];
    size_t i;
    strncpy(a, msg, sizeof(a) - 1);
    a[sizeof(a) - 1] = '\0';
    for (i = 0; i < sizeof(pares) / sizeof(pares[0]); i++) {
        reemplazar_todo(b, sizeof(b), a, pares[i][0], pares[i][1]);
        strcpy(a, b);
    }
    strncpy(salida, a, n - 1);
    salida[n - 1] = '\0';
}

void yyerror(const char *s) {
    char mensaje[512];
    if (error_lexico_pendiente) {
        /* El léxico ya reportó y contó este error. */
        error_lexico_pendiente = 0;
        return;
    }
    num_errores++;
    traducir_mensaje(s, mensaje, sizeof(mensaje));
    if (yytext && yytext[0] != '\0') {
        fprintf(stderr, "[SINTÁCTICO] Error en la linea %d: %s (cerca de '%s')\n", yylineno, mensaje, yytext);
    } else {
        fprintf(stderr, "[SINTÁCTICO] Error en la linea %d: %s\n", yylineno, mensaje);
    }
}

/* La llaman las reglas de recuperación: explica qué regla atrapó el error.
 * No cuenta un error nuevo, porque yyerror ya lo contó. */
void nota_recuperacion(const char *s) {
    fprintf(stderr, "              -> recuperacion: %s\n", s);
}

/* Nombre de la categoría de cada token, para el modo --tokens. */
static const char* nombre_token(int tok) {
    static char simbolo[8];
    switch (tok) {
#define T(x) case x: return #x;
        T(TIPO_INT) T(TIPO_FLOAT) T(TIPO_BOOL) T(TIPO_STRING) T(TIPO_VECTOR) T(TIPO_MATRIZ)
        T(VAL_TRUE) T(VAL_FALSE)
        T(OP_SUM) T(OP_PROD) T(OP_MAX) T(OP_MIN)
        T(IF) T(ELSE) T(WHILE) T(FOR) T(SWITCH) T(CASE)
        T(DEF_FUNC) T(RETURN) T(TRY) T(CATCH) T(ASSERT) T(PRINT)
        T(FLECHA) T(ERROR_LEXICO)
        T(IDENTIFICADOR) T(LITERAL_CADENA) T(NUM_ENTERO) T(NUM_FLOTANTE)
        T(OP_IGUAL) T(OP_DISTINTO) T(OP_MENOR) T(OP_MAYOR) T(OP_MENOR_IGUAL) T(OP_MAYOR_IGUAL)
        T(OP_AND) T(OP_OR) T(OP_NOT)
#undef T
        default:
            if (tok > 0 && tok < 256) {
                snprintf(simbolo, sizeof(simbolo), "'%c'", tok);
                return simbolo;
            }
            return "DESCONOCIDO";
    }
}

/* Modo --tokens: solo corre el analizador léxico y muestra cada token. */
static int mostrar_tokens(void) {
    int tok, total = 0;
    printf("%-6s %-16s %s\n", "LINEA", "TOKEN", "LEXEMA");
    printf("%-6s %-16s %s\n", "-----", "-----", "------");
    while ((tok = yylex()) != 0) {
        printf("%-6d %-16s %s\n", yylineno, nombre_token(tok), yytext);
        if (tok == IDENTIFICADOR || tok == LITERAL_CADENA) free(yylval.sval);
        total++;
    }
    printf("\n%d tokens leidos, %d errores lexicos.\n", total, num_errores);
    return num_errores > 0 ? 1 : 0;
}

static void mostrar_uso(const char *programa) {
    printf("Uso: %s [--tokens] [archivo.ch]\n", programa);
    printf("  sin opciones  analisis lexico, sintactico y semantico\n");
    printf("  --tokens      muestra solo los tokens que produce el analizador lexico\n");
    printf("  sin archivo   lee el programa desde la entrada estandar\n");
}

int main(int argc, char** argv) {
    int solo_tokens = 0, i, result;
    const char *ruta = NULL;

    /* Sin buffer: así los errores (stderr) y el resto (stdout) salen en orden. */
    setvbuf(stdout, NULL, _IONBF, 0);

    for (i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--tokens") == 0) {
            solo_tokens = 1;
        } else if (strcmp(argv[i], "-h") == 0 || strcmp(argv[i], "--help") == 0) {
            mostrar_uso(argv[0]);
            return 0;
        } else {
            ruta = argv[i];
        }
    }

    if (ruta) {
        FILE* file = fopen(ruta, "r");
        if (!file) {
            fprintf(stderr, "Error al abrir el archivo: %s\n", ruta);
            return 1;
        }
        yyin = file;
        if (!solo_tokens) printf("Compilando archivo ChibchaScript: %s\n", ruta);
    } else if (!solo_tokens) {
        printf("Iniciando compilador ChibchaScript interactivo (lectura de stdin)...\n");
    }

    if (solo_tokens) return mostrar_tokens();

    init_symtab();
    result = yyparse();

    // Al finalizar el programa, liberamos el ámbito global
    pop_scope();

    if (result != 0 && num_errores == 0) num_errores = 1;
    if (num_errores == 0) {
        printf("\nAnalisis Sintactico y Semantico Finalizado. Programa valido sin errores.\n");
        return 0;
    }
    printf("\nAnalisis Finalizado con %d error%s.\n", num_errores, num_errores == 1 ? "" : "es");
    return 1;
}
