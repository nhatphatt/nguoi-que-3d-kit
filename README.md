# Bộ công cụ phim ngắn "người que 3D"

Làm video dọc 60–75 giây: nhân vật người que 2D vẽ tay đứng trong cảnh 3D tô màu hoạt hình. Bộ này gồm skill hướng dẫn, mã vẽ nhân vật, mã dựng bối cảnh, máy quay, hiệu ứng, trộn âm thanh và bộ kiểm tra video.

Engine: Three.js + Playwright (Chromium) + ffmpeg. Toàn bộ 15 tập đã làm đều có mã nguồn ở đây. Tập mới nhất là `ep15` ("Thần Sấm hoá ếch"), nên lấy làm mẫu.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `skill/nguoi-que-3d-short/` | Skill cho Claude Code: quy trình 4 cổng duyệt, số đo kiểu vẽ, tư duy đạo diễn (`references/dao-dien-dien-anh.md`), mẫu điện ảnh (`templates/dien-anh/`), `qa_short.py` |
| `proto2/chars3.js` | Bộ vẽ nhân vật thẻ 2D: đầu hạt đậu, tóc 3D, xoay 0–180°, bóng theo nắng |
| `proto2/epN_cast.js` | Dàn nhân vật từng tập (ep15: Thor, Loki, ếch, chuột, cá sấu…; `ep15_thu.js`: muông thú vẽ tay) |
| `proto2/epN_setbody*.js` | Bối cảnh 3D từng tập (ep15: phố New York, bếp, hồ, cống, hẻm, Asgard, phòng máy) |
| `proto2/epN_moods.js`, `cine.py`, `litcards.py` | Ánh sáng theo mạch chuyện, vá engine cho nhân vật nhận sáng |
| `proto2/epN_shots*.js`, `epN_cuts*.js` | Diễn xuất nhân vật và cú máy theo từng từ trong câu |
| `proto2/epN_fx.js` | Hiệu ứng (sét, nổ, bụi, nước bắn…) |
| `proto2/asm_epN.py` → `build_epN.py` | Ghép các phần thành `epN.js` / `epN.html` |
| `proto2/render_ep.mjs`, `render_par.mjs` | Chụp từng khung bằng Chromium rồi ghép `silent.mp4` |
| `proto2/mix_ep.py`, `voice_vs_fx.py` | Trộn giọng + nhạc + tiếng động, đo giọng có to hơn tiếng động không |
| `proto2/tts_*.py`, `timeline_ep.py`, `pipeline/` | Tạo giọng đọc, cắt tiếng thừa, căn mốc từng từ |
| `assets/music/gen_goc_cang_buon.py` | Máy tự làm nhạc nền (không dùng nhạc có bản quyền) |
| `proto2/assets/kenney/`, `proto2/assets/ph/` | Mô hình Kenney và chất liệu, HDRI, mô hình Poly Haven (đều CC0) |
| `proto2/out/ep15/timeline.json`, `words.json` | Mốc thời gian mẫu của tập 15 để dựng thử, không kèm file giọng |

## Cài đặt

Cần có:
- Node 20+ (đã thử 22.12) → `npm ci` ở thư mục gốc (cài `three@0.187`, `playwright-core`).
- Chromium của Playwright: `npx playwright-core install chromium`. Nếu đường dẫn khác `%LOCALAPPDATA%/ms-playwright/chromium-1248/...` thì đặt biến `CHROME=<đường dẫn chrome.exe>`.
- Python 3.11 + `numpy`, `Pillow`.
- ffmpeg trong PATH.
- Bash (Git Bash trên Windows) cho các file `.sh`.

Phần giọng đọc (không bắt buộc để dựng hình):
- Căn mốc từ: venv riêng có `torch`, `transformers`, `soundfile` (`tts_ep_align.py`, `pipeline/align.py`).
- Giọng đọc: OmniVoice cài riêng, đặt `OMNIVOICE_DIR=<thư mục OmniVoice>`. Mẫu giọng nhân bản **không** nằm trong kho này. Có thể thay bằng VieNeu (`tts_ep.py`) hoặc edge-tts.
- Đặt `PYTHONUTF8=1`, và `HF_HOME` nếu muốn để model ở chỗ riêng.

Nạp skill cho Claude Code: chép `skill/nguoi-que-3d-short` vào `~/.claude/skills/`. Trong skill, đường dẫn `D:\storyshorts2\proto2` tương ứng với thư mục `proto2/` của kho này.

## Thử ngay (đã kiểm trên máy gốc)

```bash
cd proto2
export PYTHONUTF8=1
python asm_ep15.py                                  # ghép bối cảnh + bảng cảnh tập 15
python build_ep15.py ep15_shots.js --toon --fast    # --fast: 1 khung con, xem thử nhanh
node render_ep.mjs at ep15.html 5 30 57             # chụp 3 khung -> out/ep15/at_5.jpg ...
python ep15_pages.py && node shot_page.mjs ep15_cast.html out/bang_nhan_vat.jpg   # bảng nhân vật
```

Dựng cả tập (bỏ `--fast`, khoảng 30–90 phút tuỳ máy):

```bash
python asm_ep15.py && python build_ep15.py ep15_shots.js --toon
node render_par.mjs ep15.html 3                     # 3 trang song song, bỏ qua khung đã có
cd .. && python proto2/mix_ep.py ep15 assets/music/<nhạc>.wav <tên>.mp4   # cần voice.wav của tập
```

## Làm tập mới

Theo đúng `skill/nguoi-que-3d-short/SKILL.md`:
1. Kịch bản (có nguồn) → duyệt.
2. Giọng: `tts_pick.py` → `tts_ep_align.py` → `tts_even.py` → `timeline_ep.py`.
3. Nhân vật: `epN_cast.js` + `epN_pages.py` → bảng 5 góc, bảng nắng trái/phải → duyệt.
4. Bối cảnh: `epN_setbody.js` + `epN_moods.js` + `asm_epN.py` (chép từ `asm_ep15.py`) → ảnh tĩnh → duyệt.
5. Đoạn thử 15–20 s → duyệt → dựng cả tập → `qa_short.py`.

## Giấy phép tài nguyên

Xem `CREDITS.md`. Nhân vật Marvel trong các tập 14–15 là nhân vật của Marvel; kho này chỉ chứa mã vẽ kiểu người que, không chứa hình hay logo gốc.
