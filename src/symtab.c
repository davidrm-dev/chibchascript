#include "symtab.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static Scope* current_scope = NULL;
int num_errores = 0;

void init_symtab() {
    current_scope = NULL;
    push_scope(); // Create global scope
}

void push_scope() {
    Scope* new_scope = (Scope*)malloc(sizeof(Scope));
    if (!new_scope) {
        fprintf(stderr, "Error de memoria en la tabla de simbolos.\n");
        exit(1);
    }
    if (current_scope == NULL) {
        new_scope->level = 0;
        new_scope->parent = NULL;
    } else {
        new_scope->level = current_scope->level + 1;
        new_scope->parent = current_scope;
    }
    new_scope->symbols = NULL;
    current_scope = new_scope;
    printf("[ÁMBITO] Entrando a nuevo ambito de nivel %d.\n", current_scope->level);
}

void pop_scope() {
    if (current_scope == NULL) return;
    
    printf("[ÁMBITO] Saliendo del ambito de nivel %d. Liberando simbolos:\n", current_scope->level);
    Scope* parent = current_scope->parent;
    Symbol* sym = current_scope->symbols;
    while (sym != NULL) {
        Symbol* temp = sym;
        sym = sym->next;
        printf("  - %s (%s) %s\n", temp->name, temp->type, temp->is_function ? "[Funcion]" : "[Variable]");
        free(temp->name);
        free(temp->type);
        if (temp->ret_type) free(temp->ret_type);
        if (temp->signature) free(temp->signature);
        free(temp);
    }
    free(current_scope);
    current_scope = parent;
}

int add_variable(const char* name, const char* type, int line) {
    if (!current_scope) return 0;
    
    // Check redeclaration in current scope
    Symbol* curr = current_scope->symbols;
    while (curr != NULL) {
        if (strcmp(curr->name, name) == 0) {
            num_errores++;
            fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Redefinicion de '%s' en el mismo ambito (declarado en linea %d).\n", line, name, curr->line);
            return 0;
        }
        curr = curr->next;
    }
    
    // Check shadowing in outer scopes
    Scope* outer = current_scope->parent;
    while (outer != NULL) {
        Symbol* outer_sym = outer->symbols;
        while (outer_sym != NULL) {
            if (strcmp(outer_sym->name, name) == 0) {
                printf("[SEMÁNTICO] Línea %d: La variable local '%s' (%s) oculta (shadows) a la %s '%s' (%s) declarada en linea %d (ambito nivel %d).\n",
                       line, name, type, outer_sym->is_function ? "funcion" : "variable", outer_sym->name, outer_sym->type, outer_sym->line, outer->level);
                break;
            }
            outer_sym = outer_sym->next;
        }
        outer = outer->parent;
    }
    
    // Insert new variable
    Symbol* sym = (Symbol*)malloc(sizeof(Symbol));
    sym->name = strdup(name);
    sym->type = strdup(type);
    sym->is_function = 0;
    sym->ret_type = NULL;
    sym->signature = NULL;
    sym->line = line;
    sym->next = current_scope->symbols;
    current_scope->symbols = sym;
    
    printf("[SEMÁNTICO] Variable '%s' registrada como %s en linea %d (ambito %d).\n", name, type, line, current_scope->level);
    return 1;
}

int add_function(const char* name, const char* ret_type, const char* signature, int line) {
    if (!current_scope) return 0;
    
    // Check for conflicts in current scope
    Symbol* curr = current_scope->symbols;
    while (curr != NULL) {
        if (strcmp(curr->name, name) == 0) {
            if (!curr->is_function) {
                num_errores++;
                fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Conflicto de nombre. '%s' ya existe como variable en linea %d.\n", line, name, curr->line);
                return 0;
            }
            // If it is a function, check if signature matches (redefinition vs overload)
            if (curr->signature && signature && strcmp(curr->signature, signature) == 0) {
                num_errores++;
                fprintf(stderr, "[SEMÁNTICO] Error en linea %d: Redefinicion de funcion '%s' con la misma firma de parametros '%s' (declarada en linea %d).\n", line, name, signature, curr->line);
                return 0;
            }
        }
        curr = curr->next;
    }
    
    // Insert new function (either overload or first definition)
    Symbol* sym = (Symbol*)malloc(sizeof(Symbol));
    sym->name = strdup(name);
    sym->type = strdup("Bquysqua"); // Muisca DEF_FUNC
    sym->is_function = 1;
    sym->ret_type = strdup(ret_type);
    sym->signature = strdup(signature ? signature : "void");
    sym->line = line;
    sym->next = current_scope->symbols;
    current_scope->symbols = sym;
    
    printf("[SEMÁNTICO] Funcion '%s' registrada con firma '%s' y retorno %s en linea %d (ambito %d).\n", name, sym->signature, ret_type, line, current_scope->level);
    return 1;
}

int add_function_parent(const char* name, const char* ret_type, const char* signature, int line) {
    if (!current_scope || !current_scope->parent) {
        return add_function(name, ret_type, signature, line);
    }
    Scope* temp = current_scope;
    current_scope = current_scope->parent;
    int res = add_function(name, ret_type, signature, line);
    current_scope = temp;
    return res;
}

Symbol* lookup_variable(const char* name) {
    Scope* scope = current_scope;
    while (scope != NULL) {
        Symbol* curr = scope->symbols;
        while (curr != NULL) {
            if (strcmp(curr->name, name) == 0 && !curr->is_function) {
                return curr;
            }
            curr = curr->next;
        }
        scope = scope->parent;
    }
    return NULL;
}

Symbol* lookup_function(const char* name, const char* signature) {
    Scope* scope = current_scope;
    while (scope != NULL) {
        Symbol* curr = scope->symbols;
        while (curr != NULL) {
            if (strcmp(curr->name, name) == 0 && curr->is_function) {
                if (!signature || (curr->signature && strcmp(curr->signature, signature) == 0)) {
                    return curr;
                }
            }
            curr = curr->next;
        }
        scope = scope->parent;
    }
    return NULL;
}

int is_function_name_exists(const char* name) {
    Scope* scope = current_scope;
    while (scope != NULL) {
        Symbol* curr = scope->symbols;
        while (curr != NULL) {
            if (strcmp(curr->name, name) == 0 && curr->is_function) {
                return 1;
            }
            curr = curr->next;
        }
        scope = scope->parent;
    }
    return 0;
}

void print_symtab() {
    printf("=== TABLA DE SÍMBOLOS ACTUAL ===\n");
    Scope* scope = current_scope;
    while (scope != NULL) {
        printf("Ambito Nivel %d:\n", scope->level);
        Symbol* curr = scope->symbols;
        if (!curr) {
            printf("  (vacio)\n");
        }
        while (curr != NULL) {
            if (curr->is_function) {
                printf("  [F] %s: retorno %s, firma %s (declarado linea %d)\n", curr->name, curr->ret_type, curr->signature, curr->line);
            } else {
                printf("  [V] %s: tipo %s (declarado linea %d)\n", curr->name, curr->type, curr->line);
            }
            curr = curr->next;
        }
        scope = scope->parent;
    }
    printf("================================\n");
}
