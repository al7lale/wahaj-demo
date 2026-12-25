// Stop hook: run the unit suite. Exit 2 tells Claude Code the turn is not done.
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..", "..");
const result = spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", ["test"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
  timeout: 110000,
  env: process.env,
});

if (result.error || result.status !== 0) {
  console.error("Stop hook: npm test failed. Fix the failures before finishing.");
  process.exit(2);
}
process.exit(0);
