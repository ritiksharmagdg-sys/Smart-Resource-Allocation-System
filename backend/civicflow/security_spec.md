# CivicFlow Security Specification

## Data Invariants
1. A Volunteer profile must be linked to a valid Auth UID.
2. A Mission must have a defined priority, location, and urgency score.
3. An Assignment must link a valid Mission ID and Volunteer ID.
4. Ratings and Urgency scores must be within reasonable bounds (0-10 or 0-100).

## The Dirty Dozen Payloads (Rejection Targets)

1. **Identity Spoofing**: Attempt to create a volunteer profile with a different user's UID.
2. **Privilege Escalation**: Attempt to update a volunteer rating to 1000% as a volunteer.
3. **Ghost Field Injection**: Adding an `isAdmin: true` field to a volunteer document.
4. **ID Poisoning**: Submitting a 1.5KB string as a mission ID.
5. **PII Leak**: Accessing another volunteer's private data (email) without being an admin or that user.
6. **Immutable Field Tampering**: Changing `createdAt` or `email` on a volunteer profile after creation.
7. **Negative Scoring**: Setting `urgencyScore` to -50.
8. **Invalid Enum**: Setting mission location to "Mars".
9. **Orphaned Assignment**: Creating an assignment for a mission ID that doesn't exist.
10. **Shadow Update**: Updating only the `availability` field but including a modified `rating`.
11. **Timestamp Spoofing**: Setting `createdAt` to a future date instead of `request.time`.
12. **Blanket Query**: Authenticated user trying to list all assignments without filters (if rules require strict ownership).

## Test Runner (firestore.rules.test.ts)
Verification would involve checking that these payloads return `PERMISSION_DENIED`.
