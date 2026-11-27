# Product Requirements Document (PRD)

ByMyself · MVP · Version 1.0 · November 2026

Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)

## 1. Overview

| **Problem** | Young adults sign their first contracts without understanding the clauses and without the confidence to ask for changes. |
|-------------|----------------------------------------------------------------------------------------------------------------------------|
| **Solution** | An app that, through an interview guided by generative AI, classifies the risk of each clause based on Portuguese law, explains it in plain language and helps write a change request. |
| **MVP goal** | Demonstrate the audit of a lease or employment contract, from start to risk report, with clause translation, draft and saved reports. |

## 2. Users

| **Profile** | **Description** |
|-------------|-----------------|
| Primary persona: Tiago | 23 years old, about to rent their first flat and has 2 days to decide. |
| Secondary persona: Marta | 22 years old, received their first employment contract. |
| Anti-persona AP1: Rui Matos | Hurried user with low digital and legal literacy: gives vague answers, pastes personal data and over-trusts the traffic light. |
| Anti-persona AP2: Bruno Faria | Malicious or abusive user: tries to manipulate the GenAI, automate requests and use the AI for purposes unrelated to contracts. |

## 3. Goals and success metrics

| **ID** | **Goal** | **Metric** |
|--------|----------|------------|
| OBJ01 | Help identify risky clauses | Report with level per clause in less than 30 s (NFR-01) |
| OBJ02 | Make the contract understandable | ≥ 80% of users explain a clause in their own words (NFR-03) |
| OBJ03 | Support communicating objections | Draft generated in less than 20 s, with tone rated ≥ 4/5 (NFR-22) |
| OBJ04 | Ground the analysis in the law | 100% of classifications with an existing legal reference (NFR-04) |
| OBJ05 | Minimise data retention | 0 user data on the server (NFR-05, NFR-12) |

## 4. Scope

| **Included in the MVP** | F01 Contract type, F02 Dynamic interview, F03 Traffic-light report, F04 Legal grounding, F05 Re-evaluate clause, F06 Translate clause, F07 Communication draft, F08 Saved reports. |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Out of the MVP** | Conversation simulator (F09), contract upload, user accounts, sending the draft through the app, other contract types. |

## 5. Functional requirements and tasks

| **Feature** | **User request** | **Tasks (requirements)** | **Priority** |
|-------------|------------------|--------------------------|--------------|
| Contract audit | As a young person, I want to be guided by questions to understand the risks in my contract. | RF01, RF02, RF03.1, RF03.2, RF04 to RF08, RF13, RF15.1, RF15.2, RF16.1 to RF16.3 | High |
| Re-evaluation | As a young person, I want to correct a classification when my description was incomplete. | RF09.1, RF09.2 | Medium |
| Clause translation | As a young person, I want to understand a clause without doing the full audit. | RF10 | Medium |
| Draft | As a young person, I want a ready-made text to request changes from the landlord or employer. | RF11.1, RF11.2, RF12.1 to RF12.3 | Medium |
| Saved reports | As a young person, I want to look at a previous analysis again. | RF14.1, RF14.2 | Medium |

*The description of each requirement is in the SRS (Class 09).*

## 6. Non-functional requirements

| **Category** | **Main NFR** |
|--------------|--------------|
| Performance | Question in less than 15 s and report in less than 30 s, in 95% of requests (NFR-01). |
| Security | GenAI key only on the server, TLS 1.2 or higher, protection against prompt injection, draft never sent by the app (NFR-08, NFR-09, NFR-18, NFR-23). |
| Usability | ≥ 80% complete without help in 10 min; legal notice and AI identified; WCAG 2.2 AA (NFR-02, NFR-03, NFR-11, NFR-13, NFR-15). |
| Availability | 99.5% per month; 20 s timeout; failure alerts (NFR-10, NFR-16, NFR-20). |
| Reliability | 100% of classifications with a legal reference; validated responses; legal base reviewed every 6 months (NFR-04, NFR-07, NFR-14). |
| Scalability | 500 concurrent audits; 12 requests per interview; 30 requests per minute (NFR-06, NFR-17, NFR-19). |
| Privacy | 0 NIF, IBAN or email sent to the GenAI; 0 user data on the server (NFR-05, NFR-12). |

*The full list, with the originating stakeholders, is in the Non-Functional Requirements document (Lab 11).*

## 7. UX principles

| **Principle** | **How it is reflected in ByMyself** |
|---------------|-------------------------------------|
| Try without signing up | There are no accounts: the audit starts on the home screen and reports stay on the device. |
| Real-time personalisation | The interview adapts the questions to the contract type and to previous answers. |
| AI-suggested actions | Quick replies for each question, information suggestions for re-evaluation and a possible resolution in the translation. |
| Predictive interfaces | In the draft, yellow and red clauses come pre-selected. Clauses with insufficient grounds are shown disabled, with a short note, because they have no legal reference to cite (NFR-21). |
| Help always available | The "I don't understand" button explains each question with an example. |
| Collect feedback | On each clause and on the draft, the question "Was this explanation helpful?" (yes/no). Not yet in the prototype. |
| Transparency and control over AI | Each classification shows the legal reference and the answer it was based on; the user can re-evaluate or not use the analysis. |

## 8. Risks

| **ID** | **Risk** | **Probability** | **Impact** | **Mitigation** |
|--------|----------|-----------------|------------|----------------|
| R01 | Exposure of personal data to the GenAI (AP1) | High | High | Masking with confirmation |
| R02 | Wrong classification due to vague answers (AP1) | High | Medium | Yellow with what to confirm, and re-evaluation |
| R03 | Wrong decision from over-trusting the result (AP1) | Medium | High | Legal notice on all results |
| R06 | Responses manipulated by prompt injection (AP2) | Medium | High | Text as data and validated output |
| R07 | Costs and unavailability from mass requests (AP2) | Medium | High | Requests-per-minute limit |
| R08 | Misuse of the GenAI key (AP2) | Medium | High | Key only on the server |

*The full analysis (R01 to R09) is in the Non-Functional Requirements document.*

## 9. Acceptance and validation criteria

- Audit: given the user answered all questions, when the interview ends, then they see the report in less than 30 s with level, explanation, legal reference and notice.

- Insufficient grounds: given the legal base does not cover a clause, when the report is generated, then the clause appears as "Insufficient grounds", with no colour.

- Privacy: given an answer contains a NIF, when it is sent, then the system shows the masked text and only sends it after confirmation.

- Draft: given there are selected clauses, when the user generates the draft, then they receive an editable text that the app does not send.

**Validation**

| **Method** | **What it validates** |
|------------|-----------------------|
| Acceptance tests on the prototype (T01 to T29) | Functional requirements and business rules |
| Usability test with 5 young people (Script A) | NFR-02, NFR-03 and UX principles |
| Test with 20 answers containing personal data | NFR-05 |
| Code review | NFR-08, NFR-09 |
| Panel of 3 landlords or agents | NFR-22 |

## 10. Open questions and proposed resolutions

| **Question** | **Proposal** |
|--------------|--------------|
| Source, format and updating of the legal base | Use the consolidated legislation published in the Diário da República (urban lease regime and Labour Code). Store one excerpt per article, with identifier, contract type, text, version date and link to the source. Curation is done by the team and reviewed by a partner lawyer (for example, from a Law faculty or student association). The review is every six months (NFR-14) or whenever legislation changes, and each report records the version of the legal base used. |
| GDPR data processing requirements beyond masking | Data processing agreement with the GenAI provider, with servers in the EU and no retention or use of requests for training. Privacy notice on first use. Detection of proper names as well, to protect third parties (landlord, employer). Simplified impact assessment, since AI and contractual information are involved. Local reports can be deleted at any time (RF14.2). |
| GenAI model to use and cost per audit | Compare 2 or 3 models (including Gemini, already used in AI Studio) with 20 test clauses, measuring accuracy against a lawyer, quality in European Portuguese, JSON output, response time and cost. Cost per audit = about 13 requests (12 questions and the report) × tokens per request × model price. To reduce costs, use a smaller model for the questions and a larger one for classification, behind a layer that allows switching providers. |

The limit of 12 questions per interview is settled (NFR-06).
