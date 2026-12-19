# La Correspondencia de Santa 🎅✉️

A festive, accessible web application that lets users write a letter to Santa and receive a personalized reply generated with Google Gemini. Every letter and reply is persisted in Cloud Firestore so the **Cartas recientes** tab displays real correspondence across sessions and container restarts.

Built as part of the **12 Días de Gemini** challenge (Código Facilito + Google), **Etapa 4 · Memoria y Cierre** (Day 12 Final Delivery).

## 🔗 Live Demo

- **Production URL (canonical):** https://correspondencia-santa-4monrrddja-uc.a.run.app
- **Alternative URL:** https://correspondencia-santa-405988682358.us-central1.run.app

## 🧱 Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **AI:** Google Gemini (`gemini-3.8-flash`) via `@google/genai` (Vertex AI with Application Default Credentials, zero API keys)
- **Data:** Cloud Firestore (Native mode, collection `cartas`)
- **Deployment:** Google Cloud Run (serverless, containerized)
- **Security & Auth Model:** Service account + least-privilege IAM (`roles/datastore.user`), no credentials or secrets in source control

## 🧠 Architecture Overview

1. **Submit Letter (`POST /api/carta`):** The client submits `nombre`, `ciudad`, and `carta`. Server-side validation enforces required fields and character limits (`500` chars) deterministically before invoking AI.
2. **Generate Reply (Gemini via Vertex AI):** The server calls `@google/genai` using Application Default Credentials (ADC) and Santa's controlled system instruction.
3. **Persist to Firestore (`cartas` collection):** The server stores `nombre`, `ciudad`, `carta`, `respuesta`, and a server-generated `createdAt` timestamp (`FieldValue.serverTimestamp()`).
4. **Fetch Recent Letters (`GET /api/cartas`):** Configured with `export const dynamic = "force-dynamic"`, this endpoint queries the 20 most recent documents ordered by `createdAt` descending, returning only `id`, `nombre`, `ciudad`, `respuesta`, and `createdAt`.
5. **Render UI (`Cartas recientes` tab):** The frontend fetches `/api/cartas` with `cache: "no-store"` on load, after sending a letter, and when opening the tab.

> **Operational Reliability:** If Firestore persistence fails, the error is logged server-side for traceability and Santa's reply is still returned so the user experience is never blocked.

## 🧭 Engineering & Governance Principles

- **Deterministic Boundaries + Controlled AI:** Input validation, length limits, and persistence rules are handled deterministically on the server; Gemini is scoped strictly to generating the warm holiday reply.
- **Zero Secrets in Code:** Both Vertex AI and Cloud Firestore authenticate exclusively via Application Default Credentials (ADC) locally and the Cloud Run service account in production.
- **Traceability & Auditability:** Server-side timestamps (`FieldValue.serverTimestamp()`) and structured server error logging (`console.error`) ensure reliable monitoring.
- **Data Minimization:** `GET /api/cartas` exposes only the fields required by the public recent-letters view (`id`, `nombre`, `ciudad`, `respuesta`, `createdAt`).

## 🎅 Santa System Prompt

Exact `systemInstruction` used in [`src/app/api/carta/route.ts`](src/app/api/carta/route.ts):

```text
Eres Santa Claus respondiendo cartas desde el Polo Norte en español. Responde con calidez, magia navideña y alegría (puedes mencionar a los elfos del taller o a Rodolfo el reno de forma natural). Dirígete a la persona por su nombre, menciona su ciudad y responde específicamente a lo que escribió en su carta. Mantén la respuesta en 2 o 3 párrafos breves y cálidos, y firma al final como Santa Claus.
```

## 🚀 Local Execution

### Prerequisites
- Node.js 20+
- Google Cloud CLI (`gcloud`) authenticated with access to a project with Vertex AI and Cloud Firestore (Native mode) enabled.

### Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Authenticate locally with Application Default Credentials (no JSON key files needed):
   ```bash
   gcloud auth application-default login
   ```

3. Set your Google Cloud project ID in your environment (optional if configured as default, or set in `.env.local` which is gitignored):
   ```bash
   export GOOGLE_CLOUD_PROJECT="<YOUR_PROJECT_ID>"
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000 in your browser.

## ☁️ Cloud Run Deployment

1. Ensure the Cloud Run service account has Firestore access (`roles/datastore.user`) and Vertex AI permissions:
   ```bash
   gcloud projects add-iam-policy-binding <YOUR_PROJECT_ID> \
     --member="serviceAccount:<SERVICE_ACCOUNT_EMAIL>" \
     --role="roles/datastore.user"
   ```

2. Deploy from source to Cloud Run:
   ```bash
   gcloud run deploy correspondencia-santa \
     --source . \
     --region us-central1 \
     --project <YOUR_PROJECT_ID> \
     --update-env-vars GOOGLE_CLOUD_PROJECT=<YOUR_PROJECT_ID> \
     --allow-unauthenticated
   ```

## ✅ Day 11 & Delivery Checklist

- [x] Cloud Firestore enabled in Native mode (`cartas` collection)
- [x] Cloud Run service account granted `roles/datastore.user`
- [x] `@google-cloud/firestore` integrated server-side using ADC (no API keys or JSON credential files)
- [x] `POST /api/carta` persists `nombre`, `ciudad`, `carta`, `respuesta`, and `createdAt` (server timestamp) with graceful fallback logging
- [x] `GET /api/cartas` implemented with `dynamic = "force-dynamic"`, returning the latest 20 entries (`id`, `nombre`, `ciudad`, `respuesta`, `createdAt`)
- [x] "Cartas recientes" UI tab connected to `/api/cartas`
- [x] `.gitignore` verified to exclude `node_modules`, `.next`, `.env*`, and credential/key files
- [x] Production build (`npm run build`) verified

## 👤 Author

**Jose Luis Arce** — AI Solutions Engineer focused on business-first, reliable, and traceable enterprise AI systems.
