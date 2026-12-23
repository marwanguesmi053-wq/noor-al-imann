set -e
mkdir -p www/mushaf
cp index.html native.js mushaf.js extra.js salat.js www/

# المصحف: من الـPDF (الصفحات 4 إلى 607) إلى صور
gh release download --pattern '*.pdf' --output mushaf.pdf
pdftoppm -jpeg -jpegopt quality=65 -scale-to-x 800 -scale-to-y -1 -f 4 -l 607 mushaf.pdf tmp
i=1; for f in $(ls tmp-*.jpg | sort); do mv $f www/mushaf/page$i.jpg; i=$((i+1)); done

# نص القرآن (حفص): 604 صفحة داخل التطبيق
mkdir -p www/quran www/fonts
for n in $(seq 1 604); do
  curl -fsSL --retry 6 --retry-all-errors --retry-delay 5 "https://api.alquran.cloud/v1/page/$n/quran-uthmani" -o www/quran/$n.json
  sleep 0.3
done
F=$(find /usr/share/fonts -iname 'amiri-regular.*' | head -1)
if [ -n "$F" ]; then cp "$F" www/fonts/amiri.ttf; fi

# فهرس السور للبحث
python3 - <<'PY'
import json
seen={}
for n in range(1,605):
    for a in json.load(open('www/quran/%d.json'%n,encoding='utf-8'))['data']['ayahs']:
        seen.setdefault(a['surah']['name'],n)
open('www/suras.js','w',encoding='utf-8').write('window.SURAS='+json.dumps(list(seen.items()),ensure_ascii=False))
PY

cat > patch.py <<'PY'
import re
p='www/index.html'; s=open(p,encoding='utf-8').read()
s=s.replace("'a9'","'a1'")
s,b=re.subn(r"im\.src='https://upload\.wikimedia[^;]*;", "im.src='mushaf/page'+n+'.jpg';", s)
s,c=re.subn(r"'https://api\.alquran\.cloud/v1/page/'\+n\+'/quran-uthmani'", "'quran/'+n+'.json'", s)
assert b and c, 'patch failed'
s=s.replace('</head>', "<style>@font-face{font-family:'Amiri';src:url('fonts/amiri.ttf')}</style></head>", 1) if '</head>' in s else "<style>@font-face{font-family:'Amiri';src:url('fonts/amiri.ttf')}</style>"+s
i=s.rfind('</body>'); s=s[:i]+'<script src="suras.js"></script><script src="mushaf.js"></script><script src="extra.js"></script><script src="salat.js"></script><script src="native.js"></script>'+s[i:]
open(p,'w',encoding='utf-8').write(s)
PY
python3 patch.py

npm init -y
npm i @capacitor/core@8 @capacitor/android@8 @capacitor/local-notifications@8 @capacitor/app@8
npm i -D @capacitor/cli@8
npx cap init "نور الإيمان" dz.nooraliman.app --web-dir www
npx cap add android

M=android/app/src/main/AndroidManifest.xml
for P in POST_NOTIFICATIONS SCHEDULE_EXACT_ALARM ACCESS_COARSE_LOCATION ACCESS_FINE_LOCATION; do
  sed -i "s|<application|<uses-permission android:name=\"android.permission.$P\"/>\n    <application|" $M
done

R=android/app/src/main/res
# الأذانات: تحميلها من alqol.com (+ ملفاتك)
cat > adhans.py <<'PY'
import os, json, shutil, subprocess, glob, hashlib
from urllib.parse import quote
base='https://alqol.com/wp-content/uploads/2016/03/'
L=[('رياض الجزائري','317698.mp3'),
('محمد الإبراهيمي','الأذان-بصوت-الشيخ-محمد-الإبراهيمي-الجزائري.mp3'),
('إلياس آيت سي العربي','Maliki-Adhan-by-Shaykh-Ilyas-Ait-Si-al-Arabi-Algiers-Algeria-الأذان-المغاربي-الجزائري-العاصمي.mp3'),
('عبد الحكيم الجزائري','الآذان-من-قناة-الخبر-KBC-الجزائرية-بصوت-وغرافيك-رائع-بصوت-الشيخ-عبد-الحكيم-الجزائري.mp3'),
('ياسين الجزائري','الآذان-بصوت-الشيخ-ياسين-الجزائري.wmv.mp3'),
('مراد دبياش','الأذان-بصوت-الشيخ-مراد-دبياش-جميل.mp3'),
('إدريس','أذان-ادريس-من-الجزائر.mp3'),
('القارئ أمين','الأذان-للشيخ-القارئ-أمين-من-مسجد-الرحمة.mp3'),
('حامد سمير (الفجر)','آذان-صلاة-الفجر-من-قلب-الجزائر.mp3'),
('عمر الجزائري','أذان-بصوت-الشيخ-عمر-الجزائري.mp3'),
('يوسف أبو عبد السميع','يوسف-أبو-عبد-السميع-الجزائري.mp3')]
R='android/app/src/main/res/raw'
os.makedirs(R, exist_ok=True)
out=[]
def add(name):
    k='a%d'%(len(out)+1); f='adhan%d.mp3'%(len(out)+1)
    out.append([k,name,f]); return f
NAMES={'b1d65021':'أبو ياسر الجزائري','0bf83c80':'رابح بن دارة الجزائري','eb081d77':'أذان الفجر - الجزائر',
 '296a21f7':'عبد الباسط عبد الصمد (القاهرة)','e1c2498d':'رياض الجزائري','2d8e0634':'محمد الإبراهيمي'}
seen=set(); got=set()
def take(path,name=None):
    h=hashlib.md5(open(path,'rb').read()).hexdigest()[:8]
    if h in seen: return
    seen.add(h)
    name=NAMES.get(h,name) or 'أذان إضافي %d'%(len(out)+1)
    got.add(name); shutil.copy(path,'www/'+add(name))
for src in sorted(glob.glob('*.mp3')):
    if src!='dl.mp3': take(src)
for name,file in L:
    if name in got: continue
    r=subprocess.run(['curl','-fsSL','--retry','4','-A','Mozilla/5.0',base+quote(file),'-o','dl.mp3'])
    if r.returncode==0: take('dl.mp3',name)
    else: print('::warning::ما تحملش أذان '+name)
assert out, 'no adhan'
for k,n,f in out: shutil.copy('www/'+f, R+'/'+f)
p='www/index.html'; s=open(p,encoding='utf-8').read()
a=s.index('const MUEZ=['); b=s.index('];',a)+2
s=s[:a]+'const MUEZ='+json.dumps(out,ensure_ascii=False)+';'+s[b:]
open(p,'w',encoding='utf-8').write(s)
PY
python3 adhans.py

if [ -f icon.png ]; then
  BG="#$(convert icon.png -format '%[hex:p{5,5}]' info: | cut -c1-6)"
  for D in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
    IFS=: read N S F <<< "$D"; I=$((F*72/100))
    convert icon.png -resize ${S}x${S} $R/mipmap-$N/ic_launcher.png
    cp $R/mipmap-$N/ic_launcher.png $R/mipmap-$N/ic_launcher_round.png
    convert icon.png -resize ${I}x${I} -background "$BG" -gravity center -extent ${F}x${F} $R/mipmap-$N/ic_launcher_foreground.png
  done
  echo "<resources><color name=\"ic_launcher_background\">$BG</color></resources>" > $R/values/ic_launcher_background.xml
fi

# نسخة HTML مستقلة
cp -r www noor-html

npx cap sync
cd android && ./gradlew assembleDebug
