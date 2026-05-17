# appsec-dashboard

Security monitoring dashboard for [appsec-java-core](https://github.com/nicolasvl11/appsec-java-core). Built with React + TypeScript + Tailwind CSS.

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

---

## Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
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
│   │   └── types.ts        # TypeScript interfaces
│   └── components/
│       ├── LoginPage.tsx   # JWT login form
│       ├── Dashboard.tsx   # layout + data orchestration
│       ├── StatsCards.tsx  # summary metric cards
│       ├── EventTimeline.tsx # line chart over time
│       ├── ActionBreakdown.tsx # horizontal bar chart
│       └── AuditTable.tsx  # paginated, filterable table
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

## Related

- [appsec-java-core](https://github.com/nicolasvl11/appsec-java-core) — Spring Boot backend
- [sast-scanner-py](https://github.com/nicolasvl11/sast-scanner-py) — SAST tool

---

## License

MIT
