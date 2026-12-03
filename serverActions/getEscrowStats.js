import { Escrow } from "@/schemas/escrow.schema";

export async function getEscrowSummaryStats() {
  const [summary] = await Escrow.aggregate([
    {
      $facet: {
        pendingReleaseRequests: [
          { $match: { milestoneReleaseRequired: true } },
          { $count: "count" },
        ],

        totalFundsInEscrow: [
          {
            $match: {
              clientEscrowStatus: "payment_approved",
              proposalEscrowStatus: "termsAccepted",
              isProjectCompleted: false,
            },
          },
          { $unwind: "$milestones" },
          {
            $group: {
              _id: null,
              total: { $sum: { $ifNull: ["$milestones.amount", 0] } },
            },
          },
        ],
        platformFeesCollected: [
          { $match: { isProjectCompleted: true } },
          { $unwind: "$milestones" },
          {
            $group: {
              _id: null,
              completedVolume: {
                $sum: { $ifNull: ["$milestones.amount", 0] },
              },
            },
          },
          {
            $project: {
              _id: 0,
              fees: { $multiply: ["$completedVolume", 0.15] },
            },
          },
        ],
      },
    },
    {
      $project: {
        pendingReleaseRequests: {
          $ifNull: [{ $arrayElemAt: ["$pendingReleaseRequests.count", 0] }, 0],
        },
        totalFundsInEscrow: {
          $ifNull: [{ $arrayElemAt: ["$totalFundsInEscrow.total", 0] }, 0],
        },
        platformFeesCollected: {
          $ifNull: [{ $arrayElemAt: ["$platformFeesCollected.fees", 0] }, 0],
        },
      },
    },
  ]);

  return summary;
}
