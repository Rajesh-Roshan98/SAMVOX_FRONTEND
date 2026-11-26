/**
 * Tailwind CSS Class Name Merger
 * Combines conditional class logic (clsx) with intelligent Tailwind utility deduplication (tailwind-merge).
 */

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges and deduplicates Tailwind CSS class names safely.
 * @param {...(string|undefined|null|false|Object|Array)} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default cn;