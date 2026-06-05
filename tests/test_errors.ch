// Caso de Prueba: Errores Intencionales y Recuperación
// Este script tiene errores léxicos, sintácticos y semánticos deliberados.
// Se espera que el compilador reporte los errores con precisión de línea y continúe analizando.

// --- 1. Error Léxico ---
// El carácter '#' no pertenece al alfabeto de ChibchaScript
Histuca a = 10;
Histuca b = #;  // Debería reportar error léxico en la línea 7

// --- 2. Errores Sintácticos (con Recuperación) ---
// Declaración mal formada (falta identificador)
Histuca = 15;   // Debería reportar error sintáctico en declaración en la línea 11

// Condición de IF mal formada (falta expresión derecha)
Fahacuca (a >) {
    Muyian bgasqua("error");
}

// Bucle WHILE mal formado (falta paréntesis de cierre)
Izone (a < 20 {
    a = a + 1;
}

// Falta punto y coma
Azunga c = 4.5  // Error sintáctico cerca de 'Bquysqua' en la siguiente línea
Bquysqua funcionInvalida() {
    Muyian bgasqua("error");
}

// --- 3. Errores Semánticos ---
// Redefinición en el mismo ámbito
Histuca duplicado = 1;
Histuca duplicado = 2; // Debería reportar error semántico: redefinición en la misma línea

// Uso de variable no declarada
noDeclarada = 10;      // Debería reportar error semántico: asignación a variable no declarada

// Conflicto variable vs función
Histuca miFuncion = 5;
Bquysqua miFuncion(Histuca x) { // Debería reportar error semántico: conflicto de nombre
    Zuhuscansuca x;
}
