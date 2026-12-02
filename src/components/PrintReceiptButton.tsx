"use client";

import { Printer } from "lucide-react";

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#0F2942]/20 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#0F2942] transition-colors hover:bg-[#F4F6F8] print:hidden"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Print Receipt</span>
    </button>
  );
}
