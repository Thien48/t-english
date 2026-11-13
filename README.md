# T-English

Bộ khung ứng dụng học tiếng Anh, tách frontend và backend trong cùng repository.

## Đã có

- **FE:** Next.js 16.4.2, React 19.3.1, TypeScript 5.9, Tailwind CSS 4, TanStack Query, next-themes và Lucide.
- **BE:** Java 21, Spring Boot 4.1.1, Maven Wrapper, Spring MVC, Validation, Spring Data JPA, Flyway, PostgreSQL, Actuator.
- Trang khởi đầu responsive; đổi sáng/tối theo hệ thống hoặc thủ công.
- Chọn tiếng Việt, Anh, Tây Ban Nha; lưu tùy chọn trên trình duyệt. Đang hiểu “spa” là Spanish (`es`).
- IPA mẫu: 6 âm, lọc nguyên âm/phụ âm, ví dụ và hướng dẫn EN/VI/ES lấy từ API.
- CORS cấu hình được, API có version, DTO riêng, transaction ở service, lỗi dạng Problem Details.
- Dockerfile riêng cho FE/BE, Compose với PostgreSQL và healthcheck.
- CI build FE và kiểm thử BE với PostgreSQL trên GitHub Actions.

**Chưa triển khai:** đăng nhập, dịch từ dịch vụ bên ngoài, video YouTube, bài tập, thu âm/chấm phát âm, lịch sử học và streak. Các mục tương ứng trên giao diện được đánh dấu đang lên kế hoạch. Dữ liệu đa ngôn ngữ hiện có là nội dung mẫu, chưa phải dịch tự động.

## Cấu trúc

```text
t-english/
├── FE/
│   ├── src/
│   │   ├── app/                 # Next.js App Router, layout, trang và CSS
│   │   ├── components/          # Provider, điều khiển giao diện
│   │   ├── features/ipa/        # API hook, types, giao diện IPA
│   │   ├── i18n/                # Dictionary có type + lưu lựa chọn ngôn ngữ
│   │   └── lib/                 # HTTP client dùng chung
│   ├── public/
│   ├── Dockerfile
│   └── package-lock.json
├── BE/
│   ├── src/main/java/com/tenglish/
│   │   ├── common/              # Xử lý lỗi API
│   │   ├── config/              # CORS và cấu hình dùng chung
│   │   └── ipa/
│   │       ├── controller/
│   │       ├── dto/
│   │       ├── service/
│   │       ├── domain/
│   │       └── repository/
│   ├── src/main/resources/db/migration/
│   ├── src/test/                # HTTP integration tests, H2 mặc định
│   ├── .mvn/wrapper/
│   ├── mvnw / mvnw.cmd
│   ├── Dockerfile
│   └── pom.xml
├── .github/workflows/ci.yml
├── .env.example
└── compose.yaml
```

## Chạy local trên Windows

Cần Node.js `^22.22.2 || ^24.15.0 || >=26.0.0` (CI dùng Node 24), Java 21 và Docker Desktop đang chạy ở chế độ Linux containers. Không cần cài Maven riêng.

Từ thư mục gốc, tạo cấu hình local và chạy PostgreSQL:

```powershell
cd D:\my-project\t-english
Copy-Item .env.example .env
docker compose up -d postgres
```

Terminal BE:

```powershell
cd D:\my-project\t-english\BE
.\mvnw.cmd spring-boot:run
##With Mac
./mvnw spring-boot:run
```

Terminal FE:

```powershell
cd D:\my-project\t-english\FE
Copy-Item .env.example .env.local
npm.cmd ci
npm.cmd run dev
```

Dependencies FE đã được cài trong lần setup này. `npm.cmd ci` dành cho checkout mới hoặc khi cần cài lại theo lockfile. Dùng `npm.cmd` tránh lỗi PowerShell chặn `npm.ps1`.

- Web: http://localhost:3000
- API IPA: http://localhost:8080/api/v1/ipa/sounds
- Health: http://localhost:8080/actuator/health

Nếu có PostgreSQL sẵn, có thể dùng trực tiếp và bỏ bước Docker. BE đọc biến môi trường của tiến trình; **không tự đọc file `.env`**:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/tenglish"
$env:DB_USERNAME = "tenglish"
$env:DB_PASSWORD = "your_password"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:3000"
.\mvnw.cmd spring-boot:run
```

Giá trị mặc định của BE khớp với Compose: database/user `tenglish`, password phát triển `tenglish_local`, port host 5432 (container vẫn dùng 5432). Nếu sửa `.env` của Compose, cũng đặt biến tương ứng cho BE khi chạy ngoài container.

Trên macOS/Linux: dùng `npm` và `sh ./mvnw spring-boot:run`.

## Chạy toàn bộ bằng Docker

Từ thư mục gốc, sau khi tạo `.env`:

```powershell
docker compose up -d --build
docker compose ps
docker compose logs -f be
```

Web ở port 3000, API ở port 8080. Compose đợi PostgreSQL khỏe trước khi chạy BE, rồi đợi BE khỏe trước khi chạy FE. Các port mặc định chỉ bind vào localhost.

```powershell
docker compose down
```

Lệnh trên giữ dữ liệu trong named volume. Khi thay đổi `NEXT_PUBLIC_API_URL`, build lại FE vì Next.js đóng gói biến này vào JavaScript lúc build.

## Cấu hình

| Biến                         | Nơi sử dụng             | Mặc định                                                      |
| ---------------------------- | ----------------------- | ------------------------------------------------------------- |
| `DB_URL`                     | BE chạy trực tiếp       | `jdbc:postgresql://localhost:5432/tenglish`                   |
| `DB_USERNAME`, `DB_PASSWORD` | BE chạy trực tiếp       | `tenglish`, `tenglish_local`                                  |
| `PORT`                       | BE                      | `8080`                                                        |
| `CORS_ALLOWED_ORIGINS`       | BE/Compose              | `http://localhost:3000`, nhiều origin phân cách bằng dấu phẩy |
| `NEXT_PUBLIC_API_URL`        | FE, lúc build           | `http://localhost:8080`                                       |
| `POSTGRES_DB/USER/PASSWORD`  | Compose                 | Xem `.env.example`                                            |
| `DB_PORT/API_PORT/FE_PORT`   | Port host trong Compose | `5432/8080/3000`                                              |
| `BIND_IP`                    | Địa chỉ bind trên host  | `127.0.0.1`                                                   |

Trình duyệt gọi API trực tiếp, nên `NEXT_PUBLIC_API_URL` phải là URL truy cập được từ thiết bị của người học; tên service Docker `be` chỉ dùng trong mạng container. Không đặt secret vào biến `NEXT_PUBLIC_*`.

Để thử trên điện thoại cùng Wi-Fi: dùng IP LAN của PC trong `FE/.env.local`, thêm `http://<IP-PC>:3000` vào CORS của BE và khởi động lại. Mở port tương ứng trong firewall nếu cần. Nếu chạy Compose trên LAN, đặt `BIND_IP=0.0.0.0` và build lại FE với URL API LAN.

## API mẫu

```http
GET /api/v1/ipa/sounds
GET /api/v1/ipa/sounds?category=VOWEL
GET /api/v1/ipa/sounds?category=CONSONANT
GET /api/v1/ipa/sounds/1
GET /actuator/health
```

Ví dụ một phần response:

```json
{
  "id": 1,
  "symbol": "/iː/",
  "category": "VOWEL",
  "examples": ["see", "green", "tea"],
  "instructions": {
    "en": "Keep your tongue high and near the front of your mouth. Spread your lips slightly and hold the vowel.",
    "vi": "Đặt lưỡi cao, hướng về phía trước. Môi hơi kéo sang hai bên và giữ âm dài.",
    "es": "Mantén la lengua alta y hacia delante. Estira un poco los labios y prolonga la vocal."
  }
}
```

Category không hợp lệ trả 400; ID không tồn tại trả 404 với `application/problem+json`. Các endpoint hiện tại chỉ đọc và chưa yêu cầu đăng nhập.

## Kiểm tra

```powershell
# Trong FE
npx.cmd --no-install playwright install chromium
npm.cmd run lint
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:e2e

# Trong BE
.\mvnw.cmd -B verify
```

BE test khởi động server HTTP thật và chạy migration với H2 ở chế độ PostgreSQL; kiểm tra danh sách, bộ lọc, chi tiết, 400/404, health và CORS. Không cần Docker cho test local.

CI chạy cùng bộ test với PostgreSQL 17 qua `TEST_DB_URL`, `TEST_DB_USERNAME`, `TEST_DB_PASSWORD`, `TEST_DB_DRIVER`. H2 chỉ nằm trong test dependencies, không được đóng gói vào ứng dụng production.

## Hướng kiến trúc để học lên middle

Giữ **modular monolith**: một BE, chia package theo nghiệp vụ. Luồng mẫu hiện có:

```text
HTTP → controller → service (@Transactional) → repository → PostgreSQL
                     ↓
                    DTO → JSON
```

Thêm module khi bắt đầu làm tính năng: `auth`, `dictionary`, `exercise`, `progress`. Mỗi module sở hữu model, service và repository của mình. Không tạo sẵn hàng loạt module trống.

Lộ trình kỹ thuật:

1. **Auth:** Google OIDC do Spring Security quản lý, session phía server, định danh bằng issuer/subject và kiểm thử quyền sở hữu dữ liệu. Xem [thiết kế xác thực](docs/authentication.md); chưa triển khai đăng nhập.
2. **Bài học/bài tập:** validation DTO, phân trang, transaction khi nộp bài, migration có version.
3. **History/streak:** lưu phiên học, tính ngày theo múi giờ người dùng, chống ghi nhận trùng.
4. **Dịch và chấm bài:** gọi provider từ BE, timeout, giới hạn tần suất, cache theo nhu cầu, quản lý API key qua môi trường.
5. **Audio:** lưu object storage, kiểm tra loại/kích thước file; thêm job nền khi xử lý dài.
6. **Vận hành:** integration test PostgreSQL, logging có request ID, metric, backup và CI/CD.

Redis, message broker và microservices có thể bổ sung khi xuất hiện nhu cầu thực tế.

## Định hướng deploy

**Phương án đề xuất:** FE trên Vercel; BE đóng gói Docker, chạy trên VPS hoặc nền tảng nhận container; PostgreSQL dùng dịch vụ quản lý hoặc container có volume và backup.

Hướng dẫn URL API riêng bên dưới mô tả prototype public hiện tại. Thiết kế xác thực đã chọn một origin HTTPS chung, định tuyến trang đến FE và API/OIDC đến BE; gateway và session chưa được triển khai. Trước khi triển khai đăng nhập, cần kiểm tra hosting có hỗ trợ định tuyến/cookie/SSR theo [ADR 0001](docs/decisions/0001-authentication-ownership.md).

- Vercel: chọn root directory `FE`, framework Next.js và đặt `NEXT_PUBLIC_API_URL=https://api.<domain>` trước khi build.
- BE: đặt thông tin database, `PORT` và CORS khớp chính xác domain FE. Cấu hình healthcheck `/actuator/health`.
- Dùng HTTPS cho cả FE và API khi public ứng dụng.

**Để học Docker/vận hành:** dùng Compose cho cả ba service trên VPS, đặt reverse proxy có HTTPS phía trước port FE/BE đang bind localhost. Đổi mật khẩu phát triển, quản lý secret bên ngoài Git, chuẩn bị backup PostgreSQL trước khi dùng dữ liệu thật.

Docker là cách đóng gói/chạy ứng dụng; Vercel là dịch vụ hosting. Có thể kết hợp cả hai như phương án đầu.

Tham khảo: [Next.js deployment](https://nextjs.org/docs/app/getting-started/deploying), [Spring Boot](https://docs.spring.io/spring-boot/system-requirements.html), [Docker Compose](https://docs.docker.com/compose/).

## Codex Harness

[AGENTS.md](AGENTS.md) định nghĩa phạm vi và quy tắc chung; `FE/AGENTS.md` và `BE/AGENTS.md` bổ sung quy tắc từng ứng dụng. [Backlog](harness/feature_list.json) lưu trạng thái/evidence; [handoff](harness/session-handoff.md) là điểm tiếp tục phiên làm việc.

```powershell
# Từ thư mục gốc; không chạy ứng dụng hoặc migration
node harness/verify.mjs
node --test harness/verify.test.mjs

# Kiểm tra FE với dependencies đã cài
node harness/verify.mjs --frontend
```

Skills: `$implement-feature`, `$verify-feature`, `$security-review` (chỉ review), `$session-handoff`. Xem [cách dùng và ví dụ lập kế hoạch AUTH-001](docs/verification.md), [kiến trúc](docs/architecture.md), và [thiết kế dữ liệu](docs/database-design.md).

Harness không tự triển khai sản phẩm. FOUNDATION-001 bổ sung ESLint, Vitest/Testing Library và Playwright với dữ liệu giả lập; xem [quy ước kiểm thử FE](FE/tests/README.md). Browser test build vào `.next`, dùng server loopback riêng và không cần BE/Google; không chạy đồng thời với dev/build trong cùng checkout. Các bước thiếu phải ghi `skipped`, không coi là đã pass. Maven test khởi động Flyway: không chạy trong quá trình tạo Harness và chỉ chạy sau khi có kế hoạch test trên database dùng một lần được phê duyệt. Không tự commit/push.
