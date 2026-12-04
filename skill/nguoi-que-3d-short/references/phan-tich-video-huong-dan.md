# Phân tích video hướng dẫn `youtu.be/Gu9lO8oqGYU` (25 phút 20 giây)

Cách làm: tải video 720p, cắt 253 khung (6 giây một khung, có in mốc thời gian), đọc khung đủ nét ở những chỗ có chữ, đối chiếu với phụ đề. Ngày 2026-11-29.

## Phát hiện chính

"Một câu lệnh thần kỳ" trong video **không tự làm ra hình đẹp**. Ở 4:00 khung hình cho thấy bước đầu tiên của câu lệnh là:

```
git clone --depth 1 https://github.com/mromidev/claude-animated-shorts
```

Kho đó (giấy phép MIT) chứa sẵn: mã vẽ nhân vật (`toon.ts`), bảy báo cáo đo đạc từ 20 video của một kênh mẫu, 38 khung mẫu và 20 bảng khung. Chất lượng của video hướng dẫn đến từ **bộ số đo đó**, không đến từ lời nhắc. Toàn bộ số đo đã chép vào `chi-so-hinh-anh.md`.

Suy luận của tôi (kho không ghi tên): kênh mẫu chính là RicksClips, vì các khung mẫu trùng đề tài với video của họ (thuyền đổ dầu, tiệm pachinko, thanh kiếm).

## Từng phần của video

| Mốc | Nội dung | Mục đích | Rút ra cho mình |
|---|---|---|---|
| 0:00–0:30 | Số lượt xem của kênh mẫu (33 triệu, 27 triệu) | Chứng minh thể loại ăn khách | Không dùng |
| 0:30–1:00 | Giới thiệu "một câu lệnh", so tác nhân miễn phí với Claude Code | Câu móc của chính video | — |
| 1:00–1:20 | Đoạn mẫu chuyện đà điểu | Cho thấy kết quả trước | Cảnh ngoài trời sáng, trời xanh, ruộng lúa nhiều lớp |
| 1:20–2:05 | Ba cách: OpenCode, Claude Code, làm tay | Mục lục | — |
| 2:05–3:35 | Cài OpenCode, chọn mô hình miễn phí, mức suy luận cao | Dựng môi trường | Không cần |
| 3:35–4:06 | Mô tả kiểu vẽ: đầu tròn trắng hơi méo, viền bút lông đen dày, áo một màu, tay chân đen mảnh, cảnh 3D tô bóng hoạt hình | Định nghĩa phong cách | Trùng với số đo: đầu trắng, viền dày, thân trơn |
| 4:06–4:40 | Tác nhân kéo kho mã, cài three.js r160, Playwright, ffmpeg; hiện **bảng kiểm chất lượng 12 mục** | Thiết lập + tiêu chuẩn nghiệm thu | Đã đưa 12 mục vào Bước 8 |
| 4:40–5:10 | Hỏi tỉ lệ khung (9:16) và thời lượng (30 s / 1 / 1,5 / 5 phút) | Chốt định dạng | Mình cố định 9:16, ≥ 60 s |
| 5:10–5:45 | Sinh 10 ý tưởng, mỗi ý có: câu móc, cú lật, hình ảnh chính, **nhãn Thật / Giai thoại** | Chọn đề tài | Luôn ghi rõ thật hay giai thoại |
| 5:45–6:15 | Kịch bản + bảng: số từ, cấu trúc, câu lật; chọn Duyệt / Sửa / Viết lại | Cổng duyệt kịch bản | Giống cổng 1 của mình |
| 6:15–7:45 | Tạo giọng đọc; lời dặn: một giọng đều, nghỉ rõ giữa câu, nhấn từ tương phản, không nhạc nền | Thu giọng trước | Giọng không được trộn sẵn nhạc |
| 7:45–8:15 | Tác nhân đo file giọng: 74,27 s = 2228 khung, 26 khoảng nghỉ; viết `timing.py` khoá 23 cụm vào ranh giới thật | Đồng bộ hình theo giọng | Mình đã có `tts_ep_align.py` |
| 8:15–8:46 | `PLAN.md`: 34 cảnh, dài nhất 87 khung, chia Móc / Chuyện / Xoay / Trả + Lật; nhạc dừng ở khung 2019 | Bảng cảnh quay | Đã đưa vào Bước 3 |
| 8:46–9:10 | Viết mã nhân vật rồi mã bối cảnh; **ảnh tĩnh duyệt trước khi dựng** | Cổng duyệt hình | Giống cổng 2 của mình |
| 9:10–9:48 | Kết quả của mô hình miễn phí (chuyện lò vi sóng) | Minh hoạ | Cận mặt quá nhiều, phòng trống — đúng lỗi mình cũng mắc |
| 10:06–11:36 | Lặp lại với Claude Code, chuyện đà điểu | Cách 2 | — |
| 11:40–12:30 | Kết quả Claude Code | Minh hoạ | Đẹp hơn nhờ: cảnh rộng nhiều hơn, bảng giá lúa, bản đồ, đàn đà điểu đông |
| 12:30–12:45 | Báo cáo cuối: không khung đen / đứng hình, nhạc đúng −6 dB dưới giọng, −14,6 LUFS, đỉnh −1,6 dBFS; 3 ảnh bìa, tiêu đề, mô tả, hashtag | Nghiệm thu + bộ đăng bài | Đã đưa vào Bước 7, 8 |
| 12:45–13:40 | So hai kết quả cạnh nhau | So sánh | Khác biệt nằm ở độ giàu chi tiết của cảnh, không ở nhân vật |
| 13:40–24:00 | Cách 3: ChatGPT viết lời nhắc → Google Flow tạo ảnh nhân vật và 4 đoạn 15 s → ghép CapCut | Làm tay bằng công cụ tạo video | Không áp dụng: user muốn tự dựng bằng mã |
| 24:00–25:20 | Tổng kết, xin bình luận để nhận lời nhắc | Kêu gọi | — |

## Bảng kiểm 12 mục của video (đọc từ khung 4:22)

1. Mỗi cảnh tối đa 3–4 giây, không giữ hình tĩnh.
2. Đầu trắng tinh, tay chân que đen, nét vẽ tay không hoàn hảo.
3. Nhân vật quay mặt theo hướng di chuyển.
4. Nhân vật đang đi có hoạt ảnh chân, không trượt.
5. Mọi nhân vật đều thở nhẹ và chớp mắt.
6. Mỗi cảnh đổi góc máy, không lặp liên tiếp.
7. Máy luôn chuyển động nhẹ.
8. Nhạc nằm dưới giọng (đo −6 dB).
9. Tiếng động không vượt lên trên lời đọc.
10. Không có đoạn đứng hình ≥ 0,4 s.
11. Không khung đen.
12. Câu lật có tiếng nhấn / cú va.

## Chỗ video và số đo mâu thuẫn

| Điểm | Video hướng dẫn | Số đo từ kênh mẫu | Tôi chọn |
|---|---|---|---|
| Cắt cảnh | Cắt cứng, ≤ 90 khung | Gần như không cắt cứng; chuyển cảnh bằng cú máy liền mạch | Cho phép cả hai, cấm khung tĩnh |
| Nhân vật đứng yên | Phải thở + chớp mắt | Không thở, chỉ chớp mắt và diễn theo nhịp | Chớp mắt bắt buộc, thở tuỳ |
| Tỉ lệ khung có máy chuyển động | — | Một báo cáo ghi 65 %, bản tóm tắt ghi máy giữ yên 80 % | Chưa phân định được; theo 65 % vì là báo cáo đo chi tiết hơn |
| Bóng ban ngày | — | Báo cáo ánh sáng: cùng sắc, tối bằng nửa; báo cáo màu: xanh tím, tối hơn 3–4 lần | Theo bản xanh tím (cũng là bản họ dùng cuối) |

## Tập 8 của mình đo bằng `qa_short.py` (2026-11-29)

| Mục | Tập 8 | Kênh mẫu |
|---|---|---|
| Độ sáng trung vị | 0,24 | khoảng 0,20–0,68, giữa 0,36 |
| Độ bão hoà | 28 | giữa 32 |
| Khung đen | 2 | 0 |
| Đoạn đứng hình | 0 | 0 |
| Độ lớn | −14,8 LUFS | −14 |
| Đỉnh thật | +0,1 dBTP | ≤ −1 |

Nhìn bằng mắt trên bảng 40 khung: cận mặt chiếm quá nhiều (kênh mẫu chỉ 3 %), đầu lấp gần hết khung, bi kim loại loá thành quầng, bóng tối ngả nâu đen thay vì xanh tím.
