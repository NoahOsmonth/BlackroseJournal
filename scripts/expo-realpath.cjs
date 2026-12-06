const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const realRoot = fs.realpathSync(process.cwd());
const expoCli = path.join(realRoot, "node_modules", "expo", "bin", "cli");
const args = process.argv.slice(2);

const child = spawn(process.execPath, [expoCli, ...args], {
  cwd: realRoot,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
