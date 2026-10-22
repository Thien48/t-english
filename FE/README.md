# T-English Web

Next.js App Router + TypeScript + Tailwind CSS. Xem [README gốc](../README.md) để chạy BE/PostgreSQL và cấu hình deploy.

```powershell
Copy-Item .env.example .env.local
npm.cmd ci
npm.cmd run dev
```

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start
```

Web: http://localhost:3000. `NEXT_PUBLIC_API_URL` dùng cho dữ liệu công khai phía trình duyệt; `BACKEND_URL` là địa chỉ backend tin cậy dùng cho rewrite và kiểm tra session server-side. Trang đăng nhập ở `/login`, trang tổng quan được bảo vệ ở `/admin`.

Module đầu tiên ở `src/features/ipa`; HTTP client ở `src/lib`; bản dịch ở `src/i18n`.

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

Browser tests use a fresh loopback server and synthetic API data, without BE, a database, or Google credentials. They build into `.next`; do not run alongside dev/build in this checkout, and rebuild normally before using that artifact outside tests. See [test conventions](tests/README.md) and the [verification guide](../docs/verification.md) for fixtures, manual checks, and dependency limitations.
