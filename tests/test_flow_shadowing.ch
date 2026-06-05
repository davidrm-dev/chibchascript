// Caso de Prueba: Control de Flujo con Alcance Léxico y Shadowing (Ocultación de Variables)
// Este script valida if-else, while, for, switch-case y la visibilidad de variables locales.

Histuca control = 10;
Cubun estado = "inicio";

// 1. Condicional Fahacuca - Zac (If - Else)
Fahacuca (control > 5) {
    // Variable shadowing: declaramos 'control' localmente
    Histuca control = 99; // Debería advertir sobre shadowing en la línea 9
    estado = "alto";
    Muyian bgasqua(control); // Imprime el local (99)
} Zac {
    estado = "bajo";
}

// 2. Bucle Izone (While)
Izone (control > 0) {
    Histuca control = 5; // Shadowing dentro del while (oculta control externo que vale 10)
    // Para evitar bucle infinito sintáctico, decrementamos la variable externa
    control = control - 1;
}

// 3. Bucle Amuyiaca (For)
// Se declara la variable de bucle i en su propio ámbito
Amuyiaca (Histuca i = 0 ; i < 5 ; i = i + 1) {
    // Shadowing de la variable i dentro del bloque del for
    Histuca i = 10; // Shadows 'i' del bucle for
    Muyian bgasqua(i);
}

// 4. Estructura Ys btasqua (Switch-Case)
Ys btasqua (control) {
    A!histuc 1: {
        Histuca control = 11; // Shadowing dentro del caso
        Muyian bgasqua(control);
    }
    A!histuc 10: {
        estado = "diez";
    }
}

Muyian bgasqua("Flujo y Shadowing validado.");
