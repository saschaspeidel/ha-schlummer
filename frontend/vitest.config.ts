/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { defineConfig } from "vitest/config";

export default defineConfig({
  define: { CARD_VERSION: JSON.stringify("test") },
  test: { environment: "happy-dom" },
});
