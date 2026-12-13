/** Amounts are integer paisas. Format as "Rs. 1,250" (drops .00). */
export function formatPKR(paisas: number): string {
  const rupees = paisas / 100;
  const hasFraction = paisas % 100 !== 0;
  return "Rs. " + rupees.toLocaleString("en-PK", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
}
