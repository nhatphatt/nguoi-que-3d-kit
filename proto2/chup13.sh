# dựng thử + chụp 15 cảnh duyệt + ghép bảng
python asm_ep13_set.py && python build_ep13.py ep13_shots_duyet.js --toon --fast && node render_ep.mjs at ep13.html 1 4 7 10 13 16 19 22 25 28 31 34 37 40 43 2>&1 | grep -v normalScale | grep -v "^at"
python sheet13.py bang1.jpg 4 1 4 7 10 13 16 19 22; python sheet13.py bang2.jpg 4 25 28 31 34 37 40 43
