# T-English Web

Next.js App Router + TypeScript + Tailwind CSS. Ứng dụng này cũng là backend (`src/server/`); Spring `BE/` đã được gỡ ở ARCH-007. Xem [README gốc](../README.md) để chạy PostgreSQL, migrate database và cấu hình deploy.

```powershell
Copy-Item .env.example .env.local   # điền DATABASE_URL, AUTH_SECRET_KEY, APP_PUBLIC_ORIGIN, Google client
npm.cmd ci
npm.cmd run dev
```

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
```

Web: http://localhost:3000. Trình duyệt chỉ gọi `/api/...` cùng origin; `src/proxy.ts` chuyển các đường dẫn API/auth vào route handler nội bộ `/next-backend`. Mọi biến trong `.env.local` chỉ dùng ở server. Next không tự migrate: nếu API trả 503, hãy chạy `docker compose --profile migrate run --rm flyway migrate` từ thư mục gốc. Trang đăng nhập ở `/login`, khu vực học ở `/home`, khu vực khách ở `/guest`.

Mã theo nghiệp vụ ở `src/features/<domain>`; HTTP client ở `src/lib/api-client.ts`; bản dịch ở `src/i18n`; migration ở `db/migration`.

## Verification

Use Node `^22.22.2 || ^24.15.0 || >=26.0.0`; CI uses Node 24. After `npm.cmd ci`, run:

```powershell
npx.cmd --no-install playwright install chromium
npm.cmd run lint
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:e2e
```

Browser tests use a fresh loopback server and synthetic API data, without a database or Google credentials. They build into `.next-e2e` on ports 3100–3103, so they can run while `npm run dev` uses port 3000; do not start two browser-test runs at once. See [test conventions](tests/README.md) and the [verification guide](../docs/verification.md) for fixtures, manual checks, and dependency limitations.
