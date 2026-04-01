# Hệ thống điểm danh - Face Recognition & QR Code

Hệ thống điểm danh sử dụng Next.js với tính năng nhận diện khuôn mặt và quét QR code, kèm theo trang quản trị.

## Tính năng

- ✅ Điểm danh bằng nhận diện khuôn mặt
- ✅ Điểm danh bằng QR code
- ✅ Trang quản trị với đăng nhập
- ✅ Quản lý người dùng
- ✅ Xem lịch sử điểm danh
- ✅ Giao diện đẹp, hiện đại

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Khởi tạo admin (tạo mật khẩu admin):
```bash
node scripts/init-admin.js
```

3. Tải mô hình face-api.js:
   ```bash
   npm run download-models
   ```
   Lệnh này sẽ tự động tải tất cả các file model cần thiết vào thư mục `public/models/`

4. Chạy ứng dụng:
```bash
npm run dev
```

5. Mở trình duyệt tại: http://localhost:3000

## Thông tin đăng nhập Admin

- **Username:** `admin`
- **Password:** `admin123`

## Cấu trúc dự án

```
├── app/
│   ├── api/              # API routes
│   ├── admin/            # Trang admin
│   ├── face-attendance/  # Điểm danh khuôn mặt
│   ├── qr-attendance/    # Điểm danh QR code
│   └── page.tsx          # Trang chủ
├── lib/                  # Utilities và database
├── public/
│   └── models/           # Face-api.js models
└── data/                 # Database files (JSON)
```

## Sử dụng

### Điểm danh bằng khuôn mặt

1. Vào trang "Điểm danh khuôn mặt"
2. Cho phép truy cập camera
3. Đảm bảo khuôn mặt trong khung hình
4. Nhấn "Điểm danh"

**Lưu ý:** Người dùng cần đăng ký khuôn mặt trước. Admin có thể đăng ký khuôn mặt cho người dùng trong trang quản trị.

### Điểm danh bằng QR code

1. Vào trang "Điểm danh QR code"
2. Nhấn "Bắt đầu quét QR code"
3. Quét QR code của người dùng
4. Hệ thống sẽ tự động ghi nhận điểm danh

### Quản trị

1. Đăng nhập với tài khoản admin
2. Xem lịch sử điểm danh
3. Quản lý người dùng (thêm, xóa, đăng ký khuôn mặt)
4. Mỗi người dùng mới sẽ được tạo QR code tự động
5. Đăng ký khuôn mặt cho người dùng để họ có thể điểm danh bằng khuôn mặt

## Hỗ trợ trình duyệt

Hệ thống hỗ trợ tất cả các trình duyệt hiện đại:

- ✅ **Chrome** (phiên bản mới nhất)
- ✅ **Firefox** (phiên bản mới nhất)
- ✅ **Edge** (phiên bản mới nhất)
- ✅ **Safari** (11+)
- ✅ **Opera** (phiên bản mới nhất)
- ✅ **Mobile browsers** (iOS Safari, Chrome Mobile, Firefox Mobile)

### Yêu cầu:
- Camera access: Cần cho phép quyền truy cập camera
- HTTPS: Cần HTTPS hoặc localhost để truy cập camera (trừ localhost)
- WebRTC: Trình duyệt phải hỗ trợ WebRTC API

## Lưu ý

- Dữ liệu được lưu trong file JSON (có thể nâng cấp lên database thật)
- Face recognition sử dụng face-api.js với mô hình TinyFaceDetector
- QR code được tạo tự động khi thêm người dùng mới
- Cần HTTPS để sử dụng camera trên một số trình duyệt (Safari yêu cầu HTTPS)

## Công nghệ sử dụng

- Next.js 14
- React 18
- TypeScript
- face-api.js
- html5-qrcode
- qrcode.react
- Tailwind CSS

# diem-danh-khuan-mat
# diem-danh-khuan-mat
