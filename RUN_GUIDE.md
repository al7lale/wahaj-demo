# تشغيل وهج محلياً
على ويندوز شغّل Play-Wahaj.cmd من مجلد اللعبة ثم افتح الرابط أدناه. إذا كان الخادم يعمل فافتح الرابط مباشرة.

للتشغيل اليدوي استخدم Node 22.13 أو أحدث. الاعتماد ws مثبت محلياً في مجلد العمل. في نسخة جديدة استخدم npm ci --ignore-scripts. لا تحتاج حزمة بناء للواجهة.
```powershell
$env:HOST="127.0.0.1"
$env:PORT="3141"
node lan.cjs
```
افتح http://127.0.0.1:3141/ . إن كان الخادم يعمل بالفعل افتح الرابط مباشرة. للتشغيل على شبكة موثوقة من نافذة جديدة بلا HOST أو PORT شغّل node lan.cjs واستخدم عنوان الشبكة الظاهر مع بقية الأجهزة. راجع MULTIPLAYER.md لتعليمات الغرفة. لا يوجد نشر خارجي.
اختر فئة ثم «ابدأ القتال». اضغط C أو زر المنظور أعلى الشاشة. اسحب على مساحة الرسم بعيداً عن العصا والأزرار. افتح الإعدادات ثم الكاميرا لتعديل المسافة حتى مع القفل. اختر اللغة من إعدادات الرحلة في القائمة الرئيسية. في وضع اللمس افتح الإيقاف ثم «توزيع الأزرار» واسحب الزر واحفظه. لكل اتجاه شاشة ولكل يد توزيع مستقل. يمنع المحرر وضع الأزرار فوق بعضها أو فوق العصا. تبدأ ساحة التدريب بعرض المجسم، تحرّك أو هاجم للدخول إلى الساحة. استخدم WASD وJ وK وE وQ.
للتشخيص المحلي افتح /?debug=1&camera=1 . للتوافق مع بعض تعريفات الرسم استخدم /?safe=1 .
## Tests on this workstation
```powershell
$env:NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
node tests/simulation.mjs
node tests/cache.mjs
node tests/arena.mjs
node tests/hazards.mjs
node tests/hazards.cjs
node tests/coop-simulation.cjs
node tests/mobile.cjs
node tests/language.cjs
node tests/practice.cjs
node tests/camera.cjs
$env:CAPTURES="evidence/arenas"
node tests/arena-browser.cjs
$env:CAPTURES="evidence/coop"
node tests/coop.cjs 4
node tests/coop-latency.cjs
$env:CAPTURES="evidence/objectives"
node tests/objectives.cjs
node tests/endurance.cjs 1800
node tests/benchmark.cjs repro
```
The benchmark expects the local server on 3141. Other browser suites start ephemeral servers or intercept requests locally. Store captures in new directories if you need to preserve earlier runs.
## Extra suites
With npm available, npm test runs the CPU suites sequentially. Browser scripts use Playwright supplied separately. The equivalent standalone commands include node tests/director.mjs, node tests/formations.cjs, node tests/realms.cjs and node tests/coop-latency.cjs. For repeatable stage selection, open /?debug=1&seed=2026 and start a solo run. In the developer console, __WAHAJ.previewStage(6) selects the first late realm in this fixture. Use a separate browser profile because debug gameplay can change local records.
## تشغيل الاختبارات الإضافية
غيّر مفاتيح الهجوم والمهارة والتفادي والقاضية الأولى والمنظور من الإعدادات ضمن «التحكم». يظل Space للهجوم وShift للتفادي. لتجربة الجولة الأولى بمدخلات لوحة المفاتيح الآلية من أربعة متصفحات مستقلة استخدم node tests/coop-combat.cjs . اختبارات المتصفحات تستخدم خوادم مؤقتة محلية باستثناء قياس الأداء.

## اختبارات الشاشة والتحمّل

في PowerShell بعد تحديد NODE_PATH وCHROMIUM_PATH حسب المثال السابق، شغّل الاختبارات الرسومية واحدًا تلو الآخر. اختبار WebKit يستخدم نسخة ويندوز الموجودة في مسار المستخدم. غيّر مجلد اللقطات بين التجارب للاحتفاظ بالمقارنة.

~~~powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$env:LOCALAPPDATA/wahaj-playwright"
$env:CAPTURES="evidence/webkit-repeat"
node tests/webkit.cjs
$env:CAPTURES="evidence/journey-repeat"
node tests/journey.cjs
$env:CAPTURES="evidence/hazards-repeat"
node tests/hazards.cjs
node tests/report-soak.mjs evidence/soak-current.jsonl 1800
~~~

الاختبار الأخير يحلّل سجلًا موجودًا. لتسجيل جلسة جديدة استخدم node tests/endurance.cjs 1800 مع توجيه المخرجات إلى ملف جديد بترميز UTF-8.
