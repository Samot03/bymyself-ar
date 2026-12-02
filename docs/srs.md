# Software Requirements Specification (SRS)

ByMyself · Phase III — Class 09

Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)

## 1. Functional Requirements (FR)

| **ID** | **Requirement Name** | **Detailed Description** | **Priority (MVP)** | **Use Case** |
|--------|----------------------|--------------------------|--------------------|--------------|
| RF01   | Contract type selection | The system must allow the user to select the contract type (employment or lease) before starting any analysis. | High | UC-002 |
| RF02   | Dynamic interview | The system must conduct an interview in which the GenAI asks questions adapted to the contract type and to previous answers. | High | UC-003 |
| RF03.1 | Free-text answer | The user must be able to answer the questions in free text. | High | UC-003 |
| RF03.2 | Explanation request | The user must be able to indicate that they do not understand a question and get an explanation. | High | UC-003 |
| RF04   | Risk level | The system must generate a risk report with the level (green, yellow or red) of each clause. | High | UC-004 |
| RF05   | Plain explanation | The report must present, for each clause, an explanation in plain language. | High | UC-004 |
| RF06   | Legal reference | The report must present, for each clause, the legal reference on which the classification is based. | High | UC-004 |
| RF07   | Insufficient grounds | If the legal base does not support a classification, the system must show "insufficient grounds" instead of classifying. | High | UC-004 |
| RF08   | Underlying description | The report must show the user's description on which each classification was based. | Medium | UC-004 |
| RF09.1 | Clause re-evaluation | The user must be able to request the re-evaluation of a clause with additional information. | Medium | UC-004 |
| RF09.2 | Analysis rejection | The user must be able to choose not to use the analysis of a clause. | Medium | UC-004 |
| RF10   | Clause translation | The system must translate a single clause, showing the risk level, the plain explanation and a possible resolution. | Medium | UC-005 |
| RF11.1 | Clause selection | The user must be able to select, among the eligible report clauses (red or yellow and not marked "do not use"), the ones to include in the draft. | Medium | UC-006 |
| RF11.2 | Draft format | The user must be able to choose the draft format (email or message). | Medium | UC-006 |
| RF12.1 | Draft generation | The system must generate a draft requesting changes to the selected clauses. | Medium | UC-006 |
| RF12.2 | Draft editing | The user must be able to edit the generated draft. | Medium | UC-006 |
| RF12.3 | Draft copy | The user must be able to copy the draft to send it themselves. | Medium | UC-006 |
| RF13   | Local storage | The system must save the report locally on the device, without a user account. | Medium | UC-004 |
| RF14.1 | Report viewing | The user must be able to view saved reports. | Medium | UC-007 |
| RF14.2 | Report deletion | The user must be able to delete a saved report. | Medium | UC-007 |
| RF15.1 | Progress indicator | The system must show a progress indicator while the GenAI processes a request. | High | UC-003 to 006 |
| RF15.2 | Retry after failure | The system must allow a failed GenAI request to be retried. | High | UC-003 to 006 |
| RF16.1 | Personal data warning | The system must warn the user not to include personal data. | Medium | UC-003, 005 |
| RF16.2 | Data masking | The system must mask NIF (tax number), IBAN and email before sending to the GenAI. | Medium | UC-003, 005 |
| RF16.3 | Text confirmation | The system must show the masked text and send it only after confirmation. | Medium | UC-003, 005 |

## 2. Non-Functional Requirements (NFR)

| **ID** | **Category** | **Description** | **Metric / Measurement Criterion** |
|--------|--------------|-----------------|------------------------------------|
| RNF01  | Performance | Each question is shown in less than 15 s and the report in less than 30 s after the last answer. | 95% of requests within time, on a 4G connection |
| RNF02  | Availability | Viewing saved reports works without an internet connection. | 100% of reports open in airplane mode |
| RNF03  | Privacy / Security | No user account, report only on the device and encrypted communications with the GenAI. | 0 user data on the server; 100% of requests over HTTPS |
| RNF04  | Usability | Plain language in European Portuguese, with short questions and examples. | 100% of questions with 30 words or fewer |
| RNF05  | Accessibility | The risk level is indicated by colour and by icon or text. | 100% of levels with icon and text |
| RNF06  | Reliability | Every classification cites a reference from the legal base. | 100% of classifications with an existing reference |
| RNF07  | Transparency | Visible notice that the result is informative and AI-generated. | 100% of result screens with the notice |
| RNF08  | Costs | Limits on answer length and number of questions. | ≤ 12 questions per interview; ≤ 1000 characters per answer |

## 3. Acceptance Criteria (BDD Format - Given/When/Then)

**RF04 - Risk level**

Scenario 1: Report generated successfully

- Given the user chose lease and answered all questions;

- When the interview ends;

- Then the system shows the report in less than 30 s, with level, explanation and legal reference per clause and the notice "This report is informative and does not replace legal advice".

Scenario 2: GenAI unavailable

- Given the user finished the interview;

- When the GenAI does not respond within 20 s;

- Then the system shows an error message and the "Try again" option, without losing the answers.

**RF07 - Insufficient grounds**

Scenario 1: Clause without legal basis

- Given the user described a clause not covered by the legal base;

- When the report is generated;

- Then the clause appears as "Insufficient grounds", with no colour level.

**RF09.1 - Clause re-evaluation**

Scenario 1: Re-evaluation with new information

- Given the deposit is red based on "3 months' rent";

- When the user adds "the landlord accepted 2 months' rent" and requests re-evaluation;

- Then the clause turns green in the same report.

**RF16.3 - Text confirmation**

Scenario 1: NIF in the answer

- Given the user writes an answer containing a NIF;

- When they submit the answer;

- Then the system shows the text with the NIF replaced by asterisks and only sends it after confirmation.

## 4. Generative AI (GenAI) Requirements Specification

### 4.1 Data Sent to the Model (Payload/Context):

Contract type, the user's already-masked answers and legal base excerpts with identifiers. For translation, the masked clause text. For the draft, the selected clauses (red or yellow level, explanation, reference) and the format. The contract itself and any data identifying the user are never sent.

### 4.2 Validation of Expected Results:

The response must be received in structured JSON format (Clause, Level, Explanation, Reference). The level must be green, yellow, red or no basis, and the reference must exist in the legal base. The structure is validated before being shown in the interface.

### 4.3 Handling of Exceptions, Failures and Hallucinations:

On timeout (\> 20 s) or error, the system aborts the call and shows the "Try again" option, keeping the answers. If the response is in an invalid format, a new generation is requested. If the legal reference does not exist in the legal base (hallucination), the clause is shown as "insufficient grounds".

## 5. Sequence Diagrams

### 5.1 UC-002 / UC-003: contract type and first question

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    participant LS as Local storage
    U->>APP: startAudit()
    APP-->>U: screen E02 (contract types)
    U->>APP: selectType(lease)
    APP-->>U: screen E03 (privacy notice)
    U->>APP: confirmNotice()
    APP->>API: POST /interview/question(type, answers=[])
    API->>BL: getExcerpts(type)
    BL-->>API: legalExcerpts[]
    API->>API: buildPrompt(type, excerpts, answers)
    API->>IA: generateQuestion(prompt)
    IA-->>API: questionJSON
    API->>API: validateQuestion(questionJSON)
    API-->>APP: question, help, example, quickReplies, progress
    APP-->>U: screen E04 (question 1 of N)
```

### 5.2 UC-003: dynamic interview

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    participant LS as Local storage
    Note over U,APP: Precondition: first question shown (Figure 1a)
    loop until enoughInformation or 12 questions
        U->>APP: answer(text)
        APP->>APP: validateNotEmpty(text)
        APP->>APP: detectPersonalData(text)
        opt NIF, IBAN or email detected
            APP-->>U: maskedText and confirmation request
            U->>APP: confirmSend()
        end
        APP->>API: POST /interview/question(type, maskedAnswers)
        API->>API: buildPrompt(type, excerpts, maskedAnswers)
        API->>IA: generateQuestion(prompt)
        alt Main flow: response in less than 20 s
            IA-->>API: questionJSON
            API->>API: validateQuestion(questionJSON)
            API-->>APP: next question or enoughInformation
            APP-->>U: next question
            Note over U,APP: On enoughInformation with fewer than 12 answers, the app asks "Há mais alguma cláusula que queiras incluir?" (Sim/Não). Sim continues the interview (continuar=true); Não generates the report (usability test U1)
        else Error: timeout, service error or invalid JSON after 1 retry
            IA-->>API: error / timeout
            API->>API: logError(no user content)
            API-->>APP: error(GENAI_UNAVAILABLE)
            APP-->>U: error message and "Try again" (answers kept)
        end
    end
    opt User leaves midway
        U->>APP: exit()
        APP-->>U: confirmation request
        U->>APP: confirmExit()
        APP->>APP: discardState()
        Note over APP,LS: nothing is saved (RN07)
    end
```

### 5.3 UC-004: generate risk report

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    participant LS as Local storage
    APP-->>U: screen E05 ("Analysing…")
    APP->>API: POST /report(type, maskedAnswers per clause)
    API->>BL: getExcerpts(type, clauses)
    BL-->>API: legalExcerpts[] with referenceId
    API->>API: buildPrompt(type, answers, excerpts)
    API->>IA: classify(prompt)
    alt Main flow: valid response in less than 20 s
        IA-->>API: classificationJSON
        API->>API: validateClassification(json)
        Note over API,BL: invalid level or non-existent referenceId → clause becomes no_basis
        API-->>APP: report(clauses, levels, explanations, references)
        APP->>LS: saveReport(auditId, report)
        LS-->>APP: ok
        APP-->>U: screen E06 (report and legal notice)
    else Error: timeout, service error or invalid JSON after 1 retry
        IA-->>API: error / timeout
        API-->>APP: error(GENAI_UNAVAILABLE)
        APP-->>U: error message and "Try again"
    end
```

### 5.4 UC-004: re-evaluate clause

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    participant LS as Local storage
    Note over U,APP: Precondition: report shown (Figure 1c)
    opt Re-evaluate a clause (FA1)
        U->>APP: requestReevaluation(clause, extraInformation)
        APP->>APP: detectPersonalData(extraInformation)
        APP->>API: POST /report/reevaluate(type, clause, originalAnswer, extraInformation)
        API->>BL: getExcerpts(type, clause)
        BL-->>API: legalExcerpts[]
        API->>IA: reevaluate(prompt)
        IA-->>API: classificationJSON
        API->>API: validateClassification(json)
        API-->>APP: newClassification
        APP->>LS: updateReport(auditId, clause)
        APP-->>U: screen E07 (updated clause)
    end
```

### 5.5 UC-005: translate clause

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    U->>APP: openTranslation()
    APP-->>U: screen E11 (type, text, notice)
    U->>APP: translate(type, clauseText)
    APP->>APP: validateText(type required, 1 to 1000 characters)
    APP->>APP: detectPersonalData(text)
    opt NIF, IBAN or email detected
        APP-->>U: maskedText and confirmation request
        U->>APP: confirmSend()
    end
    APP-->>U: "Analysing…" indicator
    APP->>API: POST /translation(type, maskedText)
    API->>BL: getExcerpts(type)
    BL-->>API: legalExcerpts[]
    API->>API: buildPrompt(type, text, excerpts)
    API->>IA: translate(prompt)
    alt Main flow: valid response in less than 20 s
        IA-->>API: translationJSON
        API->>API: validateTranslation(json)
        API-->>APP: level, explanation, resolution, reference
        APP-->>U: result and legal notice (not saved)
    else Error: timeout, service error or invalid JSON
        IA-->>API: error / timeout
        API-->>APP: error(GENAI_UNAVAILABLE)
        APP-->>U: error message and "Try again"
    end
```

### 5.6 UC-006: generate draft

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant API as ByMyself API
    participant IA as GenAI API
    participant BL as Legal base
    participant LS as Local storage
    U->>APP: generateDraft()
    APP->>LS: readReport(auditId)
    LS-->>APP: report
    APP-->>U: screen E08 (red and yellow clauses pre-selected)
    U->>APP: selectClauses(ids), chooseFormat(email)
    U->>APP: confirmGeneration()
    APP->>API: POST /draft(type, clauses[title, level, explanation, referenceId], format)
    API->>BL: checkReferences(referenceIds)
    BL-->>API: valid references
    API->>API: buildPrompt(clauses, format)
    API->>IA: writeDraft(prompt)
    alt Main flow: valid response in less than 20 s
        IA-->>API: draftJSON(subject, body)
        API->>API: validateDraft(selected clauses only, maximum length)
        API-->>APP: subject, body
        APP->>LS: saveDraft(auditId, draft)
        APP-->>U: screen E09 (editable draft, "the app does not send")
    else Error: timeout, service error or invalid draft after 1 retry
        IA-->>API: error / timeout
        API-->>APP: error(GENAI_UNAVAILABLE)
        APP-->>U: error message and "Try again"
    end
    opt Edit
        U->>APP: editText(text)
        APP->>LS: saveDraft(auditId, text)
    end
    U->>APP: copy()
    APP->>APP: copyToClipboard(text)
    APP-->>U: "Copied" confirmation
```

### 5.7 UC-007: view reports

```mermaid
sequenceDiagram
    actor U as User
    participant APP as App
    participant LS as Local storage
    U->>APP: viewReports()
    APP->>LS: listReports()
    alt Readable reports exist
        LS-->>APP: reports[]
        APP->>APP: sortByDate(desc)
        APP-->>U: screen E10 (title, type, date, summary by level)
    else Empty list
        LS-->>APP: []
        APP-->>U: "You don't have any saved reports yet" and shortcut
    else Unreadable report
        LS-->>APP: read error (id)
        APP-->>U: warning and option to delete that report
    end
    opt Open
        U->>APP: openReport(id)
        APP->>LS: readReport(id)
        LS-->>APP: report
        APP-->>U: screen E06 (report and draft, if any)
    end
    opt Delete
        U->>APP: deleteReport(id)
        APP-->>U: confirmation request
        U->>APP: confirmDeletion()
        APP->>LS: removeReport(id)
        LS-->>APP: ok
        APP-->>U: updated list
    end
    Note over U,LS: No network calls: works without internet and without the ByMyself API
```

## 6. User Interface

The screens already exist in the prototype and must be kept:

| Screen | Name | Requirements |
|---|---|---|
| E02 | Contract type | RF01 |
| E03 | Personal data notice | RF16.1 |
| E04 | Interview (includes "I don't understand" and masking with confirmation) | RF02, RF03.1, RF03.2, RF16.2, RF16.3 |
| E05 | Analysing | RF15.1, RF15.2 |
| E06 | Risk report | RF04 to RF08, RF13 |
| E07 | Clause detail and re-evaluation | RF05 to RF09.2 |
| E08 | Clause selection for the draft | RF11.1, RF11.2 |
| E09 | Draft | RF12.1 to RF12.3 |
| E10 | Saved reports | RF14.1, RF14.2 |
| E11 | Translate clause and result | RF10 |

## 7. Other Interfaces

| **Interface** | **Description** |
|---------------|-----------------|
| Hardware | Android or iOS smartphone. |
| Software | ByMyself API (REST/JSON), which queries the legal base and calls the GenAI API; device local storage for the reports. |
| Communications | HTTPS (TLS 1.2 or higher) between the app, the ByMyself API and the GenAI API. |
