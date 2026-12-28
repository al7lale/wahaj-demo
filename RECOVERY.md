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

آخر نقطة تنفيذ محلية تم اختبارها a8d83e6 لختم الإنقاذ، وقبلها 9b531c7 لمعالجة الشاشة وفحص السلاح و0a6144f لاختبار اللعب الحقيقي من المتصفحات. راجع REPORT_AR.md وملفات evidence/webkit وevidence/combat. التعديلات محفوظة محليًا. لا تنشر أو ترفع الفرع.

اكتمل اختبارا التحمل، وآخرهما على 2b6cc35. تحقّق من سجله عبر node tests/report-soak.mjs evidence/soak-current.jsonl 1800 . لا تستبدل سجلي التحمل. لتكرار فحص WebKit على ويندوز استخدم إعداد المسار المبيّن في RUN_GUIDE.md. لا تشغّل عدة اختبارات رسومية بالتوازي على هذا الجهاز.

نجح اختبارا COOP_OBJECTIVE بقيمتي rescue وshelter بقواعد القتال العادية. اختبرنا استعادة الشحن الجزئي في 24351db. نجح اختبار tests/coop-routes.cjs في الجزر والمسارات من متصفحين بمواضع مضبوطة. التالي فحص المشي العادي مع ثلاثة وأربعة عملاء وانقطاع بعد الحلقة الأولى. حافظ على تحرير اللاعبين بعد ٢٨ ثانية وعلى زعيم مشترك واحد. تجربة EXTENDED_COMBAT=1 نجحت حتى الجولة الثالثة بعد أربع مناطق وزعيمين. راجع NEXT_STEPS.md قبل تعديل الأهداف. المراحل ١٧–١٩ مستمرة، وما زال اعتماد العتاد والأصول والتعريب النهائي مفتوحًا. توجد متابعة دورية مبرمجة في المحادثة نفسها، لا تكرر إنشاءها.
