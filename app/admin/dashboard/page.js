import EscrowSummaryStats from "@/app/components/EscrowSummaryStats";
import { adminDashboardStats } from "@/serverActions/adminDashboard.js";
import { getEscrowSummaryStats } from "@/serverActions/getEscrowStats";

export const revalidate = 600;

export default async function AdminOverview() {
  const [
    {
      clientCount,
      contractorCount,
      pendingUserCount,
      pendingJobs,
      activeJobs,
      totalApprovedAmount,
    },
    escrowStats,
  ] = await Promise.all([adminDashboardStats(), getEscrowSummaryStats()]);

  console.log({
    clientCount,
    contractorCount,
    pendingJobs,
    activeJobs,
    totalApprovedAmount,
  });

  return (
    <div className="space-y-6 p-8 bg-[#FAFAFA] min-h-screen font-sans text-gray-800">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Users (All Roles)
          </div>
          <div className="text-lg font-bold text-gray-800">
            {clientCount + contractorCount || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Pending Users Approvals
          </div>
          <div className="text-lg font-bold text-gray-800">
            {pendingUserCount || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Pending Job Approvals
          </div>
          <div className="text-lg font-bold text-gray-800">
            {pendingJobs || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Escrow Pending Release
          </div>
          <div className="text-lg font-bold text-gray-800">
            {"$" + totalApprovedAmount || "N/A"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Clients
          </div>
          <div className="text-lg font-bold text-gray-800">
            {clientCount || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Contractors
          </div>
          <div className="text-lg font-bold text-gray-800">
            {contractorCount || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Active Jobs (Live)
          </div>
          <div className="text-lg font-bold text-gray-800">
            {activeJobs || "N/A"}
          </div>
        </div>
      </div>

      <div className="bg-[#E5E7EB]/60 border border-gray-200/40 rounded-2xl p-6">
        <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4">
          Escrow Control Summary
        </h2>
        <EscrowSummaryStats stats={escrowStats} />
      </div>
    </div>
  );
}
