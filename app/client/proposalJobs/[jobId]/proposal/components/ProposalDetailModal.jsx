"use client";

import React from "react";
import { toast } from "react-toastify";

export default function ProposalDetailModal({ proposal, isOpen, onClose }) {
  if (!isOpen || !proposal) return null;

  const isApproved = proposal.status?.toLowerCase() === "approved";
  const isRejected = proposal.status?.toLowerCase() === "rejected";

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-2.5 sm:p-4 overflow-y-auto font-sans">
      <div className="bg-white w-full max-w-lg sm:max-w-xl md:max-w-3xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden relative max-h-[92vh] flex flex-col my-auto text-slate-800">
        <div className="flex items-start sm:items-center justify-between gap-2.5 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50/50 shrink-0">
          <div className="min-w-0">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase block">
              Proposal Application
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight break-words">
              {proposal.contractorName}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span
              className={`text-[10px] uppercase font-bold tracking-wider px-2 sm:px-2.5 py-1 rounded-md border shrink-0 ${
                isApproved
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : isRejected
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {proposal.status}
            </span>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 sm:p-1 rounded-lg hover:bg-slate-200/60 shrink-0 cursor-pointer"
              aria-label="Close modal"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/30">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Contact Email
              </span>
              <p className="text-xs font-semibold text-slate-800 mt-0.5 break-all sm:truncate">
                {proposal.contractorEmail}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Proposed Budget
              </span>
              <p className="text-xs font-bold text-slate-900 mt-0.5">
                ${proposal.proposedBudget?.toLocaleString()}
              </p>
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-slate-400 uppercase block">
                Estimated Timeline
              </span>
              <p className="text-xs font-bold text-slate-900 mt-0.5">
                {proposal.estimatedDuration}
              </p>
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cover Letter
            </h3>
            <div className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 leading-relaxed whitespace-pre-line break-words font-normal">
              {proposal.coverLetter}
            </div>
          </div>

          {proposal.attachments && proposal.attachments.length > 0 && (
            <div className="space-y-3 min-w-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Attached Documents &amp; Assets ({proposal.attachments.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {proposal.attachments.map((file, idx) => {
                  const fileUrl = file.secureUrl || "";
                  const fileName = file.publicId || "";
                  const isPdf = fileUrl.toLowerCase().endsWith(".pdf");

                  return (
                    <div
                      key={idx}
                      className="min-w-0 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between"
                    >
                      {isPdf ? (
                        <div className="p-3.5 sm:p-4 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            PDF
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {fileName}
                            </p>
                            <span className="text-[11px] text-slate-400">
                              PDF Document
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="relative group border-b border-slate-200 bg-slate-100 h-36 overflow-hidden flex items-center justify-center">
                          <img
                            src={fileUrl}
                            alt={fileName}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                          />
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5"
                          >
                            <span>Preview Full Image</span>
                          </a>
                        </div>
                      )}

                      <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between gap-2 text-xs min-w-0">
                        <span className="text-[11px] font-medium text-slate-400 truncate min-w-0 flex-1">
                          {fileName}
                        </span>
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-1 text-[11px] shrink-0"
                        >
                          {isPdf ? "Open PDF" : "View Direct"}
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
