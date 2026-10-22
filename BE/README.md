# T-English API

Java 21 + Spring Boot + PostgreSQL. Xem [README gốc](../README.md) để chạy toàn bộ dự án và tìm hiểu kiến trúc.

```powershell
# Chạy PostgreSQL từ thư mục gốc trước
.\mvnw.cmd spring-boot:run

# Kiểm thử, đóng gói
.\mvnw.cmd -B verify
```

Không cần cài Maven riêng. Lần chạy đầu Maven Wrapper cần Internet.
API mẫu: `GET http://localhost:8080/api/v1/ipa/sounds`.

## Đăng nhập Google cho admin đầu tiên

Sao chép `.env.example` thành `.env.local`. Tạo Google OAuth Web Client với redirect URI `http://localhost:8080/login/oauth2/code/google`, điền `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, rồi đặt `GOOGLE_OAUTH_CONFIGURED=true`. Backend tự đọc `BE/.env.local`; khi cờ này còn `false`, nút đăng nhập quay về lỗi cấu hình an toàn thay vì gửi client ID giả đến Google. Bật cửa sổ đăng ký một lần bằng `ADMIN_ENROLLMENT_ENABLED=true` và một trong hai giá trị server-only:

- `ADMIN_ENROLLMENT_EMAIL`: Gmail hoặc Google Workspace đã xác minh.
- `ADMIN_ENROLLMENT_SUBJECT`: Google subject cố định, dùng cho địa chỉ email bên thứ ba.

Sau lần đăng nhập thành công đầu tiên, đặt lại `ADMIN_ENROLLMENT_ENABLED=false` và khởi động lại backend. Không đưa các giá trị thật vào `.env.example`, Git hoặc biến `NEXT_PUBLIC_*`.

BE đọc biến môi trường tiến trình. Các giá trị mặc định trong `src/main/resources/application.yml` khớp Compose.
