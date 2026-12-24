// Choose the language before loading modules with localized class and item tables.
const dialog = document.getElementById("language-welcome");
const skipKey = "wahaj-hide-language";
const choice = "wahaj-language";
const params = new URL(location.href).searchParams;
if(params.has("languageChange")){
  const clean=new URL(location.href);
  clean.searchParams.delete("lang");clean.searchParams.delete("languageChange");
  try{history.replaceState(null,"",clean)}catch{}
}
const valid = value => value === "ar" || value === "en";
const read = key => {try{return localStorage.getItem(key)}catch{return null}};
const write = (key,value) => {try{localStorage.setItem(key,value)}catch{}};
const hidden = document.getElementById("skip-language");
const saved = read(choice);
// Older releases wrote "0" even when the player never chose to be prompted.
hidden.checked = read(skipKey) !== "ask";
document.getElementById("language-hide").checked=hidden.checked;
hidden.onchange = () => write(skipKey, hidden.checked ? "1" : "ask");

function launch(lang) {
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="en"?"ltr":"rtl";
  document.documentElement.dataset.startLanguage=lang;
  hidden.parentElement.querySelector("span").textContent=lang==="en"?"Hide language on startup":"إخفاء اختيار اللغة عند الدخول";
  dialog.remove();
  import("./game.js").catch(error=>{
    console.error(error);
    const failure=document.getElementById("nowebgl");
    failure.textContent=lang==="en"?"Game could not load. Check the connection and reload.":"تعذّر تحميل اللعبة. تحقق من الاتصال ثم أعد التحميل.";
    failure.classList.add("on");
  });
}
if (valid(params.get("lang")) || (valid(saved)&&hidden.checked) || params.has("debug")) {
  launch(valid(params.get("lang")) ? params.get("lang") : saved==="en"?"en":"ar");
} else {
  const buttons=dialog.querySelectorAll("button[data-language]");
  for(const button of buttons) {
    const lang = button.dataset.language;
    button.setAttribute("aria-pressed",String(lang===saved));
    button.onclick=()=>{
      write(choice,lang);
      hidden.checked=document.getElementById("language-hide").checked;
      hidden.onchange();
      dialog.close();
      launch(lang);
    };
  }
  dialog.oncancel=event=>event.preventDefault();
  dialog.showModal();
  if(saved==="en")buttons[1].focus();
}
