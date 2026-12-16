import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * Runs `next build` for both standard standalone/Node deploys and static
 * `STATIC_EXPORT=1` exports (`output: "export"` -> `out/`).
 *
 * Next.js forbids dynamic Route Handlers (`app/api`) when `output: "export"` is
 * active, so during static exports we temporarily stash `app/api` in
 * `node_modules/.cache` and always restore it afterward. Static hosts like
 * Cloudflare Pages serve `out/` alongside `/functions/api/chat.ts`.
 */
const root = process.cwd();
const isStatic =
  process.env.STATIC_EXPORT === "1" || process.argv.includes("--static");

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const apiDir = path.join(root, "app", "api");
const cacheRoot = path.join(root, "node_modules", ".cache");
const stashDir = path.join(cacheRoot, "ayodex-api-static-stash");

let stashed = false;
let exitCode = 0;

if (isStatic && fs.existsSync(apiDir)) {
  fs.mkdirSync(cacheRoot, { recursive: true });
  if (fs.existsSync(stashDir)) {
    fs.rmSync(stashDir, { recursive: true, force: true });
  }
  fs.renameSync(apiDir, stashDir);
  stashed = true;
}

try {
  const result = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "production",
      ...(isStatic ? { STATIC_EXPORT: "1" } : {}),
    },
  });

  exitCode = result.status ?? 1;
} finally {
  if (stashed && fs.existsSync(stashDir) && !fs.existsSync(apiDir)) {
    fs.renameSync(stashDir, apiDir);
  }
}

if (exitCode !== 0) {
  process.exit(exitCode);
}
