# CodeScan – AI-Powered Security Scanner

![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18-green)
![LM Studio](https://img.shields.io/badge/LM%20Studio-Qwen3.5%200.8B-purple)

A local, privacy-first security vulnerability scanner for **.NET C#** and **Angular / TypeScript** codebases. Combines fast static analysis (30+ OWASP-aligned rules) with deep AI analysis via your locally running **LM Studio** model — no data leaves your machine.

---

## Screenshot

```
┌─────────────────────────────────────────────────────────┐
│  🔒 CodeScan – Security Scanner                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Codebase Folder Path                                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │  C:\Projects\MyDotNetApp                          │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  Scan Type                                              │
│  ┌──────────────────┐  ┌──────────────────────────────┐ │
│  │  ⚙️  .NET C#      │  │  🅰️  Angular / TypeScript    │ │
│  │  (selected)      │  │                              │ │
│  └──────────────────┘  └──────────────────────────────┘ │
│                                                         │
│  ● Include complexity    ● AI analysis (LM Studio)      │
│  ● LM Studio: Connected                                 │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │           🔍  Start Security Scan               │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## Features

| Feature | Description |
|---|---|
| **Static Analysis** | 30+ regex-based rules mapped to OWASP Top 10 and CWE IDs |
| **AI Deep Analysis** | Sends code chunks to local Qwen3.5 0.8B via LM Studio |
| **Real-time Progress** | Server-Sent Events (SSE) stream scan progress live |
| **Severity Ranking** | Issues ranked: Critical → High → Medium → Low → Info |
| **Filter & Search** | Filter by severity, source, category; full-text search |
| **Code Snippets** | Shows surrounding context lines for each finding |
| **Recommended Fixes** | Actionable remediation for every rule |
| **Complexity Checks** | Detects large files, long methods, unmanaged subscriptions |
| **Privacy** | 100% local — no internet connection required |

---

## Security Rules Coverage

### .NET C# Scanner

| Category | Rules |
|---|---|
| SQL Injection | String concat, String.Format, interpolation in SQL |
| Hardcoded Secrets | Passwords, API keys, connection strings with credentials |
| Command Injection | `Process.Start` with dynamic arguments |
| Path Traversal | File I/O operations with concatenated paths |
| Insecure Deserialization | `BinaryFormatter`, `TypeNameHandling.All/Auto` |
| Weak Cryptography | MD5, SHA1, DES/3DES, hardcoded keys/IVs |
| Missing Authorization | Controllers without `[Authorize]` |
| Information Disclosure | Exception details in responses, sensitive logging |
| LDAP Injection | `DirectorySearcher` with concatenated queries |
| XXE | `XmlReaderSettings` with DTD processing enabled |
| Open Redirect | `Redirect()` with user-controlled URLs |
| Insecure Random | `System.Random` for security-sensitive values |
| Complexity | Large files (>500 lines), long methods (>60 lines) |

### Angular / TypeScript Scanner

| Category | Rules |
|---|---|
| XSS | `innerHTML`, `bypassSecurityTrust*` family |
| Code Injection | `eval()`, `new Function()`, `document.write()` |
| Hardcoded Secrets | API keys, tokens, passwords in frontend code |
| Transport Security | HTTP URLs (non-HTTPS) to external services |
| Insecure Storage | Sensitive data in `localStorage` / `sessionStorage` |
| Prototype Pollution | `__proto__` manipulation, unsafe object merging |
| Access Control | Routes without `canActivate` guards |
| Cookie Security | Cookies missing `Secure` / `HttpOnly` flags |
| Information Disclosure | `console.log` in production code |
| Memory Leaks | Unmanaged RxJS subscriptions (no `takeUntil`) |
| Complexity | Large component files (>400 lines) |

---

## Project Structure

```
codebase-scan/
├── backend/                  # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── controllers/      # HTTP request handlers
│   │   │   └── scanController.ts
│   │   ├── routes/           # Express route definitions
│   │   │   └── scanRoutes.ts
│   │   ├── services/         # Core business logic
│   │   │   ├── fileScanner.ts    # File system traversal + static analysis
│   │   │   └── aiAnalyzer.ts     # LM Studio OpenAI-compatible client
│   │   ├── scanners/         # Security rule definitions
│   │   │   ├── csharpScanner.ts  # 13 categories of C# rules
│   │   │   └── angularScanner.ts # 11 categories of Angular rules
│   │   ├── models/
│   │   │   └── types.ts          # Shared TypeScript interfaces
│   │   └── index.ts          # Express server entry point
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/
│   │   │   ├── ScanConfig.tsx    # Folder selector + scan options form
│   │   │   ├── ScanProgress.tsx  # Live progress bar + stats
│   │   │   ├── ScanResults.tsx   # Results dashboard with filters
│   │   │   ├── IssueCard.tsx     # Expandable issue detail card
│   │   │   └── SeverityBadge.tsx # Colored severity label component
│   │   ├── hooks/
│   │   │   └── useScan.ts        # SSE-based scan state management hook
│   │   ├── services/
│   │   │   └── api.ts            # Typed API client + SSE subscription
│   │   ├── types/
│   │   │   └── index.ts          # Frontend TypeScript interfaces
│   │   ├── App.tsx               # Root app with view routing
│   │   ├── main.tsx              # React entry point
│   │   └── index.css             # Tailwind base styles
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── docker-compose.yml        # Full-stack Docker setup
├── .gitignore
└── README.md
```

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | >= 18 |
| npm | >= 9 |
| LM Studio | Latest (with Qwen3.5 0.8B loaded) |
| Docker (optional) | >= 24 |

---

## Quick Start

### 1. Start LM Studio

1. Open **LM Studio**
2. Load the **Qwen3.5 0.8B** model (or any compatible model)
3. Start the **Local Server** (default port `1234`)
4. Verify it's running: `http://localhost:1234/v1/models`

### 2. Start the Backend

```bash
cd backend
npm install
npm run dev
# Backend starts on http://localhost:3001
```

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend starts on http://localhost:5173
```

### 4. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## Usage

1. **Enter path** — Paste the full absolute path to the codebase folder
   - Windows: `C:\Projects\MyApp`
   - Linux/Mac: `/home/user/myapp`
2. **Choose scan type** — `.NET C#` or `Angular / TypeScript`
3. **Toggle options** — Enable complexity checks and/or AI analysis
4. **Click "Start Security Scan"** — Watch real-time progress
5. **Review results** — Filter by severity, category, or source; click any issue to expand details and see the recommended fix

---

## Docker Setup

Run the entire stack with a single command:

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- LM Studio must still be running on the host at `localhost:1234`

> **Note:** On Windows/Mac, `host.docker.internal` is used to reach the host from Docker containers.

---

## Configuration

### Backend `.env`

Copy `.env.example` to `.env` and adjust:

```env
PORT=3001
LM_STUDIO_URL=http://localhost:1234
MODEL_NAME=qwen3.5-0.8b
```

### Frontend environment

Create `frontend/.env.local` if you need to point at a different backend:

```env
VITE_API_URL=http://localhost:3001/api
```

### Changing the AI model

The model name is configurable in the UI under **Advanced Settings**. Common LM Studio model IDs:

| Model | LM Studio ID |
|---|---|
| Qwen3.5 0.8B | `qwen3.5-0.8b` |
| Qwen2.5 Coder 1.5B | `qwen2.5-coder-1.5b-instruct` |
| Phi-3 Mini | `phi-3-mini-4k-instruct` |
| Mistral 7B | `mistral-7b-instruct` |

> Check the exact model ID in LM Studio's "Local Server" tab.

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/scan/start` | Start a new scan, returns `{ scanId }` |
| `GET` | `/api/scan/:id/progress` | SSE stream of scan progress events |
| `GET` | `/api/scan/:id/result` | Full scan result JSON |
| `GET` | `/api/scans` | List all completed scan summaries |
| `GET` | `/api/ai/check?url=&model=` | Test LM Studio connectivity |
| `GET` | `/health` | Backend health check |

### Scan Start Payload

```json
{
  "folderPath": "C:\\Projects\\MyApp",
  "scanType": "csharp",
  "includeComplexity": true,
  "useAiAnalysis": true,
  "maxFileSizeKb": 500,
  "lmStudioUrl": "http://localhost:1234",
  "modelName": "qwen3.5-0.8b"
}
```

---

## How It Works

```
Folder Path
    │
    ▼
┌───────────────────────────────────────────────────┐
│               File Collection                     │
│  Walk directory tree, filter by extension,        │
│  skip node_modules/bin/obj/dist, cap by file size │
└───────────────────────┬───────────────────────────┘
                        │
                        ▼
┌───────────────────────────────────────────────────┐
│           Static Analysis (Phase 1)               │
│  Apply 30+ regex rules per file line-by-line      │
│  Capture surrounding code snippet (±2 lines)      │
│  Emit SSE progress events (0 → 50% or 0 → 100%)  │
└───────────────────────┬───────────────────────────┘
                        │  (if AI enabled)
                        ▼
┌───────────────────────────────────────────────────┐
│         AI Deep Analysis (Phase 2)                │
│  Send up to 2500-char chunks to LM Studio         │
│  OpenAI-compatible API (POST /v1/chat/completions)│
│  Parse JSON response, deduplicate findings        │
│  Emit SSE progress events (50% → 100%)            │
└───────────────────────┬───────────────────────────┘
                        │
                        ▼
┌───────────────────────────────────────────────────┐
│           Results Aggregation                     │
│  Sort by severity, compute summary stats          │
│  Store in memory, return to frontend via REST     │
└───────────────────────────────────────────────────┘
```

---

## Skipped Directories

The scanner automatically excludes these directories to avoid noise and improve performance:

`node_modules` · `bin` · `obj` · `.git` · `.vs` · `dist` · `build` · `coverage` · `.angular` · `wwwroot` · `packages` · `.nuget` · `migrations`

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-rule`
3. Add rules in `backend/src/scanners/csharpScanner.ts` or `angularScanner.ts`
4. Ensure `npx tsc --noEmit` passes in both `backend/` and `frontend/`
5. Open a pull request

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

## Acknowledgements

- [LM Studio](https://lmstudio.ai) — Local LLM inference server
- [Qwen3.5](https://github.com/QwenLM/Qwen) — Alibaba Cloud language model
- [OWASP Top 10](https://owasp.org/Top10/) — Security risk classification
- [CWE](https://cwe.mitre.org/) — Common Weakness Enumeration
