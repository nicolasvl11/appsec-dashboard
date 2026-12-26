# appsec-dashboard

[![CI](https://github.com/nicolasvl11/appsec-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/nicolasvl11/appsec-dashboard/actions/workflows/ci.yml)

Security dashboard with two views, the audit events of [appsec-java-core](https://github.com/nicolasvl11/appsec-java-core) and the reports of [sast-scanner-py](https://github.com/nicolasvl11/sast-scanner-py). Built with React, TypeScript and Tailwind CSS.

---

## Demo

![AppSec Dashboard](docs/demo.png)

---

## Features

- **Live audit event feed** — paginated table with actor/action filters
- **Event timeline** — line chart bucketed by hour (last 24h)
- **Action breakdown** — top 8 actions ranked by frequency
- **Security stats** — total events, unique actors, auth failures, rate limit blocks
- **JWT auth** — login with backend credentials, token stored in sessionStorage
- **Auto-refresh** — polls the API every 30 seconds
- **Scan findings** — opens a scanner report and shows which weaknesses were found in the code, in the running app or in both

---

## Scan findings

![Scan findings](docs/findings.png)

This view works without the backend. Run `npm run dev`, choose **View a scan report without signing in** and use the sample report, which is a real scan of [vuln-lab](https://github.com/nicolasvl11/vuln-lab).

To open your own report, create it with the `unified` or `dast` command:

```bash
python cli.py unified --sast-path ../vuln-lab/src/main --dast-url http://localhost:8080 --format json --output report.json
```

The file is read in the browser and is not uploaded. If a probe did not run, the view says that the scan is incomplete, so an empty list is not taken as a clean result.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Tests | Vitest + Testing Library |
| Container | Docker + Nginx |

---

## Quick Start

### Development

```bash
# Backend must be running on localhost:8080
git clone https://github.com/nicolasvl11/appsec-dashboard
cd appsec-dashboard
npm install
npm run dev
# → http://localhost:5173
```

### Docker (full stack)

```bash
# Build the backend image first (appsec-java-core)
docker compose up
# → Dashboard at http://localhost:5173
# → API at http://localhost:8080
```

---

## Architecture

```
appsec-dashboard/
├── src/
│   ├── api/
│   │   ├── client.ts       # fetch wrapper — JWT injection, 401 handling
│   │   ├── audit.ts        # audit events + auth API calls
│   │   ├── findings.ts     # reads and checks scanner reports
│   │   └── types.ts        # TypeScript interfaces
│   └── components/
│       ├── LoginPage.tsx   # JWT login form
│       ├── Dashboard.tsx   # layout + data orchestration
│       ├── StatsCards.tsx  # summary metric cards
│       ├── EventTimeline.tsx # line chart over time
│       ├── ActionBreakdown.tsx # horizontal bar chart
│       ├── AuditTable.tsx  # paginated, filterable table
│       ├── FindingsPage.tsx # opens a report, warns if it is incomplete
│       ├── SastVsDast.tsx  # which scan found each weakness
│       ├── OwaspBreakdown.tsx # findings per OWASP category
│       └── FindingsTable.tsx # findings with severity and source filters
├── Dockerfile              # multi-stage: node build → nginx serve
├── docker-compose.yml      # dashboard + backend + postgres
└── nginx.conf              # SPA routing + /api proxy
```

---

## API

Connects to `appsec-java-core`:

| Endpoint | Use |
|---|---|
| `POST /api/v1/auth/login` | Authenticate, receive JWT |
| `GET /api/v1/users/me` | Display current user + role |
| `GET /api/v1/audit-events/recent` | Paginated events with filters |

---

## Tests

```bash
npm test
npm run lint
```

---

## Related

- [appsec-java-core](https://github.com/nicolasvl11/appsec-java-core) — Spring Boot backend
- [sast-scanner-py](https://github.com/nicolasvl11/sast-scanner-py) — SAST and DAST scanner that creates the reports
- [vuln-lab](https://github.com/nicolasvl11/vuln-lab) — vulnerable app used for the sample report

---

## License

MIT
