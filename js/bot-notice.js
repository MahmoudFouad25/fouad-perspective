/*
 * بانر «البوت اتجدد» — js/bot-notice.js
 *
 * بيظهر للعميل شريط صغير فوق الصفحة لحد SITE.BOT_NOTICE_UNTIL، علشان يدوس Start في البوت الجديد.
 * العميل يقدر يقفله، ومش بيرجع يظهر له تاني على نفس الجهاز.
 * محتاج js/site-config.js قبله.
 */
(function () {
  'use strict';
  var S = window.SITE;
  var KEY = 'fp_bot_notice_closed_' + (S && S.BOT_RENEWED_ON);
  if (!S || !S.noticeActive()) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  function show() {
    if (document.getElementById('fpBotNotice')) return;
    var bar = document.createElement('div');
    bar.id = 'fpBotNotice';
    bar.setAttribute('dir', 'rtl');
    bar.style.cssText = 'position:relative;z-index:9999;background:#E6EEF6;color:#1F2A24;border-bottom:1px solid #CFCAB9;' +
      'padding:10px 44px 10px 14px;font:15px/1.7 "IBM Plex Sans Arabic",Tajawal,system-ui,sans-serif;text-align:center';
    bar.innerHTML = 'حساب منظور الفؤاد على تليجرام اتجدد. لو بتتابع معانا هناك، افتح البوت ودوس <b>Start</b> علشان رسايلنا توصلك. ' +
      '<a href="' + S.botUrl() + '" target="_blank" rel="noopener" style="color:#229ED9;font-weight:700;white-space:nowrap">افتح البوت</a>' +
      '<button type="button" aria-label="اقفل" style="position:absolute;top:6px;left:8px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#4A554D">×</button>';
    bar.querySelector('button').onclick = function () {
      bar.remove();
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
    };
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
