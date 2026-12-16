"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Clock, X } from "lucide-react";
import { updateMilestoneStatusAction } from "@/serverActions/updateMilestoneStatusAction";
import LoadingSpinner from "@/app/loading";

export default function ClientMilestoneReviewModal({
  milestones,
  escrowId,
  onClose,
  clientEmail,
  transactionId,
}) {
  const [loading, setLoading] = useState(false);

  async function handleMilestoneAction(
    milestoneId,
    escrowMilestoneId,
    newStatus,
  ) {
    try {
      setLoading(true);
      const res = await updateMilestoneStatusAction(
        escrowId,
        milestoneId,
        newStatus,
        clientEmail,
        transactionId,
        escrowMilestoneId,
      );
      if (res.success) {
        toast.success(res.message || "Milestone status updated.");
      } else {
        toast.error(res.message || "Failed to update milestone status.");
      }
    } catch (error) {
      toast.error(error?.message || "Error updating milestone status.");
    } finally {
      setLoading(false);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="bg-white border border-gray-200 rounded-2xl sm:rounded-[24px] shadow-xl w-full max-w-5xl relative flex flex-col max-h-[92vh] sm:max-h-[90vh] overflow-hidden">
        {loading && <LoadingSpinner />}
        <div className="flex items-start sm:items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6 border-b border-gray-100 bg-white shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              Review Milestones
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Review pending milestone work and manage approval or escrow
              status.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 sm:p-2.5 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto p-4 sm:p-6 md:p-8 bg-white">
          {!milestones || milestones.length === 0 ? (
            <div className="text-center text-sm font-medium text-gray-500 py-10">
              No milestones available for review.
            </div>
          ) : (
            <>
              {/* Mobile Card View (< md) */}
              <div className="space-y-3.5 md:hidden">
                {milestones.map((milestone) => {
                  const statusStr =
                    milestone.status?.toLowerCase().trim() || "";

                  // Strictly the 3 core statuses
                  const isUnderProgress = statusStr === "underprogress";
                  const isPending = statusStr === "pending";
                  const isApproved = statusStr === "approved";
                  const isCompleted = statusStr === "completed";
                  const isCompletedWithPayment =
                    statusStr === "completedWithPayment";

                  // Dynamic Badge Styling
                  let statusClasses = "bg-gray-100 text-gray-600";
                  if (isUnderProgress) {
                    statusClasses =
                      "bg-blue-50 text-blue-600 border border-blue-100";
                  } else if (isPending) {
                    statusClasses =
                      "bg-amber-50 text-amber-700 border border-amber-200";
                  } else if (
                    isCompleted ||
                    isApproved ||
                    isCompletedWithPayment
                  ) {
                    statusClasses =
                      "bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20";
                  }

                  return (
                    <div
                      key={milestone._id}
                      className="border border-gray-200 rounded-2xl p-4 bg-white shadow-sm flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-gray-900 break-words leading-snug">
                          {milestone.title?.includes("-")
                            ? milestone.title.split("-")[0].slice(0, 30)
                            : milestone.title}
                        </h3>
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusClasses}`}
                        >
                          {milestone.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium">
                        <span>
                          Amount:{" "}
                          <strong className="text-gray-800">
                            ${milestone.amount?.toLocaleString()}
                          </strong>
                        </span>
                        <span>
                          Deadline:{" "}
                          <strong className="text-gray-700">
                            {milestone.deadline}
                          </strong>
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-gray-100">
                        {isPending ? (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              type="button"
                              onClick={() =>
                                handleMilestoneAction(
                                  milestone._id,
                                  milestone.escrowMilestoneId,
                                  "underProgress",
                                )
                              }
                              className="flex-1 min-h-[38px] px-3 py-2 rounded-xl font-medium text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                              title="Request Revision"
                            >
                              <X size={13} /> Revise
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleMilestoneAction(
                                  milestone._id,
                                  milestone.escrowMilestoneId,
                                  "approved",
                                )
                              }
                              className="flex-1 min-h-[38px] px-3 py-2 rounded-xl font-medium text-xs bg-[#16A34A] hover:bg-green-700 text-white transition-colors cursor-pointer shadow-sm inline-flex items-center justify-center gap-1.5"
                              title="Approve & Complete"
                            >
                              <Check size={13} /> Approve
                            </button>
                          </div>
                        ) : isCompleted ? (
                          <span className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#16A34A] bg-[#16A34A]/10 px-3 py-2 rounded-xl border border-[#16A34A]/20 text-center leading-snug">
                            <CheckCircle2 size={13} className="shrink-0" />
                            <span>
                              Completed but payment in inspection period (1 day)
                            </span>
                          </span>
                        ) : isApproved ? (
                          <span className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#16A34A] bg-[#16A34A]/10 px-3 py-2 rounded-xl border border-[#16A34A]/20">
                            Admin to release fund
                          </span>
                        ) : isCompletedWithPayment ? (
                          <span className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#16A34A] bg-[#16A34A]/10 px-3 py-2 rounded-xl border border-[#16A34A]/20">
                            completed with payment
                          </span>
                        ) : (
                          <span className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-3 py-2 rounded-xl border border-blue-100">
                            <Clock size={13} className="shrink-0" />
                            In Progress
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View (md+) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-gray-50/50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="px-4 lg:px-6 py-4 rounded-tl-[16px]">
                        Milestone Title
                      </th>
                      <th className="px-4 lg:px-6 py-4">Amount</th>
                      <th className="px-4 lg:px-6 py-4">Deadline</th>
                      <th className="px-4 lg:px-6 py-4">Status</th>
                      <th className="px-4 lg:px-6 py-4 text-right rounded-tr-[16px]">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {milestones.map((milestone) => {
                      const statusStr =
                        milestone.status?.toLowerCase().trim() || "";

                      // Strictly the 3 core statuses
                      const isUnderProgress = statusStr === "underprogress";
                      const isPending = statusStr === "pending";
                      const isApproved = statusStr === "approved";
                      const isCompleted = statusStr === "completed";
                      const isCompletedWithPayment =
                        statusStr === "completedWithPayment";

                      // Dynamic Badge Styling
                      let statusClasses = "bg-gray-100 text-gray-600";
                      if (isUnderProgress) {
                        statusClasses =
                          "bg-blue-50 text-blue-600 border border-blue-100";
                      } else if (isPending) {
                        statusClasses =
                          "bg-amber-50 text-amber-700 border border-amber-200";
                      } else if (
                        isCompleted ||
                        isApproved ||
                        isCompletedWithPayment
                      ) {
                        statusClasses =
                          "bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20";
                      }

                      return (
                        <tr
                          key={milestone._id}
                          className="hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="px-4 lg:px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                            {milestone.title?.includes("-")
                              ? milestone.title.split("-")[0].slice(0, 30)
                              : milestone.title}
                          </td>

                          <td className="px-4 lg:px-6 py-4 text-gray-600 font-medium whitespace-nowrap">
                            ${milestone.amount?.toLocaleString()}
                          </td>

                          <td className="px-4 lg:px-6 py-4 text-gray-500 whitespace-nowrap">
                            {milestone.deadline}
                          </td>

                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${statusClasses}`}
                            >
                              {milestone.status}
                            </span>
                          </td>

                          <td className="px-4 lg:px-6 py-4 text-right whitespace-nowrap">
                            {isPending ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMilestoneAction(
                                      milestone._id,
                                      milestone.escrowMilestoneId,
                                      "underProgress",
                                    )
                                  }
                                  className="px-2.5 py-1 rounded-md font-medium text-[11px] bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors cursor-pointer inline-flex items-center gap-1"
                                  title="Request Revision"
                                >
                                  <X size={12} /> Revise
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMilestoneAction(
                                      milestone._id,
                                      milestone.escrowMilestoneId,
                                      "approved",
                                    )
                                  }
                                  className="px-2.5 py-1 rounded-md font-medium text-[11px] bg-[#16A34A] hover:bg-green-700 text-white transition-colors cursor-pointer shadow-sm inline-flex items-center gap-1"
                                  title="Approve & Complete"
                                >
                                  <Check size={12} /> Approve
                                </button>
                              </div>
                            ) : isCompleted ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] bg-[#16A34A]/10 px-2 py-1 rounded-md border border-[#16A34A]/20">
                                <CheckCircle2 size={12} />
                                Completed but payment in inspection period (1
                                day)
                              </span>
                            ) : isApproved ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] bg-[#16A34A]/10 px-2 py-1 rounded-md border border-[#16A34A]/20">
                                Admin to release fund
                              </span>
                            ) : isCompletedWithPayment ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] bg-[#16A34A]/10 px-2 py-1 rounded-md border border-[#16A34A]/20">
                                completed with payment
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-100">
                                <Clock size={12} />
                                In Progress
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
