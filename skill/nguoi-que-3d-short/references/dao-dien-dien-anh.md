# Tư duy đạo diễn + hình điện ảnh (người que 3D)

User dặn 2026-12-03 khi xem tập 14: "nâng cấp thêm về nhân vật lẫn map, cần điện ảnh hơn, mọi thứ chi tiết hơn và góc quay đẹp hơn, hãy dùng tư duy của đạo diễn". Đọc tệp này TRƯỚC khi viết bảng cảnh, và soi lại theo phiếu ở mục 7 trước khi dựng.

## 1. Bệnh của bản cũ (không lặp lại)

- Người đứng thành hàng, chính diện, ngang tầm mắt, cảnh nào cũng cùng một cỡ → như chụp ảnh tập thể.
- Cảnh nào cũng trưa phẳng; không ngược sáng, không khói, không tia sáng.
- Nửa dưới khung là mặt đất trống, không có tiền cảnh.
- Cắt cứng liên tục; máy chỉ đẩy vào nhẹ, không kể chuyện.
- Tóc như mũ bơi, ba người mặc áo giống nhau, không găng không giày.
- Tường trơn, cây khối, cỏ là tấm ảnh.

## 2. Trước khi viết cảnh: bảng đạo diễn

Mỗi câu thoại trả lời 5 câu (giống skill `storyshorts-dao-dien`): đổi gì · mắt nhìn đâu · vì sao máy ở đây · đầu cảnh khác cuối cảnh chỗ nào · vì sao cắt ở đây. Không trả lời được thì gộp cảnh.

**Ánh sáng theo mạch chuyện**: mỗi bối cảnh một giờ và một màu chủ, đổi theo cảm xúc. Tập 14: hoàng hôn vàng (đời thường bị phá) → xưởng tối xanh (thiên tài) → đêm trăng + ánh xanh lá (kẻ lạ) → bão xám (phá hoại) → đêm laser (trộm) → hoàng hôn đỏ cam (nung chảy). Trong một khung chỉ một màu chủ + một điểm ấm/lạnh đối lập.

**Xen cỡ cảnh**: siêu cận đồ vật ↔ cực rộng; không quá 2 cảnh liền cùng cỡ; ít nhất 1 cảnh "áp phích" mỗi 15 giây.

## 3. Cú máy đã dùng được (mẫu trong `ep14b_cuts.js`, hàm `mv`)

| Cú máy | Cách đặt | Dùng khi |
|---|---|---|
| Cận đồ vật → kéo nét sang người | khung 34–36, nhìn vào cốc; sau đó chuyển điểm nhìn (= điểm nét) sang người, `dof` 12 | mở đầu, gieo "thủ phạm" |
| Ngước từ mặt lên vật khổng lồ | máy cao ~1, sau 1,5 s nhìn lên 9–10, `roll` ±0,07 | tiết lộ / mỉa mai |
| Bay ngược theo cánh tay / dây / đường đạn | 5 mốc dọc đường cong, `roll` 0,16 → 0 | giới thiệu sức mạnh |
| Cú thấp ngược sáng trước nguồn sáng lớn | máy cao 1,0–1,2, nguồn tròn sau lưng, người đứng tam giác (người chính gần máy nhất) | giới thiệu nhóm |
| Xuyên ngọn cỏ | máy cao 0,6–0,9 sát đất, cỏ mờ tiền cảnh | vật lạ từ trên trời |
| Bóng đen bước ra từ ánh sáng + đẩy vào | nguồn sáng sau lưng, khói, `rim` | phản diện |
| Vòng cung 90° quanh nhân vật | 3 mốc, cách 6–7 đơn vị | biến hình |
| Lùi trước người đang đi tới | máy thấp 0,8–1,0 | bước đi "anh hùng" |
| Nghiêng 6–10° + rung ở cú chạm | `roll` -0,1 → -0,18, `shake` 0,012 | va đập |
| Nhìn qua tiền cảnh | vai người xem, tia laser, chai lọ chiếm 10–25 % một mép | chiều sâu |

Khung dọc: 1 người fov 36–44 ở 5–7 đơn vị; 2 người cách nhau ~1,6 ở 6–7 đơn vị fov 44; 4 người cách ~1,1 ở 8–9 đơn vị fov 50–52. Nền tối hoặc đầy đặc ở 1/3 dưới để phụ đề (68 % chiều cao) dễ đọc.

## 4. Bộ công cụ hình ảnh

- `cine.py` (gọi sau `litcards` trong build): viền sáng **bên trong** nét mực (`M.rim` hoặc `ST.rim = [màu, độ mạnh, hướng]`), chuyển sáng mềm 3 tầng, bóng kẽ trong lượt nét mực (cặp điểm 1/độ sâu), lệch màu nhẹ ở góc, chỉnh màu riêng vùng tối/vùng sáng `M.grade = { sh, hi, lift, vig, sat, con, bloom, bth, ao }`.
- `ep14b_nature.js`: `treeHD` (cây tán lá, tự thay mọi mô hình `tree*` của Kenney qua `kn`), `grassField` (30.000 lá cỏ trong gió), `shaft` (tia sáng), `flare` (loé ống kính), `pool` (vũng sáng), `fogBank` (sương), bụi bay (`M.dust`), gọi `cineTick(t, M, sh)` mỗi khung.
- `ep14b_extra.js`: cách thêm chi tiết bối cảnh: đèn dây, neon, hơi nước, đường nứt, lá rụng, đồ vỉa hè, dây điện; tủ máy, dây cáp, cổng năng lượng; trăng, đom đóm, chùm sáng.
- `asm_ep14b.py`: ghép bản điện ảnh từ bản thường (mood mới + thay vật liệu + chèn thiên nhiên + diễn xuất mới).

**Số đã cân** (dùng làm điểm xuất phát): đèn điểm 2–20 (không quá 30); `bloom` 0,14–0,16, ngưỡng 1,2; mặt trời thấp `SUN_EL` 0,24–0,3 cường độ 2,2–3,2; `hemi` 0,42–0,5; đêm `cardK` 0,82; viền sáng 0,5–0,95; sương/tia ≤ 0,05 mỗi lớp (chồng nhiều lớp là trắng xoá). Sai lần đầu: đèn mạnh gấp 6 + bloom 0,5 → loá hết mặt.

## 5. Nhân vật v9 (`chars3.js`, mẫu `ep14b_cast.js`)

- `outfit.pants / boots / sleeve / gloves / cuff`: ống màu có viền mực, mặt tối, vệt sáng; `outfit.folds: 1` nếp vải.
- `hair.locks` (4 tóc dài, 5 rẽ ngôi, 7 rối), `part` (hướng rẽ), `vol` (phồng), `tuft2` (chỏm), `dark/light`, `temple` (sợi bạc); `flow` cho tóc dài. Vẫn KHÔNG vẽ tóc mai.
- `setStyle({ …, bodyGrad: 0.44, cel: 0.26, face9: 1 })`: mũi nhỏ khi quay 3/4.
- Mỗi người một kiểu áo nhận ra ngay (cầu vai, khoá kéo, mảng cong, giáp…), cùng một bảng màu nhóm.
- Bò: `cow.hd: 1`. Tay co giãn của Reed: ống tay áo + viền mực + bàn tay găng có ngón (`stretchArm` trong `asm_ep14b.py`).
- Diễn bằng cả người: `mixA(dáng a, dáng b, k)` để có lấy đà → ra đòn; đi bộ phải có `walk`; người xem phản ứng.

## 6. Bẫy

- Máy nằm dưới/ trong mặt bàn tiền cảnh làm mờ cả khung → ẩn đạo cụ tiền cảnh ở cảnh sau (`TTC.tb.visible`).
- Cỏ sát ống kính thành tam giác đen → vùng quanh đường máy chỉ rải cỏ thấp.
- Nhân vật đứng trong chùm sáng cộng màu bị bạc → hạ độ đậm chùm sáng khi người bước ra.
- Máy quay về phía +z thì trái/phải đảo: đặt lại vị trí nhân vật.
- `new THREE.PointLight(biến, …)` không bị bộ lọc giảm sáng bắt được: kiểm từng đèn.
- Chụp thử 20 khung (`bash chup14b.sh <giây…>`, ~30 s) sau MỖI lần sửa sáng.

## 7. Phiếu chấm mỗi cảnh (≥ 8/10 mới dựng)

1 hiểu ai làm gì trong 0,3 s ★ · 2 đầu ≠ cuối · 3 bóng đen đọc được ★ · 4 có tiền cảnh – giữa – nền · 5 một nguồn sáng chủ + viền sáng · 6 máy có lý do · 7 cỡ cảnh khác cảnh trước · 8 không ai bị cắt đầu/cắt nửa mặt ngoài ý muốn ★ · 9 phụ đề đọc được · 10 nối mắt/hướng với cảnh trước.

Quy trình: bảng đạo diễn → chụp 20 khung → sửa → **dựng thử một đoạn 15–20 giây cho user duyệt** → mới dựng cả tập.

## 8. Kiểu này ĐÃ ĐƯỢC USER DUYỆT (2026-12-03) — mặc định cho mọi tập sau

User xem đoạn thử tập 14 và nói "ok lưu skill luôn nhé". Bản sao công cụ nằm trong `templates/dien-anh/` (xem `README.md` ở đó).

**Cặp không khí đã cân** (tên mood trong `asm_ep14b.py`): `vay` đêm đèn pha · `tu` ngục xanh lạnh, đèn bàn vàng · `bd` báo động đỏ xoay · `bm` bình minh hồng · `kg` vũ trụ tím + mặt trời loé · `tm` tàu địch xanh lá/tím, sàn bóng · `ch` chiều vàng · `ht` mặt trời lặn cam · `sm` sáng trong · `tts` phố sáng · `cc` hoàng hôn đỏ u ám.

**Cú máy mới dùng tốt**: cần trục hạ từ trên cao xuống sau vai lính · cửa tù sập trước ống kính · phóng to ngược (lùi gần + mở góc 30→62) cho mặt hoảng sợ · đuổi sau đuôi tên lửa tới tàu khổng lồ · bò sát sàn theo con chuột · cần trục lên khi nhân vật đi về phía mặt trời · rê ngang sau bàn ăn mờ.

**Đông người giá rẻ**: đạo quân = `InstancedMesh` tấm bóng đen có viền sáng (`rows()` trong `ep14b_extra2.js`), vài thẻ nhân vật thật đứng hàng đầu.

**Công thức bố cục khung dọc**: bề ngang nhìn thấy = 2 × khoảng cách × tan(fov/2) × 9/16. Trước khi chụp, tính xem người ngoài cùng có nằm trong ±45 % bề ngang không — phần lớn lỗi ở vòng chụp đầu là người sát mép (lùi máy 1,5–2,5 đơn vị là khỏi).

**Bẫy thêm**: trời `dusk` với hệ số > 1,2 bị hồng nhạt phẳng → dùng 0,95–1,2 và giảm xanh · ly nước tiền cảnh che mặt khi máy tiến → tách thành hai cảnh · biển chữ rộng hơn khung → làm biển ngắn ≤ 6 đơn vị · nhân vật cùng mặt phẳng với song sắt bị thanh ngang che mắt → lùi vào trong và nâng máy · vành bánh xe kim loại bị loá → vật liệu mờ · găng trắng dưới đèn đỏ thành cam → thêm tự phát sáng nhẹ · lệnh Bash quá dài báo ENAMETOOLONG → ghi tệp bằng Write.

**Tiếng**: đổi cảnh thì phải đặt lại tiếng theo cảnh mới (nhánh `ep14b` trong `mix_ep.py`: sữa rót, dế đêm, mưa bão, quân hò reo, tiếng dâng trước cú phóng to ngược).

**Dựng nhanh**: `node render_par.mjs epNN.html 3` (3 tiến trình, bỏ qua khung đã có; bị ngắt thì chạy lại lệnh là tiếp tục; cả tập 2.111 khung mất khoảng 30 phút). Trình duyệt bị mất hình giữa chừng cho ra khung trắng/đen mà không báo lỗi → luôn chạy `qa_short.py`, xoá các khung đó rồi chạy lại. Sau khi trộn chạy `voice_vs_fx.py`: từ nào dưới 0 dB thì hạ tiếng động ở đúng mốc đó.

## 9. Bài học tập 15 (Thor hoá ếch, 2026-12-03)

- Một tiến trình dựng có thể mất chất liệu giữa chừng: khung không đen hẳn, chỉ tối từng khối 15 khung và cứ 3 khối lặp một lần. Chạy ba tiến trình thì xoá mọi khung có `(i // 15) % 3 == K` từ chỗ hỏng rồi chạy lại `render_par.mjs ... 2`. Sau khi dựng luôn làm bảng 1 khung/giây để soi.
- `render_par.mjs` báo "xong" chưa chắc đã ghép: kiểm đủ số khung và có `silent.mp4`. `END=<giây>` để dựng thử phần đầu.
- Trang không mở được: xem dòng ĐẦU của lỗi (`[pageerror]`), thường là trùng tên biến giữa các tệp.
- Cảnh con vật nhỏ: dựng riêng bối cảnh phóng to 2,4–3 lần (bếp, cống, hẻm) hoặc theo tỉ lệ ếch (hồ), vùng đổ bóng nhỏ lại qua `SHX`.
- `kn(..., byMax)` cho mọi đồ dẹt/dài (ván, muỗng, lon, đá, khúc gỗ), không thì phóng khổng lồ. Cỏ phải đặt theo độ cao đất. Chùm sáng dùng `softCone` (không dùng `lightCone` vì cạnh cứng).
- Tiếng nổ/sét đúng lúc có chữ: 0,15–0,3 là đủ; `mix_ep.py` nhánh ep15 luôn trộn trước để tự hạ theo giọng, đo bằng `voice_vs_fx.py <tag> <gain>`.
- Tránh hình giống biểu tượng có bản quyền: thảm tròn đỏ–trắng–xanh trông như khiên Captain America.
