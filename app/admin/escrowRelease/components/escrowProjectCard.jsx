"use client";

import React, { useState } from "react";
import AdminMilestoneReviewModal from "./AdminMilestonesSetup";

export default function EscrowProjectCard({
  title,
  contractor,
  escrowId,
  client,
  clientId,
  contractorId,
  clientEmail,
  milestoneAmount,
  transactionId,
  statusText,
  statusVariant = "pending",
  milestones = [],
}) {
  const [milestoneAppear, setMilestoneAppear] = useState(false);

  const badgeStyles = {
    pending: "bg-[#D99B38] text-white",
    approved: "bg-[#1C1C1C] text-white",
    released: "bg-[#189E0E] text-white",
  };

  const milestoneStatusStyles = {
    Completed: "bg-[#189E0E]/10 text-[#189E0E] border-[#189E0E]/30",
    "In Progress": "bg-[#D99B38]/15 text-[#B47B1E] border-[#D99B38]/30",
    Pending: "bg-gray-100 text-gray-500 border-gray-200",
    Released: "bg-gray-900 text-white border-gray-900",
  };

  return (
    <div className="w-full bg-white border border-[#DCDCDC] rounded-2xl sm:rounded-[18px] px-4 py-4 sm:px-7 sm:py-6 transition-all min-w-0">
      {/* Top Row: Project Info & Status */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        {/* Left Details */}
        <div className="space-y-1 min-w-0">
          <h2 className="text-base sm:text-[19px] font-semibold text-[#189E0E] tracking-tight break-words leading-snug">
            {title}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#9E9E9E] break-words">
            Contractor: <span className="text-[#8C8C8C]">{contractor}</span>
          </p>
          <p className="text-xs sm:text-[13px] text-[#9E9E9E] break-words">
            Client: <span className="text-[#8C8C8C]">{client}</span>
          </p>

          <div className="pt-2 sm:pt-2.5">
            <p className="text-sm sm:text-[16px] font-semibold text-[#1A1A1A] break-words">
              Total Milestones Amount:{" "}
              <span className="text-[#189E0E] font-bold">
                ${milestoneAmount}
              </span>
            </p>
          </div>
        </div>

        {/* Right Details: Transaction ID, Status Pill & Show Milestones Button */}
        <div className="flex flex-col md:items-end justify-between gap-3 sm:gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-[11px] text-[#9E9E9E] break-all sm:break-normal">
              Transaction ID: {transactionId}
            </span>
            <span
              className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-[12px] font-medium whitespace-nowrap shrink-0 ${
                badgeStyles[statusVariant] || badgeStyles.pending
              }`}
            >
              {statusText}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMilestoneAppear(true)}
            className="w-full sm:w-auto min-h-[40px] px-5 sm:px-6 py-2 rounded-full bg-[#9E9E9E] hover:bg-[#858585] text-white text-xs sm:text-[13px] font-medium transition-colors cursor-pointer self-start md:self-end"
          >
            {milestoneAppear ? "Hide Milestones" : "Show Milestones"}
          </button>
        </div>
      </div>

      {milestoneAppear && (
        <AdminMilestoneReviewModal
          milestones={milestones}
          escrowId={escrowId}
          transactionId={transactionId}
          clientEmail={clientEmail}
          clientId={clientId}
          contractorId={contractorId}
          onClose={() => setMilestoneAppear(false)}
        />
      )}
    </div>
  );
}
