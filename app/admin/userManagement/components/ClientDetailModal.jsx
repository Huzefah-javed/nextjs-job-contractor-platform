"use client";

import React from "react";

export default function ClientDetailsModal({
  client,
  onClose,
  onApprove,
  onReject,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2.5 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-h-[92dvh] p-4 sm:p-6 md:p-8 overflow-y-auto max-w-5xl w-full shadow-2xl border border-gray-100 space-y-4 sm:space-y-6 relative my-auto">
        {/* Header */}
        <div className="flex justify-between items-center gap-2 border-b border-gray-100 pb-3 sm:pb-4">
          <h2 className="text-lg sm:text-2xl font-bold text-[#16A34A] min-w-0">
            Client Details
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

        {/* Content Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          {/* Left Side: Information Cards */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 min-w-0">
            {/* Account Information */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Account &amp; Contact Information
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p className="break-words">
                  <span className="font-bold text-gray-900">
                    Representative Name:
                  </span>{" "}
                  {client?.name || "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">
                    Company Email:
                  </span>{" "}
                  {client?.companyEmail || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Phone Number:</span>{" "}
                  {client?.phone || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Region:</span>{" "}
                  {client?.region || "unknown"}
                </p>
              </div>
            </div>

            {/* Verification Status */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Verification Status
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p>
                  <span className="font-bold text-gray-900">Status:</span>{" "}
                  <span className="capitalize font-semibold text-amber-600">
                    {client?.profileStatus || "pending"}
                  </span>
                </p>
                <p>
                  <span className="font-bold text-gray-900">Account Role:</span>{" "}
                  <span className="capitalize">{client?.role || "client"}</span>
                </p>
              </div>
            </div>

            {/* Company Profile Details */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#16A34A]">
                Company Profile Information
              </h3>
              <div className="text-xs space-y-1.5 text-gray-700 font-medium">
                <p className="break-words">
                  <span className="font-bold text-gray-900">Company Name:</span>{" "}
                  {client?.companyName || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">
                    Role in Company:
                  </span>{" "}
                  {client?.repRole || "unknown"}
                </p>
                <p className="break-words">
                  <span className="font-bold text-gray-900">Company Size:</span>{" "}
                  {client?.companySize
                    ? `${client.companySize} employees`
                    : "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">
                    Tax ID / Reg No:
                  </span>{" "}
                  {client?.taxId || "unknown"}
                </p>
                <p className="break-all">
                  <span className="font-bold text-gray-900">Client ID:</span>{" "}
                  {client?._id}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Uploaded Documents Cards */}
          <div className="lg:col-span-5 flex flex-col justify-start gap-3.5 sm:gap-4 min-w-0">
            <DocumentCard
              title="Company Registration Document"
              previewUrl={client?.companyRegistrationDoc}
              placeholderText="Company Reg Document Preview"
            />
            <DocumentCard
              title="Representative ID Document"
              previewUrl={client?.representativeIdDoc}
              placeholderText="Representative ID Preview"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 pt-3 sm:pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onApprove && onApprove(client?._id)}
            className="w-full sm:w-auto min-h-[40px] px-6 sm:px-8 py-2.5 bg-[#16A34A] text-white text-xs font-bold rounded-full hover:bg-green-700 transition-colors shadow-md cursor-pointer"
          >
            Approve Client
          </button>

          <button
            type="button"
            onClick={() => onReject && onReject(client?._id)}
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
  const isPdfFile = previewUrl?.includes(".pdf") ? true : false;
  let pdfImgPrev = null;
  if (isPdfFile) {
    pdfImgPrev = previewUrl?.replace(".pdf", ".jpg");
  }
  return (
    <div className="bg-[#1E1E1E] rounded-2xl p-3.5 sm:p-4 text-center flex flex-col justify-between shadow-md space-y-3 min-w-0">
      <h4 className="text-xs font-bold text-[#16A34A] break-words">{title}</h4>

      <div className="bg-[#CCCCCC] rounded-xl h-28 sm:h-32 flex items-center justify-center p-2 text-[11px] font-semibold text-gray-600 overflow-hidden">
        {previewUrl ? (
          <img
            src={isPdfFile ? pdfImgPrev : previewUrl}
            alt={title}
            className="h-full w-full object-cover rounded-lg"
          />
        ) : (
          <span className="break-words">{placeholderText}</span>
        )}
      </div>

      <div>
        <a
          href={previewUrl}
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
