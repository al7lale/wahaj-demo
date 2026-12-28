import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { extname } from "node:path";
const dest = process.argv[2];
const types = {
  html: "text/html;charset=utf-8",
  js: "application/javascript",
  woff2: "font/woff2",
  woff: "font/woff",
  css: "text/css",
  glb: "model/gltf-binary",
  webp: "image/webp",
  webmanifest: "application/manifest+json",
  svg: "image/svg+xml",
  png: "image/png",
  mp3: "audio/mpeg",
  txt: "text/plain",
};
const files = {};
for (const [, path] of readFileSync("sw.js", "utf8")
  .split("self.addEventListener")[0]
  .matchAll(/"\.\/([^"]+)"/g)) {
  const type = types[extname(path).slice(1)];
  if (!type) throw Error(path);
  files["/" + path] = [type, readFileSync(path, "base64")];
}
files["/sw.js"] = [types.js, readFileSync("sw.js", "base64")];
files["/assets/peerjs-LICENSE.txt"] = [types.txt, readFileSync("assets/peerjs-LICENSE.txt", "base64")];
for (const dir of ["server", "drizzle", ".openai"]) mkdirSync(dest + "/" + dir, { recursive: true });
copyFileSync("drizzle/0000_ranks.sql", dest + "/drizzle/0000_ranks.sql");
copyFileSync(dest + "/../.openai/hosting.json", dest + "/.openai/hosting.json");
writeFileSync(
  dest + "/server/index.js",
  readFileSync("worker/index.js", "utf8") + "\nconst files=" + JSON.stringify(files) + ";\n",
);
