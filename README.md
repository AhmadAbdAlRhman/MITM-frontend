# DataLeak Impact Lab — Frontend

A professional cybersecurity research dashboard for the DataLeak Impact Lab project.
Built with React + Vite, it connects to an existing Node.js/Express backend and visualizes
traffic interception experiments performed via an authorized Kali Linux proxy.

---

## Technologies

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Routing | React Router v7 |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Plain CSS (CSS variables, no Tailwind) |
| Testing | Vitest + Testing Library |

---

## Pages

| Route | Page |
|---|---|
| `/` | Security Dashboard — backend health, system status, charts |
| `/api-testing` | API Testing Lab — HTTP method selector, request builder, response viewer |
| `/traffic` | Traffic Monitor — captured request log with filters |
| `/mitm` | MITM Analysis — proxy status, HTTP vs HTTPS comparison |
| `/data-leakage` | Data Leakage Analysis — sensitive pattern detection on synthetic data |
| `/experiments` | Experiment Results — history table, comparison charts, CSV/JSON export |
| `/methodology` | Research Methodology — objectives, architecture, attack scenarios |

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

18 tests covering utility functions, components, and API services.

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

The frontend expects the following verified endpoint:

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | Backend + DB status |

The following endpoints are **integration placeholders** — they activate automatically once the backend provides them:

| Endpoint | Used by |
|---|---|
| `/api/traffic` | Traffic Monitor |
| `/api/traffic/stats` | Dashboard charts |
| `/api/proxy/status` | MITM Analysis |
| `/api/proxy/requests` | MITM Analysis |
| `/api/experiments` | Experiment Results |
| `/api/analysis/scan` | Data Leakage (server-side) |

---

## Proxy Integration Architecture

```
[React Frontend] --> [Direct Mode]        --> [Backend :8080]
                 --> [Reverse Proxy Mode]  --> [Kali :8888] --> [Backend :8080]
                 --> [Transparent Mode]   --> (iptables via Kali) --> [Backend :8080]
```

Switch modes via `VITE_PROXY_MODE` in `.env`.
The frontend does **not** perform network interception — that is handled entirely by the authorized
Kali Linux proxy infrastructure on the lab network.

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
