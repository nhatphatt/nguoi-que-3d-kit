cd "$(dirname "$0")"
export PYTHONUTF8=1
SH=$1; shift
python asm_ep15.py && python build_ep15.py $SH --toon --fast | tail -1 && node render_ep.mjs at ep15.html "$@" 2>&1 | grep -v "normalScale\|X3595\|404\|Uniforms\|^at" | tail -12
python sheet15.py bb.jpg 6 "$@"
