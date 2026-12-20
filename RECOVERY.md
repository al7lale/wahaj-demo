# استئناف وهج

المجلد C:\Users\User\OneDrive\المستندات\ChatGPT\whaj 2

الفرع المحلي wahaj-v2-production-upgrade مبني على origin/wahaj-v2 عند b4d1059 من al7lale/wahaj-demo. وسم البداية upgrade-baseline-b4d1059. لا تلمس main ولا تنشر ولا ترفع ملفات خاصة أو تستهلك أرصدة.

ابدأ بفحص git status -sb وgit log -6 --oneline وgit branch -vv. احفظ تغييرات المستخدم. اقرأ PROGRESS.md وTEST_REPORT.md وKNOWN_ISSUES.md وNEXT_STEPS.md وMULTIPLAYER.md. ابحث عن آخر تثبيت موثق في السجل. مرجع المقارنة قبل مهلة الرسم هو bc709b5 وقبل تحسين الدقة daeacb1.

لا توجد خطوة تجميع للواجهة. اعتماد ws موجود محليًا. في PowerShell من مجلد المشروع استخدم ما يلي عند غياب خادم محلي محدث.

~~~powershell
$env:HOST="127.0.0.1"
$env:PORT="3141"
node lan.cjs
~~~

للعب افتح http://127.0.0.1:3141/ . هذا الخادم نفسه يدعم الغرف الخاصة. راجع RUN_GUIDE.md. عند تعديل ملفات الخادم أعد تشغيل نسخة التطوير التي أنشأتها فقط بعد التأكد من عدم وجود لاعبين متصلين. يتوقف الخادم عند انتهاء عملية Node. ملف Play-Wahaj.cmd خيار تشغيل يدوي على ويندوز.

~~~powershell
$env:NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$env:CHROMIUM_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe"
node --test --test-concurrency=1 tests/simulation.mjs tests/cache.mjs tests/director.mjs tests/arena.mjs tests/hazards.mjs tests/formations.cjs tests/coop-simulation.cjs
node tests/language.cjs
node tests/camera.cjs
node tests/coop-combat.cjs
node tests/coop.cjs 4
node tests/coop-latency.cjs
~~~

العمل التالي في المرحلة ١٨ هو توسيع tests/endurance.cjs ثم إعادة اختبار التحمل لنسخة التطوير الحالية على حدة عبر node tests/endurance.cjs 1800 مع حفظ مخرجات جديدة. لا تشغّل عدة اختبارات رسومية بالتوازي. احتفظ بملف evidence/soak-initial.jsonl. راجع بقية الأعمال في NEXT_STEPS.md واستمر عبر نفس المحادثة دون تكرار مهمة المتابعة.
إذا انقطعت الجلسة فتحقق أولاً من حالة اختبارات التحمل وملفي soak-current.log وsoak-errors.log أو evidence/soak-current.jsonl. تجنّب تشغيل اختبار آخر بالتزامن. استخدم node tests/report-soak.mjs evidence/soak-current.jsonl 1800 للتحقق من المدة.
