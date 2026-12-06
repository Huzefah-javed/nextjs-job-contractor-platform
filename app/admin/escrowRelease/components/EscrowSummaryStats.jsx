import React from "react";

export default function EscrowSummaryStats({ stats }) {
  return (
    <section className="grid grid-cols-3 grid-rows-1 gap-6 pb-6">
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
<<<<<<< HEAD
                ? stats.platformFeesCollected
=======
                ? "$" + stats.platformFeesCollected
>>>>>>> 10f639f (Build basic rag)
                : "";

        return (
          <div
            key={idx}
            className="bg-white rounded-[16px] py-5 px-6 text-center shadow-[0_2px_12px_rgba(0,0,0,0.05)] border border-[#F2F2F2]"
          >
            <p className="text-[12px] text-[#7A7A7A] font-medium mb-1.5">
              {label}
            </p>
            <p className="text-[15px] font-bold text-[#1E1E1E]">{value}</p>
          </div>
        );
      })}
    </section>
  );
}
