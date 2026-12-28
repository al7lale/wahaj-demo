// Run the vendored PeerJS transport on a local signal server using native WebRTC.
// No public ICE servers or browser accounts are used during this check.
const assert = require("node:assert/strict");
const { PeerServer } = require("peer");
global.window = global;
global.location = { protocol: "http:", hostname: "127.0.0.1" };
const rtc = require("@roamhq/wrtc");
for (const key of ["RTCPeerConnection", "RTCIceCandidate", "RTCSessionDescription", "RTCRtpTransceiver"])
  global[key] = rtc[key];
global.WebSocket = require("ws");
const once = (src, event) =>
  new Promise((resolve, reject) => {
    src.on(event, resolve);
    src.on("error", reject);
  });
setTimeout(() => {
  console.error("WebRTC test timed out");
  process.exit(1);
}, 20000);
(async () => {
  await import("../assets/peerjs.min.js");
  const server = await new Promise((resolve) =>
    PeerServer({ host: "127.0.0.1", port: 0, path: "/" }, resolve),
  );
  const opts = {
    host: "127.0.0.1",
    port: server.address().port,
    path: "/",
    secure: false,
    config: { iceServers: [] },
  };
  const peers = ["ABCDEFGH", "guest-ABCD2345", "guest-ABCD6789", "guest-HJKL2345"].map(
    (id) => new Peer("wahaj-ii-4-" + id, opts),
  );
  await Promise.all(peers.map((p) => once(p, "open")));
  const [host, ...guests] = peers;
  for (const [i, guest] of guests.entries()) {
    const job = ["ninja", "heavy", "lancer"][i];
    const incoming = once(host, "connection");
    const link = guest.connect(host.id, { serialization: "json", reliable: true, metadata: { job } });
    const open = once(link, "open");
    const remote = await incoming;
    await Promise.all([open, once(remote, "open")]);
    assert.equal(remote.metadata.job, job);
    const keys = { type: "input", keys: { x: 1, light: true } };
    const input = once(remote, "data");
    link.send(keys);
    assert.deepEqual(await input, keys);
    const received = once(link, "data");
    const frame = { type: "frame", players: [{ hp: 132 }, { hp: 99 }], wave: 2 };
    remote.send(frame);
    assert.deepEqual(await received, frame);
    console.log("WebRTC two-way JSON passed for", job);
  }
  peers.forEach((peer) => peer.destroy());
  server.close();
})().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
