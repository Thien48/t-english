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

Web: http://localhost:3000. `NEXT_PUBLIC_API_URL` mặc định là http://localhost:8080.

Module đầu tiên ở `src/features/ipa`; HTTP client ở `src/lib`; bản dịch ở `src/i18n`.
