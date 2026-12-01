import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";

/** @type {import('node:child_process').ChildProcess[]} */
const children = [];
let shuttingDown = false;

function run(name, args, cwd) {
  const child = isWin
    ? spawn("cmd.exe", ["/d", "/c", "npm", ...args], {
      cwd,
      stdio: "inherit",
      env: process.env,
    })
    : spawn("npm", args, {
      cwd,
      stdio: "inherit",
      env: process.env,
    });

  children.push(child);

  child.on("exit", (code, signal) => {
    if (shuttingDown || signal) return;
    if (code && code !== 0) {
      console.error(`\n[${name}] exited with code ${code}`);
      shutdown(code);
    }
  });

  return child;
}

function killTree(child) {
  if (!child.pid || child.killed) return;
  if (isWin) {
    try {
      execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } catch {
      // Child already exited.
    }
    return;
  }
  child.kill("SIGTERM");
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    killTree(child);
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
if (isWin) {
  process.on("SIGBREAK", () => shutdown(0));
}

console.log("Starting backend (API) and frontend (Vite)...\n");

run("backend", ["run", "dev"], path.join(root, "backend"));
run("frontend", ["run", "dev:web"], root);
