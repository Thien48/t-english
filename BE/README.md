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

BE đọc biến môi trường tiến trình. Các giá trị mặc định trong `src/main/resources/application.yml` khớp Compose.
