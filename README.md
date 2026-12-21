# Spendly | Next.js frontend

Next.js App Router, React, strict TypeScript, CSS and Lucide. FastAPI is a separate service you implement. This is a complete frontend source project.

## Run on Windows

Install Node.js 24 LTS. Extract the ZIP and open the Spendly folder containing package.json in VS Code. In the terminal run

```powershell
npm ci
npm run dev
```

Visit http://localhost:3000 and click Explore sample dashboard. No credentials are needed for sample mode. To stop press Ctrl+C. If PowerShell blocks npm.ps1, use npm.cmd instead of npm. For a local environment that blocks interface enumeration, use npm run dev -- -H 127.0.0.1.

## Project map

| Directory | Purpose |
|---|---|
| src/app | Routes for sign-in, dashboard, expenses, loans and profile. Shared layout and stylesheet. |
| src/features | Feature-specific components and forms |
| src/components | Shared navigation and dialog |
| src/providers | Authentication, account state and mutations |
| src/services | FastAPI HTTP adapter and separate sample data adapter |
| src/lib | INR, dates, interest and payment rules |
| src/types | Shared data contracts |
| tests | Automated finance tests |
| docs | Backend contract and deployment |

## Verify

Run npm run lint, npm run typecheck and npm test. Run npm run build then npm start for production mode. The package lock pins dependencies. npm ci recreates node_modules and Next generates .next and next-env.d.ts.

## Connect and deploy

Copy .env.example to .env.local and follow docs/FastAPI.md. Restart Next after changing variables. Use only sample details in demo mode. Demo changes stay in localStorage under spendly.next.demo and exiting demo ends the tab session. Older static demo data is separate. Google sign-in requires the public client ID and a working API. Keep JWT signing keys and Google secrets on the server.

Deploy the directory containing package.json as a Next.js project with Vercel. Configure the NEXT_PUBLIC variables before building. Register the deployed origin in Google Cloud. Set NEXT_PUBLIC_ALLOW_DEMO=false before accepting real users. Verify sign-in, sign-out, token expiry and ownership enforcement with two accounts.
