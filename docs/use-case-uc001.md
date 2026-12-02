# Use Case Specification UC-001 Audit contract

**Use Case: Perform Contract Audit**

*Version 1.1, 04/11/2026. Revision aligned with the Phase II specification (Class 05).*

| **Change** | **Description** |
|------------|-----------------|
| Postconditions | Removed the reference to "user profile" (there are no accounts) and to "file" (the contract is never uploaded). |
| Main flow | Now uses the included use cases (UC-002, UC-003, UC-004), as in the final diagram. |
| Alternative flows | Translating a clause became its own use case (UC-005). The alternative flows are now re-evaluation and the draft (UC-006). |
| Exceptions and rules | Added FE5 (doubtful answer) and rules RN05 to RN07. Exception numbering matches the Phase II catalogue. |

## 1. Identification

- **ID:** UC-001

- **Name:** Perform contract audit

- **Goal:** Allow the user to analyse the risks of a contract through a guided interview, obtaining a risk report.

- **Primary actor(s):** User

- **Secondary actor(s):** GenAI Engine (through the included use cases)

- **Priority:** Essential

- **Frequency of use:** Occasional

## 2. Description

The user audits a contract without uploading the document. They choose the contract type (UC-002) and answer a dynamic interview conducted by the GenAI Engine (UC-003). Based on the answers and only on the loaded legal base, the system generates a risk report (UC-004) with the level of each clause, a plain explanation and the legal reference. The report is saved only on the device. From it, the user can request the re-evaluation of a clause or generate a communication draft (UC-006).

## 3. Preconditions

To start the use case, the following conditions must hold:

- The user has access to ByMyself.

- The user has the contract with them (on paper or in digital format) to be able to answer the interview.

- The device has an internet connection and the GenAI Engine is available.

- The legal base for the chosen contract type is available in the system.

## 4. Postconditions

After successful execution:

- The risk report is shown and saved locally on the device, without a user account.

- The user sees the level of each clause (colour, icon and text), the plain explanation, the legal reference and the description on which the classification was based.

In case of failure or cancellation:

- No report is generated or saved and the system returns to the home screen.

- On a connection or GenAI failure, the answers already given are kept during the session so the user can try again without starting over.

## 5. Main Flow

1.  The user starts the contract audit.

2.  The system executes Select contract type (UC-002).

3.  The system executes Conduct dynamic interview (UC-003).

    *Note (usability test U1): before the report is generated, the user confirms there are no more clauses to include. If they answer yes, the interview continues within the limit of 12 questions.*

4.  The system executes Generate risk report (UC-004).

5.  The system shows the report and saves it locally.

6.  The user views the detail of a clause (plain explanation and legal reference) and repeats the step for the clauses they want.

7.  The use case ends.

**Extension point EP1:** after step 5, the user can generate a draft (UC-006).

**Result:** the contract was audited based on the interview and the risks are exposed in the risk report.

## 6. Alternative Flows

**FA1: Re-evaluate a clause**

**When:** the user considers that a clause's classification is wrong or incomplete.

1.  At step 6, the user selects the clause and adds information.

2.  The system asks the GenAI to re-evaluate only that clause.

3.  The result replaces the previous one in the same report, which is updated on the device.

4.  Alternatively, the user can choose not to use that clause's analysis.

**FA2: Generate draft**

**When:** the user wants to request changes from the counterparty.

1.  At extension point EP1, the user chooses to generate a draft.

2.  The system executes Generate communication draft (UC-006).

## 7. Exception Flows

The numbering is that of the Phase II exception catalogue.

**FE1: Insufficient data in the interview**

**When:** the GenAI considers that the answers are not enough to evaluate a clause.

1.  The system indicates what information is missing and why.

2.  The user completes the answer or cancels.

3.  The use case resumes the interview or, if cancelled, the failure postcondition applies.

**FE2: Connection failure**

**When:** there is no internet connection and the GenAI Engine is needed.

1.  The system warns that there is no connection and keeps the answers already given.

2.  The user tries again when the connection returns.

3.  The system resumes at the same step. If the user gives up, the failure postcondition applies.

**FE3: GenAI Engine failure or delay**

**When:** the GenAI does not respond within the time limit or returns an invalid response.

1.  The system shows the progress indicator and, when the time limit is reached, reports the error and offers to retry. It does not show incomplete results.

2.  The user retries or cancels.

3.  If the error persists, the failure postcondition applies.

**FE4: User leaves midway**

**When:** the user leaves during the interview. The system asks for confirmation, discards the state and saves nothing.

**FE5: Doubtful or disputed answer**

**When:** the classification seems incorrect or relies on incomplete information. The system shows the description used and the legal reference and offers to review with more information (FA1) or not to use the analysis.

## 8. Business Rules

- **RN01:** If the interview ends with enough information, the report is always generated.

- **RN02:** The system does not store data that identifies the user. The report stays only on the device.

- **RN03:** The user always indicates the contract type before starting any process.

- **RN04:** The analysis is based exclusively on the loaded legislation. No classification is shown without a valid legal reference.

- **RN05:** The report is informative and does not replace legal advice.

- **RN06:** The risk level has three values: green (safe), yellow (minor issues) and red (very serious).

- **RN07:** An analysis discarded by the user is not saved.

## 9. Special / Non-Functional Requirements

- **Security and privacy:** no user account. The report is saved only on the device. Communications with the GenAI Engine are encrypted. Identifiable data is masked before sending.

- **Performance:** each interview question is shown in less than 15 seconds and the report in less than 30 seconds after the last answer.

- **Auditing:** the system does not log activity or data identifying the user.

- **Availability:** requires an internet connection for the interview and the report. Viewing saved reports works offline.

- **Other:** plain language in European Portuguese. The risk level is indicated by colour and by icon or text. Each classification cites the legal reference on which it is based. The report includes the notice that it does not replace legal advice.

## 10. Input Data

| **Field** | **Description** | **Required** | **Validation** |
|-----------|-----------------|--------------|----------------|
| Contract type | Category of the contract to audit (lease or employment) | Yes | List |
| Interview answers | Answers to the GenAI's questions and text excerpts described by the user | Yes | Non-empty text, personal data masked |
| Additional information | Text added to re-evaluate a clause (FA1) | No | Non-empty text |

## 11. Output Data

| **Field** | **Description** |
|-----------|-----------------|
| Risk report | Document with the risk traffic light generated from the analysis, saved on the device |
| Risk level per clause | Green, yellow or red (colour, icon and text), or "insufficient grounds" |
| Clause explanation | Explanation of each clause in plain language |
| Legal reference | Reference from the legal base on which the classification is based |
| Underlying description | User's answer on which the classification was based |

## 12. Dependencies

- GenAI Engine.

- Up-to-date legal base.

- Device local storage.

- Included use cases: UC-002, UC-003 and UC-004. Extension: UC-006.

## 13. Acceptance Criteria

- The user only proceeds after selecting the contract type.

- Each question is shown in less than 15 seconds.

- The report is shown within 30 seconds of the last answer.

- All clauses have a level (green, yellow or red), explanation and legal reference, or "insufficient grounds".

- The report is accessible in "View saved reports" without an internet connection.

- If the user cancels, no report is saved.

- On a connection failure, the answers already given are not lost.

## 14. Notes

The full specification of the included use cases (UC-002 to UC-007) is in the Phase II document "MVP Requirements and Use Case Specification".

Work done by: Pedro Amorim and Tomás Lopes
