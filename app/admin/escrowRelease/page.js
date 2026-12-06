import React from "react";
import EscrowSummaryStats from "./components/EscrowSummaryStats";
import EscrowProjectCard from "./components/escrowProjectCard";
import { getPendingEscrowProjectsAction } from "@/serverActions/adminEscrowPendings";
import { getEscrowSummaryStats } from "@/serverActions/getEscrowStats";
<<<<<<< HEAD

const SUMMARY_STATS = [
  { label: "Pending Release Requests", value: "6" },
  { label: "Total Funds in Escrow", value: "$182,600" },
  { label: "Platform Fees Collected", value: "$26,480" },
];
=======
>>>>>>> 10f639f (Build basic rag)

export default async function EscrowActivityPage() {
<<<<<<< HEAD
  const [data, stats] = await Promise.all([
    getPendingEscrowProjectsAction(),
    getEscrowSummaryStats(),
  ]);
=======
  const [data, escrowStats] = await Promise.all([getPendingEscrowProjectsAction(), getEscrowSummaryStats()]);
  console.log(data);
>>>>>>> 10f639f (Build basic rag)

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] px-6 sm:px-10 py-8">
      <div className="max-w-[1380px] mx-auto">
        {/* Header Section */}
        <header className="mb-7">
          <h1 className="text-[26px] font-bold text-[#1E1E1E] tracking-tight">
            Escrow Activity (Powered by Escrow.com)
          </h1>
          <p className="text-[14px] text-[#4A4A4A] mt-0.5">
            Monitor escrow transactions and platform service fees. Payments are
            securely handled via Escrow.com.
          </p>
          <p className="text-[11px] text-[#A8A8A8] mt-0.5">
            Project Contract Connect does not hold or process escrow funds. All
            escrow services are provided by Escrow.com.
          </p>
        </header>

<<<<<<< HEAD
        {/* Top Summary Stats Component */}
        <EscrowSummaryStats stats={stats} />
=======
        <EscrowSummaryStats stats={escrowStats} />
>>>>>>> 10f639f (Build basic rag)

        <section className="space-y-5">
          {data?.data?.map((project) => (
            <EscrowProjectCard
              key={project._id}
              escrowId={project._id}
              title={project.projectTitle}
              contractor={project.contractorName}
              client={project.clientName}
              clientEmail={project.clientEmail}
              milestoneAmount={project.milestones.reduce(
                (a, elem) => (a += Number(elem.amount)),
                0,
              )}
              transactionId={project.transactionId}
              statusText={"Release milestones"}
              milestones={project.milestones}
            />
          ))}
        </section>
      </div>
    </div>
  );
}
