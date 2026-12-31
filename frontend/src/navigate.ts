/**
 * Moves around in Home Assistant without loading everything again.
 *
 * Author: Sascha Speidel
 * Created: 2026-12-31
 * SPDX-License-Identifier: GPL-3.0-only
 */

/** Goes to another address of Home Assistant. Going back leaves the page at once. */
export function navigate(path: string, replace: boolean): void {
  if (replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
}

/** Opens the target of a link. The browser opens a new tab or window on its own. */
export function followLink(event: MouseEvent, replace: boolean): void {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  navigate((event.currentTarget as HTMLAnchorElement).pathname, replace);
}
