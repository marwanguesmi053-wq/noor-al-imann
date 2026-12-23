// تنبيهات الأذان في Android (تخدم حتى والتطبيق مسكر)
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform()) return; // في المتصفح ما يدير والو
  const LN = C.Plugins.LocalNotifications;
  let busy = false, lastError = '';

  async function schedule() {
    if (busy) return;
    busy = true;
    try {
      // نمسحو المبرمج من قبل
      const old = await LN.getPending();
      const mine = old.notifications.filter(x => x.id !== 999); // 999 = التجربة
      if (mine.length) await LN.cancel({ notifications: mine });
      if (!cfg.adhan.on) return;

      let p = await LN.requestPermissions();
      if (p.display !== 'granted') return;

      // Android 12+: لازم إذن المنبهات الدقيقة
      const ex = await LN.checkExactNotificationSetting();
      if (ex.exact_alarm !== 'granted' && !localStorage.getItem('askedExact')) {
        localStorage.setItem('askedExact', '1');
        await LN.changeExactNotificationSetting();
      }

      // زر إيقاف الأذان في الإشعار
      await LN.registerActionTypes({ types: [{ id: 'adhan', actions: [
        { id: 'stop', title: '⏹ إيقاف الأذان', foreground: true }
      ] }] });

      const sounds = MUEZ.map(m => m[2].replace('.mp3', ''));
      for (const s of sounds) {
      await LN.createChannel({
        id: 'adhan_' + s, name: 'الأذان - ' + MUEZ[sounds.indexOf(s)][1], importance: 5,
        sound: s + '.mp3', vibration: true
      });
      }
      const pick = () => {
        const i = MUEZ.findIndex(m => m[0] === cfg.adhan.muez);
        return i >= 0 ? sounds[i] : sounds[Math.floor(Math.random() * sounds.length)];
      };

      const n = nowIn(place), list = [];
      let id = 1;
      for (let i = 0; i < 7; i++) {          // 7 أيام لقدام
        const t = dayAt(n, i).f;
        for (const [k, name] of NAMES) {
          if (!cfg.adhan.prayers[k]) continue;
          // t[k] بالدقائق من منتصف الليل (توقيت التيليفون)
          const at = new Date(n.y, n.m - 1, n.d + i, 0, t[k]);
          if (at <= new Date()) continue;
          list.push({
            id: id++, channelId: 'adhan_' + pick(),
            title: 'حان وقت صلاة ' + name,
            body: 'حان الآن وقت صلاة ' + name + ' 🕌',
            actionTypeId: 'adhan',
            schedule: { at, allowWhileIdle: true }
          });
        }
      }
      if (list.length) await LN.schedule({ notifications: list });
    } catch (e) {
      console.error('adhan', e); lastError = String(e && e.message || e);
    } finally {
      busy = false;
    }
  }

  // ما يتسمعش الأذان مرتين والتطبيق محلول
  const orig = window.fireAdhan;
  window.fireAdhan = (title, body, pre) => {
    if (!pre && title.startsWith('حان وقت')) return;
    orig(title, body, pre);
  };

  // الضغط على الإشعار ولا على الزر يحبس الصوت
  LN.addListener('localNotificationActionPerformed', () => LN.removeAllDeliveredNotifications());

  // زر تجربة: أذان بعد دقيقة (سكر التطبيق واستنى)
  const card = document.getElementById('adTest')?.closest('.card');
  if (card) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = '⏱ تجربة الأذان بعد دقيقة';
    b.onclick = async () => {
      const p = await LN.requestPermissions();
      if (p.display !== 'granted') return alert('فعّل الإشعارات للتطبيق من إعدادات الهاتف');
      await schedule();
      const k = MUEZ.find(m => m[0] === cfg.adhan.muez) || MUEZ[0];
      const s = k[2].replace('.mp3', '');
      await LN.createChannel({ id: 'adhan_' + s, name: 'الأذان - ' + k[1], importance: 5, sound: s + '.mp3', vibration: true });
      await LN.schedule({ notifications: [{ id: 999, channelId: 'adhan_' + s, actionTypeId: 'adhan',
        title: 'تجربة الأذان', body: 'إذا سمعت الأذان راهو يخدم ✅',
        schedule: { at: new Date(Date.now() + 60000), allowWhileIdle: true } }] });
      b.textContent = '✅ سكر التطبيق واستنى دقيقة';
    };
    card.append(b);
  }

  // فحص الأذان: يبين وين راه المشكل
  const host = document.getElementById('adTest')?.closest('.card');
  if (host) {
    const b = document.createElement('button'), out = document.createElement('div');
    b.type = 'button'; b.className = 'btn'; b.textContent = '🔍 فحص الأذان';
    out.style.cssText = 'white-space:pre-line;line-height:2;margin-top:8px';
    b.onclick = async () => {
      out.textContent = 'جاري الفحص...';
      lastError = '';
      try {
        await schedule();
        const p = await LN.checkPermissions();
        const ex = await LN.checkExactNotificationSetting();
        const list = (await LN.getPending()).notifications;
        out.textContent = [
          'تنبيه الأذان في التطبيق: ' + (cfg.adhan.on ? '✅' : '❌ غير مفعل'),
          'إذن الإشعارات: ' + (p.display === 'granted' ? '✅' : '❌ ' + p.display),
          'المنبهات الدقيقة: ' + (ex.exact_alarm === 'granted' ? '✅' : '❌ ' + ex.exact_alarm),
          'أذانات مبرمجة: ' + list.length,
          'خطأ: ' + (lastError || 'لا يوجد')
        ].join('\n');
      } catch (e) { out.textContent = 'خطأ: ' + (e && e.message || e); }
    };
    host.append(b, out);
  }

  // زر الرجوع تاع الهاتف: يرجع خطوة، وما يخرج من التطبيق غير من صفحة المواقيت
  const App = C.Plugins.App;
  App?.addListener('backButton', () => {
    const open = [...document.querySelectorAll('.noor-ov')].find(o => o.style.display !== 'none');
    if (open) { open.style.display = 'none'; history.back(); }
    else if (location.hash && location.hash !== '#prayer') location.hash = 'prayer';
    else App.exitApp();
  });

  // نعاودو البرمجة كي يتحل التطبيق ولا يتبدل إعداد
  setTimeout(schedule, 1500);
  // نبرمجو غير كي يكون التطبيق محلول: المسح وقت الإغلاق يقدر يخلي الهاتف بلا أذان
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
  document.addEventListener('change', () => setTimeout(schedule, 500));
})();
