# ByMyself

ByMyself is an app that helps young adults (18 to 28) understand and negotiate their first rental and employment contracts. Through an interview guided by Generative AI, the app rates the risk of each clause based on Portuguese law, explains it in plain language and helps the user write a request to change it.


> This is an academic prototype. Results are for information only and do not replace legal advice.

## Course context

This project was developed for the Requirements Analysis course of the MSc in Computer Engineering at ISEC, Polytechnic University of Coimbra, in 2026/27.

The goal of the coursework is to apply the full requirements engineering process to a product that uses Generative AI, from the initial idea to a working MVP. It is organised in three phases:

| Phase | Focus | Main deliverables |
|---|---|---|
| I | Product vision | Vision and scope, stakeholders, initial use cases |
| II | Requirements and UX | MVP definition, functional requirements, use case specifications, personas, storyboards, low-fidelity prototype |
| III | Specification and validation | Sequence diagrams, domain model and data dictionary, non-functional requirements, anti-personas and risk analysis, functional prototype with data persistence and AI integration, usability tests with real users |

Throughout the project, traceability is kept between objectives, requirements, use cases, sequence diagrams, the domain model and the implemented features. This repository holds Phase III: the functional MVP and the specification it implements (`docs/`).

## The problem

Many young people sign their first contract without understanding its clauses and without the confidence to ask for changes. Legal language is hard, there is little time to decide and professional advice costs money.

## Features

- **Contract audit:** the user picks the contract type and answers an interview of up to 12 questions, adapted to previous answers.
- **Risk report:** each clause gets a level (green, yellow or red), a plain explanation and the legal reference it is based on. When the law does not support a rating, the clause is shown as "not enough grounds".
- **Reassessment:** the user can add information to a clause and get a new rating.
- **Translate a clause:** quick analysis of a single clause, without a full audit.
- **Draft letter:** editable text, as an email or message, asking for the selected clauses to be changed.
- **Saved reports:** reports stay on the device and can be viewed offline.

The app interface is in European Portuguese.

## Privacy

- No user accounts, and no user data is stored on the server.
- Tax numbers (NIF), IBANs and email addresses are masked before anything is sent to the AI, and the user confirms the text.
- Reports are stored only on the device (IndexedDB) and can be deleted at any time.
- The draft letter is never stored or sent by the app.

## Architecture

| Component | Technology | Role |
|---|---|---|
| App | React, Vite, TypeScript, Tailwind | User interface and local storage (IndexedDB) |
| ByMyself API | Node.js, Express | Builds the context, calls the AI and validates its responses |
| Generative AI | Google Gemini | Questions, ratings, translation and draft letter |
| Legal base | `data/base-legal.json` | Verbatim extracts from the Portuguese Civil Code and Labour Code |

The Gemini API key exists only on the server. The context (instructions and legal base extracts) is built by the ByMyself API on every request, and every AI response is validated before it reaches the user.

## Run locally

Requirements: Node.js 20 or later and a Gemini API key ([Google AI Studio](https://aistudio.google.com)).

```bash
git clone <repository-url>
cd bymyself
npm install
cp .env.example .env   # fill in GEMINI_API_KEY and GEMINI_MODEL
npm run dev
```

The app runs at `http://localhost:3000`.

### Environment variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Gemini API key |
| `GEMINI_MODEL` | Gemini model to use |
| `SIMULAR_FALHA_IAG` | `true` to simulate an AI failure |
| `PORT` | Server port (default 3000) |

## Not implemented

| Requirement | What is missing |
|---|---|
| NFR-20 | Alert when the API error rate exceeds 5% in 5 minutes. API errors are logged without user content, but no alert is raised. |

## Repository structure

```text
docs/         Specification (SRS, domain model, data dictionary, NFR, PRD)
legislacao/   Civil Code and Labour Code (consolidated versions)
data/         Legal base used by the AI
src/          Application code
CLAUDE.md     Development rules for the AI coding agent
```

## Legal sources

- Civil Code, Decree-Law no. 47344/66 of 25 November: PGDL consolidated version, up to Law no. 29/2026, accessed 27/11/2026.
- Labour Code, Law no. 7/2009 of 12 February: Diário da República consolidated version (last amended 27/03/2025), accessed 27/11/2026.

## Authors

- Pedro Amorim (a2022157609)
- Tomás Lopes (a2021117623)