"use server";

import { authAndGetUser } from "@/helpers/authAndGetUser";
import { Escrow } from "@/schemas/escrow.schema";
import { ProjectPost } from "@/schemas/project.schema";
import mongoose from "mongoose";
import { trackDynamicHoleInNavigation } from "next/dist/server/app-render/dynamic-rendering";

export async function getUserProjectEscrowStats() {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };

  const userObjectId = new mongoose.Types.ObjectId(res.id);
  try {
    await dbConnect();
    const [res1, res2] = await Promise.all([
      await ProjectPost.aggregate([
        {
          $match: {
            clientId: new mongoose.Types.ObjectId(userObjectId),
            status: "approved",
            projectPhase: "underEscrow",
          },
        },
        {
          $lookup: {
            from: "proposals",
            localField: "_id",
            foreignField: "jobId",
            as: "proposals",
            pipeline: [{ $group: { _id: null, totalProposal: { $sum: 1 } } }],
          },
        },
        {
          $project: {
            projectTitle: 1,
            proposalCount: { $first: "$proposals.totalProposal" },
          },
        },
      ]),
      await Escrow.aggregate([
        {
          $facet: {
            currentAmountInEscrow: [
              {
                $match: {
                  clientId: userObjectId,
                  isProjectCompleted: false,
                },
              },
              { $unwind: "$milestones" },
              {
                $group: {
                  _id: "$clientId",
                  totalAmount: {
                    $sum: {
                      $cond: [
                        { $ne: ["$milestones.status", "completedWithPayment"] },
                        "$milestones.amount",
                        0,
                      ],
                    },
                  },
                },
              },
            ],
            totalAmountSpent: [
              {
                $match: { clientId: userObjectId },
              },
              { $unwind: "$milestones" },
              {
                $group: {
                  _id: "$clientId",
                  totalAmount: { $sum: "$milestones.amount" },
                },
              },
            ],
          },
        },
        {
          $project: {
            _id: 0,
            currentAmountInEscrow: {
              $ifNull: [{ $first: "$currentAmountInEscrow.totalAmount" }, 0],
            },
            totalAmountSpent: {
              $ifNull: [{ $first: "$totalAmountSpent.totalAmount" }, 0],
            },
          },
        },
      ]),
    ]);
    const totalProposal = res1.reduce(
      (accum, elem) => (accum += elem.proposalCount),
      0,
    );
    return {
      success: true,
      data: { activeProjects: res1, totalProposal, ...res2[0] },
    };
  } catch (error) {
    return { success: false };
  }
}
