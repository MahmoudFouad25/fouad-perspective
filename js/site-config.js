/*
 * إعدادات الموقع في مكان واحد — js/site-config.js
 *
 * لو البوت اتغيّر أو السيرفر اتنقل، بتغيّر هنا بس.
 * أي صفحة فيها لينك للبوت أو نداء للسيرفر بتقرا من هنا (وفيها نفس القيمة احتياطي لو الملف ما اتحمّلش).
 *
 * مفيش أي توكن أو مفتاح سري هنا، ومينفعش يتحط: الملف ده بيتقري من أي متصفح.
 */
(function (root) {
  'use strict';

  var BOT_USERNAME = 'fouad_academy_bot';
  var SERVER = 'https://us-central1-fouad-perspective.cloudfunctions.net/telegramBot';
  var SUPPORT_WHATSAPP = '201024584537';

  // بانر «البوت اتجدد» بيظهر لحد اليوم ده (بتوقيت القاهرة)، وبعدها بيختفي لوحده
  var BOT_NOTICE_UNTIL = '2027-01-15';
  // يوم ما البوت الجديد اشتغل: اللي كلّم البوت بعده يبقى رجع اتربط
  var BOT_RENEWED_ON = '2026-12-20';

  function botUrl(startCode) {
    return 'https://t.me/' + BOT_USERNAME + (startCode ? '?start=' + encodeURIComponent(startCode) : '');
  }
  function whatsappUrl(text) {
    return 'https://wa.me/' + SUPPORT_WHATSAPP + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  // صفحة «حجزي»: العميل يشوف حجزه ويدفع ويرفع الإيصال من غير تليجرام
  function bookingUrl(bookingId, idx) {
    var base = 'https://mahmoudfouad25.github.io/fouad-perspective/my-booking.html';
    return base + '?id=' + encodeURIComponent(bookingId) + (idx != null && idx !== '' ? '&i=' + encodeURIComponent(idx) : '');
  }
  function noticeActive() {
    var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    return today <= BOT_NOTICE_UNTIL;
  }

  root.SITE = {
    BOT_USERNAME: BOT_USERNAME,
    SERVER: SERVER,
    SUPPORT_WHATSAPP: SUPPORT_WHATSAPP,
    BOT_NOTICE_UNTIL: BOT_NOTICE_UNTIL,
    BOT_RENEWED_ON: BOT_RENEWED_ON,
    botUrl: botUrl,
    whatsappUrl: whatsappUrl,
    bookingUrl: bookingUrl,
    noticeActive: noticeActive
  };
})(typeof window !== 'undefined' ? window : this);
