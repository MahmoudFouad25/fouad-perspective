// اختبار صفحة «حجزي» (my-booking.html) في jsdom مع Firebase وهمي. محتاج: npm i jsdom — وبعدين: node js/tests/my-booking.test.js
const { JSDOM } = require('jsdom');
const fs = require('fs');
const ROOT = require('path').join(__dirname, '..', '..');
const html = fs.readFileSync(ROOT + '/my-booking.html', 'utf8');
const pageScript = html.match(/<script>\n\(function \(\) \{[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '');
const lib = f => fs.readFileSync(ROOT + '/js/' + f, 'utf8');
let pass = 0, fail = 0;
function ok(c, name) { if (c) { pass++; console.log('✓', name); } else { fail++; console.log('✗', name); } }

async function run(name, booking, methods, qs, check) {
  const dom = new JSDOM('<!DOCTYPE html><body><div id="app"></div></body>', { url: 'https://x.test/my-booking.html' + qs, runScripts: 'outside-only' });
  const w = dom.window;
  const added = [];
  w.localStorage.clear();
  w.firebase = {
    initializeApp() {},
    firestore: Object.assign(() => ({
      collection: (c) => ({
        doc: (id) => ({ get: async () => c === 'tempBookings'
          ? (booking ? { exists: true, id, data: () => booking } : { exists: false })
          : (methods ? { exists: true, data: () => methods } : { exists: false }) }),
        add: async (d) => { added.push([c, d]); return { id: 'R1' }; }
      })
    }), { FieldValue: { serverTimestamp: () => '__ts__' } })
  };
  w.eval(lib('site-config.js')); w.eval(lib('booking-money.js'));
  w.eval(pageScript);
  await new Promise(r => setTimeout(r, 50));
  await check(w, added, dom);
}
const pm = { methods: [{ title: 'انستاباي', details: 'fouad@instapay', enabled: true }, { title: 'مخفية', details: 'x', enabled: false }], note: 'اكتب رقم الحجز' };
(async () => {
  await run('no id', null, null, '', (w) => ok(w.document.body.textContent.includes('اللينك ده ناقص'), 'بدون رقم حجز: رسالة واضحة'));
  await run('missing', null, null, '?id=XX', (w) => ok(w.document.body.textContent.includes('مش متوصل بأي حجز'), 'حجز مش موجود'));
  await run('pending', { status: 'pending', customer: { name: 'منى علي' }, courseName: 'المحراب', pricing: { finalPriceNumber: 3000 }, telegramCode: 'ABC123' }, pm, '?id=B1', (w) => {
    const t = w.document.body.textContent;
    ok(t.includes('أهلًا يا منى') && t.includes('هنراجعه'), 'حجز جديد: ترحيب + هنراجعه');
    ok(!w.document.getElementById('upFile'), 'حجز جديد: مفيش رفع إيصال قبل التأكيد');
    ok(w.document.querySelector('a.tg').href.includes('start=ABC123'), 'لينك تليجرام بالكود');
  });
  await run('grant', { status: 'pending', bookingType: 'grant_request', customer: { name: 'سارة' } }, pm, '?id=B2', (w) =>
    ok(w.document.body.textContent.includes('طلب المنحة وصلنا'), 'منحة: هنراجعه'));
  await run('confirmed', { status: 'confirmed', customer: { name: 'أحمد' }, courseName: 'X', pricing: { finalPriceNumber: 2500 }, payment: { method: 'دفعة واحدة' }, telegramChatId: '777' }, pm, '?id=B3', async (w, added) => {
    const t = w.document.body.textContent;
    ok(t.includes('fouad@instapay') && !t.includes('مخفية') && t.includes('اكتب رقم الحجز'), 'مؤكد: طرق الدفع الظاهرة بس');
    ok(t.includes('٢٬٥٠٠') || t.includes('2,500') || t.includes('٢,٥٠٠'), 'مؤكد: المبلغ ظاهر');
    ok(!!w.document.getElementById('upFile') && !w.document.getElementById('upIdx'), 'مؤكد: رفع إيصال من غير اختيار قسط');
  });
  const inst = { status: 'transferred', customer: { name: 'رضا' }, courseName: 'Insight', telegramChatId: 99, paymentDetails: { type: 'installment', totalAmount: 3000, paidAmount: 1000,
    installmentSchedule: [{ installmentNumber: 0, amount: 1000, status: 'paid', dueDate: '2026-10-01T09:00:00Z' }, { installmentNumber: 1, amount: 1000, status: 'pending', dueDate: '2026-11-01T09:00:00Z' }, { installmentNumber: 2, amount: 1000, status: 'pending', dueDate: '2027-02-01T09:00:00Z' }] } };
  await run('installments', inst, pm, '?id=B4&i=2', async (w, added) => {
    const sel = w.document.getElementById('upIdx');
    ok(sel && sel.value === '2', 'أقساط: القسط اللي في اللينك متختار');
    ok(w.document.body.textContent.includes('متأخر'), 'أقساط: المتأخر ظاهر');
    // نبعت إيصال بصورة جاهزة (من غير canvas)
    const btn = w.document.getElementById('upSend');
    ok(btn.disabled, 'زرار الإرسال مقفول قبل الصورة');
  });
  await run('done', { status: 'transferred', paymentDetails: { type: 'full', totalAmount: 2000, paidAmount: 2000, fullyPaid: true } }, pm, '?id=B5', (w) =>
    ok(w.document.body.textContent.includes('اتدفع بالكامل') && !w.document.getElementById('upFile'), 'مدفوع بالكامل: مفيش رفع'));
  await run('cancelled', { status: 'cancelled' }, pm, '?id=B6', (w) => ok(w.document.body.textContent.includes('اتلغى'), 'ملغي'));
  await run('no methods', { status: 'confirmed', pricing: { finalPriceNumber: 100 } }, null, '?id=B7', (w) =>
    ok(w.document.body.textContent.includes('وهنبعتلك طرق الدفع'), 'مفيش طرق دفع: يكلمنا'));
  console.log(`\n${pass} عدّى، ${fail} فشل`);
  process.exit(fail ? 1 : 0);
})();
