# Chỉ số đo từ kênh mẫu

Nguồn: kho `github.com/mromidev/claude-animated-shorts` (MIT), thư mục `references/reports/` — bảy báo cáo đo trên 20 video mới nhất của kênh mẫu (đo ngày 2026-10-30), và `templates/bridge/` là mã họ viết ra từ các số đo đó. Bản sao kho: tải lại bằng `git clone --depth 1` khi cần đọc gốc.

Ký hiệu: **ĐO** = đo từ kênh mẫu. **HỌ CHỌN** = giá trị tác giả kho dùng sau 4 vòng chỉnh. Đơn vị: W = bề rộng đầu, HH = chiều cao đầu, px tính ở khung rộng 1080 trừ khi ghi khác, f = khung ở 30 hình/giây.

Tôi chưa tự đo lại các con số này; tôi chỉ đo độ sáng và độ bão hoà trên 38 khung mẫu (xem `qa_short.py`).

## 1. Định dạng và kịch bản (`STYLE_BIBLE.md`)

- ĐO: 1080×1920, 30 hình/giây, 31–78 s (giữa ~60 s). Giọng vào ở khung 1–4, không mở đầu, không logo, không kêu gọi.
- ĐO: một giọng nam, 3,5–4,1 từ/giây (giữa 3,7), câu giữa 13,5 từ.
- ĐO: −14 LUFS, biên độ động ~2,4 LU; nhạc + tiếng động chỉ thấp hơn giọng 5–10 dB.
- ĐO: chữ phụ đề từng từ một (đôi khi 2–3), trắng đậm không chân, viền đen mảnh, nằm giữa–dưới, đổi cứng theo từng từ.
- ĐO: ánh sáng đổi theo nhịp chuyện (trưa → hoàng hôn → đêm xanh cho đoạn giải thích).
- ĐO: hiệu ứng là hình 2D phẳng ghép vào cảnh 3D: lửa nòng súng, quầng sáng, tia lấp lánh khi va, nước bắn, vạch tốc độ, khói bụi, nốt nhạc, sao, vệt nắng.

## 2. Nhân vật (`characters.md`, `toon.ts`, `cast.ts`)

**Đầu**
- ĐO: cao/rộng 0,93 (khoảng 0,83–1,01). Siêu elip: số mũ đỉnh 1,70, cằm 2,26, thu cằm −0,125, phình một bên +0,10, nghiêng ±2,5° (nhìn 3/4: +19°), gợn viền 1 % W.
- ĐO: bóng đầu phình về phía mặt quay tới, mắt mũi miệng lệch theo (+0,08 W).
- HỌ CHỌN: mỗi nhân vật một hạt giống riêng; chỉ 7 kiểu đầu.

**Tỉ lệ**
- ĐO người lớn: 3,5 HH (3,3–3,7); đầu 1 : thân 1,1 : chân 1,4; thân rộng 0,80 W, hình hạt đậu đứng, rộng nhất ở 60–70 % chiều cao, đáy tròn.
- ĐO trẻ con: 2,7–3,0 HH, đầu gần bằng người lớn.
- ĐO: chân một nét 0,055 W không gối, bàn chân cách nhau 0,45 W, hông 0,3 W; tay 0,05 W; bàn tay chấm 0,11 W; bàn chân nét dài 0,15–0,25 W xoay ra ngoài; không cổ.

**Nét và màu**
- ĐO: viền 5 % W; chỗ dày/chỗ mảnh = 2,9–3,5; dày nhất ở hướng 64° (dưới–phải). Nét trong 0,6–0,9×, đường may 0,4×.
- ĐO: mực mận sẫm `#201628`–`#2f1d28`. HỌ CHỌN `#241726`.
- ĐO màu mặt: `#fef9f6`, `#ffe0b4`, `#f6b988`, `#e9c8ae`; độ sáng trên màn 0,93–0,97, không bao giờ dưới 0,86.
- ĐO: mặt lấy màu đèn — ngày `#f8f1ef`, hoàng hôn `#fddeb6`, đèn dầu `#fcdfbd`, trăng `#b1ace7`, cửa sổ tím `#d9b5e7`.
- ĐO: đầu có vệt lưỡi liềm mềm, phẳng tới 0,6 bán kính rồi giảm còn ×0,88; thân chuyển 1,0 → 0,55–0,66.
- ĐO: không hạt nhiễu, không má hồng (0/40 mặt), không đốm sáng mắt, không viền sáng quanh đầu.
- HỌ CHỌN: chân tay = pha màu quần / áo với mực 50–55 %; chân xa 0,75, tay xa 0,68. Miệng `#5a1e28`, lưỡi `#e86e78`, mồ hôi `#9fd4ff`.

**Mặt**
- ĐO: mắt cách 0,26 W ở giữa đầu; mí 0,18 W. Sốc: vòng trắng 0,21–0,24 W, con ngươi 0,06.
- ĐO: mày 0,17–0,18 × 0,05 W, vuốt nhọn, ở −0,20 W, thường lệch cao thấp.
- ĐO: miệng ở +0,19 W. Không mũi tai khi nhìn thẳng; nhìn 3/4 có một vạch mũi nhỏ.
- HỌ CHỌN 14 nét mặt: bình thản, nghiêm, cười nhe, cười to, huýt sáo, lo (có giọt mồ hôi), sốc, nhẹ nhõm, nhẹ nhõm há miệng, choáng (mắt xoắn), đau, mỉm, mỉm nhắm mắt, liếm môi.

**Áo, mũ, đạo cụ**
- ĐO: tối đa ~5 chi tiết mỗi thân, mảng phẳng, cúc 0,04–0,06 W. Mũ che 25–40 % đầu, mép dưới võng 0,05 W, nghiêng theo đầu. Đạo cụ cầm bằng chấm tay, viền 0,6–1,0×.
- HỌ CHỌN: phân biệt nhân vật bằng kiểu đầu, 4 màu da, 6 màu áo, loại mũ, ria, dáng người.

**Thẻ**
- HỌ CHỌN: thẻ chỉ xoay quanh trục đứng; nhận bóng; đổ bóng thật chỉ lúc hoàng hôn. Đổi thẻ mặt trước / mặt bên khi góc nhìn so với hướng đi vượt ~55°.
- HỌ CHỌN bóng tiếp đất: nhân màu, 0,52 × 0,4 m, xanh tím; ban ngày thêm đuôi dài 1,6 m / tan(độ cao mặt trời), kẹp 0,5–2,4 m.
- HỌ CHỌN: độ phân giải thẻ theo khoảng cách: < 3,2 m ×3 · < 6,5 m ×1,8 · < 16 m ×0,8 · xa hơn ×0,4.
- Mâu thuẫn chưa giải: báo cáo chuyển động nói thân nhân vật mẫu là khối 3D có mặt dán trượt quanh đầu; báo cáo nhân vật coi là thẻ. Kho dùng thẻ.

## 3. Chuyển động nhân vật (`motion.md`)

- ĐO: vẽ từng khung. Một bước 9–12 f (2,5–3,3 bước/giây). Nhún 3–7 % chiều cao, thấp nhất lúc chạm đất. Nghiêng 1° lúc qua chân, 5–7° lúc chạm. Chân trụ trượt ≤ 1,1 px/f.
- ĐO: **không có nhịp thở khi đứng yên**; chỉ diễn theo nhịp (ví dụ đầu người ngủ gục 10–15° trong 8–10 f, giữ ~20 f). Đám đông nền đứng yên.
- ĐO chớp mắt: 3–4 f (nửa, nhắm, nhắm, nửa), cách 0,5–2,3 s.
- ĐO: không co giãn, không vệt nhoè, không rung nét, không vượt đà. Đổi nét mặt 1 f, đến trước từ 0–3 f.
- ĐO lấy đà: nhún trước khi nhảy 2–3 f. Đâm giáo: hạ 3 f, giữ ~6 f, đâm 1 f, chớp + vòng lan 4–5 f. Quay người 1–4 f. Miệng nói đổi từng khung, sớm hơn tiếng 0–1 f.
- HỌ CHỌN: nhún 5 % (đi đều) / 3 % (dạo); sải 0,8 m; vung tay ±30°; búa: vung 4 f, giữ 7 f, đập 1 f, toé 5 f.

## 4. Máy quay (`motion.md`, `depth.md`, `story.ts`)

- ĐO: 65 % số khung có máy chuyển động, chỉ 10 % giữ yên hẳn; 6 lần di chuyển mỗi 10 s.
- ĐO di chuyển: êm hai đầu, ~10 f vào + ~10 f ra (~23 f), đỉnh 13,7 px/f (tại 720p), kèm phóng 23 %.
- ĐO khung "yên": vẫn đẩy vào 0,14 %/f (phân vị 75: 0,34). Đẩy nhấn mạnh: 35 f, +22 %, 0,61 %/f.
- ĐO nghiêng máy: 3,2 lần / 10 s, 3,6° trong 18 f.
- ĐO va chạm: lệch ~3 px đổi dấu mỗi khung, nghiêng ±0,1–0,35°, hết trong 6–8 f.
- ĐO lia nhanh: hiếm (0,45 lần/phút), 45–93 px/f trong 7–25 f, luôn có nhoè theo hướng.
- ĐO cực đại: phóng giật +38 % trong 14 f; cẩu lùi tới −4,6 %/f.
- ĐO chuyển cảnh: cú máy liền mạch bám theo vật thể (viên đạn, dòng dầu, quả bóng), bay xuyên cửa sổ, hoặc mờ chồng 6–8 f. Cắt cứng 0–1 lần mỗi video ở 12/20 video.
- ĐO cỡ cảnh: cận 3 % · trung 27 % · toàn thân 28 % · rộng 12 % · rất rộng 8 % · đặc tả 22 %.
- ĐO vị trí đỉnh đầu: cận 0,28 · trung 0,35 · toàn thân 0,38 · rộng 0,50. Đường chân trời 0,45.
- ĐO: máy cao bằng 0,79 chiều cao nhân vật; ngang mắt 82 %, từ trên 11 %, từ dưới 3 %. Hậu cảnh là tường gần ở 58 % khung. Tiền cảnh ở 38 % cảnh trung / cận.
- HỌ CHỌN: `smootherstep`, thời lượng ≥ 0,075 × quãng đường px (18–40 f); góc nhìn 34–46° (giữa 40); máy cao 1,4–2,0 m với nhân vật 2 m; 15 cảnh / 67,5 s.

## 5. Ánh sáng và bóng (`lighting.md`, `shade.ts`, `lights.ts`)

- ĐO ngày: nắng xiên sau 50–70°, cao 40–55°. Hoàng hôn: ngược sáng, cao 3–15°, bóng dài về phía máy.
- ĐO: bóng đổ sắc cạnh (3–12 px ở khung rộng 720); chỗ mềm hơn là do nhoè ống kính. Không có bóng kẽ kiểu SSAO.
- ĐO bóng ngày: xanh tím, tối hơn 2,8–4,4 lần (ví dụ `#d2ac81` → `#6a6d92`). Hoàng hôn: tím thay hẳn màu (`#db9044` → `#5b5173`).
- ĐO: phản chiếu bóng chỉ trên kim loại, một vệt rộng mềm.

| HỌ CHỌN | Ngày | Hoàng hôn |
|---|---|---|
| Hướng / độ cao mặt trời | 75° / 48° | 6° / 7° |
| Màu, cường độ mặt trời | `#fff3e0`, 2,8 | `#ffab5e`, 5,5 |
| Nhân mặt sáng | 1,58 · 1,5 · 1,33 | 1,5 · 0,68 · 0,24 |
| Nhân mặt tối | 0,30 · 0,29 · 0,36 | 0,15 · 0,15 · 0,30 |
| Nâng vùng tối | 0,05 · 0,06 · 0,11 | 0,04 · 0,06 · 0,17 |
| Bề rộng dải chuyển sáng–tối | 0,2 | 0,07 |

- HỌ CHỌN: một mặt trời, không đèn phụ; mặt trời gắn theo máy và cố định trong mỗi cảnh; bóng bản đồ 4096.
- HỌ CHỌN cho thẻ nhân vật: nhuộm `[1, 0.94, 0.92]` ngày / `[1, 0.78, 0.56]` hoàng hôn ở cường độ 0,55; sàn bóng 0,86 (thẻ gần như không tối đi khi vào bóng).
- Chỉ đo, kho chưa làm: cảnh đêm và trong nhà.

## 6. Màu (`grade.md`)

| ĐO (trung vị) | Ngày | Hoàng hôn | Đêm | Trong nhà |
|---|---|---|---|---|
| Độ sáng 5 % / 50 % / 99 % | 0,205 / 0,571 / 0,967 | 0,180 / 0,516 / 0,912 | 0,087 / 0,243 / 0,817 | 0,121 / 0,448 / 0,942 |
| Độ bão hoà HSV | 0,43 | 0,45 | 0,61 | 0,42 |
| Góc / giữa khung | 0,86 | 0,75 | 0,46 | 0,67 |
| Điểm đen RGB | 35,19,20 | 48,16,22 | 9,10,38 | 23,12,20 |

- ĐO: mực chiếm 2–2,6 % điểm ảnh.
- ĐO bảng màu ngày: đỏ `#e85648`, gỗ `#e3b684`, vàng `#d3c677`, lục `#7cbb48`, thiên thanh `#8fc4fa`, lam `#6d76aa`.
- ĐO bảng màu hoàng hôn: `#ffc590`, `#f09a93`, `#fee792`, `#717be8`, `#8967b1`, `#d588a5`.
- ĐO vật tối có màu: `#262c51`, `#2e2439`, `#3d2530`, `#4d2725`.
- HỌ CHỌN thứ tự hậu kỳ: mực → nhoè → loá → ánh xạ tông trung tính → chỉnh màu. Tối góc: ngày k 0,12; hoàng hôn k 0,2. Hạt nhiễu: tắt.

Lưu ý: thang đo ở bảng trên khác thang của `qa_short.py` (công cụ của mình đọc thấp hơn: trung vị 38 khung mẫu là 0,36). So video của mình thì dùng số của `qa_short.py`.

## 7. Chiều sâu (`depth.md`, `lensblur.ts`)

- ĐO: nhoè ở ~1/3 số cảnh — cận 42 %, trung 21 %, toàn thân 18 %, rộng 24 %, đặc tả 46 %.
- ĐO bán kính nhoè hậu cảnh: cận ~12,5 px · trung ~12 · toàn thân ~8 · rộng ~5,7. Tiền cảnh 11–23 px. Không đổi nét trong cảnh.
- ĐO trời ngày: trên `#5e93d9`, chân trời `#9fb6e6`; vật ở đường chân trời bị kéo ~40 % về màu chân trời.
- ĐO loá: chỉ nguồn phát sáng; mặt trắng và mây không loá.
- HỌ CHỌN: sương tuyến tính màu chân trời, ngày 25 → 300 m; loá ngưỡng 1,0, cường độ 0,5, bán kính 0,6; nguồn sáng dùng màu vượt 1 (3 · 2,6 · 2).

## 8. Nét mực trên hình khối (`outlines.md`, `ink.ts`)

- ĐO: 74 % cạnh hình khối có nét. Bề dày: nhảy độ sâu 3,09 px · viền trên nền trời 3,04 · gờ lồi 2,17 · chỗ vật chạm sàn 2,42.
- ĐO: bề dày gần như không đổi theo khoảng cách (3,09 / 2,82 / 3,04 gần–vừa–xa).
- ĐO: màu đen trung tính, sắc nét, chỉ nhoè khi hậu cảnh nhoè ⇒ mực vẽ trước nhoè.
- ĐO: **không** có nét ở góc lõm tường–sàn, chân tường, đường chân trời biển. Không viền hộp quanh thẻ nhân vật (nhân vật tự có viền 4,57 px).
- ĐO: đường kẻ vẽ trong chất liệu khác mực: mềm, ~6,4 px, có màu nâu, co theo phối cảnh.
- HỌ CHỌN: dò cạnh theo độ sâu + pháp tuyến trên ảnh màn hình (bỏ cách "vỏ lộn ngược"); gờ từ 35–50°; `#030303`; 5,1 px gần → 3,3 px xa (nhân theo chiều cao / 1920); thẻ, trời, mây, khói nằm ở lớp loại trừ.

## 9. Chất liệu (`textures.md`, `paint.ts`)

- ĐO: mỗi bề mặt là vài mảng màu phẳng + đường kẻ 3–5 px (bằng 0,7–0,9 nét mực, tương phản bằng nửa); không hạt ảnh chụp.
- ĐO ván: khe 3,6–4,8 px màu `#571e00`–`#6b2903`; mép nắng sáng hơn, mép khuất tối hơn; đinh nhỏ, hiếm mắt gỗ.
- ĐO đá: xám ấm; mạch tối hơn 14–21 độ sáng; chấm lốm đốm 2–4 px. Gạch `#cf5e30` trên mạch sáng `#f6d9b1`.
- ĐO mái: đất nung `#dc8872` / `#c87563`, không viền từng viên.
- ĐO cỏ: `#71b038` / `#7dbf3f`, loang mảng rộng, hoa và búi thưa; bóng trên cỏ ngả lục lam `#305c54`.
- ĐO đá tảng: hai mặt phẳng, sáng ấm và tối lạnh, gần như không đường kẻ.
- ĐO nước: chuyển sắc dọc (sáng và xanh ngọc hơn về chân trời); vệt sóng ngang, tỉ lệ 2–7, chiếm 1,5–5 % ở xa và < 1 % ở gần; không phản chiếu gương.
- ĐO mây: ba tông (đỉnh trắng, giữa, bụng tím nhạt), đáy phẳng, 9/11 không viền.
- ĐO: mỗi điểm chất liệu phóng lên 2–6 px màn hình, không hơn.
- HỌ CHỌN: ván 1024 điểm/m; đá ±7 % tông mỗi khối; cỏ ~90 búi/m². Không vẽ đường kẻ trùng cạnh hình khối.
- Không có trong báo cáo: số đạo cụ mỗi cảnh, hay "bao nhiêu chi tiết thì đủ giàu".

## 10. Âm thanh (`templates/audio/` — toàn bộ là lựa chọn của tác giả kho, không đo từ kênh mẫu)

- Tổng −15,0 LUFS, trần −1,2 dBTP, biên độ động 2,6 LU; 48 kHz.
- Giọng chỉ chỉnh âm lượng. Nhạc thấp hơn giọng 9,5–12 LU.
- Hạ nhạc 3 dB theo mốc từ: trước 0,08 s, sau 0,12 s, vào 0,07 s, nhả 0,45 s; gộp khi khe < 0,3 s.
- Nhạc: hành khúc 120 nhịp/phút, một phách = một bước chân; đoạn lắc lư dùng 84 nhịp/phút.
- Nhạc dừng hẳn 10 giây qua đoạn gãy–rơi–câu đùa, rồi vào lại ấm; hợp âm cuối ở từ cuối.
- Tiếng động: mỗi tiếng đặt thấp hơn mức tự nhiên 6 dB. "Vút" cho mọi cú máy và mờ chồng; tiếng hút ngược + "ùm" ở chớp trắng; một tiếng dậm cho mỗi bước; kẽo kẹt dồn dần trước khi gãy; tiếng gãy to nhất; nền riêng từng nơi.

## 11. Kiểm tra (`short_qa.py` của kho)

- Khung đen: độ sáng trung bình < 0,04. Trắng ngoài kế hoạch: > 0,93.
- Đứng hình: chênh lệch trung bình giữa hai khung < 0,02 (thang 0–255) suốt ≥ 12 khung.
- Giật: chênh lệch > 3 × trung vị lân cận (±8 khung) + 1,0.
- Khoảng lặng: dưới −45 dB từ 0,3 s.
- Bản của mình (`scripts/qa_short.py`) làm các phép đo tương đương bằng ffmpeg, không cần numpy.
