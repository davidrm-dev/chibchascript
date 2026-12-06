#ifndef SYMTAB_H
#define SYMTAB_H

#define MAX_PARAMS 20

// Contador global de errores (léxicos, sintácticos y semánticos).
// Las advertencias (por ejemplo, shadowing) no cuentan.
extern int num_errores;

typedef struct Symbol {
    char* name;
    char* type;          // "Histuca", "Azunga", "Ocasa", "Cubun", "Suna", "Achunoca"
    int is_function;     // 1 if function, 0 if variable
    char* ret_type;      // For functions
    char* signature;     // Parameter type signature, e.g., "Histuca_Azunga" for function overloading
    int line;
    struct Symbol* next;
} Symbol;

typedef struct Scope {
    int level;
    Symbol* symbols;
    struct Scope* parent;
} Scope;

// Scope Stack management
void init_symtab();
void push_scope();
void pop_scope();

// Insertion
int add_variable(const char* name, const char* type, int line);
int add_function(const char* name, const char* ret_type, const char* signature, int line);
int add_function_parent(const char* name, const char* ret_type, const char* signature, int line);

// Lookup
Symbol* lookup_variable(const char* name);
Symbol* lookup_function(const char* name, const char* signature);
int is_function_name_exists(const char* name);

// Debugging
void print_symtab();

#endif
