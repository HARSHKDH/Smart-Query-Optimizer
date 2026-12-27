# 🔍 QuerySense SQL Optimizer

## Quick review

**[Open the live QuerySense demo](https://harshkdh.github.io/Smart-Query-Optimizer/)** — Try the built-in SQL examples, dialect selector, and local formatting. Gemini-powered analysis requires your own eligible key. No key is embedded in the published site.

[![CI](https://github.com/HARSHKDH/Smart-Query-Optimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/HARSHKDH/Smart-Query-Optimizer/actions/workflows/ci.yml) · [Workflow results and preview artifacts](https://github.com/HARSHKDH/Smart-Query-Optimizer/actions/workflows/ci.yml) · [Author portfolio](https://harshkdh.github.io/)

**Verification:** Vitest unit tests and frontend production build.

**Demo scope:** SQL editor preview; AI optimization requires your own Gemini API key. Predicted performance is not a measured database benchmark. When a preview job succeeds, its screenshot is available under the workflow run’s Artifacts section.

### Application screenshot

![QuerySense SQL editor in a browser](docs/screenshots/querysense.jpg)

Actual browser capture from [this successful CI run](https://github.com/HARSHKDH/Smart-Query-Optimizer/actions/runs/52137300642); no API key was used.

### Reproduce locally

Requirements: Node.js 22. Run from the repository root; see the detailed setup below for environment variables and backend configuration.

```bash
npm ci
npm test
npm run build
npm run dev
```


[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_AI-2.5_Flash-FA6B05?logo=google-gemini)](https://aistudio.google.com/)

**QuerySense** is an AI-assisted SQL analysis and optimization prototype that suggests query rewrites, indexes and explanations. By leveraging Google's Gemini 2.5 Flash model, QuerySense automatically identifies database bottlenecks, explains execution plans, suggests index optimizations, and provides highly-tuned refactored SQL queries for different database dialects.

---

## 🌟 Key Features

*   **⚡ AI-Driven Query Tuning:** Instantly rewrites complex queries to improve speed, eliminate redundant scans, and reduce memory footprints.
*   **📂 Auto-Detect Schema:** Don't have the table definitions (DDL) handy? QuerySense can intelligently deduce a schema from the query's tables, columns, joins, and filters.
*   **🔀 Multi-Dialect Support:** Tailors its optimization logic and generated SQL syntax specifically for **MySQL**, **PostgreSQL**, **SQLite**, **MS SQL Server**, or **Oracle**.
*   **💻 Interactive Monaco Editor:** Code with confidence using auto-formatting, SQL syntax highlighting, and responsive inputs.
*   **📊 Performance Dashboard:** Dynamic execution cost charts, comparative speedup metrics, performance grades, and impact metrics.
*   **🔑 Secure Key Management:** Bring your own Gemini key, stored only for the browser session. Never embed a shared key in the build.
*   **⏳ Local History & Restore:** Tracks analyzed queries, optimized performance scores, and lets you restore any previous version with a single click.

---

## 🏗️ Architecture & Component Design

The project is structured as a component-driven Single Page Application (SPA) designed to maintain maximum responsiveness and sub-second rendering updates.

```mermaid
graph TD
    A[App.jsx - Main Container] --> B[Header]
    A --> C[SchemaPanel]
    A --> D[EditorPanel]
    A --> E[ResultsPanel]
    A --> F[StatusBar]
    E --> G[AnalysisTab]
    E --> H[OptimizedSQLTab]
    E --> I[ExecutionPlanTab]
    E --> J[IndexTab]
    E --> K[PredictionTab]
    A -.-> L[HistoryModal]
    A -.-> M[SettingsModal]
```

### Component Breakdown
1.  **`SchemaPanel`**: Handles custom DDL input and triggers the AI auto-detect routine if custom schema definitions are missing.
2.  **`EditorPanel`**: Houses the rich Monaco SQL code editor, dialect selector, and controls to execute the optimization.
3.  **`ResultsPanel`**: A multi-tab layout showing:
    *   **Analysis**: Bulleted insights, bottlenecks, and performance grade (e.g., A+, C-).
    *   **Optimized SQL**: Diff comparison of original vs. optimized SQL with quick-copy buttons.
    *   **Execution Plan**: Visual explanation of query execution cost steps.
    *   **Indexes**: Recommended compound or single-column indexes.
    *   **Predictions**: Performance estimation metrics and charts.
4.  **`useQueryAnalysis` Hook**: Encapsulates state management (history, results, loading messages) and makes asynchronous API fetch requests to Gemini.

---

## 🔄 Data & Execution Flow

```mermaid
sequenceDiagram
    participant User as Developer (UI)
    participant App as React Application (App.jsx)
    participant Hook as useQueryAnalysis.js
    participant Gemini as Google Gemini AI API

    User->>App: Input SQL Query & DB Dialect (Optionally add Schema DDL)
    User->>App: Click "Analyze Query"
    App->>Hook: trigger analyzeQuery({ sql, schema, dialect, apiKey })
    Hook->>Hook: startLoadingMessages() (cyclical parsing steps UI indicator)
    Hook->>Hook: buildPrompt({ sql, schema, dialect })
    Hook->>Gemini: POST /v1beta/models/gemini-2.5-flash:generateContent (with Structured JSON Schema instruction)
    Note over Gemini: Analyze query structure, database dialect specifics,<br/>explain execution cost, detect indexes & optimize SQL
    Gemini-->>Hook: Return raw JSON text response
    Hook->>Hook: Clean markdown backticks & JSON.parse()
    Hook->>App: Update analysis state & add entry to sessionStorage history
    Hook->>App: stopLoadingMessages()
    App-->>User: Render Performance Grades, Speedup Charts, and Optimized SQL
```

---

## 🚀 Getting Started

Follow these instructions to get a copy of the project running on your local machine.

### Prerequisites

*   Node.js 22.12+ (recommended for the current Vite version)
*   npm (v9.x or higher)

### Setup & Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/HARSHKDH/Smart-Query-Optimizer.git
    cd Smart-Query-Optimizer
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure your API key:**
    Open Settings in the running app and enter your own eligible free-tier Gemini key from [Google AI Studio](https://aistudio.google.com/). Never put a key into a VITE_ environment variable. AI analysis requires provider access and available quota; SQL formatting works without a key. Do not send confidential SQL.

4.  **Run in Development mode:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

5.  **Build for Production:**
    ```bash
    npm run build
    ```
    This generates optimized, static production files in the `/dist` directory.

---

## 🛠️ Built With

*   **Framework:** [React 19](https://react.dev/) + [Vite 8](https://vite.dev/) (Fast Hot Module Replacement)
*   **Styling:** [Tailwind CSS v3](https://tailwindcss.com/)
*   **Editor Engine:** [@monaco-editor/react](https://github.com/suren-atoyan/monaco-react)
*   **Charts:** [Recharts](https://recharts.org/) (Dynamic performance graphs)
*   **Formatting:** [sql-formatter](https://github.com/sql-formatter-org/sql-formatter)
*   **Icons:** [Lucide React](https://lucide.dev/)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


## How to evaluate a suggestion

QuerySense generates estimates and suggestions rather than measuring a live database. Compare results for the original and rewritten SQL on representative non-production data; use the database's native `EXPLAIN` or `EXPLAIN ANALYZE` and compare semantics before adopting a rewrite. Never submit confidential queries or schema data.

Run `npm test`, `npm run lint`, and `npm run build` to verify the local project. These commands are declared in the package manifest; results depend on your environment.
