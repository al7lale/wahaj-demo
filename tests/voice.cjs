const { chromium } = require("playwright"),
  { PeerServer } = require("peer"),
  local = require("../lan.cjs")();
(async () => {
  const signal = await new Promise((r) => PeerServer({ host: "127.0.0.1", port: 0, path: "/" }, r));
  await new Promise((r) => local.listen(0, "127.0.0.1", r));
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  try {
    const p = await b.newPage();
    p.on("dialog", (d) => d.accept());
    await p.goto("http://127.0.0.1:" + local.address().port + "/assets/voice.js");
    await p.evaluate(async (port) => {
      await import("/assets/peerjs.min.js");
      const { voiceChat } = await import("/assets/voice.js");
      const ids = ["wahaj-ii-4-ABCDEFGH", "wahaj-ii-4-guest-HGFEDCBA"];
      const peers = ids.map(
        (id) =>
          new Peer(id, { host: "127.0.0.1", secure: false, port, path: "/", config: { iceServers: [] } }),
      );
      await Promise.all(peers.map((p) => new Promise((r) => p.on("open", r))));
      const buttons = ids.map(() => document.createElement("button"));
      const playing = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        playing.push(this.srcObject);
        return play.call(this);
      };
      const stops = peers.map((p, i) => voiceChat(p, ids, buttons[i], console.log));
      await buttons[0].onclick();
      await new Promise((r) => setTimeout(r, 600));
      await buttons[1].onclick();
      for (let j = 0; j < 60 && playing.length < 2; j++) await new Promise((r) => setTimeout(r, 120));
      if (playing.length < 2 || !playing.every((s) => s.getAudioTracks().length === 1))
        throw Error("no two way audio: " + playing.length);
      stops.forEach((f) => f());
      peers.forEach((p) => p.destroy());
    }, signal.address().port);
    console.log("Opt-in PeerJS audio track received both ways");
  } finally {
    await b.close();
    signal.close();
    local.close();
  }
})().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
