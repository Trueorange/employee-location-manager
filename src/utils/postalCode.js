/**
 * Utility functions for handling Canadian postal codes
 */

/**
 * Validates if a postal code follows the Canadian postal code format
 * @param {string} code - The postal code to validate
 * @returns {boolean} True if valid Canadian postal code format
 */
export function isValidCanadianPostalCode(code) {
  return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(
    code.trim()
  );
}

/**
 * Extracts a postal code from an address string
 * @param {string} address - The address string to extract postal code from
 * @returns {string|null} The extracted postal code or null if not found
 */
export function extractPostalCode(address) {
  const match = address.match(
    /[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d/i
  );
  return match ? match[0].replace(/ /g, "").toUpperCase() : null;
}
