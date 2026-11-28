// Deal Beacon's hand-in program (Node 22, standard library only). The site
// itself is the plain static files under app/ — ES modules and CSS, no build
// step, no network loads — and this program is what turns the repository into
// the graded artifact: it copies app/ and screenshots/ next to this file
// into the output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads (screenshots, first
// load files and bytes, and the source). vendor/makefun-frontend.ts stays
// untouched: the scorer requires dossier.json to be byte for byte what its
// own copy of the library writes.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set, e.g.:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container /output is used instead. Serve the site while
// developing with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(outDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// Caps mirror the gate's own limits, so a build that passes here is shaped
// like one the scorer accepts: at most 4 screenshots of 256 KiB each, app/
// at most 993 entries and 16 MiB, and the dossier text capped at 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
