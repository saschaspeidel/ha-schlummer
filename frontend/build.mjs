/**
 * Bundles the card and all its dependencies into one file.
 *
 * The result is committed, because the Marketplace installs the repository as it
 * is and never builds anything.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { copyFile, readFile } from "node:fs/promises";
import { build } from "esbuild";

const { version } = JSON.parse(await readFile("package.json", "utf8"));

await build({
  entryPoints: ["src/card.ts"],
  outfile: "../custom_components/schlummer/www/schlummer-card.js",
  bundle: true,
  format: "esm",
  target: "es2023",
  define: { CARD_VERSION: JSON.stringify(version) },
  minify: true,
  // Keeps the license texts of the bundled libraries in the file
  legalComments: "inline",
  banner: {
    js: "/*! Schlummer card. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */",
  },
});

// Its license requires the full text next to every copy
await copyFile("node_modules/lit/LICENSE", "../custom_components/schlummer/www/LICENSE-lit.txt");
