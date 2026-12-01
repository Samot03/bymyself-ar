# Domain Model

**ByMyself**

**Team:** Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)

**Version:** 1.0

**Model goal:**

ByMyself helps young adults understand their lease and employment contracts. The user performs an audit of a contract by answering an interview; each answer is the basis for evaluating the clauses, which are classified based on excerpts from the legal base. From the evaluated clauses, the user can generate a draft to request changes. There are no user accounts: audits are saved on the device.

**Functional requirements covered:**

RF01, RF02, RF03.1, RF04, RF05, RF06, RF07, RF08, RF09.1, RF09.2, RF11.1, RF11.2, RF12.1, RF12.2, RF13, RF14.1, RF14.2, RF16.2

**Associated Data Requirements:**

DR-01 to DR-17

## Class Identification
| **ID** | **Class Name** | **Description / Responsibility** | **Associated requirements** |
|--------|----------------|----------------------------------|-----------------------------|
| C-01 | ContractType | Type of contract that can be audited (lease or employment). | RF01 / DR-01, DR-02, DR-03 |
| C-02 | Audit | Analysis of a contract performed by the user; corresponds to the risk report saved on the device. | RF01, RF13, RF14.1, RF14.2 / DR-02, DR-11, DR-15, DR-16, DR-17 |
| C-03 | Answer | User's answer to an interview question, stored already masked. | RF03.1, RF08, RF16.2 / DR-04, DR-05, DR-06, DR-08 |
| C-04 | EvaluatedClause | Contract clause with its risk classification, explanation and possible re-evaluation. | RF04 to RF07, RF09.1, RF09.2, RF11.1 / DR-07, DR-09, DR-10, DR-12 |
| C-05 | LegalExcerpt | Excerpt from the legal base used as the reference for a classification. | RF02, RF06 / DR-03, DR-07 |
| C-06 | Draft | Text generated to request changes to clauses; not saved on the device. | RF11.2, RF12.1, RF12.2 / DR-13, DR-14 |

## Class Attribute Definitions
| **Class** | **Attribute** | **Data type** | **Required** | **Identifier?** | **Description** |
|-----------|---------------|---------------|--------------|-----------------|-----------------|
| ContractType | code | String | Yes | Yes | Type code: "lease" or "employment". |
| ContractType | name | String | Yes | No | Name shown to the user. |
| Audit | id | UUID | Yes | Yes | Unique identifier of the audit and the report. |
| Audit | title | String | Yes | No | Title shown in the report list. |
| Audit | startDate | DateTime | Yes | No | Date and time the audit started. |
| Answer | id | UUID | Yes | Yes | Answer identifier. |
| Answer | text | String | Yes | No | User's answer, already masked. |
| Answer | dateTime | DateTime | Yes | No | Date and time of the answer. |
| Answer | detectedDataTypes | String \[0..\*\] | No | No | Types of personal data masked (NIF, IBAN, email). |
| EvaluatedClause | id | UUID | Yes | Yes | Evaluated clause identifier. |
| EvaluatedClause | title | String | Yes | No | Clause name (e.g. deposit). |
| EvaluatedClause | level | String | Yes | No | Risk level: green, yellow, red or no basis. |
| EvaluatedClause | explanation | String | Yes | No | Explanation in plain language. |
| EvaluatedClause | doNotUse | Boolean | Yes | No | Indicates the user chose not to use the analysis. |
| EvaluatedClause | addedInformation | String | No | No | Information given by the user in the re-evaluation. |
| EvaluatedClause | reevaluationDate | DateTime | No | No | Date and time of the last re-evaluation. |
| EvaluatedClause | reevaluationSuggestions | String \[0..3\] | No | No | Information the user could add to re-evaluate the clause, suggested by the GenAI. |
| LegalExcerpt | id | String | Yes | Yes | Excerpt identifier in the legal base. |
| LegalExcerpt | text | String | Yes | No | Text of the legal excerpt. |
| LegalExcerpt | versionDate | Date | Yes | No | Date of the excerpt version. |
| Draft | format | String | Yes | No | Draft format: email or message. |
| Draft | subject | String | No | No | Subject, only in email format. |
| Draft | text | String | Yes | No | Draft text, editable by the user. |

## Identification of Relationships between Classes
| Class A | **Class B** | **Multiplicity (A — B)** | **Type / Description** |
|---------|-------------|--------------------------|------------------------|
| ContractType | Audit | 1 — 0..\* | Association: each audit has exactly one contract type. |
| ContractType | LegalExcerpt | 1 — 1..\* | Association: the legal base has excerpts for each contract type. |
| Audit | Answer | 1 — 0..12 | Composition: answers belong to the audit and are deleted with it. |
| Audit | EvaluatedClause | 1 — 1..\* | Composition: evaluated clauses belong to the audit and are deleted with it. |
| EvaluatedClause | Answer | 1 — 1..\* | Association: each clause is based on one or more answers. |
| EvaluatedClause | LegalExcerpt | 0..\* — 0..1 | Association: a classified clause references an excerpt; one with no basis references none. |
| Draft | EvaluatedClause | 0..\* — 1..\* | Association: the draft includes one or more evaluated clauses. |

## UML Diagram

```mermaid
classDiagram
  class ContractType {
    code: String
    name: String
  }
  class Audit {
    id: UUID
    title: String
    startDate: DateTime
  }
  class Answer {
    id: UUID
    text: String
    dateTime: DateTime
    detectedDataTypes: String[0..*]
  }
  class EvaluatedClause {
    id: UUID
    title: String
    level: String
    explanation: String
    doNotUse: Boolean
    addedInformation: String
    reevaluationDate: DateTime
    reevaluationSuggestions: String[0..3]
  }
  class LegalExcerpt {
    id: String
    text: String
    versionDate: Date
  }
  class Draft {
    format: String
    subject: String
    text: String
  }
  ContractType "1" -- "0..*" Audit
  ContractType "1" -- "1..*" LegalExcerpt
  Audit "1" *-- "0..12" Answer
  Audit "1" *-- "1..*" EvaluatedClause
  EvaluatedClause "1" -- "1..*" Answer : is based on
  EvaluatedClause "0..*" -- "0..1" LegalExcerpt : references
  Draft "0..*" -- "1..*" EvaluatedClause : includes
```

## Business Rules associated with the Model
| **ID** | **Business Rule** | **Classes involved** | **Associated requirement** |
|--------|-------------------|----------------------|----------------------------|
| RN-01 | Each audit has exactly one contract type. | Audit, ContractType | RF01 |
| RN-02 | An audit has at most 12 answers. | Audit, Answer | DR-04 |
| RN-03 | An answer contains no NIF, IBAN or email. | Answer | RF16.2 |
| RN-04 | A green, yellow or red clause references an existing legal excerpt; a clause with no basis references none. | EvaluatedClause, LegalExcerpt | RF06, RF07 |
| RN-05 | A draft includes at least one clause, all from the same audit, with level red or yellow and none marked "do not use". | Draft, EvaluatedClause | RF11.1 |
| RN-06 | Deleting an audit deletes its answers and evaluated clauses. | Audit, Answer, EvaluatedClause | RF14.2 |
