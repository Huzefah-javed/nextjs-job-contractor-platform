import React from "react";

export default function EscrowSummaryStats({ stats }) {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 md:gap-6 pb-4 sm:pb-6">
      {[1, 2, 3].map((stat, idx) => {
        let label =
          stat === 1
            ? "pending Release Requests"
            : stat === 2
              ? "total Funds In Escrow"
              : stat === 3
                ? "platform Fees Collected"
                : "";

        let value =
          stat === 1
            ? stats.pendingReleaseRequests
            : stat === 2
              ? "$" + stats.totalFundsInEscrow
              : stat === 3
                ? "$" + stats.platformFeesCollected
                : "";

        return (
          <div
            key={idx}
            className="min-w-0 bg-white rounded-2xl sm:rounded-[16px] py-4 px-4 sm:py-5 sm:px-6 text-center shadow-[0_2px_12px_rgba(0,0,0,0.05)] border border-[#F2F2F2]"
          >
            <p className="text-[11px] sm:text-[12px] text-[#7A7A7A] font-medium mb-1.5 break-words leading-snug">
              {label}
            </p>
            <p className="text-sm sm:text-[15px] font-bold text-[#1E1E1E] break-words">
              {value}
            </p>
          </div>
        );
      })}
    </section>
  );
}
