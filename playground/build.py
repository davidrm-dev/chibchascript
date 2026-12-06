"""Genera playground/dist/index.html: una sola página con el motor y los ejemplos incluidos.

Uso: python3 playground/build.py
"""
import os

aqui = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(aqui, "index.html"), encoding="utf-8").read()
for nombre in ["chibcha-engine.js", "ejemplos.js"]:
    etiqueta = '<script src="%s"></script>' % nombre
    codigo = open(os.path.join(aqui, nombre), encoding="utf-8").read()
    html = html.replace(etiqueta, "<script>\n" + codigo + "\n</script>")
os.makedirs(os.path.join(aqui, "dist"), exist_ok=True)
salida = os.path.join(aqui, "dist", "index.html")
open(salida, "w", encoding="utf-8").write(html)
print("Generado", salida, len(html), "bytes")
