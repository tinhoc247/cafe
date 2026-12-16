/* Café Vui Vẻ v1.3 — dữ liệu game: thực đơn, cấp quán, chiêu, bộ câu hỏi, cấu hình Firebase.
   Nạp trước game.js. Muốn thêm câu hỏi: sửa SAMPLE / TIN (mỗi dòng: Câu hỏi | Đúng | Sai 1 | Sai 2 | Sai 3). */
'use strict';

const VERSION='1.3';

/* ---------- thực đơn & ảnh món ---------- */
const ITEMS=[
 {e:'☕',n:'Cà phê sữa',base:4,cost:0},{e:'🧋',n:'Trà sữa',base:6,cost:0},
 {e:'🥖',n:'Bánh mì',base:10,cost:120},{e:'🥐',n:'Bánh sừng bò',base:15,cost:350},
 {e:'🍩',n:'Bánh vòng',base:22,cost:800},{e:'🧁',n:'Bánh cupcake',base:32,cost:1700},
 {e:'🍰',n:'Bánh kem',base:45,cost:3500},{e:'🍜',n:'Phở bò',base:65,cost:7000}];
const FOOD_ICONS=['assets/food-0.png','assets/food-1.png','assets/food-2.png','assets/food-3.png','assets/food-4.png','assets/food-5.png','assets/food-6.png','assets/food-7.png'];
const MULT=[1,1.6,2.4,3.5,5],MAXL=5;

/* ---------- cấp quán, chiêu, khách ---------- */
const LV=[
 {seats:3,spawn:3.2,stock:2,tip:0,cost:0},{seats:4,spawn:2.8,stock:3,tip:.05,cost:250},
 {seats:4,spawn:2.4,stock:4,tip:.1,cost:900},{seats:5,spawn:2,stock:5,tip:.15,cost:2600},
 {seats:6,spawn:1.7,stock:6,tip:.2,cost:6500}];
const ABIL=[
 {id:'stock',e:'📦',n:'Kho đầy ắp',d:'Thêm 5 phần cho mọi món đang bán.',p:150},
 {id:'rush',e:'🔔',n:'Giờ cao điểm',d:'25 giây: khách đến nhanh gấp đôi.',p:200},
 {id:'vip',e:'💎',n:'Khách sộp',d:'20 giây: mọi đơn trả gấp đôi.',p:300},
 {id:'cut',e:'🔌',n:'Cúp điện đối thủ',d:'Chọn một quán đối thủ, quán đó ngừng bán 20 giây.',p:350,bots:1},
 {id:'steal',e:'🕵️',n:'Học lỏm công thức',d:'Chọn một quán đối thủ, lấy 15% doanh thu của quán đó, luôn thu về ít nhất 1,5 lần giá chiêu (nếu quán đó đủ tiền).',p:500,bots:1}];
const FACES=['👩','👨','👩‍🦰','👨‍🦱','👩‍🦳','👨‍🦳','👵','👴','🧑‍🎓','👨‍💼','👩‍🍳','👧','👦','🧔'];
const BOTN=['Quán Cô Lan','Tiệm Góc Phố','Cà Phê Gió','Quán Bà Tư','Tiệm Bánh Nhỏ','Quán Sân Thượng'];
const PATS=[45,40,35,30,25];   /* giây khách chịu chờ, giảm dần theo cấp quán (cấp 1…5) để tăng độ khó */
const SAMPLE=`Thủ đô của Việt Nam là gì? | Hà Nội | TP. Hồ Chí Minh | Đà Nẵng | Huế
Hành tinh lớn nhất trong Hệ Mặt Trời? | Sao Mộc | Sao Thổ | Trái Đất | Sao Hỏa
Ở áp suất thường, nước sôi ở bao nhiêu độ C? | 100 | 90 | 80 | 120
Một năm thường có bao nhiêu ngày? | 365 | 366 | 360 | 364
Loài động vật lớn nhất trên Trái Đất? | Cá voi xanh | Voi châu Phi | Cá mập trắng | Hươu cao cổ
Đỉnh núi cao nhất Việt Nam? | Fansipan | Bà Đen | Ngọc Linh | Pu Ta Leng
Công thức hóa học của nước? | H₂O | CO₂ | O₂ | NaCl
7 × 8 = ? | 56 | 54 | 48 | 64
Tổng ba góc trong một tam giác bằng bao nhiêu? | 180° | 90° | 360° | 270°
Ai là tác giả Truyện Kiều? | Nguyễn Du | Hồ Xuân Hương | Nguyễn Trãi | Tố Hữu
Châu lục nào lớn nhất? | Châu Á | Châu Phi | Châu Mỹ | Châu Âu
Cây xanh hấp thụ khí gì khi quang hợp? | CO₂ | O₂ | N₂ | H₂
Đại dương lớn nhất thế giới? | Thái Bình Dương | Đại Tây Dương | Ấn Độ Dương | Bắc Băng Dương
"Hello" trong tiếng Việt nghĩa là gì? | Xin chào | Tạm biệt | Cảm ơn | Xin lỗi
Số nguyên tố nhỏ nhất là số nào? | 2 | 1 | 3 | 0
Một giờ có bao nhiêu giây? | 3600 | 360 | 6000 | 600
Vịnh Hạ Long thuộc tỉnh nào? | Quảng Ninh | Hải Phòng | Thanh Hóa | Nghệ An
Kim loại nào ở thể lỏng ở nhiệt độ phòng? | Thủy ngân | Sắt | Nhôm | Đồng
Trái Đất quay một vòng quanh Mặt Trời mất khoảng bao lâu? | 1 năm | 1 tháng | 1 ngày | 10 năm
"Cat" trong tiếng Anh là con gì? | Con mèo | Con chó | Con chuột | Con cá
12 : 3 = ? | 4 | 3 | 6 | 9
Hình vuông có mấy trục đối xứng? | 4 | 2 | 1 | 8`;

const TIN=`Thiết bị nào dùng để nhập chữ vào máy tính? | Bàn phím | Màn hình | Loa | Máy in
Thiết bị nào giúp em di chuyển con trỏ trên màn hình? | Chuột | Loa | Máy in | Màn hình
Bộ phận nào hiển thị hình ảnh cho em xem? | Màn hình | Bàn phím | Chuột | Loa
Máy in dùng để làm gì? | In văn bản, hình ảnh ra giấy | Phát ra âm thanh | Nhập chữ vào máy | Di chuyển con trỏ
Loa dùng để làm gì? | Phát ra âm thanh | In ra giấy | Nhập chữ | Hiển thị hình ảnh
Bộ phận nào được ví như "bộ não" của máy tính? | Bộ xử lý trung tâm (CPU) | Loa | Chuột | Màn hình
Thiết bị nào dưới đây là thiết bị đưa thông tin vào máy tính? | Chuột | Màn hình | Loa | Máy in
Thiết bị nào dưới đây là thiết bị đưa thông tin ra? | Máy in | Bàn phím | Chuột | Micro
Nhấn nhanh hai lần liên tiếp nút chuột trái gọi là gì? | Nháy đúp chuột | Kéo thả chuột | Cuộn chuột | Di chuyển chuột
Phím dài nhất trên bàn phím, dùng để tạo dấu cách là phím nào? | Phím cách (Space) | Enter | Shift | Ctrl
Khi soạn văn bản, phím nào dùng để xuống dòng? | Enter | Esc | Caps Lock | Delete
Phím nào dùng để xóa ký tự nằm bên trái con trỏ? | Backspace | Enter | Space | Shift
Muốn gõ liên tục chữ in hoa, em bật phím nào? | Caps Lock | Enter | Backspace | Space
Tổ hợp phím Ctrl + C dùng để làm gì? | Sao chép | Dán | Cắt | Lưu
Tổ hợp phím Ctrl + V dùng để làm gì? | Dán | Sao chép | Cắt | Lưu
Tổ hợp phím Ctrl + S dùng để làm gì? | Lưu tệp | Mở tệp | In tệp | Đóng tệp
Tổ hợp phím Ctrl + Z dùng để làm gì? | Hoàn tác thao tác vừa làm | Sao chép | Dán | Lưu tệp
Phần mềm soạn thảo văn bản của Microsoft là gì? | Microsoft Word | Paint | Scratch | Google Chrome
Phần mềm nào dùng để vẽ tranh đơn giản trên Windows? | Paint | Word | Excel | Google Chrome
Phần mềm nào được dùng để lướt web (trình duyệt)? | Google Chrome | Paint | Word | Scratch
Scratch dùng để làm gì? | Lập trình kéo thả để tạo trò chơi, hoạt hình | Soạn thảo văn bản | Nghe nhạc | In tài liệu
Phần mềm bảng tính của Microsoft là gì? | Microsoft Excel | Word | Paint | PowerPoint
Phần mềm trình chiếu của Microsoft là gì? | PowerPoint | Excel | Paint | Word
Để sắp xếp các tệp gọn gàng, em đặt chúng vào đâu? | Thư mục | Loa | Chuột | Màn hình
Thùng rác (Recycle Bin) trên máy tính chứa gì? | Các tệp đã bị xóa | Các trò chơi | Các bài hát yêu thích | Mật khẩu
Tệp có đuôi .docx thường được mở bằng phần mềm nào? | Word | Paint | Excel | PowerPoint
Đơn vị nào dưới đây lớn hơn KB? | MB | Byte | Bit | Điểm ảnh
Internet là gì? | Mạng máy tính toàn cầu | Một phần mềm vẽ | Một loại máy in | Một trò chơi
Công cụ nào giúp em tìm thông tin trên Internet? | Google | Paint | Word | Scratch
Thư điện tử còn được gọi là gì? | Email | Website | Paint | Folder
Mật khẩu tốt cần như thế nào? | Dài, khó đoán và giữ bí mật | Chỉ là ngày sinh | Là 123456 | Chia sẻ cho mọi người
Người lạ trên mạng xin địa chỉ nhà của em. Em nên làm gì? | Không cho và báo bố mẹ, thầy cô | Cho ngay | Cho nếu họ nói lễ phép | Gửi kèm cả ảnh
Gặp nội dung đáng sợ trên mạng, em nên làm gì? | Tắt đi và báo người lớn | Chia sẻ cho bạn bè | Xem đến hết | Bình luận ngay
Dùng máy tính lâu, em nên làm gì để bảo vệ mắt? | Nghỉ ngơi và nhìn xa sau mỗi khoảng thời gian | Ngồi sát màn hình | Tắt hết đèn trong phòng | Tăng độ sáng tối đa
Virus máy tính là gì? | Một loại phần mềm độc hại | Một loại bàn phím | Một phần mềm vẽ | Một con vật nhỏ trong máy
Thuật toán là gì? | Các bước làm theo thứ tự để giải quyết một việc | Một loại phần cứng | Một trò chơi | Một loại mạng
Trong Scratch, các khối lệnh được ghép lại bằng cách nào? | Kéo và thả | In ra giấy | Nói vào micro | Gõ từng dòng chữ phức tạp
Nhân vật trong Scratch được gọi là gì? | Sprite | Pixel | Folder | Cursor
Phần mềm nào dưới đây là hệ điều hành? | Windows | Word | Paint | Google Chrome
Phần cứng của máy tính là gì? | Các bộ phận vật lý mà ta nhìn thấy và chạm được | Các chương trình máy tính | Dữ liệu trên mạng | Mật khẩu
Phần mềm máy tính là gì? | Các chương trình điều khiển máy tính làm việc | Dây điện | Vỏ máy | Màn hình
USB dùng để làm gì? | Lưu trữ và chép dữ liệu | Phát âm thanh | In ra giấy | Nhập chữ
Cách tắt máy tính đúng là gì? | Chọn Shut down (Tắt máy) | Rút dây điện ngay | Gập màn hình lại | Nhấn mạnh vào bàn phím
Trong Word, nút B dùng để làm gì? | Chữ đậm | Chữ nghiêng | Gạch chân | Căn giữa
Trong Word, nút I dùng để làm gì? | Chữ nghiêng | Chữ đậm | Gạch chân | Căn giữa
Trong Word, nút U dùng để làm gì? | Gạch chân | Chữ đậm | Chữ nghiêng | Xóa chữ
Trong Paint, công cụ hình xô sơn dùng để làm gì? | Tô màu cho vùng kín | Viết chữ | Xóa tệp | Lưu tranh
Trong bảng tính, một ô là giao của gì? | Một hàng và một cột | Hai hàng | Hai cột | Một tệp và một thư mục
Máy tính lưu trữ thông tin dưới dạng dãy các chữ số nào? | 0 và 1 | 1 và 2 | 0 đến 9 | 5 và 10
Máy tính xách tay còn được gọi là gì? | Laptop | Máy in | Màn hình | Bàn phím`;

/* ---------- cấu hình Firebase (phòng nhiều người) ---------- */
const FBC={apiKey:'AIzaSyD3hT273CawvQGlKMSHNbvhKzlqh9V_F2k',authDomain:'minigame-70bef.firebaseapp.com',databaseURL:'https://minigame-70bef-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'minigame-70bef',storageBucket:'minigame-70bef.firebasestorage.app',messagingSenderId:'854059498552',appId:'1:854059498552:web:84a9acbaec675f80b2bacd'};

/* ---------- ảnh nền màn hình đầu: kích thước và vị trí ô cửa sổ (tỉ lệ) để đặt bảng hiệu ---------- */
const BG={w:1672,h:941,fx:.25,fy:.5,L:.51,R:.88,T:.04,B:.25};   /* ô cửa sổ lớn phía trên trong ảnh (tỉ lệ): bảng hiệu đặt sát cạnh trên */
