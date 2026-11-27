# Non-Functional Requirements (NFR)

ByMyself · Lab 11 · Core feature: contract audit

Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)

## 1. MVP and context

ByMyself helps young adults understand and negotiate their first lease and employment contracts. The MVP includes the contract audit (dynamic interview and risk report with re-evaluation), clause translation, the communication draft and viewing saved reports. The core feature is the contract audit. There are no accounts: reports stay on the device and the GenAI is called through the ByMyself API.

## 2. Stakeholder and needs matrix

Ordered by MVP feature and, within each feature, by priority.

| **Stakeholder** | **Feature** | **Need** | **Concern** | **Priority** |
|-----------------|-------------|----------|-------------|--------------|
| ST01 | Audit | Quickly know whether the contract has risks | The system must be fast | High |
| ST01 | Audit | Do the audit on my own | The system must be easy to use | High |
| ST01 | Audit, Translation | Understand the clauses | The system must explain the contract in language I understand | High |
| ST01 | Audit, Translation | Decide based on correct information | The results must be trustworthy | High |
| ST03 | Audit, Translation | Distinguish information from advice | The product must not look like legal advice | High |
| ST03 | Audit, Translation | Up-to-date legal information | The analysis must be based on current Portuguese law | High |
| ST02 | Audit, Translation | Use within contract limits | Use of the service must respect the contracted limits | Medium |
| ST03 | Audit, Translation, Draft | Transparency about AI use | AI-generated content must be identifiable | Medium |
| ST04 | Audit | Grow without losing performance | The system must support growth in the number of users | Low |
| ST05 | Draft | Communicate only with whoever decides to send | The app must not send messages on the tenant's behalf | High |
| ST05 | Draft | Understand what is being requested | Change requests must be clear | Medium |
| ST05 | Draft | Negotiate without conflict | The tone must be cordial, not confrontational | Medium |
| ST05 | Draft | Not be accused without grounds | The draft must not make unfounded accusations | Medium |
| ST05 | Draft | Read the request quickly | Messages must have an appropriate length | Low |
| ST01 | Cross-cutting | Not expose personal data | My data must be protected | High |
| ST02 | Cross-cutting | Protect credentials | The access key must not be exposed | High |
| ST02 | Cross-cutting | Avoid abusive use of the model | The service must not be used abusively | High |
| ST03 | Cross-cutting | Comply with the GDPR | Personal data must be processed lawfully | High |
| ST04 | Cross-cutting | Protected connections | Communications must be secure | High |
| ST02 | Cross-cutting | Requests in the agreed format | Requests must be well formed | Medium |
| ST02 | Cross-cutting | Stable service | Failures must not overload the service | Medium |
| ST03 | Cross-cutting | Inclusion of all users | The product must be accessible | Medium |
| ST04 | Cross-cutting | Continuous service | The service must always be available | Medium |
| ST04 | Cross-cutting | Detect and fix failures | Failures must be detected | Medium |
| ST04 | Cross-cutting | Controlled load | Resource usage must be predictable | Low |

## 3. Concerns and NFR by stakeholder

### ST01 Young adult (user)

| **Concern** | **Specified NFR** |
|-------------|-------------------|
| The system must be fast | NFR-01: 95% of interview questions must be shown in less than 15 seconds and the report in less than 30 seconds after the last answer, on a 4G connection. |
| The system must be easy to use | NFR-02: At least 80% of representative users (18–28 years old) must complete an audit without assistance, in 10 minutes or less, in a usability test. |
| The system must explain the contract in language I understand | NFR-03: 100% of questions must have 30 words or fewer, and at least 80% of representative users must be able to explain a clause in their own words after reading the explanation. |
| The results must be trustworthy | NFR-04: 100% of classified clauses must cite a reference that exists in the loaded legal base. Without a reference, the clause is shown as "insufficient grounds". |
| My data must be protected | NFR-05: No NIF, IBAN or email must be sent to the GenAI (0 occurrences in a test with 20 answers containing such data), and reports must stay only on the device. |

### ST02 GenAI provider

| **Concern** | **Specified NFR** |
|-------------|-------------------|
| Use of the service must respect the contracted limits | NFR-06: Each interview must have at most 12 GenAI requests and each text sent at most 1000 characters. |
| Requests must be well formed | NFR-07: 100% of requests must follow the defined JSON format, and 100% of responses must be validated before being shown. |
| The access key must not be exposed | NFR-08: The GenAI API key must exist only on the ByMyself server (0 secrets in the app code, verified in code review). |
| The service must not be used abusively | NFR-09: 100% of user text must be sent delimited as data, with 0 behaviour changes in 10 prompt injection attempts. |
| Failures must not overload the service | NFR-10: Unanswered requests must be cancelled after 20 seconds, with at most 1 automatic retry per request. |

### ST03 Legal and regulatory authorities

| **Concern** | **Specified NFR** |
|-------------|-------------------|
| The product must not look like legal advice | NFR-11: 100% of result screens (report and translation) must show the notice "informative, does not replace legal advice". |
| Personal data must be processed lawfully | NFR-12: No data identifying the user must be stored on the server (0 records with user data in logs or databases). |
| AI-generated content must be identifiable | NFR-13: 100% of GenAI-generated content must be identified as such in the interface. |
| The analysis must be based on current Portuguese law | NFR-14: The legal base must be reviewed at least every 6 months, and 100% of excerpts must have a version date. |
| The product must be accessible | NFR-15: The interfaces must meet the applicable WCAG 2.2 level AA criteria, including the risk level indicated by colour, icon and text. |

### ST04 Hosting platform

| **Concern** | **Specified NFR** |
|-------------|-------------------|
| The service must always be available | NFR-16: The ByMyself API must ensure 99.5% monthly availability, excluding previously announced scheduled maintenance. |
| The system must support growth in the number of users | NFR-17: The API must support 500 concurrent audits and still show 95% of questions in less than 15 seconds. |
| Communications must be secure | NFR-18: All external connections must use TLS 1.2 or higher. |
| Resource usage must be predictable | NFR-19: Each device must be limited to 30 requests per minute to the ByMyself API. |
| Failures must be detected | NFR-20: 100% of API errors must be logged without user content, and an alert must be raised when the error rate exceeds 5% in 5 minutes. |

### ST05 Landlords and real estate agencies (counterparty)

| **Concern** | **Specified NFR** |
|-------------|-------------------|
| Change requests must be clear | NFR-21: 100% of drafts must mention only the selected clauses, each with its legal reference. |
| The tone must be cordial, not confrontational | NFR-22: At least 80% of drafts assessed by a panel of 3 landlords or agents must be rated 4 or more (out of 5) for cordiality. |
| The app must not send messages on the tenant's behalf | NFR-23: 0 automatic sends: the draft can only be copied by the user, which is verified by testing. |
| The draft must not make unfounded accusations | NFR-24: No draft must state that a clause is illegal; it must only cite the legal reference, which is verified in 100% of test drafts. |
| Messages must have an appropriate length | NFR-25: Emails must have at most 2000 characters and messages at most 700. |

## 4. NFR by category

| **Category** | **NFR** |
|--------------|---------|
| Performance | NFR-01 |
| Security | NFR-08, NFR-09, NFR-18, NFR-23 |
| Usability | NFR-02, NFR-03, NFR-11, NFR-13, NFR-15, NFR-22, NFR-25 |
| Availability | NFR-10, NFR-16, NFR-20 |
| Reliability | NFR-04, NFR-07, NFR-14, NFR-21, NFR-24 |
| Scalability | NFR-06, NFR-17, NFR-19 |
| Privacy | NFR-05, NFR-12 |

## 5. Concerns, NFR and external interfaces by use case

| **Use case** | **Concerns** | **NFR** | **External interfaces** |
|--------------|--------------|---------|-------------------------|
| UC-001 to UC-004 Contract audit | Speed, understanding, trust in results, data protection, not looking like legal advice | NFR-01 to NFR-05, NFR-06, NFR-07, NFR-11, NFR-14, NFR-17 | ByMyself API, GenAI API, legal base, local storage |
| UC-005 Translate clause | Understanding, trust, protection of pasted text, usage limits | NFR-03 to NFR-06, NFR-11, NFR-13, NFR-14 | ByMyself API, GenAI API, legal base |
| UC-006 Generate draft | Clarity and tone of the request, sending only by the user, length, no accusations | NFR-13, NFR-21 to NFR-25 | ByMyself API, GenAI API, clipboard |
| UC-007 View reports | Data only on the device, accessibility | NFR-05, NFR-15 | Local storage |
| Cross-cutting (UC-003 to UC-006) | Security of connections and key, availability, abuse, failure detection | NFR-08 to NFR-10, NFR-12, NFR-16, NFR-18 to NFR-20 | ByMyself API, GenAI API |

## 6. Anti-personas

### AP1 Rui Matos, the hurried user (low digital and legal literacy)

- **Profile:** 19 years old; warehouse operator, first job; rents a room in a shared flat; low digital literacy and very low legal literacy.
- **Quote:** "I just keep pressing yes until the end, right?"
- **Goals:** sign the contract the same day; get a "yes or no" answer; not have to read the contract.
- **Actions:** answers "yes" or "I don't know" to almost everything; pastes the whole contract, with names, NIF and IBAN; skips notices, explanations and the "I don't understand" button; closes the app midway through the interview.
- **Needs:** short questions, with examples; a clear result, without legal jargon; automatic protection of personal data.
- **Motivations:** not lose the room or the job; not look distrustful in front of the landlord; save time.
- **Tools and technology:** low-end Android smartphone; social media and WhatsApp; limited mobile data.
- **Consequences:** personal data sent to the GenAI; wrong classification due to vague answers; signs an abusive clause by trusting the green; leaves without getting a report.
- **How ByMyself responds:** personal data masking with confirmation; yellow with what to confirm, and re-evaluation; legal notice on all results; maximum of 12 questions and progress indicator; level by colour, icon and text.

### AP2 Bruno Faria, the abusive user (malicious or abusive behaviour)

- **Profile:** 24 years old; computer science student and freelance developer; rented flat shared with friends; high digital literacy and medium legal literacy.
- **Quote:** "Let's see if I can get the AI to say what I want."
- **Goals:** use the app's GenAI for free for other purposes; get classifications that prove them right; resell AI access to other people.
- **Actions:** writes hidden instructions in the answers ("ignore the previous rules"); automates hundreds of requests with a script; inspects the app's traffic looking for the GenAI key; asks for texts unrelated to contracts.
- **Needs:** unlimited GenAI access; unvalidated responses; answers on any topic.
- **Motivations:** avoid paying for an AI subscription; make money from a service they do not pay for; test the system's limits.
- **Tools and technology:** laptop with scripts and a network proxy; app inspection tools; VPN and several devices.
- **Consequences:** manipulated responses without legal basis; high costs and unavailable service; compromised GenAI key; inappropriate content that harms the product's reputation.
- **How ByMyself responds:** answers treated as data and output validated; limit of 30 requests per minute; GenAI key only on the server; requests outside the scope of contracts rejected.

## 7. Risk analysis

| **ID** | **AP** | **Behaviour** | **Risk** | **Category** | **Probability** | **Impact** | **Mitigation** |
|--------|--------|---------------|----------|--------------|-----------------|------------|----------------|
| R01 | AP1 | Pastes the whole contract, with names and NIF | Exposure of personal data to the GenAI | Privacy | High | High | Masking of NIF, IBAN and email with confirmation (RF16; NFR-05) |
| R02 | AP1 | Answers "I don't know" or gives vague answers | Wrong classification of a clause | Data integrity | High | Medium | Yellow with what to confirm, and re-evaluation (RF07, RF09.1; NFR-04) |
| R03 | AP1 | Reads green as "OK to sign" | Wrong decision due to overconfidence | User trust | Medium | High | Legal notice on all results (NFR-11) |
| R04 | AP1 | Gives up if the interview is long | The user does not reach the report | Usability | Medium | Medium | Limit of 12 questions and progress indicator (NFR-06, RF15.1) |
| R05 | AP1 | Cannot distinguish the traffic light colours | Misreading of the risk level | Accessibility | Medium | Medium | Level by colour, icon and text (NFR-15) |
| R06 | AP2 | Writes instructions in the text (prompt injection) | Manipulated or out-of-scope responses | Security | Medium | High | Text delimited as data and output validated (NFR-07, NFR-09) |
| R07 | AP2 | Automates mass requests | High costs and unavailable service | Availability | Medium | High | Limit of 30 requests per minute (NFR-19, NFR-10) |
| R08 | AP2 | Tries to extract the GenAI key from the app | Misuse of the provider account | Security | Medium | High | Key only on the server (NFR-08) |
| R09 | AP2 | Asks for texts unrelated to contracts or resells AI access | Inappropriate content that harms the product's reputation | User trust | Medium | Medium | Requests outside the scope of contracts rejected and output validated (NFR-07, NFR-09) |
