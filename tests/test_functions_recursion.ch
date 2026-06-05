// Caso de Prueba: Funciones, Recursividad, Anidamiento y Sobrecarga
// Este script valida la definición de funciones con tipos de retorno, parámetros posicionales y nombrados, recursión, funciones anidadas y sobrecarga.

// 1. Definición básica y parámetros posicionales
Bquysqua sumarSimple(Histuca a, Histuca b) -> Histuca {
    Zuhuscansuca a + b;
}

// 2. Parámetros Nombrados (valores por defecto)
Bquysqua calcularImpuesto(Azunga valor, Azunga tasa = 0.19) -> Azunga {
    Zuhuscansuca valor * tasa;
}

// Invocación válida con parámetros posicionales y nombrados
Azunga imp1 = calcularImpuesto(100.0);
Azunga imp2 = calcularImpuesto(100.0, tasa = 0.08);

// 3. Función Recursiva (Fibonacci)
Bquysqua fibonacci(Histuca n) -> Histuca {
    Fahacuca (n <= 1) {
        Zuhuscansuca n;
    }
    Zuhuscansuca fibonacci(n - 1) + fibonacci(n - 2);
}

// 4. Funciones Anidadas (Modularidad interna)
Bquysqua procesarMatriz(Achunoca m) -> Histuca {
    // Función anidada para calcular un factor local
    Bquysqua obtenerFactor(Histuca mult) -> Histuca {
        Zuhuscansuca mult * 2;
    }
    
    Histuca fact = obtenerFactor(5);
    Zuhuscansuca fact;
}

// 5. Sobrecarga de Funciones basada en Tipos de Parámetros
Bquysqua calcular(Histuca x, Histuca y) -> Histuca {
    Zuhuscansuca x * y;
}

Bquysqua calcular(Azunga x, Azunga y) -> Azunga {
    Zuhuscansuca x / y;
}

Bquysqua calcular(Histuca x, Azunga y) -> Azunga {
    Zuhuscansuca x + y;
}

// Invocaciones de las funciones sobrecargadas
Histuca res1 = calcular(5, 10);
Azunga res2 = calcular(10.0, 2.0);
Azunga res3 = calcular(5, 2.5);

Muyian bgasqua("Funciones, Recursion, Anidamiento y Sobrecarga validados.");
