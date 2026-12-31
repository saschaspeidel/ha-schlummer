/**
 * Bundles the card and the page with all their dependencies.
 *
 * What both need, and what is only needed now and then, ends up in files of its own.
 * The result is committed, because the Marketplace installs the repository as it is
 * and never builds anything.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { copyFile, readFile, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const target = "../custom_components/schlummer/www";
const { version } = JSON.parse(await readFile("package.json", "utf8"));

// The names of the shared files change with their content, so remove the old ones
for (const file of await readdir(target)) {
  if (file.endsWith(".js")) await rm(`${target}/${file}`);
}

await build({
  entryPoints: { "schlummer-card": "src/card.ts", "schlummer-page": "src/page.ts" },
  outdir: target,
  bundle: true,
  splitting: true,
  chunkNames: "[name]-[hash]",
  format: "esm",
  target: "es2023",
  define: { CARD_VERSION: JSON.stringify(version) },
  minify: true,
  // Keeps the license texts of the bundled libraries in the files
  legalComments: "inline",
  banner: {
    js: "/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */",
  },
});

// Its license requires the full text next to every copy
await copyFile("node_modules/lit/LICENSE", `${target}/LICENSE-lit.txt`);
