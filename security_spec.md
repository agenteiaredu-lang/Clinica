# Security Specification for Clínica Modena Firestore Database

## 1. Data Invariants
- **User Roles (`users/{uid}`)**:
  - The document ID must strictly match the authenticated user's UID.
  - A user can only view, create, or update their own profile.
- **Doctor Profiles (`doctors/{docId}`)**:
  - Readable by anyone (including anonymous/unauthenticated visitors for public directory access).
  - Write operations (create, update, delete) are strictly limited to verified doctor accounts.
- **Patient Profiles (`patients/{patientId}`)**:
  - Only readable by the patient themselves (where `patientId` matches `request.auth.uid`) or by verified doctors.
  - Only writable by the patient themselves (on registration) or by verified doctors.
- **Appointments (`appointments/{apptId}`)**:
  - Readable/writable by the patient (where `patientEmail` or `patientId` matches the logged-in user's email/UID) or by verified doctors.
- **Medical Records (`medicalRecords/{recId}`)**:
  - Readable by the corresponding patient (where `patientId` matches the logged-in user's UID) or by verified doctors.
  - Only writable (create, update, delete) by verified doctors.

---

## 2. The "Dirty Dozen" Payloads (Attack Vectors)
The following payloads and access requests must always result in a `PERMISSION_DENIED` response:

1. **Identity Spoofing in Users**: Unauthenticated write or read to `users/some_uid`.
2. **Cross-User Hijacking**: Authenticated user `user_A` trying to write or modify `users/user_B`.
3. **Privilege Escalation in Users**: User trying to change their own role field to `'doctor'` after initial creation.
4. **Doctor Directory Defacement**: Unauthenticated user trying to write to `doctors/doc_123`.
5. **Unauthorized Doctor Entry**: Authenticated patient trying to create a doctor profile `doctors/doc_123`.
6. **Patient Data Leak**: Unauthenticated user trying to read `patients/patient_abc`.
7. **Cross-Patient Snooping**: Authenticated patient `patient_A` trying to read/list `patients/patient_B`.
8. **Malicious Clinical Record Creation**: Authenticated patient trying to write/insert their own clinical notes to `medicalRecords/rec_abc`.
9. **Malicious Clinical Record Snooping**: Authenticated patient `patient_A` trying to read `medicalRecords/rec_B` belonging to `patient_B`.
10. **Appointment Spoofing**: Authenticated patient `patient_A` booking an appointment for `patient_B` (`patientEmail` mismatch).
11. **Appointment State Hijacking**: Authenticated patient trying to change the status of another patient's appointment.
12. **ID Poisoning / Denial of Wallet**: Passing a 1MB string or invalid characters as a document ID to crash parsing limits.

---

## 3. Recommended Rules Verification
These logic assertions are validated in `firestore.rules` via helper routines `isSignedIn()`, `isDoctor()`, `isOwner()`, and strict field schemas.
