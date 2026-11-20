/* ==========================================================================
 * ANALIZADOR LÉXICO (FLEX) - ChibchaScript
 * ========================================================================== */

%{
#include "chibcha.tab.h"
#include "symtab.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Definida en chibcha.y: avisa al parser que este error ya se reportó aquí. */
extern int error_lexico_pendiente;
%}

%option noyywrap
%option yylineno
%option nounput
%option noinput

/* --- Expresiones Regulares Base --- */
DIGITO          [0-9]
LETRA           [a-zA-Z_]
IDENTIFICADOR   {LETRA}({LETRA}|{DIGITO})*
ENTERO          {DIGITO}+
FLOTANTE        {DIGITO}+\.{DIGITO}+
CADENA          \"([^\"\\]|\\.)*\"

%%

 /* --- 1. Tipos de Datos (Identidad Muisca) --- */
"Histuca"               { return TIPO_INT; }
"Azunga"                { return TIPO_FLOAT; }
"Ocasa"                 { return TIPO_BOOL; }
"Cubun"                 { return TIPO_STRING; }
"Suna"                  { return TIPO_VECTOR; }
"Achunoca"              { return TIPO_MATRIZ; }

 /* --- 2. Valores Booleanos --- */
"Ocanxinga"             { return VAL_TRUE; }
"Yenza"                 { return VAL_FALSE; }

 /* --- 3. Operadores de Reducción --- */
"Hatan"                 { return OP_SUM; }
"Fiec"[ \t]+"agasqua"   { return OP_PROD; }
"Cuhuma"                { return OP_MAX; }
"Inguezunga"            { return OP_MIN; }

 /* --- 4. Control de Flujo --- */
"Fahacuca"              { return IF; }
"Zac"                   { return ELSE; }
"Izone"                 { return WHILE; }
"Amuyiaca"              { return FOR; }
"Ys"[ \t]+"btasqua"     { return SWITCH; }
"Aquyne"                { /* "Acaecer. Aquynsuca. Acaecióme, chahas aquyne" (pág. 170) */ return CASE; }

 /* --- 5. Funciones y Modularidad --- */
"Bquysqua"              { return DEF_FUNC; }
"Zuhuscansuca"          { return RETURN; }

 /* --- 6. Excepciones y Validación --- */
"Bquys"[ \t]+"bchibysuca" { return TRY; }
"Cam"[ \t]+"bquysqua"     { return CATCH; }
"Ocasac"[ \t]+"zegusqua" { /* "Entiendo que es verdad. Ocasac zegusqua" (pág. 257) */ return ASSERT; }

 /* --- 7. Consola/Impresión --- */
"Muyian"[ \t]+"bgasqua"   { return PRINT; }

 /* --- 8. Comentarios y Espacios --- */
[ \t\r\n]+              { /* Ignorar espacios, tabulaciones y saltos de línea */ }
"//".*                  { /* Ignorar comentarios de una línea */ }
"/*"([^*]|\*+[^*/])*\*+"/" { /* Ignorar comentarios multilínea de estilo C */ }

 /* --- 9. Operadores Lógicos y Relacionales --- */
"=="                    { return OP_IGUAL; }
"!="                    { return OP_DISTINTO; }
"<="                    { return OP_MENOR_IGUAL; }
">="                    { return OP_MAYOR_IGUAL; }
"<"                     { return OP_MENOR; }
">"                     { return OP_MAYOR; }
"&&"                    { return OP_AND; }
"||"                    { return OP_OR; }
"!"                     { return OP_NOT; }
"->"                    { return FLECHA; }

 /* --- 10. Operadores Aritméticos y Símbolos Simples --- */
"+"                     { return '+'; }
"-"                     { return '-'; }
"*"                     { return '*'; }
"/"                     { return '/'; }
"%"                     { return '%'; }
"="                     { return '='; }
"{"                     { return '{'; }
"}"                     { return '}'; }
"("                     { return '('; }
")"                     { return ')'; }
"["                     { return '['; }
"]"                     { return ']'; }
","                     { return ','; }
";"                     { return ';'; }
":"                     { return ':'; }

 /* --- 11. Literales e Identificadores --- */
{ENTERO}                { yylval.ival = atoi(yytext); return NUM_ENTERO; }
{FLOTANTE}              { yylval.fval = atof(yytext); return NUM_FLOTANTE; }
{CADENA}                { yylval.sval = strdup(yytext); return LITERAL_CADENA; }
{IDENTIFICADOR}         { yylval.sval = strdup(yytext); return IDENTIFICADOR; }

 /* --- 12. Errores Léxicos --- */
.                       { 
                            fprintf(stderr, "[LÉXICO] Error en la linea %d: Caracter no reconocido '%s'\n", yylineno, yytext);
                            num_errores++;
                            error_lexico_pendiente = 1;
                            return ERROR_LEXICO; 
                        }

%%
