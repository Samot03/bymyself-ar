# ByMyself

App that helps young adults (18–28) understand their first rental and employment contracts. Academic MVP (Requirements Analysis, ISEC).

## Source of truth
- The docs/ folder contains the specification. Do not add features or change requirements.
- If documents conflict, docs/srs.md prevails.
- Reference requirement IDs (RF, RNF, NFR, UC, RN, RD, DR, DC) in comments, tests and commit messages.

## Architecture
- Frontend: existing React + Vite + Tailwind app. Keep the current design and screens (E01 to E11).
- Backend: Express server exposing the ByMyself API: POST /api/entrevista/pergunta, /api/relatorio, /api/relatorio/reavaliar, /api/traducao, /api/minuta.
- Follow the sequence diagrams in docs/srs.md (App, ByMyself API, Gemini API, Legal base, Local storage).
- The whole app must run in a single Docker container (Express serves the built frontend and the API).

## Gemini and context
- The Gemini API key exists only on the server, read from GEMINI_API_KEY in .env (NFR-08). Never expose it to the client, never commit .env.
- Use the model defined in GEMINI_MODEL.
- All context (system instructions and legal base) lives on the server and is sent with every Gemini request. Nothing is configured on the Gemini side.
- Send only the legal base extracts for the selected contract type, from data/base-legal.json.
- User text is always sent delimited as data, never as instructions (NFR-09).
- Every Gemini response must be JSON validated against a schema before use: allowed levels are verde, amarelo, vermelho, sem_fundamento; the legal reference must exist in the legal base, otherwise the clause becomes "sem fundamento suficiente" (RF07).
- 20 s timeout, 30 requests per minute per client, and a SIMULAR_FALHA_IAG variable to simulate failures.

## Legal base
- The legislacao/ folder holds the official PDFs: Civil Code (DL 47344/66, PGDL consolidated version up to Lei 29/2026) and Labour Code (Lei 7/2009, Diário da República consolidated version, last amended 2025-03-27).
- Use these PDFs only to extract articles into data/base-legal.json; do not read them otherwise.
- Articles are copied verbatim, never generated, rewritten or summarised.

## Data and privacy
- No user data is stored on the server (RNF03).
- NIF, IBAN and email are masked on the client before any request, and the user confirms the masked text (RF16.1 to RF16.3).
- Persistence uses IndexedDB on the device, following docs/domain-model.md and docs/data-dictionary.md. The docs use Portuguese names; the code uses the English names in the mapping table at the end of docs/data-dictionary.md.
- The draft letter (minuta) is never stored or sent by the app (DC-15, NFR-23).

## User interface
- All UI text in European Portuguese, in plain language. Questions have 30 words or fewer (RNF04).
- Risk level is always shown with colour, icon and text (RNF05).
- Every result shows "Este relatório é informativo e não substitui aconselhamento jurídico" (RNF07).
- Meet WCAG 2.2 AA.

## Commands
- npm run dev, npm run build, npm test

## Working rules
- Implement only what is specified in docs/. Do not add features, screens, fields or behaviour.
- If a request conflicts with docs/, stop and report the conflict before doing anything.
- If the specification is unclear or missing, ask. Do not assume or invent.
- Before each task, show a plan listing the requirement IDs it covers and wait for approval.
- After each task, list what was implemented, the requirements satisfied and any deviation from docs/.