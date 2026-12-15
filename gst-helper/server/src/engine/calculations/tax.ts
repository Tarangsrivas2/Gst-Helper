import { Decimal, r2, ZERO } from "../../utils/money.js";

export interface TaxSplit { iamt: Decimal; camt: Decimal; samt: Decimal }

/** Tax for a net taxable value. Intra-state: CGST = round(t/2), SGST = t - CGST (so halves always sum to t). Inter-state: all IGST. */
export function groupTax(txval: Decimal, rate: Decimal, intra: boolean): TaxSplit {
  const tax = r2(txval.times(rate).div(100));
  if (!intra) return { iamt: tax, camt: ZERO, samt: ZERO };
  const camt = r2(tax.div(2));
  return { iamt: ZERO, camt, samt: tax.minus(camt) };
}
