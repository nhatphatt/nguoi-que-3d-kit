---
name: nguoi-que-3d-short
description: >
  Làm video short dọc 60–75 giây kiểu "người que 2D vẽ tay đứng trong thế giới 3D tô màu hoạt hình"
  (kiểu kênh RicksClips): kịch bản móc–leo thang–"bạn thấy đấy"–cú lật, thu giọng trước, bảng cảnh quay
  theo khung hình, nhân vật thẻ 2D đầu hạt đậu nhận ánh sáng cảnh, map 3D cực chi tiết (mô hình Kenney +
  chất liệu PBR Poly Haven), máy quay lướt, nhạc + tiếng động tự tổng hợp, kiểm tra bằng số đo. Dùng khi user
  nói "làm tập tiếp", "làm video người que", "kịch bản khác", "giống RicksClips", "stickman 3D short", hoặc
  muốn sửa nhân vật / map / ánh sáng cho đẹp hơn. Engine: Three.js + Playwright + ffmpeg ở D:\storyshorts2\proto2.
---

# Short người que 2D trong cảnh 3D

Nguồn của skill này (đọc khi cần số đo chi tiết):
- `references/chi-so-hinh-anh.md` — con số đo từ 20 video của kênh mẫu (nhân vật, máy quay, ánh sáng, màu, chiều sâu, nét mực, chất liệu, âm thanh).
- `references/phan-tich-video-huong-dan.md` — phân tích video hướng dẫn `youtu.be/Gu9lO8oqGYU` và kho mã nó dùng.
- **`references/dao-dien-dien-anh.md` — BẮT BUỘC đọc trước khi viết bảng cảnh, làm map hoặc nhân vật** (từ 2026-12-03): tư duy đạo diễn, ánh sáng theo mạch chuyện, mẫu cú máy, bộ công cụ `cine.py` + thiên nhiên, nhân vật v9, phiếu chấm từng cảnh. **Kiểu điện ảnh này đã được user duyệt 2026-12-03 = mặc định mọi tập**; bản sao công cụ ở `templates/dien-anh/`.
- `scripts/qa_short.py` — bộ kiểm tra video cuối (ngưỡng hiệu chỉnh trên 38 khung mẫu).

Ranh giới: bắt chước **kiểu vẽ và nhịp dựng**, không chép kịch bản nguyên văn, nhân vật, hay cảnh quay của kênh mẫu. Không nhắc tên kênh trong lời đọc hay mô tả. Không làm lại video cũ khi user đã chuyển sang tập mới (user dặn 2026-12-01: "không làm vid cũ nữa").

## Bốn cổng duyệt bắt buộc (theo thứ tự, không gộp)

1. **Kịch bản** (kèm sự thật đã kiểm chứng + nguồn, đánh dấu chỗ chưa chắc) → chờ đồng ý.
2. **Nhân vật trước** (user dặn 2026-12-01: "tạo nhân vật mới … cho tôi check nhân vật trước", "chỉ vẽ nhân vật trước"): bảng 5 góc 0/40/90/140/180° + vài nét mặt/đạo cụ, **bảng soi tóc bỏ mũ 0°→180°**, **bảng nắng trái/nắng phải**, ảnh phóng to đầu. Chưa đụng map khi chưa duyệt nhân vật.
3. **Map** (ảnh tĩnh từng bối cảnh, có nhân vật đứng trong cảnh, ghép cạnh khung mẫu) → chờ đồng ý. Tự chấm thẳng thắn chỗ nào chưa đạt.
3b. **Đoạn thử 15–20 giây** dựng thật theo `references/dao-dien-dien-anh.md` → chờ đồng ý (bỏ được nếu tập dùng lại nguyên bối cảnh đã duyệt).
4. **Dựng cả tập** → `qa_short.py` → báo số đo, cái đã soi, cái chưa (chuyển động tốc độ thật, nghe bằng tai).

Có thể tạo giọng đọc chạy nền ngay sau cổng 1 (không phụ thuộc cổng 2–3).

## Bước 1 — Chọn chuyện và kịch bản

Chuyện thật, gây ngạc nhiên, có **nguyên nhân–kết quả vật lý nhìn thấy được**, ưu tiên **cảnh ban ngày ngoài trời** (thấy rõ bóng đổ, ánh sáng). Ghi nguồn ở đầu kịch bản; chỗ giai thoại thì nói "tương truyền"; số liệu các nguồn lệch nhau thì bỏ hoặc nói chung chung.

| Nhịp | Nội dung | Ghi chú |
|---|---|---|
| Móc | Nghịch lý nói như sự thật, ngay câu 1, 10–16 từ | Không dẫn dắt |
| Bối cảnh | 1–2 câu, chi tiết cụ thể (năm, nơi, con số) | |
| Leo thang | 3–6 nhịp, mỗi nhịp lớn hơn | 1–2 câu đùa phóng đại |
| Bí ẩn | Một câu "Khoan, …?" | |
| Xoay | "Bạn thấy đấy," → cơ chế thật, ví dụ đời thường | 14/20 video mẫu dùng đúng cụm này |
| Lật | 1–2 câu ngắn, mỉa mai; hết ở từ cuối | |

- **Độ dài**: tiếng Việt ở tốc độ 0.9 ≈ **2,7 s/câu** → 25 câu ≈ 68 s (đo ở tập 10, 11); 32 câu ra 84 s (quá dài).
- Mỗi câu một hình minh hoạ nghĩa đen; đạo cụ gánh câu đùa.

## Bước 2 — Giọng trước, hình sau

```
vendor/omni-gpu-venv/Scripts/python.exe proto2/tts_ep_omni.py proto2/epN_script.json epN
vendor/align-venv/Scripts/python.exe proto2/tts_ep_align.py proto2/epN_script.json epN
python proto2/timeline_ep.py epN
```
(env `PYTHONUTF8=1 HF_HOME=D:\hf-cache HF_HUB_OFFLINE=1`). Đọc dòng "sau khi cat con la: N" cuối log — N > 0 là còn câu có tiếng thừa, phải nghe/đọc lại riêng câu đó.

**Giọng phải đều giữa các câu** (user chê tập 12 2026-12-01: "giọng đọc không mượt mà"). Mỗi câu tạo riêng nên cao độ lệch 138–258 Hz, tốc độ 4,2–6,5 âm tiết/giây → nghe nhảy cóc. Quy trình chuẩn thay cho `tts_ep_omni.py`:
```
vendor/omni-gpu-venv/Scripts/python.exe proto2/tts_pick.py proto2/epN_script.json epN 4   # 4 bản/câu, chọn bản gần cao độ + nhịp chung
vendor/align-venv/Scripts/python.exe proto2/tts_ep_align.py proto2/epN_script.json epN     # cắt tiếng thừa
vendor/align-venv/Scripts/python.exe proto2/tts_even.py epN                                # kéo nhịp từng câu về nhịp chung (±10 %)
python proto2/timeline_ep.py epN
```
Đo lại: độ lệch tốc độ ≤ 0,25 âm tiết/giây, độ lệch cao độ ≤ 16 Hz (tập 12 sau sửa: 0,20 và 14,6). Câu hỏi lên giọng là bình thường. Đo tốc độ phải làm SAU khi cắt tiếng thừa đầu câu (đo trước thì câu ngắn bị tính chậm sai).

## Bước 3 — Bảng cảnh quay

- Không lặp góc ở hai cảnh liền nhau; mỗi cảnh ≤ 90 khung hoặc là cú máy liền mạch có chuyển động thật. Không khung đứng yên.
- Cỡ cảnh mẫu: cận 3 %, trung 27 %, toàn thân 28 %, rộng 12 %, rất rộng 8 %, đặc tả 22 %. **Đừng lạm dụng cận mặt.**
- Đỉnh đầu ở cao độ: cận 0,28 · trung 0,35 · toàn thân 0,38 · rộng 0,50. Máy ngang mắt 82 %.
- Phản ứng hình đến trước từ khoá 0–3 khung. Ba khoảnh khắc lớn có tiếng động riêng + cú rung.
- **Khung dọc hẹp**: bề ngang nhìn thấy = `2·d·tan(fov/2)·9/16`. Trước khi đặt máy, tính xem nhân vật/đạo cụ có lọt khung không (lỗi hay gặp: người đi ra khỏi khung, bàn tay đẩy tiền nằm ngoài khung). Vật chuyển động (xe) đi ngang giữa máy và người sẽ che người — đặt máy trước làn xe.
- Thử bằng `build_epN.py --fast` + `render_ep.mjs at epN.html <t…>` rồi ghép bảng khung; sửa đến khi mọi cảnh trúng người rồi mới dựng thật.

## Bước 4 — Nhân vật (thẻ 2D, `chars3.js`)

| Hạng mục | Chỉ số mẫu |
|---|---|
| Đầu | Hạt đậu, cao/rộng 0,93; viền gợn 1 % |
| Tỉ lệ | 3,5 lần đầu: đầu 1 · thân 1,1 · chân 1,4; thân rộng 0,8 đầu; trẻ con nhỏ hơn ~20 % (`Hc` 2,8) |
| Tay chân | Một nét mực ~0,055 bề rộng đầu, pha màu áo (`limbMix`); bàn tay chấm mực to |
| Nét viền | Mận sẫm `#241726`, dày hơn ở phía **xa nguồn sáng** |
| Mặt | Gần trắng `#fdf6ef`, nhuộm theo màu đèn; không má hồng, không đốm sáng mắt |
| Áo | ≤ ~5 chi tiết, mảng phẳng; mỗi người một bóng dáng nhận ra ngay (mũ chóp cao / mũ quả dưa / mũ lưỡi trai / mũ trùm…) |

**Quy luật đầu và tóc** (rút ra 2026-12-01 sau khi user chê "phần tóc khi xoay mặt quá tệ", bảo "tự nhìn lại các hình và tìm lại các quy luật vật lý"):
- Đầu là quả cầu: chi tiết ở góc phương vị a hiện tại `R·sin(a+θ)`, co ngang theo `cos(a+θ)`, khuất khi `cos < 0`. Mỗi chi tiết hai bên (mắt, tai) là một chi tiết riêng (`feat` trong `chars3.js`), bên xa khuất — **không vẽ chi tiết hai bên trong lớp `face.extra`** (lớp này đi theo miệng nên cả hai bên trôi vào giữa mặt).
- **Tóc (`hair2`)** = phần mặt cầu phía trên **đường chân tóc 3D** `y(φ)` (trán cao ~−0,3…−0,42; ngang tai ~0…+0,3; gáy ~+0,6), xoay theo đầu rồi chiếu lên ảnh → đúng ở mọi góc. Không dùng hình phẳng dịch ngang / khối tròn / mép cắt thẳng.
- Tóc và mũ **phồng ra ngoài viền sọ ~6 %**, có viền mực riêng; viền sọ vẽ trước, tóc phủ lên (không để đường viền đầu chạy xuyên qua tóc). Vệt sáng trên tóc = 2 cung mềm ở phía có nắng, không vẽ nét nguệch ngoạc.
- **Không vẽ tóc mai / 2 nét tóc hai bên mặt** (user dặn 2026-12-01: "đừng vẽ 2 nét tóc 2 bên nữa").
- Giữ góc quay đầu trong phim ≤ ~50°, đổi hướng bằng cách quay thân — kênh mẫu gần như chỉ dùng góc chính diện và 3/4.
- Khăn tay bịt mũi: vẽ bằng `face.extra` đè lên mặt (đạo cụ cầm tay `prop` vẽ TRƯỚC đầu nên bị đầu che).

**Bóng trên nhân vật phải theo nguồn sáng của cảnh** (user dặn 2026-12-01: "khi ánh sáng thay đổi thì bóng trên nhân vật phải thay đổi theo"):
- Cờ `cel` (độ đậm, ~0,2): lưỡi liềm tối trên đầu, nửa thân tối (ranh giới cong theo thân), bóng cằm xuống cổ áo, **dải bóng vành mũ đậm trên trán**.
- `lightX` (−1 nắng trái … +1 nắng phải) và `celK` (độ mạnh theo cường độ nắng) do engine đặt **mỗi khung** (`litcards.py`); toàn bộ lưỡi liềm, nửa thân tối, vệt sáng tóc/mũ, phía viền đậm đổi bên theo. Nắng từ trước/sau → bóng nhạt.
- **Mũ**: mỗi mũ chỉ **một** vệt sáng ở phía có nắng (trên chóp), mặt tối phía ngược lại; dải mũ và vành không vệt sáng; mũ vải (lưỡi trai, trùm) chỉ có mặt tối. Hàm tô mũ cũ (`path` của tập 8) tự thêm vệt sáng cho MỖI mảnh → mũ chóp cao bị 2 vệt (user chê) — dùng `pathL(H, pts, fill, gloss)` đọc `H.lx`.
- Thử bằng một trang `epN_nang.html`: cùng dàn nhân vật vẽ với `lightX = -1` và `+1`, phóng to so.

Thông số hiện hành (tập 11): `setStyle({ jit: 0.12, w: 1.25, ink: '#241726', shade: 0.16, lump: 0.6, fs: 0.84, limb: 0.95, eyeY: -22, eyeA: 0.9, lidW: 1.15, eyeS: 1.08, hk: 0.72, thick: 0.5, noHi: 1, hand: 1.55, limbMix: 0.78, bodyGrad: 0.38, cel: 0.2, hair2: 1 })`. Mọi cờ mới mặc định tắt → tập cũ dựng lại không đổi. Bản sao lưu từng bước: `chars3_v3.js` … `chars3_v6.js`.

Chuyển động: đi 9–12 khung/bước, nhún 3–7 %, chân bám đất; chớp mắt 3–4 khung mỗi 0,5–2,3 s; đổi nét mặt 1 khung; quay mặt theo hướng đi.

## Bước 5 — Engine ánh sáng nhân vật (`proto2/litcards.py`, bắt buộc từ tập 11)

Nguyên nhân bóng "mờ" trước đây (đã kiểm 2026-12-01): (1) thẻ dùng `MeshBasicMaterial` → không nhận đèn; (2) nắng chiếu từ phía máy → bóng đổ rơi sau lưng, bị chính người che; (3) ánh sáng môi trường 0,75–0,95 lấp hết vùng tối; (4) không có bóng tiếp đất. `litcards(out)` vá chuỗi engine:
- Thẻ → `MeshLambertMaterial` + `emissiveMap` (~0,58, giữ mặt sáng) + `receiveShadow`; màu tự sáng nhuộm theo tông cảnh.
- Shader `cardShade`: phía xa nắng tối thêm (theo `KEYU`), trên đầu sáng hơn chút.
- Bóng tiếp đất bầu dục xanh tím dưới chân (không vẽ nét mực).
- Mỗi khung đặt `setStyle({ lightX, celK })` từ hướng mặt trời so với máy.
- Trong `build_epN.py`: `from litcards import litcards; out = litcards(out)`.
- Mood: **nắng xiên từ sau-bên** (`sun[2]` có z âm, vd. `[12, -10]`) để bóng đổ về phía máy; `hemi` 0,45–0,55 ngoài trời; trong nhà nắng xiên từ trước + `hemi` ~0,95 và đèn điểm, nếu không tường quay về máy sẽ tối thui.
- Đặt chiều cao mặt đất theo bối cảnh: `GY = () => <độ cao nền>` trong `on()` của cảnh (nhân vật từng bị "chôn" dưới lối đi lát đá cao 2,05).

## Bước 6 — Map "cực chi tiết, tiệm cận 3D"

User dặn 2026-12-01: "map phải cực chi tiết đến tiệm cận 3d". Tự ghép khối hộp là không đủ — dùng tài nguyên CC0:

**Mô hình Kenney (CC0)** — đã có trong `proto2/assets/kenney/<bộ>/*.glb` (+ `Textures/`): mini-arcade, food-kit, furniture-kit, city-kit-commercial, retro-urban-kit, castle-kit, pirate-kit, nature-kit, city-kit-roads (~1000 mô hình). Tải bộ mới: `node proto2/_kenney_dl.mjs <slug…>` (trình duyệt tự bấm Download → "Continue without donating"; trang không có link zip tĩnh). Giải nén vào `assets/kenney/<slug>/`, chép `*.glb` + `Textures/*.png` của thư mục "GLB format" sang `proto2/assets/kenney/<slug>/`.
- Nạp bằng `GLTFLoader` (thêm import trong build) + hàm `kn(p, tên, x, y, z, h, ry, byMax)`: `h` = chiều cao cho nhà/máy/cột/kệ; **`byMax = true` (cạnh dài nhất) cho đồ nhỏ dẹt** — chỉnh theo chiều cao làm bánh quy to như cái pizza.

**Chất liệu PBR Poly Haven (CC0)** — `proto2/assets/ph/tex/<id>_{diff,nor,rough}.jpg`, dùng `Wd.pbr(id, [lặp x, y], { color })`. Có sẵn: cobblestone_floor_01, castle_brick_02_white, red_brick_03, brick_4, roof_slates_02, old_stone_wall, stacked_stone_wall, plastered_stone_wall, dark_wooden_planks, wood_floor_worn, green_rough_planks, brown_mud_02 (+ của tập trước). Tải thêm: API `https://api.polyhaven.com/files/<id>` → `Diffuse/nor_gl/Rough` → `1k/jpg/url`; **Python phải gửi `User-Agent: Mozilla/5.0`** (không có thì 403; curl thì được). Danh sách: `https://api.polyhaven.com/assets?t=textures`.
- Engine `--toon` phải **giữ `normalMap`** khi đổi sang `MeshToonMaterial` (`normalScale` ~0,9; 1,4 thì sần như vải) — nhờ vậy đá lát, gạch lồi lõm thật.
- Ảnh màu sẫm + nhân màu sáng vẫn ra nâu tối → muốn tường sáng thì dùng `BUMP(id)`: bỏ `map`, giữ `normalMap`, màu phẳng.

**Danh sách soát độ chi tiết mỗi bối cảnh** (cảnh rộng lẫn cảnh trung đều phải có):
- Kiến trúc có khối nhô thụt, gờ, viền, mái nhiều tầng; không lặp một mô-đun y hệt cả mặt tiền (thêm biến thể, hốc tượng, ban công, cửa khác nhau).
- Mặt đất có 2–3 lớp: vật liệu chính + vệt bẩn/vũng/váng + vật rải rác (rác, gạch vụn, lá).
- Ít nhất 3 lớp chiều sâu: tiền cảnh (đèn, thùng, cột), trung cảnh (nhân vật + đồ đạc), hậu cảnh (dãy nhà/khói/ trời).
- Đồ kể chuyện đặc trưng thời/nơi (biển hiệu đúng ngôn ngữ thời đó, áp phích, vòi bơm, đèn khí đốt…).
- Nguồn sáng thật có phát sáng (đèn, cửa sổ sáng), khói/hơi bay (sprite), mặt nước có gợn + vật nổi.
- Có người phụ (khách, người đi đường) để cảnh không trống.
- Không đặt máy vào trong vật thể; soát mọi cảnh có nhân vật đứng đúng mặt đất.

## Bước 7 — Máy quay

- Mọi cảnh giữ máy đều đẩy vào chậm 0,15–0,35 %/khung (0,6 % ở từ nhấn).
- Di chuyển êm hai đầu 18–40 khung; nhảy lớn thì cắt cứng. Nghiêng 3–5° ở nhịp kịch tính.
- Va chạm: lệch hình đổi dấu mỗi khung ~3 px, tắt trong 6–8 khung.
- Nhoè hậu cảnh ~1/3 số cảnh (trung 13 px, toàn thân 8 px, rộng 0); tiền cảnh ở ~1/3 cảnh trung/cận, che 10–25 % một mép, cách máy ≥ 0,5 khoảng lấy nét (gần hơn thành cục mờ khổng lồ).

## Bước 8 — Âm thanh (`mix_ep.py`, nhánh `elif tag == 'epN'`)

- Tổng −14 đến −15,5 LUFS, **đỉnh thật ≤ −1,0 dBTP**. Mỗi tập chỉnh được `POST_DB` (âm lượng tổng) và **`LIMIT`** (trần bộ giới hạn, mặc định 0,8): tiếng chuông/"ting" tần số cao vọt đỉnh khi nén AAC → hạ `LIMIT` (tập 10: 0,66).
- `GATE`: nhạc lặng hẳn ở câu lật / khoảnh khắc bí ẩn rồi vào lại.
- Tiếng động riêng cho mỗi bước chân, va chạm, chuyển cảnh; nền riêng từng nơi.

## Bước 9 — Dựng và kiểm tra

```
python proto2/build_epN.py --toon && node proto2/render_ep.mjs video epN.html 1
python proto2/mix_ep.py epN <nhạc.wav> <tên.mp4>
PYTHONUTF8=1 python ~/.config/opencode/skills/nguoi-que-3d-short/scripts/qa_short.py proto2/out/epN/<tên.mp4>
```
- Dựng cả tập 30–40 phút. **Claude Code có thể ngắt lệnh chạy nền khi máy thiếu bộ nhớ** (Roblox Studio chiếm ~8 GB) — ảnh từng khung vẫn còn trong `out/epN/frames`; dựng tiếp phần thiếu bằng `node proto2/render_ep.mjs range epN.html <từ giây> <đến giây>` (tự ghép lại `silent.mp4`), chia đoạn ≤ 9 phút, không dựng lại từ đầu. Sửa vài đoạn cũng dùng `range`.
- Soát bảng 40 khung: không cảnh đứng yên, nhân vật trúng khung, đạo cụ đọc được ở cỡ điện thoại, không loá ngoài nguồn đèn, câu lật có điểm nhấn hình + tiếng.
- Kèm bộ đăng bài `out/epN/dang_bai.md`: 3 tiêu đề, mô tả + nguồn, hashtag, 3 phương án ảnh bìa.

## Phản hồi của user cần nhớ (2026-11-29 → 12-01)

- Map và nhân vật phải "giống RicksClips", chi tiết; phòng tối một đèn bị chê "xấu"; màu nhạt bị chê → ưu tiên cảnh sáng, rực, có chiều sâu.
- Chân 3D thay thẻ 2D phải là que mảnh như nét vẽ, chạm mặt bàn (bị chê "chân bự").
- Bóng trên nhân vật phải rõ và đổi theo ánh sáng; tóc khi quay phải tự nhiên; không vẽ tóc mai; mũ không được 2 vệt sáng.
- "Không hợp lý ở cả khoảng tạo nhân vật và cả map" → luôn tự soi quy luật vật lý (góc quay, bóng, mặt đất, tỉ lệ) trước khi gửi.

## Bẫy đã gặp

- Xích đu vẽ một dây trông như treo cổ — luôn hai dây.
- Bụi cây tiền cảnh bị cắt thành "quả bóng xanh"; két bia tiền cảnh quá gần che cả khung.
- Biển hiệu bị nắng xiên làm xám — mặt biển dùng vật liệu không nhận sáng.
- Kính tủ trong suốt ngay sát máy phủ hồng cả khung — đặt máy trên cao, giảm độ mờ kính, tắt nhoè cảnh đó.
- Màn máy phát sáng nháy quá sáng thì loá trắng.
- Ghế "đẩy sát bàn" ở một cảnh vẫn giữ vị trí ở cảnh sau, che mặt nhân vật — tách cờ trạng thái theo từng cảnh.
- Hạt nhiễu phim: tắt. Thông số điểm ảnh nhân theo độ phân giải.
- Đặt máy đoán mò (tập 11) → máy nằm trong mặt tiền nhà, sau vòi bơm, trong ống cống. Trước khi đặt máy, đọc toạ độ thật của bối cảnh (mặt tiền, đồ vật lớn, giàn giáo) trong `epN_setbody.js`; người cần thấy phải gần máy hơn vật che, và cách nhau ≥ 10° góc nhìn.
- Đạo cụ chỉ hiện từ một từ khoá ở giữa cảnh → đầu cảnh là khung trống (mặt bàn xanh). Cho đạo cụ hiện ngay từ đầu cảnh.
- Cận đồ vật (giấy, chữ) ở khoảng cách < 4: tắt rung máy (`shake: 0`) và đẩy máy rất ít, nếu không chữ bị nhoè chồng hình.
- Tên biến trùng với phần đầu engine (`V`, `P`, `Q`, `W`, `GLTFL`) làm trang không chạy — đặt tên riêng theo tập.
- Nắng chiếu từ phía trước (tập 13) làm mặt thẻ nhân vật loá trắng: `litcards(out, emis=0.5)` + màu thẻ nhân `M.cardK ?? 0.5` (xem `asm_ep13_set.py`).
- Nhãn chữ dạng sprite bị nét mực của vật phía sau vẽ đè — nhãn sát vật thể dùng `plane`. Mặt nước dùng `MeshPhysicalMaterial` + `normalMap` trôi (không bị đổi sang toon). Cây Kenney nature-kit lá màu xanh ngọc: tô lại lá khi nạp (`LEAFC`).
- Phụ đề tên riêng/năm: giọng đọc theo phiên âm, màn hình đổi qua `epN_words.js`. Heredoc dài trong Bash vỡ dấu nháy — ghi script bằng Write.
- Chồng hai cảnh ở khung ngay sau chỗ cắt (nhoè chuyển động lấy khung con trước chỗ cắt): từ tập 14 có `SHOTT0(t)` chặn (xem `asm_ep14_set.py`); chữa phim đã dựng bằng `render_ep.mjs cuts epN.html`.
- Tiếng động > 90 tiếng làm dòng lệnh ffmpeg quá dài: `mix_ep.py` tự trộn trước từng mẻ và hạ một nửa khi có giọng; đo bằng `voice_vs_fx.py` (giữ `_fx*.wav`). Trong `aevalsrc='…'` dùng dấu phẩy thường, không thêm gạch chéo.
- Khung dọc: cảnh 4 người cần fov 50–56 ở khoảng cách 11–13, người cách nhau ~1,1–1,3. Sức mạnh: `ep14_power.js` (tàng hình, biến hình, soi trong, đồ giả), `stretchArm`, `torchFX`, `shockFX` trong `ep14_setbody.js`.
