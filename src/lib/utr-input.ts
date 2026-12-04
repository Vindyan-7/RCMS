export const UTR_DIGIT_LENGTH = 12;

/**
 * Normalizes typed UTR input: keeps numeric digits only, capped at 12 digits.
 */
export function sanitizeTypedUtr(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, UTR_DIGIT_LENGTH);
}

/**
 * Smart paste handler for 12-digit UPI UTR inputs:
 * - Strips non-digits (so copying "UTR: 4321 9876 5432" extracts "432198765432").
 * - If the clipboard contains a full 12-digit (or longer) UTR, cleanly REPLACES
 *   the field with the pasted 12-digit UTR so previously mistyped digits never
 *   cause the end of the real UTR to get cut off.
 */
export function resolveUtrPaste(
  currentValue: string,
  pastedText: string,
  selectionStart?: number | null,
  selectionEnd?: number | null
): string {
  const pastedDigits = pastedText.replace(/\D/g, "");
  if (!pastedDigits) {
    return sanitizeTypedUtr(currentValue);
  }

  // Full 12-digit UTR pasted -> always replace cleanly so it is never truncated
  if (pastedDigits.length >= UTR_DIGIT_LENGTH) {
    return pastedDigits.slice(0, UTR_DIGIT_LENGTH);
  }

  const start = typeof selectionStart === "number" ? selectionStart : currentValue.length;
  const end = typeof selectionEnd === "number" ? selectionEnd : currentValue.length;
  const merged =
    currentValue.slice(0, start) + pastedDigits + currentValue.slice(end);

  return sanitizeTypedUtr(merged);
}
