cd "$(dirname "$0")"
export PYTHONUTF8=1
T="${@:-0.3 1.0 1.5 2.2 2.9 3.3 3.9 4.6 5.0 5.9 6.8 8.0 9.4 10.7 11.5 12.2 13.6 14.5 15.3 16.2}"
python asm_ep14b.py && python build_ep14b.py --toon --fast | tail -1 && node render_ep.mjs at ep14b.html $T 2>&1 | grep -v "normalScale\|X3595\|404\|Uniforms\|^at" | tail -8
python sheetb.py bb.jpg 7 $T
