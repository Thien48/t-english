# T-English

Ứng dụng học tiếng Anh (và tiếng Nhật) viết bằng Next.js. Next.js vừa là frontend vừa là backend: API, đăng nhập Google OIDC và session đều chạy trong cùng tiến trình ở `FE/src/server/`. Backend Spring Boot `BE/` đã được gỡ bỏ ở ARCH-007 (2026-11-23); commit cuối còn `BE/` là `b71acb4`.

## Đã có

- **Stack:** Next.js 16 App Router, React 19, TypeScript 5.9, Tailwind CSS 4, TanStack Query, next-themes, Radix Select, Lucide. Phía server: PostgreSQL 17 qua `pg`, `openid-client`, `zod`, `pino`, migration Flyway.
- **Đăng nhập:** Google OIDC, session lưu trong database (cookie opaque), CSRF, xóa tài khoản. Khu vực `/guest` cho người chưa đăng nhập.
- **Học:** lộ trình TOEIC, nghe, đọc, viết, nói, IPA, từ vựng và bộ từ, teleprompter, khóa tiếng Nhật (từ vựng, ngữ pháp, luyện tập), tiến độ, streak và mục tiêu hằng ngày.
- **Tra từ:** từ điển nổi, nút tra từ trên header và tra từ trong bài đọc. Server gọi Dictionary API và MyMemory, có timeout và giới hạn tần suất.
- Giao diện responsive, sáng/tối, tiếng Việt/Anh/Tây Ban Nha, ba cỡ chữ.

## Cấu trúc

```text
t-english/
├── FE/
│   ├── src/
│   │   ├── app/            # App Router; next-backend/ là route handler nội bộ của API
│   │   ├── components/     # Thành phần dùng chung (AppCard, AppSelect, providers)
│   │   ├── features/       # Mỗi nghiệp vụ một thư mục: component, API hook, type
│   │   ├── i18n/           # Từ điển EN/VI/ES có type
│   │   ├── lib/            # HTTP client dùng chung (chỉ gọi /api/ cùng origin)
│   │   ├── server/         # Backend: auth, account, dictionary, progress, vocabulary, ...
│   │   └── proxy.ts        # Chuyển /api, /oauth2, /login/oauth2, /logout, /actuator vào next-backend
│   ├── db/migration/       # Lịch sử Flyway (chỉ thêm mới, không sửa file V* đã áp dụng)
│   ├── tests/              # unit (Vitest), e2e (Playwright), server (PostgreSQL dùng một lần)
│   ├── Dockerfile
│   └── .env.example
├── harness/                # Backlog, evidence, script kiểm tra
├── docs/
├── .env.example            # Biến cho Docker Compose
└── compose.yaml
```

## Chạy local

Cần Node.js `^22.22.2 || ^24.15.0 || >=26.0.0` (CI dùng Node 24) và Docker Desktop (Linux containers). Không cần Java.

1. Chạy PostgreSQL từ thư mục gốc:

   ```powershell
   cd D:\my-project\t-english
   Copy-Item .env.example .env
   docker compose up -d postgres
   ```

2. **Migrate database.** Next.js không tự migrate khi khởi động (trước đây Spring làm việc này). Chạy lại lệnh sau mỗi khi có file `V*` mới trong `FE/db/migration`:

   ```powershell
   docker compose --profile migrate run --rm flyway migrate
   ```

   Nếu quên bước này, server kiểm tra schema với `FE/src/server/schema-catalog.json`, thấy lệch nên mọi API (đăng nhập, tra từ, tiến độ...) trả **503**; chỉ `/actuator/health` vẫn trả 200. Log của `npm run dev` sẽ báo schema không khớp.

3. Cấu hình và chạy Next:

   ```powershell
   cd D:\my-project\t-english\FE
   Copy-Item .env.example .env.local   # rồi điền DATABASE_URL, AUTH_SECRET_KEY, ...
   npm.cmd ci
   npm.cmd run dev
   ```

   Dùng `npm.cmd`/`npx.cmd` để tránh PowerShell chặn `npm.ps1`. Trên macOS/Linux dùng `npm`/`npx`. Dừng `npm run dev` trước khi chạy `npm ci`.

- Web: http://localhost:3000 (đăng nhập ở `/login`)
- API IPA: http://localhost:3000/api/v1/ipa/sounds
- Health: http://localhost:3000/actuator/health

## Chạy toàn bộ bằng Docker

Sau khi tạo `.env` ở gốc và `FE/.env.local`, rồi migrate như bước 2:

```powershell
docker compose up -d --build
docker compose ps
docker compose logs -f fe
docker compose down   # dữ liệu vẫn giữ trong named volume
```

Container `fe` đọc `FE/.env.local`; Compose ghi đè `DATABASE_URL` (trỏ tới service `postgres`) và `APP_BACKEND`. Port mặc định chỉ bind vào localhost.

## Cấu hình

Biến cho Compose (`.env` ở gốc):

| Biến                        | Mặc định                           |
| --------------------------- | ---------------------------------- |
| `POSTGRES_DB/USER/PASSWORD` | `tenglish` / `tenglish` / `tenglish_local` |
| `DB_PORT`, `FE_PORT`        | `5432`, `3000`                     |
| `BIND_IP`                   | `127.0.0.1`                        |
| `APP_BACKEND`               | để trống hoặc `next`               |

Biến server của Next (`FE/.env.local`, xem chú thích trong `FE/.env.example`):

| Biến                                                        | Ý nghĩa                                                                 |
| ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`, `DATABASE_POOL_MAX`                         | Kết nối PostgreSQL                                                      |
| `AUTH_SECRET_KEY`                                           | 32 byte ngẫu nhiên dạng base64 (`openssl rand -base64 32`)              |
| `APP_PUBLIC_ORIGIN`                                         | Origin chính xác, ví dụ `http://localhost:3000`; bắt buộc HTTPS ở production |
| `GOOGLE_OAUTH_CONFIGURED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Đăng nhập Google                                              |
| `ADMIN_ENROLLMENT_*`                                        | Đăng ký tài khoản admin đầu tiên (mặc định tắt)                         |
| `APP_DEVELOPMENT_ORIGINS`                                   | Origin thêm khi chạy dev, ví dụ IP LAN                                  |
| `TRUSTED_CLIENT_IP_HEADER`                                  | Header chứa IP client do reverse proxy ghi đè (giới hạn tần suất tra từ)|

Mọi biến này chỉ dùng ở server. Không đặt secret hay cấu hình database/session vào biến `NEXT_PUBLIC_*`. Trình duyệt chỉ gọi `/api/...` cùng origin, nên không còn biến URL API riêng.

Google Console cần redirect URI `<APP_PUBLIC_ORIGIN>/login/oauth2/code/google`, ví dụ `http://localhost:3000/login/oauth2/code/google`. Xem [thiết kế xác thực](docs/authentication.md).

Để thử trên điện thoại cùng Wi-Fi: thêm `http://<IP-PC>:3000` vào `APP_DEVELOPMENT_ORIGINS`, mở port 3000 trong firewall. Đăng nhập Google chỉ hoạt động với origin đã đăng ký.

## API

API có version dưới `/api/v1`, lỗi trả dạng `application/problem+json`. Ví dụ:

```http
GET /api/v1/ipa/sounds
GET /api/v1/ipa/sounds?category=VOWEL
GET /api/v1/ipa/sounds/1
GET /api/v1/dictionary?term=hello&locale=vi
GET /api/v1/auth/csrf
GET /api/v1/me            # 401 khi chưa đăng nhập
GET /actuator/health
```

Chi tiết ở [hợp đồng API](docs/api-contracts.md).

## Kiểm tra

```powershell
# Trong FE
npx.cmd --no-install playwright install chromium
npm.cmd run lint
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:e2e

# Từ thư mục gốc
node harness/verify.mjs               # chỉ kiểm tra harness, không chạy ứng dụng
node harness/verify.mjs --frontend    # harness + năm bước kiểm tra FE
```

Browser test build vào `FE/.next-e2e` và dùng port 3100–3103, nên chạy được trong khi `npm run dev` (port 3000) đang chạy; không chạy hai lượt `test:e2e` cùng lúc. Test server (`node harness/verify.mjs --server-integration --allow-test-migrations`) tạo PostgreSQL 17 dùng một lần và chạy migration trên đó; chỉ chạy khi có kế hoạch test database đã được duyệt. Xem [verification](docs/verification.md) và [quy ước kiểm thử FE](FE/tests/README.md).

## Deploy

Đóng gói `FE/Dockerfile` (Next standalone) chạy sau reverse proxy HTTPS, cùng PostgreSQL có volume và backup. Worker dọn session chạy bằng một container riêng với lệnh `node jobs/auth-worker.mjs`. Trước mỗi lần deploy có migration mới, chạy Flyway với `FE/db/migration`. Đặt `APP_PUBLIC_ORIGIN` là origin HTTPS thật, đổi mật khẩu phát triển và giữ secret ngoài Git.

Tham khảo: [kiến trúc](docs/architecture.md), [ADR 0005](docs/decisions/0005-nextjs-backend-consolidation.md), [thiết kế dữ liệu](docs/database-design.md), [Next.js deployment](https://nextjs.org/docs/app/getting-started/deploying).

## Harness

[AGENTS.md](AGENTS.md) định nghĩa phạm vi và quy tắc chung; `FE/AGENTS.md` bổ sung quy tắc cho ứng dụng. [Backlog](harness/feature_list.json) lưu trạng thái và evidence; [handoff](harness/session-handoff.md) là điểm tiếp tục phiên làm việc. Skills: `$implement-feature`, `$verify-feature`, `$security-review` (chỉ review), `$session-handoff`. Harness không tự commit, push hay deploy.
