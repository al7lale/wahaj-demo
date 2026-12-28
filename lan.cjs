// Optional local distributor and room relay. Only the game's public files are served.
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { join, extname } = require("node:path");
const { networkInterfaces } = require("node:os");
const { WebSocketServer } = require("ws");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json",
};
function localServer(options) {
  const coop = require("./coop-server.cjs").hub(options);
  const clients = new Map();
  const http = createServer(async (req, res) => {
    const path = req.url.split("?")[0] || "/",
      file = path === "/" ? "/index.html" : path;
    const contentType = mime[extname(file)];
    if (
      !contentType ||
      !/^\/(?:(?:assets|icons|models)\/[a-zA-Z0-9._-]+|index\.html|manifest\.webmanifest|sw\.js)$/.test(file)
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    try {
      let body = await readFile(join(__dirname, file));
      if (file === "/index.html")
        body = body.toString().replace("<head>", '<head><meta name="wahaj-lan" content="1">');
      res.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-cache" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  const ws = new WebSocketServer({
    server: http,
    path: "/team",
    maxPayload: 65536,
    verifyClient: ({ origin, req }) => origin === "http://" + req.headers.host,
  });
  ws.on("connection", (c) => {
    c.on("error", () => c.terminate());
    c.peers = new Set();
    const send = (peer, message) => {
      if (peer.readyState === 1 && peer.bufferedAmount < 262144) peer.send(JSON.stringify(message));
    };
    c.on("close", () => {
      clients.delete(c.id);
      for (const peer of c.peers) {
        peer.peers.delete(c);
        send(peer, { from: c.id, leave: true });
      }
    });
    c.on("message", (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return c.close();
      }
      if (!msg || typeof msg !== "object") return c.close();
      if (!c.id && (msg.coop || c.coop)) {
        c.coop = true;
        return coop(c, msg, raw.length);
      }
      if (!c.id) {
        if (
          typeof msg.id !== "string" ||
          !/^wahaj-ii-4-(guest-)?[A-Z2-9]{8}$/.test(msg.id) ||
          clients.has(msg.id)
        )
          return c.close();
        c.id = msg.id;
        c.host = !c.id.includes("guest-");
        clients.set(c.id, c);
        send(c, { ready: true });
        return;
      }
      if (msg.join) {
        const host = clients.get(msg.join);
        if (
          !host?.host ||
          c.host ||
          c.peers.size ||
          host.peers.size >= 3 ||
          typeof msg.job !== "string" ||
          msg.job.length > 12
        )
          return send(c, { error: true });
        host.peers.add(c);
        c.peers.add(host);
        send(c, { from: host.id, accept: true });
        send(host, { from: c.id, join: true, job: msg.job });
        return;
      }
      const peer = clients.get(msg.to);
      if (!c.peers.has(peer)) return;
      if (msg.leave) {
        peer.peers.delete(c);
        c.peers.delete(peer);
        send(peer, { from: c.id, leave: true });
        return;
      }
      if (c.host || msg.data?.type === "input") send(peer, { from: c.id, data: msg.data });
    });
  });
  return http;
}
module.exports = localServer;
if (require.main === module) {
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((i) => i.family === "IPv4" && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address));
  const address = process.env.HOST || ips[0]?.address || "127.0.0.1";
  const port = Number(process.env.PORT || 3000);
  const server = localServer();
  server.listen(port, address, () =>
    console.log("وهج · افتحوا هذا الرابط على نفس الشبكة\nhttp://" + address + ":" + port + "/\nCtrl+C لإيقاف الغرفة"),
  );
}
