# Nước mình đẹp lắm

Game 3D thế giới mở trên bản đồ thành phố Vũng Tàu. Chạy trên trình duyệt, cài được thành app, chơi được khi không có mạng.

Đây là bản đã dựng để đặt lên GitHub Pages; mọi tệp trong kho được tạo tự động.

## Ba kênh

- **stable** (bản ổn định): https://project-app-369.github.io/nuoc-minh-dep-lam/, các tệp ở thư mục gốc. Mỗi phiên bản được giữ ở một nhánh cùng tên: `stable.v1`, `stable.v2`...
- **nightly** (bản thử, cập nhật thường xuyên): https://project-app-369.github.io/nuoc-minh-dep-lam/nightly/, các tệp ở `nightly/`. Nhân vật và tiến trình tách riêng với bản ổn định.
- **gemini** (bản thử nhánh gemini, chơi đơn tách riêng): https://project-app-369.github.io/nuoc-minh-dep-lam/gemini/, các tệp ở `gemini/`.

## Nguồn dữ liệu

- Bản đồ: © OpenStreetMap contributors, Overture Maps Foundation (ODbL), gồm hình khối nhà từ Microsoft và Google Open Buildings
- Chiều cao nhà: Google Open Buildings 2.5D Temporal (CC BY 4.0)
- Nhân vật: Microsoft Rocketbox (MIT), xem `people/LICENSE.txt`
- Màu mái nhà, cây xanh: Copernicus Sentinel-2
- three.js (MIT); nhận diện khuôn mặt face-api (MIT), xem `vendor/`; Firebase JS SDK (Apache-2.0, https://github.com/firebase/firebase-js-sdk); phông chữ Be Vietnam Pro và Dela Gothic One (OFL), xem `fonts/`
- `/brand/`: bản có logo hãng thật (kênh thử nghiệm, nhãn hiệu thuộc chủ sở hữu).
