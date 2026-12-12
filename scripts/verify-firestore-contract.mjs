import {readFile} from 'node:fs/promises';

const rules = await readFile(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
const indexes = JSON.parse(await readFile(new URL('../firebase/firestore.indexes.json', import.meta.url), 'utf8'));
const required = ['service cloud.firestore', 'function isAdmin()', 'match /professionals/{uid}', 'match /patients/{uid}', 'match /appointments/{id}', 'match /slotLocks/{lockId}', 'match /reviews/{appointmentId}', 'match /notifications/{id}', 'match /auditLogs/{id}'];
const missing = required.filter(token => !rules.includes(token));
if (missing.length) throw new Error(`Missing Firestore rule contracts: ${missing.join(', ')}`);
if (!Array.isArray(indexes.indexes) || indexes.indexes.length < 1) throw new Error('Firestore indexes must contain at least one composite index.');
console.log(`Firestore contract check passed: ${required.length} rule sections and ${indexes.indexes.length} indexes found.`);
console.log('Security allow/deny behavior still requires Firebase Emulator Suite execution.');
