import {tr} from "./locale.js";
// Opt-in audio mesh. Only the PeerJS IDs supplied for this match may call.
export function voiceChat(peer, ids, button, notify) {
  let stream = null,
    closed = false;
  const calls = new Map();
  const allowed = new Set(
    ids.filter(
      (id) => typeof id === "string" && /^wahaj-ii-4-(guest-)?[A-Z2-9]{8}$/.test(id) && id !== peer.id,
    ),
  );
  function stop() {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    for (const c of [...calls.values()]) c.close();
    calls.clear();
    button.textContent = "🎙";
    button.setAttribute("aria-pressed", "false");
  }
  function wire(call) {
    const audio = document.createElement("audio");
    audio.autoplay = true;
    audio.setAttribute("playsinline", "");
    calls.set(call.peer, call);
    call.on("stream", (remote) => {
      audio.srcObject = remote;
      audio.play().catch(() => {
        notify(tr("المس الشاشة لتشغيل الصوت"));
        document.addEventListener("pointerdown", () => audio.play().catch(() => {}), { once: true });
      });
    });
    const finish = () => {
      audio.pause();
      audio.srcObject = null;
      if (calls.get(call.peer) === call) calls.delete(call.peer);
    };
    call.on("close", finish);
    call.on("error", finish);
  }
  peer.on("call", (call) => {
    if (!stream || !allowed.has(call.peer) || closed) return call.close();
    const old = calls.get(call.peer);
    if (old && old.open) return call.close();
    if (old) old.close();
    wire(call);
    call.answer(stream);
  });
  button.hidden = false;
  button.onclick = async () => {
    if (stream) return stop();
    if (
      !confirm(tr("تشغيل الميكروفون ومشاركة صوتك مع لاعبي الغرفة؟ شغّله مع من تثق بهم فقط. اضغط مجددًا لإيقافه."))
    )
      return;
    button.disabled = true;
    try {
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      if (closed || document.hidden) {
        mic.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = mic;
      button.textContent = "🎙●";
      button.setAttribute("aria-pressed", "true");
      for (const id of allowed) wire(peer.call(id, stream));
      notify(tr("الميكروفون يعمل · يحتاج رفاقك لتشغيله أيضًا"));
    } catch {
      stop();
      notify(tr("تعذّر تشغيل الميكروفون. تحقّق من الإذن"));
    } finally {
      button.disabled = false;
    }
  };
  const background = () => {
    if (document.hidden) stop();
  };
  document.addEventListener("visibilitychange", background);
  return () => {
    closed = true;
    stop();
    document.removeEventListener("visibilitychange", background);
    button.hidden = true;
    button.onclick = null;
  };
}
