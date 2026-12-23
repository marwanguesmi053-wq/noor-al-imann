// كيفية الصلاة (المذهب المالكي) برسومات
(function () {
  // رسم: [مركز الرأس x, y, خطوط الجسم]
  const fig = ([x, y, d]) => '<svg viewBox="0 0 120 130" width="130" height="140" style="display:block;margin:auto" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="' + x + '" cy="' + y + '" r="10"/><path d="' + d + '"/><path d="M8 122H112" stroke="#c9a24b" stroke-width="3"/></svg>';
  const stand = [60, 18, 'M60 30V76M60 76L54 119M60 76L66 119M60 38L53 72M60 38L67 72'];
  const takbir = [60, 22, 'M60 34V78M60 78L54 119M60 78L66 119M60 44L40 48L40 28M60 44L80 48L80 28'];
  const ruku = [22, 52, 'M33 54L76 58M76 58V119M40 55L68 90'];
  const sujud = [20, 108, 'M30 101L68 80L86 119H104M38 96L40 119H28'];
  const sit = [48, 42, 'M50 54L58 98M58 98L34 108H78M52 66L40 98'];
  const salam = [70, 40, 'M60 54V98M60 98L36 110H86M60 64L44 98M60 64L76 98'];
  const steps = [
    ['1. النية وتكبيرة الإحرام', takbir, 'استقبل القبلة واقفًا، وانوِ الصلاة بقلبك، وارفع يديك حذو منكبيك قائلًا: الله أكبر.', 'البخاري ومسلم: «إنما الأعمال بالنيات»، وحديث المسيء صلاته.'],
    ['2. القيام والقراءة', stand, 'المشهور في المذهب إرسال اليدين (والقبض قول معتبر). اقرأ الفاتحة، ثم سورة في الركعتين الأوليين.', 'البخاري ومسلم: «لا صلاة لمن لم يقرأ بفاتحة الكتاب». وإرسال اليدين: المدونة.'],
    ['3. الركوع', ruku, 'كبّر وانحنِ، ويداك على ركبتيك وظهرك مستوٍ، وقل: سبحان ربي العظيم.', 'حديث المسيء صلاته (البخاري ومسلم)، والذكر في صحيح مسلم عن حذيفة.'],
    ['4. الرفع من الركوع', stand, 'قل: سمع الله لمن حمده (للإمام والمنفرد)، ثم: ربنا ولك الحمد، واطمئن قائمًا.', 'صحيح البخاري ومسلم.'],
    ['5. السجود', sujud, 'كبّر واسجد على الجبهة والأنف والكفين والركبتين وأطراف القدمين، وقل: سبحان ربي الأعلى.', 'البخاري ومسلم: «أمرت أن أسجد على سبعة أعظم»، والذكر في صحيح مسلم.'],
    ['6. الجلوس بين السجدتين', sit, 'كبّر واجلس مطمئنًا، وقل: رب اغفر لي. ثم اسجد السجدة الثانية.', 'سنن أبي داود عن حذيفة.'],
    ['7. التشهد', sit, 'بعد الركعة الثانية وفي الأخيرة: التحيات لله، الزاكيات لله، الطيبات الصلوات لله، السلام عليك أيها النبي ورحمة الله وبركاته، السلام علينا وعلى عباد الله الصالحين، أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله. وفي الأخير تزيد الصلاة على النبي ﷺ.', 'موطأ الإمام مالك (تشهد عمر رضي الله عنه).'],
    ['8. التسليم', salam, 'سلّم قائلًا: السلام عليكم، مع الالتفات قليلًا إلى اليمين.', 'سنن أبي داود والترمذي: «وتحليلها التسليم».']
  ];
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:99998;overflow:auto;display:none;background:#062a2b;color:#fff;padding:12px;direction:rtl';
  const btn = 'display:block;width:100%;margin:12px 0;padding:16px;border:1px solid #c9a24b;border-radius:10px;background:#0b3b3c;color:#f3d98b;font-size:19px';
  box.innerHTML = '<button style="' + btn + '">✕ رجوع</button><h2 style="text-align:center">كيفية الصلاة</h2>' +
    '<p style="text-align:center;line-height:1.9">قبلها: الوضوء، وطهارة الثوب والمكان، وستر العورة، ودخول الوقت.<br>الصبح 2 · الظهر 4 · العصر 4 · المغرب 3 · العشاء 4</p>' +
    steps.map(([t, f, x, src]) => '<div style="background:#0b3b3c;border-radius:12px;padding:12px;margin:10px 0"><h3 style="color:#f3d98b">' + t + '</h3>' + fig(f) + '<p style="line-height:2">' + x + '</p><p style="font-size:13px;opacity:.75">📚 المصدر: ' + src + '</p></div>').join('') +
    '<p style="line-height:1.9">في الصبح يُستحب القنوت سرًّا في الركعة الثانية قبل الركوع. للتفاصيل: الرسالة لابن أبي زيد القيرواني ومختصر الأخضري، واسأل إمام مسجدك.</p>';
  box.querySelector('button').onclick = () => history.back();
  addEventListener('popstate', () => box.style.display = 'none');
  const open = document.createElement('button');
  open.type = 'button'; open.style.cssText = btn; open.textContent = '🕌 كيفية الصلاة بالرسومات';
  open.onclick = () => { box.style.display = 'block'; box.scrollTop = 0; history.pushState({ salat: 1 }, ''); };
  const adhan = document.getElementById('adTest')?.closest('.card');
  if (adhan) adhan.before(open); else document.getElementById('prayer')?.append(open);
  box.classList.add('noor-ov');
  document.body.append(box);
})();
