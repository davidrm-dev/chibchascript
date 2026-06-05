// Caso de Prueba: Expresiones Aritméticas y Operadores de Reducción
// Este script valida la precedencia de operadores, paréntesis y las operaciones de reducción.

Histuca x = 10;
Histuca y = 20;
Azunga z = 15.5;

// Expresión aritmética compleja con precedencia tradicional (multiplicación y división antes que suma y resta)
Azunga resAritmetico = x + y * z - (y / x) % 2;

// Expresiones booleanas combinadas con precedencia lógica y relacional
Ocasa exprLogica = (x < y) && (z >= 10.0) || !Ocanxinga;

// Operadores de Reducción sobre Vectores
Suna vec = [1, 5, 3, 9, 2];

// Hatan (Suma)
Histuca sumaTotal = Hatan(vec);

// Fiec agasqua (Producto)
Histuca productoTotal = Fiec agasqua(vec);

// Cuhuma y Inguezunga (Máximo y Mínimo)
Histuca maximo = Cuhuma(vec);
Histuca minimo = Inguezunga(vec);

// Reducciones anidadas en expresiones infijas complejas
Azunga resultadoComplejo = Hatan(vec) * 2.5 + Cuhuma([10, 20, 30]) / (Inguezunga([3, 2, 1]) + 1.0);

Muyian bgasqua("Resultados de reducciones aritmeticas finalizados.");
