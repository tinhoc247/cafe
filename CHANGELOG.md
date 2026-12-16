# Café Vui Vẻ — Lịch sử phiên bản

## v1.3
- Trả lời đúng thì khung câu hỏi đóng sau 0,5 giây và 0,9 giây kế tiếp không tự mở câu mới (tránh bấm đúp, chạm đúp hay giữ phím cách làm bật ngay câu hỏi mới). Giữ phím cách không còn lặp lại, nút Nhập hàng không còn "dính" phím Enter/Space.
- Không còn bị kẹt trong vòng lặp câu hỏi: làm sai cùng một câu 3 lần thì hiện đáp án và bỏ qua câu đó (không được hàng), rồi nhập hàng lại bằng câu mới. Câu làm lại có ghi "lần x/3".
- Đáp án trùng nhau (kể cả khác hoa/thường hay thừa khoảng trắng) hoặc trùng đáp án đúng bị loại khỏi lựa chọn.
- Các bộ đếm giờ đóng khung câu hỏi gắn với từng lần mở câu hỏi, không còn đóng nhầm hoặc mở lại nhầm câu.
- Học lỏm có lời thật: lấy 15% doanh thu quán bị chọn, tối thiểu 1,5 lần giá chiêu (không quá số tiền quán đó đang có). Bảng chọn quán hiện sẵn số tiền bạn sẽ nhận.
- Luôn hiện bảng chọn quán khi mua Cúp điện / Học lỏm, kể cả khi chỉ có 1 đối thủ.
- Chiêu "Cúp điện" và "Học lỏm công thức" (lấy 8% doanh thu đối phương): khi có từ 2 quán đối thủ trở lên, hiện bảng cho bạn chọn quán muốn nhắm tới (👑 là quán dẫn đầu).

## v1.2
- Trả lời sai câu hỏi nhập hàng: hiện đáp án đúng, rồi bắt buộc làm lại đúng câu đó (xáo lại thứ tự đáp án) đến khi đúng mới được cộng món. Đóng khung câu hỏi hoặc mở Cửa hàng rồi bấm Nhập hàng lại vẫn ra câu đó.
- Câu làm lại không bị tính sai/đúng thêm lần nữa trong bảng tổng kết.

## v1.1
- Khách đến nhanh hơn: vị khách đầu tiên xuất hiện sau chưa đến 1 giây, thời gian giữa các khách giảm còn 3,2 → 2,8 → 2,4 → 2 → 1,7 giây (cấp 1 → 5).
- Chế độ nhiều người: chủ phòng kết thúc ván (đóng cửa sớm, về màn hình đầu, đạt giờ hoặc mục tiêu) thì ván của cả phòng kết thúc ngay và hiện bảng tổng kết.
- Chủ phòng thoát hẳn (đóng trang, mất mạng) giữa ván thì người chơi còn lại cũng kết thúc ván.
- Chủ phòng có nút "Kết thúc ván cho cả phòng" trong bảng tạm dừng.

## v1.0
- Chế độ nhiều người qua mã phòng (Firebase Realtime Database, tối đa 6 người/phòng); chủ phòng đặt luật, cả phòng đếm ngược rồi chơi cùng lúc.
- Chiêu "Cúp điện" và "Học lỏm công thức" tác động thật lên người chơi dẫn đầu trong phòng.
- Bộ câu hỏi "Tin học" (50 câu kiến thức cơ bản tiểu học).
- Thời gian tự chọn 1–60 phút.
- Quán đối thủ máy: 1, 2 hoặc 3 quán (đã bỏ lựa chọn "Không").
- Mặc định: Kiến thức chung, kết thúc khi hết giờ, 5 phút.
- Ô mã phòng mờ đi khi đã tạo hoặc vào phòng.
- Bảng hiệu đặt sát cạnh trên, trong ô cửa sổ lớn phía trên của ảnh nền; hiện rõ "Phiên bản 1.0" ở bảng hiệu, thanh trạng thái khi chơi và màn tổng kết.
- Khách kiên nhẫn giảm theo cấp quán: 45 → 40 → 35 → 30 → 25 giây (cấp 1 → 5).
- Cửa sổ câu hỏi rộng hơn, chữ Nunito dễ đọc, chỉ xuống dòng khi hết chỗ chứ không tự cân dòng giữa câu.
- Tách mã nguồn: HTML, `css/`, `js/data.js`, `js/game.js`, `assets/`.
