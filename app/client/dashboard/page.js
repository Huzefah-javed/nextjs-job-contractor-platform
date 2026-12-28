import { getUserProjectEscrowStats } from "@/serverActions/clientDashboard";

export const revalidate = 600;

export default async function ContractorDashboard() {
  const result = await getUserProjectEscrowStats();
  console.log(result);
  if (!result.success) {
    return (
      <div className="space-y-6 p-8 bg-[#FAFAFA] min-h-screen font-sans text-gray-800 flex justify-center items-start">
        <div
          role="alert"
          className="w-full min-w-0 bg-red-50 border border-red-200 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="mt-0.5 sm:mt-0 w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
            <p className="text-xs sm:text-sm font-medium text-red-700 break-words leading-relaxed">
              {result.message ||
                `Something went wrong — could not load data. Please try again or reload the screen`}
            </p>
          </div>
        </div>
      </div>
    );
  }
  const data = result.data;
  return (
    <div className="space-y-6 p-8 bg-[#FAFAFA] min-h-screen font-sans text-gray-800">
      <div>
        <h1 className="text-3xl font-bold text-gray-300">
          Welcome back, Olivia
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Active Projects
          </div>
          <div className="text-lg font-bold text-gray-800">
            {data?.activeProjects?.length || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Proposals Received
          </div>
          <div className="text-lg font-bold text-gray-800">
            {data.totalProposal || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Funds in Escrow
          </div>
          <div className="text-lg font-bold text-gray-800">
            {data?.currentAmountInEscrow || "N/A"}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Spent
          </div>
          <div className="text-lg font-bold text-gray-800">
            {data.totalAmountSpent || "N/A"}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute right-12 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none select-none">
          <svg
            className="w-48 h-48 text-gray-900"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
          </svg>
        </div>

        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5">
          Active Projects
        </h2>

        <div className="divide-y divide-gray-100">
          {data?.activeProjects &&
            data?.activeProjects.map((project) => (
              <div className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#22C55E]">
                    {project.projectTitle}
                  </h3>
                </div>
                <span className="inline-block px-5 py-2 bg-[#22C55E] text-white rounded-full text-xs font-bold text-center sm:min-w-[160px]">
                  {project.proposalCount} proposal received
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
