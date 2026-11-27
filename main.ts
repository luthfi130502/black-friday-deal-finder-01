// DealHound's hand-in program (Node 22, standard library only). The site is
// this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its deals held in its own
// files, so nothing it runs, styles or shows loads over the network, and each
// deal links out to its store. This program hands the site in: it copies app/
// and screenshots/ from beside this file into the output directory and writes
// dossier.json there, the summary the judge reads (the screenshots, the first
// load's files and bytes, and the source), with the vendored make.fun library.
// Leave vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start clean so a stale file from an earlier run can never ride along.
// Clear only the directory's CONTENTS: the grader runs with a read-only
// parent, so removing the output directory itself fails with EACCES.
mkdirSync(out, { recursive: true });
for (const child of readdirSync(out)) {
  rmSync(join(out, child), { recursive: true, force: true });
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`DealHound packaged into ${out}`);
