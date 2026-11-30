/**
 * Security Rules Verification Suite (Phase 0: Payload-First Security TDD)
 * Documents the 12 adversarial payloads ("Dirty Dozen") that MUST be rejected
 * with PERMISSION_DENIED by firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  actor: {
    uid: string | null;
    email: string | null;
    emailVerified: boolean;
  };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Exam Creation',
    actor: { uid: null, email: null, emailVerified: false },
    operation: 'create',
    path: 'examSets/de-9',
    payload: { id: 'de-9', code: 'Đề 9', visibility: 'public' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isSignedIn() && isAdmin()',
  },
  {
    id: 2,
    name: 'Non-Owner Authenticated Write',
    actor: { uid: 'student-uid-1', email: 'student@gmail.com', emailVerified: true },
    operation: 'update',
    path: 'questions/d1-q1',
    payload: { prompt: 'Hacked prompt' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() (only verified owner bachsuong2712@gmail.com allowed)',
  },
  {
    id: 3,
    name: 'Email Spoofing Attack (Unverified Owner Email)',
    actor: { uid: 'spoof-uid', email: 'bachsuong2712@gmail.com', emailVerified: false },
    operation: 'update',
    path: 'examSets/de-1',
    payload: { title: 'Spoofed Title' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'examSets/de-9',
    payload: {
      id: 'de-9',
      code: 'Đề số 9',
      title: 'Đề mới',
      round: 'Vòng 7',
      grade: 'Lớp 4',
      year: '2026 - 2027',
      durationMinutes: 30,
      description: 'Mô tả',
      visibility: 'public',
      updatedBy: 'owner-uid',
      ghostAdminFlag: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidExamSet() keys().hasOnly()',
  },
  {
    id: 5,
    name: 'Path ID Poisoning',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'examSets/invalid id with spaces and $pecial chars',
    payload: { id: 'invalid id with spaces and $pecial chars' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(examId) regex ^[a-zA-Z0-9_\\-]+$ and size <= 64',
  },
  {
    id: 6,
    name: 'Value Poisoning (Oversized Prompt String)',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'update',
    path: 'questions/d1-q1',
    payload: { prompt: 'x'.repeat(2500) },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidQuestion() data.prompt.size() <= 2000',
  },
  {
    id: 7,
    name: 'Array Overflow Attack',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'questions/q-overflow',
    payload: { options: ['A', 'B', 'C', 'D', 'E', 'F'] },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidQuestion() data.options.size() <= 4',
  },
  {
    id: 8,
    name: 'Identity Spoofing on updatedBy',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'examSets/de-10',
    payload: { updatedBy: 'other-user-uid' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidExamSet() data.updatedBy == request.auth.uid',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'update',
    path: 'bankMeta/current',
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidBankMeta() data.updatedAt == request.time',
  },
  {
    id: 10,
    name: 'Orphaned Question Without Parent ExamSet',
    actor: { uid: 'owner-uid', email: 'bachsuong2712@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'questions/q-orphan',
    payload: { id: 'q-orphan', examId: 'non-existent-exam' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'existsAfter(/databases/$(database)/documents/examSets/$(incoming().examId))',
  },
  {
    id: 11,
    name: 'Privilege Escalation on /admins Collection',
    actor: { uid: 'attacker-uid', email: 'attacker@gmail.com', emailVerified: true },
    operation: 'create',
    path: 'admins/attacker-uid',
    payload: { uid: 'attacker-uid', role: 'owner' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: '/admins/{adminId} allow create, update, delete: if false',
  },
  {
    id: 12,
    name: 'Unauthorized Admin Registry Read',
    actor: { uid: 'student-uid-1', email: 'student@gmail.com', emailVerified: true },
    operation: 'get',
    path: 'admins/owner-uid',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: '/admins/{adminId} restricted to own uid or verified owner',
  },
];
