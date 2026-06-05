CC = gcc
CFLAGS = -Wall -Wextra -g -Isrc
BISON = bison
FLEX = flex

TARGET = chibchascript

SRCS = src/symtab.c
OBJS = src/symtab.o

all: $(TARGET)

$(TARGET): $(OBJS) lex.yy.o chibcha.tab.o
	$(CC) $(CFLAGS) -o $(TARGET) $(OBJS) lex.yy.o chibcha.tab.o

chibcha.tab.c chibcha.tab.h: src/chibcha.y
	$(BISON) -d -o chibcha.tab.c src/chibcha.y

lex.yy.c: src/chibcha.l chibcha.tab.h
	$(FLEX) -o lex.yy.c src/chibcha.l

lex.yy.o: lex.yy.c
	$(CC) $(CFLAGS) -I. -c lex.yy.c

chibcha.tab.o: chibcha.tab.c
	$(CC) $(CFLAGS) -I. -c chibcha.tab.c

src/symtab.o: src/symtab.c src/symtab.h
	$(CC) $(CFLAGS) -c src/symtab.c -o src/symtab.o

clean:
	rm -f $(TARGET) src/*.o *.o lex.yy.c chibcha.tab.c chibcha.tab.h

.PHONY: all clean
