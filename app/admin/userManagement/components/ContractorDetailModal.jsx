"use client";

import React from "react";

export default function ContractorDetailsModal({
  user,
  onClose,
  onApprove,
  onReject,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2.5 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-h-[92dvh] p-4 sm:p-6 md:p-8 overflow-y-auto max-w-5xl w-full shadow-2xl border border-gray-100 space-y-4 sm:space-y-6 relative my-auto">
        <div className="flex justify-between items-center gap-2 border-b border-gray-100 pb-3 sm:pb-4">
          <h2 className="text-lg sm:text-2xl font-bold text-[#16A34A] min-w-0">
            Contractor Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl font-bold px-2.5 py-1 rounded-lg hover:bg-gray-100 shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 min-w-0">
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Account Information
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p className="break-words">
                  <span className="font-bold text-gray-900">First Name:</span>{" "}
                  {user.name?.split(" ")[0] || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Last Name:</span>{" "}
                  {user.name?.split(" ")[1] || "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">Email:</span>{" "}
                  {user.email || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Country:</span>{" "}
                  {user.country || "United States"}
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Verification Status
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p>
                  <span className="font-bold text-gray-900">Status:</span>{" "}
                  <span className="capitalize font-semibold text-amber-600">
                    {user.profileStatus}
                  </span>
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Region:</span>{" "}
                  {user.region || "California"}
                </p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Contractor Profile Information
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p className="break-words">
                  <span className="font-bold text-gray-900">
                    Specialization:
                  </span>{" "}
                  {user.specialization || "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">
                    Government ID / Passport No:
                  </span>{" "}
                  {user?.docNumber || "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">
                    Contractor ID:
                  </span>{" "}
                  {user._id}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-start gap-3.5 sm:gap-4 min-w-0">
            <DocumentCard
              title="Government ID / Passport (Front)"
              previewUrl={user.docFrontLink}
              placeholderText="Uploaded ID Front Preview"
            />
            <DocumentCard
              title="Government ID / Passport (Back)"
              previewUrl={user.docBackLink}
              placeholderText="Uploaded ID Back Preview"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 pt-3 sm:pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onApprove && onApprove(user._id)}
            className="w-full sm:w-auto min-h-[40px] px-6 sm:px-8 py-2.5 bg-[#16A34A] text-white text-xs font-bold rounded-full hover:bg-green-700 transition-colors shadow-md cursor-pointer"
          >
            Approve Contractor
          </button>

          <button
            type="button"
            onClick={() => onReject && onReject(user._id)}
            className="w-full sm:w-auto min-h-[40px] px-6 sm:px-8 py-2.5 bg-[#EF4444] text-white text-xs font-bold rounded-full hover:bg-red-700 transition-colors shadow-md cursor-pointer"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

function DocumentCard({ title, previewUrl, placeholderText }) {
  return (
    <div className="bg-[#1E1E1E] rounded-2xl p-3.5 sm:p-4 text-center flex flex-col justify-between shadow-md space-y-3 min-w-0">
      <h4 className="text-xs font-bold text-[#16A34A] break-words">{title}</h4>

      <div className="bg-[#CCCCCC] rounded-xl h-28 sm:h-32 flex items-center justify-center p-2 text-[11px] font-semibold text-gray-600 overflow-hidden">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={title}
            className="h-full w-full object-cover rounded-lg"
          />
        ) : (
          <span className="break-words">{placeholderText}</span>
        )}
      </div>

      <div>
        <a
          href={previewUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center min-h-[32px] px-5 py-1 bg-[#888888]/60 text-white text-[10px] font-bold rounded-full hover:bg-gray-600 transition-colors"
        >
          View
        </a>
      </div>
    </div>
  );
}
