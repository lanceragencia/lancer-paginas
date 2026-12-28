#!/usr/bin/env python3
"""Suma filas nuevas a metricas.csv (la base) y revisa que cuadre. No toca el diseño.

  python3 informes/panel/actualizar.py nuevas.csv --corte 2026-12-28T08:06 --total angulos=15.80

nuevas.csv lleva las mismas columnas de metricas.csv. Si ya existe esa pieza en ese día y campaña,
se reemplaza; si no, se agrega. --total compara la suma de una campaña con el gasto que muestra Meta
(margen de 5 centavos, por redondeo) y, si no cuadra, no guarda nada.
"""
import argparse, csv, json, pathlib, re, sys

AQUI = pathlib.Path(__file__).parent
BASE, INFO = AQUI / "metricas.csv", AQUI / "info.json"


def leer(ruta):
    with open(ruta, encoding="utf-8", newline="") as f:
        r = csv.DictReader(f)
        return r.fieldnames, list(r)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("nuevas")
    p.add_argument("--corte", required=True, help="AAAA-MM-DDTHH:MM, hora de Bogotá")
    p.add_argument("--total", action="append", default=[], metavar="CAMPAÑA=GASTO")
    a = p.parse_args()
    if not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d", a.corte):
        sys.exit("El corte va como 2026-12-28T08:06")

    cols, base = leer(BASE)
    cols2, nuevas = leer(a.nuevas)
    info = json.loads(INFO.read_text(encoding="utf-8"))
    if cols2 != cols:
        sys.exit(f"Las columnas deben ser: {','.join(cols)}")

    tabla = {(r["dia"], r["campana"], r["pieza"]): r for r in base}
    for r in nuevas:
        if None in r or None in r.values() or not re.fullmatch(r"\d{4}-\d\d-\d\d", r["dia"]):
            sys.exit(f"Fila mal armada: {r}")
        if r["dia"] > a.corte[:10]:
            sys.exit(f"Fila con fecha posterior al corte: {r}")
        if r["campana"] not in info["campanas"]:
            sys.exit(f"Campaña sin registrar en info.json: {r['campana']}")
        if any("," in v for v in r.values()):
            sys.exit(f"Los nombres no llevan comas y los decimales van con punto: {r}")
        for c in cols[3:]:
            if r[c] and float(r[c]) < 0:
                sys.exit(f"Número negativo: {r}")
        tabla[(r["dia"], r["campana"], r["pieza"])] = r

    for t in a.total:
        c, g = t.split("=")
        s = sum(float(r["gasto"] or 0) for r in tabla.values() if r["campana"] == c)
        if abs(s - float(g)) > 0.05:
            sys.exit(f"No cuadra {c}: la base suma {s:.2f} y Meta dice {g}. No se guardó nada.")

    with open(BASE, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, cols, lineterminator="\n")
        w.writeheader()
        w.writerows(sorted(tabla.values(), key=lambda r: (r["dia"], r["campana"], r["pieza"])))
    texto = INFO.read_text(encoding="utf-8")
    INFO.write_text(re.sub(r'"corte": "[^"]+"', f'"corte": "{a.corte}"', texto, count=1), encoding="utf-8")
    print(f"Listo: {len(nuevas)} filas nuevas o corregidas, {len(tabla)} en total. Corte {a.corte}.")


if __name__ == "__main__":
    main()
