// Verification suite for the Spark-safe Firestore rules (Phase 0 + Phase 1).
// Not part of the app. Run with: npm run verify:rules
//
// The suite mints throwaway accounts, seeds approved profiles out-of-band with
// the Admin token, then exercises the client rules through the Firestore REST
// API. It cleans up every document and account it creates.
//
// Covers:
//   - private entries: owner-only get/list/create/update/delete
//   - published projections: no ownerUid/coordinates, approved read, author write
//   - reactions: one anonymous key per user, removable, cannot touch another key
//   - reports: batched report + hidden flag; no bare hide
//   - invites: single-use redemption; no self-approval without an invite
//   - suspended and unverified accounts are denied writes
//   - legacy reviewers/reviewRequests collections are closed
import fs from 'node:fs';
import os from 'node:os';

const readEnvFile = () => {
  try {
    return Object.fromEntries(
      fs.readFileSync(new URL('../.env', import.meta.url), 'utf8')
        .split('\n')
        .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
        .map((line) => {
          const idx = line.indexOf('=');
          return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
        })
    );
  } catch {
    return {};
  }
};

const env = { ...readEnvFile(), ...process.env };
const PROJECT = env.VITE_FIREBASE_PROJECT_ID;
const API_KEY = env.VITE_FIREBASE_API_KEY;
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const DOC_ROOT = `projects/${PROJECT}/databases/(default)/documents`;

const s = (v) => ({ stringValue: v });
const i = (v) => ({ integerValue: String(v) });
const b = (v) => ({ booleanValue: v });
const m = (fields) => ({ mapValue: { fields } });

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? '✅ PASS' : '❌ FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  ok ? pass++ : fail++;
};

// --- Admin token (firebase-tools refresh token) -------------------------
const cfg = JSON.parse(fs.readFileSync(os.homedir() + '/.config/configstore/firebase-tools.json', 'utf8'));
const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({
    client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
    client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi',
    refresh_token: cfg.tokens.refresh_token,
    grant_type: 'refresh_token'
  })
});
const { access_token: adminToken } = await tokenRes.json();
if (!adminToken) {
  console.error('Could not obtain an Admin token. Run `firebase login` first.');
  process.exit(1);
}

const adminHeaders = {
  Authorization: `Bearer ${adminToken}`,
  'Content-Type': 'application/json'
};

const adminDelete = (path) => fetch(`${BASE}/${path}`, {
  method: 'DELETE',
  headers: adminHeaders
});

const adminSet = (path, fields) => fetch(`${BASE}/${path}`, {
  method: 'PATCH',
  headers: adminHeaders,
  body: JSON.stringify({ fields })
});

const adminCommit = (writes) => fetch(`${BASE}:commit`, {
  method: 'POST',
  headers: adminHeaders,
  body: JSON.stringify({ writes })
});

// --- Client sessions ----------------------------------------------------
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const createSession = async (label, { verified = true } = {}) => {
  const email = `verify-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
  const password = 'verify-password-1';
  const signUp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    }
  );
  const created = await signUp.json();
  if (!created.idToken) {
    console.error(`${label} sign-up failed:`, created);
    process.exit(1);
  }

  if (!verified) return { uid: created.localId, idToken: created.idToken, email, password };

  const update = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`,
    {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ localId: created.localId, emailVerified: true })
    }
  );
  if (!update.ok) {
    console.error(`${label} verification failed:`, await update.text());
    process.exit(1);
  }

  const signIn = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    }
  );
  const fresh = await signIn.json();
  if (!fresh.idToken) {
    console.error(`${label} sign-in failed:`, fresh);
    process.exit(1);
  }
  return { uid: fresh.localId, idToken: fresh.idToken, email, password };
};

const deleteAccount = (localId) => fetch(
  `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:delete`,
  {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ localId })
  }
);

const owner = await createSession('owner');
const other = await createSession('other');
const reporter = await createSession('reporter');
const suspended = await createSession('suspended');
const unverified = await createSession('unverified', { verified: false });
const admin = await createSession('admin');
const invitee = await createSession('invitee');

const NOW = new Date().toISOString();
const INVITE_EXPIRES = new Date(Date.now() + 86400000).toISOString();
const RUN = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const profileFields = (pseudonym, { approved = true, suspended: isSuspended = false, reactionKey }) => ({
  pseudonym: s(pseudonym),
  viewPreference: s('globe'),
  onboardingComplete: b(true),
  createdAt: s(NOW),
  reactionKey: s(reactionKey),
  approved: b(approved),
  suspended: b(isSuspended)
});

// Seed approved profiles out-of-band (the Admin token bypasses rules).
await Promise.all([
  adminSet(`users/${owner.uid}`, profileFields('Owner', { reactionKey: 'ownerkey1234567890' })),
  adminSet(`users/${other.uid}`, profileFields('Other', { reactionKey: 'otherkey1234567890' })),
  adminSet(`users/${reporter.uid}`, profileFields('Reporter', { reactionKey: 'reporterkey12345678' })),
  adminSet(`users/${suspended.uid}`, profileFields('Suspended', { reactionKey: 'suspendedkey123456', suspended: true })),
  adminSet(`users/${unverified.uid}`, profileFields('Unverified', { reactionKey: 'unverifiedkey12345' })),
  adminSet(`admins/${admin.uid}`, { role: s('admin') })
]);

const authed = (init = {}, token = owner.idToken) => ({
  ...init,
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...(init.headers || {})
  }
});

const runQuery = (structuredQuery, token = owner.idToken) => fetch(
  `${BASE}:runQuery`,
  authed({ method: 'POST', body: JSON.stringify({ structuredQuery }) }, token)
);

const commit = (writes, token = owner.idToken) => fetch(
  `${BASE}:commit`,
  authed({ method: 'POST', body: JSON.stringify({ writes }) }, token)
);

const privateEntryFields = (ownerUid, overrides = {}) => ({
  ownerUid: s(ownerUid),
  text: s('A private reflection for the rules verifier.'),
  feeling: s('Calm'),
  destination: s('earth'),
  city: s('Cairo, Egypt'),
  timestamp: s(NOW),
  source: s('composer'),
  visibility: s('private'),
  createdAt: s(NOW),
  ...overrides
});

const publishedFields = (overrides = {}) => ({
  pseudonym: s('Owner'),
  text: s('A public reflection for the rules verifier.'),
  feeling: s('Calm'),
  destination: s('earth'),
  city: s('Cairo, Egypt'),
  date: s(NOW),
  hidden: b(false),
  reactions: m({}),
  ...overrides
});

// --- Clean slate --------------------------------------------------------
const OWNER_ENTRY = `verify_owner_${RUN}`;
const OTHER_ENTRY = `verify_other_${RUN}`;
const PUBLISHED_ENTRY = `verify_published_${RUN}`;
const INVITE = `verify-invite-${RUN}`;
const allPaths = [
  `entries/${OWNER_ENTRY}`,
  `entries/${OTHER_ENTRY}`,
  `entries/${PUBLISHED_ENTRY}`,
  `publishedEntries/${PUBLISHED_ENTRY}`,
  `publishedEntries/${PUBLISHED_ENTRY}/reports/${reporter.uid}`,
  `publishedEntries/${PUBLISHED_ENTRY}/reports/${other.uid}`,
  `invites/${INVITE}`
];
await Promise.all(allPaths.map((path) => adminDelete(path)));

// Seed one private entry for the owner and one for another user. The published
// fixture also gets a private owner entry so its author branch is testable.
await adminSet(`entries/${OWNER_ENTRY}`, privateEntryFields(owner.uid, { visibility: s('published') }));
await adminSet(`entries/${OTHER_ENTRY}`, privateEntryFields(other.uid));
await adminSet(`entries/${PUBLISHED_ENTRY}`, privateEntryFields(owner.uid, { visibility: s('published') }));
await adminSet(`publishedEntries/${PUBLISHED_ENTRY}`, publishedFields());
await adminSet(`invites/${INVITE}`, {
  code: s(INVITE),
  createdAt: s(NOW),
  expiresAt: s(INVITE_EXPIRES),
  createdBy: s('verifier'),
  source: s('verifier-test')  // track source channel
});

// --- Private entries: owner-only ---------------------------------------
const anonGet = await fetch(`${BASE}/entries/${OWNER_ENTRY}`);
check('unauthenticated read of a private entry is denied', anonGet.status === 403, `HTTP ${anonGet.status}`);

const ownerGet = await fetch(`${BASE}/entries/${OWNER_ENTRY}`, authed());
check('owner can read their own private entry', ownerGet.status === 200, `HTTP ${ownerGet.status}`);

const otherGet = await fetch(`${BASE}/entries/${OWNER_ENTRY}`, authed({}, other.idToken));
check('another user cannot read a private entry', otherGet.status === 403, `HTTP ${otherGet.status}`);

const ownerList = await runQuery({
  from: [{ collectionId: 'entries' }],
  where: { fieldFilter: { field: { fieldPath: 'ownerUid' }, op: 'EQUAL', value: s(owner.uid) } }
});
check('owner can list their own private entries', ownerList.status === 200, `HTTP ${ownerList.status}`);

const otherList = await runQuery({
  from: [{ collectionId: 'entries' }],
  where: { fieldFilter: { field: { fieldPath: 'ownerUid' }, op: 'EQUAL', value: s(owner.uid) } }
}, other.idToken);
check('another user cannot list someone else\'s private entries', otherList.status === 403, `HTTP ${otherList.status}`);

// --- Private entry writes ----------------------------------------------
const createId = `verify_create_${RUN}`;
const createRes = await fetch(`${BASE}/entries?documentId=${createId}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(owner.uid) })
}));
check('owner can create a private entry', createRes.status === 200, `HTTP ${createRes.status}`);

const spoofRes = await fetch(`${BASE}/entries?documentId=verify_spoof_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(other.uid) })
}));
check('create with a spoofed ownerUid is denied', spoofRes.status === 403, `HTTP ${spoofRes.status}`);

const bigRes = await fetch(`${BASE}/entries?documentId=verify_big_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(owner.uid, { text: s('x'.repeat(5001)) }) })
}));
check('create with oversized text is denied', bigRes.status === 403, `HTTP ${bigRes.status}`);

const coordRes = await fetch(`${BASE}/entries?documentId=verify_coord_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(owner.uid, { lat: { doubleValue: 30.04 }, lng: { doubleValue: 31.23 } }) })
}));
check('create with exact coordinates is denied', coordRes.status === 403, `HTTP ${coordRes.status}`);

const otherUpdate = await fetch(`${BASE}/entries/${OWNER_ENTRY}?updateMask.fieldPaths=text`, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { text: s('tampered') } })
}, other.idToken));
check('another user cannot update a private entry', otherUpdate.status === 403, `HTTP ${otherUpdate.status}`);

const ownerUpdate = await fetch(`${BASE}/entries/${OWNER_ENTRY}?updateMask.fieldPaths=text`, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { text: s('Edited by the owner') } })
}));
check('owner can update their own private entry', ownerUpdate.status === 200, `HTTP ${ownerUpdate.status}`);

const ownerReassign = await fetch(`${BASE}/entries/${OWNER_ENTRY}?updateMask.fieldPaths=ownerUid`, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { ownerUid: s(other.uid) } })
}));
check('owner cannot reassign a private entry', ownerReassign.status === 403, `HTTP ${ownerReassign.status}`);

const otherDelete = await fetch(`${BASE}/entries/${OWNER_ENTRY}`, authed({ method: 'DELETE' }, other.idToken));
check('another user cannot delete a private entry', otherDelete.status === 403, `HTTP ${otherDelete.status}`);

// --- Published projections ---------------------------------------------
const publishedGet = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}`, authed({}, other.idToken));
check('an approved user can read a published entry', publishedGet.status === 200, `HTTP ${publishedGet.status}`);

const anonPublished = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}`);
check('unauthenticated read of a published entry is denied', anonPublished.status === 403, `HTTP ${anonPublished.status}`);

const publishedList = await runQuery({
  from: [{ collectionId: 'publishedEntries' }],
  where: { fieldFilter: { field: { fieldPath: 'hidden' }, op: 'EQUAL', value: b(false) } }
}, other.idToken);
check('approved users can list visible published entries', publishedList.status === 200, `HTTP ${publishedList.status}`);

const publishedLeak = await fetch(`${BASE}/publishedEntries?documentId=verify_leak_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: { ...publishedFields(), ownerUid: s(owner.uid) } })
}));
check('published create with ownerUid is denied', publishedLeak.status === 403, `HTTP ${publishedLeak.status}`);

const publishedCoords = await fetch(`${BASE}/publishedEntries?documentId=verify_leak_coords_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: { ...publishedFields(), lat: { doubleValue: 30.04 }, lng: { doubleValue: 31.23 } } })
}));
check('published create with coordinates is denied', publishedCoords.status === 403, `HTTP ${publishedCoords.status}`);

const publishedSpoof = await fetch(`${BASE}/publishedEntries?documentId=verify_spoof_pub_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: publishedFields() })
}, other.idToken));
check('a non-author cannot create a published projection', publishedSpoof.status === 403, `HTTP ${publishedSpoof.status}`);

// A legitimate publish: update the private entry to published and create the
// projection in one batch, exactly like the app.
const publishBatch = await commit([
  {
    update: {
      name: `${DOC_ROOT}/entries/${OWNER_ENTRY}`,
      fields: privateEntryFields(owner.uid, { visibility: s('published'), text: s('Published reflection') })
    }
  },
  {
    update: {
      name: `${DOC_ROOT}/publishedEntries/${OWNER_ENTRY}`,
      fields: publishedFields({ text: s('Published reflection') })
    }
  }
]);
check('owner can publish a private entry in one batch', publishBatch.status === 200, `HTTP ${publishBatch.status}`);

// --- Reactions ----------------------------------------------------------
const reactionUrl = `${BASE}/publishedEntries/${PUBLISHED_ENTRY}?updateMask.fieldPaths=reactions`;
const ownerReaction = await fetch(reactionUrl, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { reactions: m({ ownerkey1234567890: s('warmth') }) } })
}));
check('a user can add their own reaction', ownerReaction.status === 200, `HTTP ${ownerReaction.status}`);

const otherReaction = await fetch(reactionUrl, authed({
  method: 'PATCH',
  body: JSON.stringify({
    fields: { reactions: m({ ownerkey1234567890: s('warmth'), otherkey1234567890: s('strength') }) }
  })
}, other.idToken));
check('another user can add a different reaction', otherReaction.status === 200, `HTTP ${otherReaction.status}`);

const tamperReaction = await fetch(reactionUrl, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { reactions: m({ otherkey1234567890: s('notAlone') }) } })
}));
check('a user cannot change another user\'s reaction', tamperReaction.status === 403, `HTTP ${tamperReaction.status}`);

const invalidReaction = await fetch(reactionUrl, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { reactions: m({ ownerkey1234567890: s('applause') }) } })
}));
check('a reaction must use a known type', invalidReaction.status === 403, `HTTP ${invalidReaction.status}`);

const removeReaction = await fetch(reactionUrl, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { reactions: m({ otherkey1234567890: s('strength') }) } })
}));
check('a user can remove their own reaction', removeReaction.status === 200, `HTTP ${removeReaction.status}`);

// --- Reports: batched hide ---------------------------------------------
const bareHide = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}?updateMask.fieldPaths=hidden`, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { hidden: b(true) } })
}, other.idToken));
check('a bare hide without a report is denied', bareHide.status === 403, `HTTP ${bareHide.status}`);

const reportBatch = await commit([
  {
    update: {
      name: `${DOC_ROOT}/publishedEntries/${PUBLISHED_ENTRY}/reports/${reporter.uid}`,
      fields: {
        entryId: s(PUBLISHED_ENTRY),
        reporterUid: s(reporter.uid),
        reason: s('This entry needs a human review.'),
        status: s('open'),
        createdAt: s(NOW)
      }
    }
  },
  {
    update: {
      name: `${DOC_ROOT}/publishedEntries/${PUBLISHED_ENTRY}`,
      fields: { hidden: b(true) }
    },
    updateMask: { fieldPaths: ['hidden'] }
  }
], reporter.idToken);
check('a report can hide an entry in the same batch', reportBatch.status === 200, `HTTP ${reportBatch.status}`);

const hiddenGetOther = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}`, authed({}, other.idToken));
check('a hidden entry is not readable by other users', hiddenGetOther.status === 403, `HTTP ${hiddenGetOther.status}`);

const hiddenGetAuthor = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}`, authed());
check('the author can still read their hidden projection', hiddenGetAuthor.status === 200, `HTTP ${hiddenGetAuthor.status}`);

const adminUnhide = await fetch(`${BASE}/publishedEntries/${PUBLISHED_ENTRY}?updateMask.fieldPaths=hidden`, authed({
  method: 'PATCH',
  body: JSON.stringify({ fields: { hidden: b(false) } })
}, admin.idToken));
check('an admin can unhide an entry', adminUnhide.status === 200, `HTTP ${adminUnhide.status}`);

// --- Suspended / unverified accounts -----------------------------------
const suspendedCreate = await fetch(`${BASE}/entries?documentId=verify_suspended_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(suspended.uid) })
}, suspended.idToken));
check('a suspended account cannot create entries', suspendedCreate.status === 403, `HTTP ${suspendedCreate.status}`);

const unverifiedCreate = await fetch(`${BASE}/entries?documentId=verify_unverified_${RUN}`, authed({
  method: 'POST',
  body: JSON.stringify({ fields: privateEntryFields(unverified.uid) })
}, unverified.idToken));
check('an unverified email cannot create entries', unverifiedCreate.status === 403, `HTTP ${unverifiedCreate.status}`);

// --- Invites ------------------------------------------------------------
const selfApprove = await fetch(`${BASE}/users/${invitee.uid}`, authed({
  method: 'PATCH',
  body: JSON.stringify({
    fields: profileFields('Invitee', { approved: true, reactionKey: 'inviteekey123456789' })
  })
}, invitee.idToken));
check('a user cannot self-approve without an invite', selfApprove.status === 403, `HTTP ${selfApprove.status}`);

const inviteRedemption = await commit([
  {
    update: {
      name: `${DOC_ROOT}/users/${invitee.uid}`,
      fields: {
        ...profileFields('Invitee', { approved: true, reactionKey: 'inviteekey123456789' }),
        inviteCode: s(INVITE)
      }
    }
  },
  {
    update: {
      name: `${DOC_ROOT}/invites/${INVITE}`,
      fields: {
        code: s(INVITE),
        createdAt: s(NOW),
        expiresAt: s(INVITE_EXPIRES),
        createdBy: s('verifier'),
        usedBy: s(invitee.uid),
        usedAt: s(NOW)
      }
    }
  }
], invitee.idToken);
check('a valid invite can approve a new account', inviteRedemption.status === 200, `HTTP ${inviteRedemption.status}`);

// --- Legacy collections are closed -------------------------------------
const legacyReviewers = await fetch(`${BASE}/reviewers/${owner.uid}`, authed());
check('legacy reviewers collection is closed', legacyReviewers.status === 403, `HTTP ${legacyReviewers.status}`);

const legacyRequests = await fetch(`${BASE}/reviewRequests?pageSize=1`, authed());
check('legacy reviewRequests collection is closed', legacyRequests.status === 403, `HTTP ${legacyRequests.status}`);

// --- Cleanup ------------------------------------------------------------
const cleanupPaths = [
  ...allPaths,
  `entries/${createId}`,
  `entries/${OWNER_ENTRY}`,
  `publishedEntries/${OWNER_ENTRY}`,
  `users/${owner.uid}`,
  `users/${other.uid}`,
  `users/${reporter.uid}`,
  `users/${suspended.uid}`,
  `users/${unverified.uid}`,
  `users/${invitee.uid}`,
  `admins/${admin.uid}`
];
const cleanupStatuses = await Promise.all(cleanupPaths.map((path) => adminDelete(path)));
check('admin cleanup removed test documents',
  cleanupStatuses.every((res) => res.status === 200 || res.status === 404),
  cleanupStatuses.map((res) => res.status).join(','));

const accountStatuses = await Promise.all(
  [owner, other, reporter, suspended, unverified, admin, invitee].map((session) => deleteAccount(session.uid))
);
check('admin cleanup removed verifier accounts',
  accountStatuses.every((res) => res.ok),
  accountStatuses.map((res) => res.status).join(','));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
