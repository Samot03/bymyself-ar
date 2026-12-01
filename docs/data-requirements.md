# Data Requirements

**ByMyself**

**Team: Pedro Amorim (a2022157609) and Tomás Lopes (a2021117623)  
Version: 1.0**

Features analysed: contract audit (UC-001 to UC-004), communication draft (UC-006) and saved reports (UC-007). The functional requirements are those of the SRS (RF01 to RF16, with subdivisions .1, .2 and .3).

| **ID** | **Functional Requirement (FR)** | **Data Requirement (DR)** | **Data involved** | **Operation (CRUD)** | **Priority (MVP)** |
|--------|---------------------------------|---------------------------|-------------------|----------------------|--------------------|
| DR-01 | RF01 – Contract type selection | The system must provide the list of supported contract types. | Contract type code and name | R | Must |
| DR-02 | RF01 – Contract type selection | The system must record the contract type chosen for each audit. | Audit identifier, contract type, start date | C | Must |
| DR-03 | RF02 – Dynamic interview | The system must retrieve the legal base excerpts for the chosen contract type. | Contract type; identifier, text and version of each legal excerpt | R | Must |
| DR-04 | RF03.1 – Free-text answer | The system must store each answer linked to the clause it refers to. | Answer text (masked), clause, date and time | C | Must |
| DR-05 | RF16.2 – Data masking | The system must store and send only the masked text of the answer. | Masked text; detected data types (optional) | C | Should |
| DR-06 | RF02 – Dynamic interview | The system must discard the temporary data of an abandoned interview. | Audit identifier, session answers | D | Must |
| DR-07 | RF04, RF05, RF06, RF07 – Risk level, plain explanation, legal reference and insufficient grounds | The system must store, for each evaluated clause, the level, the explanation and the legal reference. | Clause title, level, explanation, legal reference (optional: absent when there are no grounds) | C | Must |
| DR-08 | RF08 – Underlying description | The system must provide the answers on which each evaluated clause was based. | Evaluated clause, answers | R | Should |
| DR-09 | RF09.1 – Clause re-evaluation | The system must update the clause evaluation and store the added information. | Added information, new level, new explanation, new reference (optional), date | U | Should |
| DR-10 | RF09.2 – Analysis rejection | The system must record that a clause must not be used. | Evaluated clause, "do not use" flag | U | Should |
| DR-11 | RF13 – Local storage | The system must save the report on the device, once per audit. | Audit, type, date, evaluated clauses, answers | C | Should |
| DR-12 | RF11.1 – Clause selection | The system must provide the report clauses that can be included in the draft (red or yellow and not marked "do not use"). | Evaluated clauses, level, "do not use" flag | R | Should |
| DR-13 | RF11.2, RF12.1 – Draft format and generation | The system must generate the draft from the selected clauses and the chosen format, without saving it on the device. | Selected clauses, format, text; subject (optional, email only) | C | Should |
| DR-14 | RF12.2 – Draft editing | The system must update the draft text while the user edits it, without saving it. | Draft text | U | Should |
| DR-15 | RF14.1 – Report viewing | The system must list saved reports, from newest to oldest. | Title, contract type, date, number of clauses per level | R | Should |
| DR-16 | RF14.1 – Report viewing | The system must provide a full report. | Audit, evaluated clauses, answers | R | Should |
| DR-17 | RF14.2 – Report deletion | The system must delete a report and all associated data. | Audit, evaluated clauses, answers | D | Should |

## Data Constraints

| **ID** | **Rule** | **Associated Data Requirement** |
|--------|----------|---------------------------------|
| DC-01 | The contract type is "lease" or "employment". | DR-01, DR-02 |
| DC-02 | Each audit has exactly one contract type. | DR-02 |
| DC-03 | Each legal excerpt has a unique identifier and a version date. | DR-03 |
| DC-04 | An audit has at most 12 answers (one per question). | DR-04 |
| DC-05 | An answer cannot be empty and has at most 1000 characters. | DR-04 |
| DC-06 | No stored or sent answer contains NIF, IBAN or email; the original text is not stored. | DR-04, DR-05 |
| DC-07 | An abandoned audit leaves no stored data. | DR-06 |
| DC-08 | A clause's level is green, yellow, red or no basis. | DR-07, DR-09 |
| DC-09 | A green, yellow or red clause must have a legal reference that exists in the legal base. | DR-07, DR-09 |
| DC-10 | A clause with no basis has no legal reference. | DR-07, DR-09 |
| DC-11 | Each audit produces a single report, with a unique identifier. | DR-11 |
| DC-12 | Reports stay only on the device and contain no data that identifies the user. | DR-11 |
| DC-13 | A draft has at least one clause, all from the same report, with level red or yellow and none marked "do not use". | DR-12, DR-13 |
| DC-14 | The draft format is "email" (up to 2000 characters) or "message" (up to 700). | DR-13, DR-14 |
| DC-15 | The draft is not saved on the device. | DR-13, DR-14 |
| DC-16 | Deleting a report deletes the associated evaluated clauses and answers. | DR-17 |

## Validation

- All functional requirements of the selected features were analysed. RF10 belongs to a feature that was not selected, and RF12.3 and RF15 do not produce data.

- The data needed for each feature was identified.

- Each Data Requirement is associated with a functional requirement.

- CRUD operations are identified.

- Data rules and constraints are documented.

- The Data Requirements are consistent with the Domain Model.
