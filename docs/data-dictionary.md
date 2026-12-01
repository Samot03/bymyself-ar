# Data Dictionary

**ByMyself**

**Version:** 1.0  
**Date:** 19/11/2026  
**Team:** Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)

## ContractType

**Description:** Type of contract that can be audited.

**Associated functional requirements:** RF01, RF02

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| code | Contract type code. | String | Yes | PK; unique; values: arrendamento, trabalho. |
| name | Name shown to the user. | String | Yes | 1 to 50 characters. |

*Note: in the code, the contract types are arrendamento (= lease) and trabalho (= employment), and the risk levels are verde, amarelo, vermelho and sem_fundamento (= green, yellow, red and no_basis).*

## Audit

**Description:** Analysis of a contract performed by the user; corresponds to the risk report saved on the device.

**Associated functional requirements:** RF01, RF13, RF14.1, RF14.2

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| id | Identifier of the audit and the report. | UUID | Yes | PK; unique; generated when the audit starts. |
| contractType | Audited contract type. | String | Yes | FK → ContractType.code. |
| title | Title shown in the report list. | String | Yes | 1 to 100 characters. |
| startDate | Date and time the audit started. | DateTime | Yes | ISO 8601 format; cannot be in the future. |

## Answer

**Description:** User's answer to an interview question, stored already masked.

**Associated functional requirements:** RF03.1, RF08, RF16.2

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| id | Answer identifier. | UUID | Yes | PK; unique. |
| auditId | Audit the answer belongs to. | UUID | Yes | FK → Audit.id. |
| clauseId | Clause the answer refers to. | UUID | Yes | FK → EvaluatedClause.id; from the same audit. |
| text | User's answer, already masked. | String | Yes | 1 to 1000 characters; no NIF, IBAN or email (replaced by \*\*\*). |
| dateTime | Date and time of the answer. | DateTime | Yes | ISO 8601 format. |
| detectedDataTypes | Types of personal data masked. | String \[0..\*\] | No | Values: NIF, IBAN, email. |

## EvaluatedClause

**Description:** Contract clause with its risk classification, explanation and possible re-evaluation.

**Associated functional requirements:** RF04, RF05, RF06, RF07, RF08, RF09.1, RF09.2, RF11.1

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| id | Evaluated clause identifier. | UUID | Yes | PK; unique. |
| auditId | Audit the clause belongs to. | UUID | Yes | FK → Audit.id. |
| legalExcerptId | Legal excerpt on which the classification is based. | String | No | FK → LegalExcerpt.id; required if level ≠ no_basis; empty if level = no_basis. |
| title | Clause name (e.g. deposit). | String | Yes | 1 to 100 characters. |
| level | Risk level of the clause. | String | Yes | Values: green, yellow, red, no_basis. |
| explanation | Explanation in plain language. | String | Yes | Cannot be empty. |
| doNotUse | Indicates the user chose not to use the analysis. | Boolean | Yes | Default: false. |
| addedInformation | Information given by the user in the re-evaluation. | String | No | 1 to 1000 characters; masked like the answers. |
| reevaluationDate | Date and time of the last re-evaluation. | DateTime | No | Required if addedInformation exists. |
| reevaluationSuggestions | Information the user could add to re-evaluate the clause, suggested by the GenAI. | String [0..3] | No | At most 3, each 1 to 120 characters; empty unless level is yellow or red. |

## LegalExcerpt

**Description:** Excerpt from the legal base used as the reference for a classification.

**Associated functional requirements:** RF02, RF06

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| id | Excerpt identifier in the legal base. | String | Yes | PK; unique in the legal base. |
| contractType | Contract type the excerpt applies to. | String | Yes | FK → ContractType.code. |
| text | Text of the legal excerpt. | String | Yes | Cannot be empty. |
| versionDate | Date of the excerpt version. | Date | Yes | YYYY-MM-DD format. |
| diploma | Legal act the excerpt belongs to, shown with the legal reference. | String | Yes | 1 to 100 characters. |
| artigo | Article number, shown with the legal reference. | String | Yes | Format "N.º" (e.g. "1038.º"); unique within the same diploma. |
| epigrafe | Article heading, shown with the legal reference. | String | Yes | 1 to 150 characters; copied verbatim from the source. |
| source | Source of the text, its consolidated version and the access date. | String | Yes | Cannot be empty; the access date uses the YYYY-MM-DD format. |

## Draft

**Description:** Text generated to request changes to clauses. It is not saved on the device, so it has no primary key.

**Associated functional requirements:** RF11.2, RF12.1, RF12.2

| **Attribute** | **Description** | **Data type** | **Required (Yes/No)** | **Constraints / Validation rules** |
|---------------|-----------------|---------------|-----------------------|------------------------------------|
| format | Draft format. | String | Yes | Values: email, message. |
| subject | Draft subject. | String | No | Only if format = email; up to 150 characters. |
| text | Draft text, editable. | String | Yes | Up to 2000 characters (email) or 700 (message). |
| clauses | Clauses included in the draft. | UUID \[1..\*\] | Yes | EvaluatedClause ids from the same audit, with level = red or yellow and doNotUse = false. |

**Business and Integrity Rules**

| **ID** | **Rule** | **Entities involved** |
|--------|----------|-----------------------|
| RN-01 | Each audit has exactly one contract type. | Audit, ContractType |
| RN-02 | An audit has at most 12 answers. | Audit, Answer |
| RN-03 | An answer contains no NIF, IBAN or email. | Answer |
| RN-04 | A green, yellow or red clause references an existing legal excerpt; a clause with no basis references none. | EvaluatedClause, LegalExcerpt |
| RN-05 | A draft includes at least one clause, all from the same audit, with level red or yellow and none marked "do not use". | Draft, EvaluatedClause |
| RN-06 | Deleting an audit deletes its answers and evaluated clauses. | Audit, Answer, EvaluatedClause |
| RN-07 | An answer and the clause it refers to belong to the same audit. | Answer, EvaluatedClause, Audit |
| RN-08 | The legal excerpt referenced by a clause is of the same contract type as the audit. | EvaluatedClause, LegalExcerpt, Audit |

**Validation**

- All Domain Model classes are documented.

- All attributes have a defined data type.

- Required fields are identified.

- Primary and foreign keys are identified, where applicable.

- Constraints and validation rules are documented.

- The Class Diagram and the Data Dictionary are consistent.
