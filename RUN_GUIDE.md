# تشغيل وهج محلياً
استخدم Node 22.13 أو أحدث. الاعتماد ws مثبت محلياً في مجلد العمل. في نسخة جديدة استخدم npm ci --ignore-scripts. لا تحتاج حزمة بناء للواجهة.
```powershell
$env:HOST="127.0.0.1"
$env:PORT="3140"
node lan.cjs
```
افتح http://127.0.0.1:3140/ . إن كان الخادم يعمل بالفعل افتح الرابط مباشرة. للتشغيل على شبكة موثوقة من نافذة جديدة بلا HOST أو PORT شغّل node lan.cjs واستخدم عنوان الشبكة الظاهر مع بقية الأجهزة. راجع MULTIPLAYER.md لتعليمات الغرفة. لا يوجد نشر خارجي.
اختر فئة ثم «ابدأ القتال». اضغط C أو زر المنظور أعلى الشاشة. اسحب على مساحة الرسم بعيداً عن العصا والأزرار. افتح الإعدادات ثم الكاميرا لتعديل المسافة حتى مع القفل. زر ع / EN يغيّر لغة لوحة الكاميرا. تبدأ ساحة التدريب بعرض المجسم، تحرّك أو هاجم للدخول إلى الساحة. استخدم WASD وJ وK وE وQ.
للتشخيص المحلي افتح /?debug=1&camera=1 . للتوافق مع بعض تعريفات الرسم استخدم /?safe=1 .
## Tests on this workstation
```powershell
$env:NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
node tests/simulation.mjs
node tests/cache.mjs
node tests/arena.mjs
node tests/coop-simulation.cjs
node tests/mobile.cjs
node tests/practice.cjs
node tests/camera.cjs
$env:CAPTURES="evidence/arenas"
node tests/arena-browser.cjs
$env:CAPTURES="evidence/coop"
node tests/coop.cjs 4
node tests/endurance.cjs 1800
node tests/benchmark.cjs after
```
The benchmark expects the local server on 3140. Other browser suites start ephemeral servers or intercept requests locally. Store captures in new directories if you need to preserve earlier runs.
## Extra suites
With npm available, npm test runs the CPU suites sequentially. Browser scripts use Playwright supplied separately. The equivalent standalone commands include node tests/director.mjs, node tests/formations.cjs, node tests/realms.cjs and node tests/coop-latency.cjs. For repeatable stage selection, open /?debug=1&seed=2026 and start a solo run. In the developer console, __WAHAJ.previewStage(6) selects the first late realm in this fixture. Use a separate browser profile because debug gameplay can change local records.
