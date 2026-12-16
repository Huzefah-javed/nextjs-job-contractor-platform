"use client";

import React, { useState, useEffect } from "react";
import SetupMilestoneModal from "../../components/milestoneSetup";
import { Info } from "lucide-react";
import MilestoneUpdateModal from "./components/milestoneUpdate";
import { getHiredProjects } from "@/serverActions/hired-projects-actions";
import EscrowStatusModal from "@/app/components/escrowModal";
import { toast } from "react-toastify";

export default function MyProjectsPage() {
  const [escrows, setEscrows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentFilter, setCurrentFilter] = useState("active");

  const [projectMilestoneModalData, setProjectMilestoneModalData] = useState(
    {},
  );
  const [updateOption, setUpdateOption] = useState({});
  const [showEscrowModalwithId, setShowEscrowModalwithId] = useState(null);

  const filters = [
    { value: "active", label: "Active Projects" },
    { value: "escrowPending", label: "Escrow pendings" },
  ];

  const filterDescriptions = {
    escrowPending:
      "You and client need to complete escrow phase in order to make project active",
    active:
      "These are your ongoing projects that you are currently working on.",
  };

  useEffect(() => {
    async function fetchProjects() {
      setIsLoading(true);
      try {
        const res = await getHiredProjects(currentFilter);
        if (res.success) {
          setEscrows(res.projects || []);
          toast.success(res.message || "Projects loaded successfully.");
        } else {
          toast.error(res.message || "Failed to load projects.");
        }
      } catch (error) {
        console.error("Error loading projects:", error);
        toast.error(
          error?.message || "Something went wrong while loading projects.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchProjects();
  }, [currentFilter]);

  const handleSetupMilestone = (projectId, proposalPrice, projectDuration) => {
    setProjectMilestoneModalData({ projectId, proposalPrice, projectDuration });
  };

  return (
    <div className="font-sans p-4 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-4 sm:pb-5 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          My Projects
        </h1>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          Manage your hired projects, track milestones, and update your clients.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-4 sm:mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setCurrentFilter(filter.value)}
              className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                currentFilter === filter.value
                  ? "bg-[#16A34A] text-white shadow-sm"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="bg-[#16A34A]/10 border border-[#16A34A]/20 rounded-xl px-3.5 py-2.5 flex items-start sm:items-center gap-2.5 transition-all w-full">
          <Info className="text-[#16A34A] shrink-0 mt-0.5 sm:mt-0" size={16} />
          <p className="text-xs font-medium text-green-800 leading-relaxed">
            {filterDescriptions[currentFilter] ||
              "View and manage your projects."}
          </p>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl sm:rounded-[24px] p-4 sm:p-6 h-40 animate-pulse border border-gray-100 shadow-sm"
            />
          ))}
        </div>
      ) : escrows.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl sm:rounded-[24px] p-6 sm:p-10 text-center text-sm font-medium text-gray-500 shadow-sm">
          No projects found for this phase.
        </div>
      ) : (
        <div className="space-y-4">
          {escrows.map((item) => {
            const projectInfo = item.project || {};
            const proposalInfo = item.proposal || {};
            // Filter out any invalid string placeholders if they leaked into milestones array from backend parsing
            const milestones = (item.milestones || []).filter(
              (m) => typeof m === "object" && m !== null,
            );

            const totalCount = milestones.length;
            const completedCount = milestones.filter(
              (m) =>
                m.status === "completed" ||
                m.status === "released" ||
                m.status === "approved",
            ).length;

            let progressPercentage = 0;
            let progressLabel = "";

            if (totalCount > 0) {
              if (completedCount === totalCount.length) {
                progressLabel = "ALL MILESTONES COMPLETED";
                progressPercentage = 100;
              } else {
                progressPercentage = Math.round(
                  (completedCount / totalCount) * 100,
                );
                const currentMilestoneNumber =
                  Math.min(completedCount + 1, totalCount) || 1;
                progressLabel =
                  completedCount === totalCount
                    ? "ALL MILESTONES COMPLETED"
                    : `MILESTONE ${currentMilestoneNumber} IN PROGRESS`;
              }
            }

            // constcurrentFilter = itemcurrentFilter || "active";

            return (
              <div
                key={item._id}
                className="bg-white border border-gray-200 rounded-2xl sm:rounded-[24px] p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-4 sm:gap-6"
              >
                {/* Top Section: Title & Budget Badge */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-semibold text-[#16A34A] break-words leading-snug">
                      {projectInfo.projectTitle || "Untitled Project"}
                    </h3>
                    <p className="text-gray-500 text-xs sm:text-sm mt-1 leading-relaxed">
                      Category: {projectInfo.projectCategory || "N/A"} •
                      Duration:{" "}
                      {milestones.reduce(
                        (acc, elem) => (acc += Number(elem.deadline)),
                        0,
                      ) + " weeks" || "TBD"}
                    </p>
                  </div>

                  <div className="self-start md:self-auto shrink-0 bg-[#16A34A] text-white px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shadow-sm">
                    $
                    {milestones.reduce(
                      (acc, elem) => (acc += elem.amount),
                      0,
                    ) || 0}{" "}
                    in budget
                  </div>
                </div>

                {/* Middle Section: Progress Bar */}
                {currentFilter !== "escrowPending" && totalCount > 0 && (
                  <div className="w-full">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 sm:mb-2.5">
                      {progressLabel}
                    </p>
                    <div className="w-full bg-gray-200 h-2.5 sm:h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-[#16A34A] h-full rounded-full transition-all duration-500 ease-in-out"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Bottom Section: Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  {currentFilter === "escrowPending" && (
                    <button
                      onClick={() => setShowEscrowModalwithId(item.project._id)}
                      className="w-full sm:w-auto min-h-[42px] bg-[#16A34A] hover:bg-green-700 text-white px-5 sm:px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-sm"
                    >
                      View Escrow status
                    </button>
                  )}
                  {currentFilter === "active" && (
                    <button
                      onClick={() =>
                        setUpdateOption({
                          milestones: milestones,
                          escrowId: item._id,
                          transactionId: item.transactionId,
                          contractorEmail: item.contractor?.email,
                        })
                      }
                      className="w-full sm:w-auto min-h-[42px] bg-[#16A34A] hover:bg-green-700 text-white px-5 sm:px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-sm"
                    >
                      Update Progress
                    </button>
                  )}

                  {currentFilter === "milestoneSetup" && (
                    <button
                      onClick={() =>
                        handleSetupMilestone(
                          item._id,
                          proposalInfo.proposedBudget,
                          proposalInfo.estimatedDuration,
                        )
                      }
                      className="w-full sm:w-auto min-h-[42px] bg-[#16A34A] hover:bg-green-700 text-white px-5 sm:px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-sm"
                    >
                      Setup Milestone
                    </button>
                  )}

                  {currentFilter === "hiredAwaitingEscrowFulfillment" && (
                    <button className="w-full sm:w-auto min-h-[42px] bg-[#16A34A] hover:bg-green-700 text-white px-5 sm:px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-sm">
                      Escrow status
                    </button>
                  )}

                  {currentFilter === "completed" && (
                    <button className="w-full sm:w-auto min-h-[42px] bg-gray-100 text-gray-400 px-5 sm:px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm cursor-not-allowed">
                      Project Closed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {Object.keys(updateOption).length > 0 && (
        <MilestoneUpdateModal
          escrowId={updateOption.escrowId}
          milestones={updateOption.milestones}
          transactionId={updateOption.transactionId}
          contractorEmail={updateOption.contractorEmail}
          // onUpdateStatus={(milestoneId) => {
          //   console.log(
          //     "Tell the backend that milestone ID is ready for client review:",
          //     milestoneId,
          //   );
          // }}
          onClose={() => setUpdateOption({})}
        />
      )}
      {showEscrowModalwithId && (
        <EscrowStatusModal
          projectId={showEscrowModalwithId}
          onClose={() => setShowEscrowModalwithId(null)}
        />
      )}
    </div>
  );
}
