import json
S='''Thần Sấm Tho từng bị biến thành ếch, chỉ vì một nụ hôn.
Kẻ giở trò là Lô-ki, người em nuôi muốn cướp ngai vàng.
Trong truyện năm một nghìn chín trăm tám mươi sáu, Tho vừa đánh xong một trận ở Niu Oóc.
Lô-ki bắn một luồng phép xuống, và một cô gái lạ bỗng lao tới hôn anh.
Chớp mắt, Thần Sấm chỉ còn bé bằng nắm tay.
Anh lẻn về nhà của A-ven-giơ, viết lời cầu cứu lên đống đường đổ.
Ông quản gia quét sạch, rồi đuổi con ếch ra ngoài.
Chạy vào công viên, anh gặp ngay một cuộc chiến giữa ếch và chuột.
Vua ếch trước khi chết báo tin: lũ chuột sắp đổ thuốc độc xuống hồ nước.
Khoan, một con ếch thì cản được ai?
Anh mất hình dáng của một vị thần, nhưng vẫn còn cái đầu của một chiến binh.
Tho chui xuống cống, giật luôn cây sáo của kẻ điều khiển cá sấu.
Rồi anh cho bầy ếch nhử lũ chuột vào bẫy.
Cá sấu đang chờ sẵn ở đó.
Thắng trận, bầy ếch mời anh làm vua, nhưng anh còn phải về xử Lô-ki.
Cây búa thần vẫn nằm đó, to gấp mấy lần anh.
Anh dồn hết sức, và cây búa nhúc nhích.
Sét giáng xuống, con ếch hoá khổng lồ, khoác giáp Thần Sấm.
Bạn thấy đấy, cây búa không nhìn hình dáng, nó chỉ nhận người xứng đáng.
Lô-ki đổi được thân xác của Tho, nhưng không đổi được điều đó.
Con ếch lao thẳng vào Lô-ki, ngay giữa buổi chọn vua.
Một người bạn đập nát cỗ máy của Lô-ki, và Tho trở lại làm người.
Nhưng trước lúc lên đường, một con dê kéo xe đã đá mẻ cây búa.
Mảnh vỡ ấy, một con ếch khác vừa nhấc lên.'''.split('\n')
assert len(S)==24
g={str(i):0.2 for i in range(23)}
for i in (1,2,4,6,8,9,10,13,14,16,17,19,21,22): g[str(i)]=0.38
d=dict(title='Thần Sấm hoá ếch',voice='omnivoice',gaps=g,tail=2.4,speed={str(i):0.9 for i in range(24)},sentences=S)
json.dump(d,open('ep15_script.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
