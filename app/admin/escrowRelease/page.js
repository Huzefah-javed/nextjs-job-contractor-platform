import React from "react";
import EscrowSummaryStats from "../../components/EscrowSummaryStats";
import EscrowProjectCard from "./components/escrowProjectCard";
import { getPendingEscrowProjectsAction } from "@/serverActions/adminEscrowPendings";
import { getEscrowSummaryStats } from "@/serverActions/getEscrowStats";

export default async function EscrowActivityPage() {
  const [data, escrowStats] = await Promise.all([
    getPendingEscrowProjectsAction(),
    getEscrowSummaryStats(),
  ]);

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A] px-4 sm:px-6 md:px-10 py-5 sm:py-8">
      <div className="max-w-[1380px] mx-auto min-w-0">
        {/* Header Section */}
        <header className="mb-5 sm:mb-7 min-w-0">
          <h1 className="text-xl sm:text-[26px] font-bold text-[#1E1E1E] tracking-tight leading-snug break-words">
            Escrow Activity (Powered by Escrow.com)
          </h1>
          <p className="text-xs sm:text-[14px] text-[#4A4A4A] mt-1 sm:mt-0.5 leading-relaxed">
            Monitor escrow transactions and platform service fees. Payments are
            securely handled via Escrow.com.
          </p>
          <p className="text-[11px] text-[#A8A8A8] mt-1 sm:mt-0.5 leading-relaxed">
            Project Contract Connect does not hold or process escrow funds. All
            escrow services are provided by Escrow.com.
          </p>
        </header>

        <EscrowSummaryStats stats={escrowStats} />

        <section className="space-y-4 sm:space-y-5 min-w-0 ">
          {data?.data?.map((project) => (
            <EscrowProjectCard
              key={project._id}
              escrowId={project._id}
              title={project.projectTitle}
              contractor={project.contractorName}
              contractorId={project.contractorId}
              client={project.clientName}
              clientId={project.clientId}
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
