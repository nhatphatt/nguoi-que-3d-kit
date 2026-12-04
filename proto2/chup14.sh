cd "$(dirname "$0")"
export PYTHONUTF8=1
python asm_ep14_set.py && python build_ep14.py ep14_shots_duyet.js --toon --fast && node render_ep.mjs at ep14.html ${@:-1 3 5 7 9 11 13 15 17 19 21 23 25 27 29 31 33} 2>&1 | grep -v normalScale | grep -v "^at" | tail -20
