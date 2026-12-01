# DataLeak Impact Lab — Frontend

Research dashboard for the thesis *Evaluating Data Exposure Risks in TLS-Terminating Reverse Proxy
Architectures*. Built with React + Vite, it connects to an existing Node.js/Express backend in an
isolated laboratory.

---

## Technologies

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Routing | React Router v7 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Styling | Plain CSS (CSS variables, no Tailwind) |
| Testing | Vitest + Testing Library |

---

## Pages

| Route | Page |
|---|---|
| `/` | Security Overview: lab status, network path, recent activity, quick actions |
| `/api-testing` | API Testing Lab: send requests and view real responses |
| `/traffic` | Traffic Monitor: backend traffic records, statistics, filters, pagination |
| `/mitm` | MITM Analysis: TLS termination path and observation points |
| `/data-leakage` | Data Leakage: segment comparison and a local pattern analyzer |
| `/experiments` | Experiments A–C: expected and actual results |
| `/methodology` | Research methodology, limitations, defences, future work |

---

## Installation

### Prerequisites
- Node.js >= 18
- npm >= 9

### Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/dataleak-impact-lab-frontend.git
cd dataleak-impact-lab-frontend
npm install
```

---

## Environment Configuration

Copy the example file and edit:

```bash
cp .env.example .env
```

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://192.168.56.30:8080/api` |
| `VITE_PROXY_MODE` | `direct` / `reverse` / `transparent` | `direct` |
| `VITE_REVERSE_PROXY_URL` | Proxy endpoint (reverse mode only) | `http://192.168.56.10:8888/api` |
| `VITE_APP_NAME` | App display name | `DataLeak Impact Lab` |

**Never commit `.env` to version control.**

---

## Development

```bash
npm run dev
```

App runs at `http://localhost:5173`.

---

## Testing

```bash
npm test            # Run all tests once
npm run test:watch  # Watch mode
npm run test:ui     # Browser UI
```

Tests cover utilities, components, pages and routes.

---

## Production Build

```bash
npm run build
npm run preview   # Preview the built output locally
```

Output is in `dist/`.

---

## Deployment to Ubuntu Server

### 1. Build locally

```bash
npm run build
```

### 2. Copy dist to server

```bash
scp -r dist/ ahmad@192.168.56.30:/home/ahmad/DataLeak-Impact-Lab/frontend/
```

### 3. Serve with Nginx

```nginx
server {
    listen 80;
    server_name 192.168.56.30;

    root /home/ahmad/DataLeak-Impact-Lab/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Backend Integration

Endpoints the interface uses:

| Endpoint | Used by |
|---|---|
| `GET /api/health` | Header, Dashboard, API Testing |
| `GET /api/traffic` | Dashboard, Traffic Monitor, API Testing |
| `GET /api/traffic/stats` | Traffic Monitor, API Testing |

Endpoints still needed from the backend (**not called yet**; the matching values show `Unknown`):

| Endpoint | Expected shape |
|---|---|
| `GET /api/lab/status` | `{ proxy: { status, checkedAt }, tls: { status, checkedAt } }`, checked by the backend |
| `GET /api/experiments` | Same fields as the evidence file below |
| `GET /api/events` | `[{ timestamp, type, message }]` |

The browser must be allowed by the backend CORS configuration (the frontend origin only).

---

## Recording Experiment Evidence

Results are shown only after you add them to `src/data/experimentEvidence.json`:

```json
[
  {
    "experimentId": "C",
    "actualResult": "<what actually happened>",
    "outcome": "as-expected",
    "completedAt": "<ISO date, e.g. 2026-12-01T10:00:00Z>",
    "evidence": "<command and output, or capture file name>",
    "observations": [
      { "segment": "proxy-backend", "note": "<what was readable>" }
    ]
  }
]
```

- `experimentId`: `B` or `C`. Experiment A stays `Planned` until `implemented: true` is set in `src/config/lab.js`.
- `actualResult`, `completedAt` and `evidence` are required; otherwise the record is ignored.
- `outcome`: `as-expected` or `not-as-expected`.
- `segment`: `client-proxy`, `inside-proxy` or `proxy-backend`.
- Rebuild (or let Vite reload) after editing.

**This file is shipped with the frontend. Never put passwords, keys or real personal data in it.**

---

## Security Notes

- Never commit `.env` or certificates.
- This project is for authorized research in an isolated lab network only.
- All sensitive pattern analysis uses synthetic data only.
- No real credentials or PII should be entered into this interface.

---

## Git Setup and GitHub Publishing

```bash
cd dataleak-impact-lab

git init
git add .
git commit -m "feat: initial DataLeak Impact Lab frontend"

# Using GitHub CLI:
gh repo create dataleak-impact-lab-frontend --public --source=. --remote=origin --push

# Or manually:
git remote add origin https://github.com/YOUR_USERNAME/dataleak-impact-lab-frontend.git
git branch -M main
git push -u origin main
```
