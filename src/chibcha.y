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
extern int yylineno;
extern char* yytext;
extern FILE* yyin;
%}

%union {
    int ival;
    float fval;
    char* sval;
}

/* ==========================================================================
 * DECLARACIÓN DE TOKENS (TERMINALES)
 * ========================================================================== */
%token TIPO_INT TIPO_FLOAT TIPO_BOOL TIPO_STRING TIPO_VECTOR TIPO_MATRIZ
%token VAL_TRUE VAL_FALSE
%token OP_SUM OP_PROD OP_MAX OP_MIN
%token IF ELSE WHILE FOR SWITCH CASE
%token DEF_FUNC RETURN TRY CATCH ASSERT
%token PRINT FLECHA ERROR_LEXICO

%token <sval> IDENTIFICADOR LITERAL_CADENA
%token <ival> NUM_ENTERO
%token <fval> NUM_FLOTANTE

/* Operadores lógicos y de comparación */
%token OP_IGUAL OP_DISTINTO OP_MENOR OP_MAYOR OP_MENOR_IGUAL OP_MAYOR_IGUAL OP_AND OP_OR OP_NOT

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
    | error ';' { yyerror("Sentencia mal formada o invalida"); yyerrok; }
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
    | tipo error { yyerror("Declaracion de variable incompleta o mal formada"); yyerrok; }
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
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Asignacion a variable '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '=' expresion {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Asignacion a vector '%s' no declarado.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '[' expresion ']' '=' expresion {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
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
    | FOR '(' declaracion ';' expresion ';' asignacion ')' bloque
    | SWITCH '(' expresion ')' '{' cases_list '}'
    /* Error recovery en estructuras de control */
    | IF '(' error ')' bloque { yyerror("Error en la condicion de IF"); yyerrok; }
    | WHILE '(' error ')' bloque { yyerror("Error en la condicion de WHILE"); yyerrok; }
    | FOR '(' error ')' bloque { yyerror("Error en la definicion de bucle FOR"); yyerrok; }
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
    | DEF_FUNC error bloque_funcion { yyerror("Error en definicion de funcion"); yyerrok; }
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
    | TRY error CATCH '(' IDENTIFICADOR ')' bloque { yyerror("Error en bloque TRY"); yyerrok; free($5); }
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
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Variable '%s' no declarada.\n", yylineno, $1);
          }
          free($1);
      }
    | array_literal
    | IDENTIFICADOR '[' expresion ']' {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
              fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Acceso a vector '%s' no declarado.\n", yylineno, $1);
          }
          free($1);
      }
    | IDENTIFICADOR '[' expresion ']' '[' expresion ']' {
          Symbol* sym = lookup_variable($1);
          if (!sym) {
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

void yyerror(const char *s) {
    fprintf(stderr, "[SINTÁCTICO] Error en la linea %d: %s (cerca de '%s')\n", yylineno, s, yytext);
}

extern FILE *yyin;

int main(int argc, char** argv) {
    if (argc > 1) {
        FILE* file = fopen(argv[1], "r");
        if (!file) {
            fprintf(stderr, "Error al abrir el archivo: %s\n", argv[1]);
            return 1;
        }
        yyin = file;
        printf("Compilando archivo ChibchaScript: %s\n", argv[1]);
    } else {
        printf("Iniciando compilador ChibchaScript interactivo (lectura de stdin)...\n");
    }
    
    init_symtab();
    int result = yyparse();
    
    // Al finalizar el programa, liberamos el ámbito global
    pop_scope();
    
    if (result == 0) {
        printf("\nAnalisis Sintactico y Semantico Finalizado. Programa valido sin errores sintacticos.\n");
    } else {
        printf("\nAnalisis Finalizado con errores.\n");
    }
    return result;
}
