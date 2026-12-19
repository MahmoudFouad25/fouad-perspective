// اختبار قواعد إيصالات الموقع (النسخة ٨) على محاكي Firestore.
// التشغيل: npm i firebase-tools @firebase/rules-unit-testing firebase
//   npx firebase emulators:exec --only firestore --project demo-fp "node firestore-rules/tests/web-receipts.test.mjs firestore-rules/v8-web-receipts.rules"
// (المحاكي على البورت 8085: firebase.json فيه "emulators":{"firestore":{"port":8085}})
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { doc, setDoc, getDoc, addDoc, collection, serverTimestamp, updateDoc } from 'firebase/firestore';

const env = await initializeTestEnvironment({ projectId: 'demo-fp', firestore: { rules: readFileSync(process.argv[2], 'utf8'), host: '127.0.0.1', port: 8085 } });
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  await setDoc(doc(db, 'tempBookings', 'B1'), { status: 'confirmed', telegramChatId: '555', courseName: 'X' });
  await setDoc(doc(db, 'tempBookings', 'B2'), { status: 'paid' });
});
const anon = env.unauthenticatedContext().firestore();
const img = 'data:image/jpeg;base64,' + 'A'.repeat(5000);
const base = () => ({ source: 'web', status: 'pending', kind: 'installment', bookingId: 'B1', idx: 1, installmentNumber: 1, amountExpected: 1500,
  courseName: 'X', studentName: 'Y', chatId: '555', url: img, attachmentType: 'photo', caption: '', createdAt: serverTimestamp(), createdMs: Date.now() });
let n = 0, bad = 0;
async function t(name, p, ok) { n++; try { await (ok ? assertSucceeds(p) : assertFails(p)); console.log('ok  ', name); } catch (e) { bad++; console.log('FAIL', name, e.message); } }
const R = collection(anon, 'receipts');
await t('valid web receipt', addDoc(R, base()), true);
await t('no chat booking, chatId null', addDoc(R, { ...base(), bookingId: 'B2', chatId: null, idx: null, installmentNumber: null, amountExpected: null }), true);
await t('wrong chatId', addDoc(R, { ...base(), chatId: '999' }), false);
await t('missing booking', addDoc(R, { ...base(), bookingId: 'NOPE' }), false);
await t('status approved', addDoc(R, { ...base(), status: 'approved' }), false);
await t('source bot', addDoc(R, { ...base(), source: 'button' }), false);
await t('extra key', addDoc(R, { ...base(), decidedAt: 1 }), false);
await t('not image', addDoc(R, { ...base(), url: 'https://evil.example/x.jpg' + 'A'.repeat(2000) }), false);
await t('client time', addDoc(R, { ...base(), createdAt: new Date() }), false);
await t('too big', addDoc(R, { ...base(), url: 'data:image/jpeg;base64,' + 'A'.repeat(1000001) }), false);
await t('anon read', getDoc(doc(anon, 'receipts', 'whatever')), false);
await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'receipts', 'R1'), base()); });
await t('anon update', updateDoc(doc(anon, 'receipts', 'R1'), { status: 'approved' }), false);
console.log(`\n${n - bad}/${n} passed`);
await env.cleanup();
process.exit(bad ? 1 : 0);
