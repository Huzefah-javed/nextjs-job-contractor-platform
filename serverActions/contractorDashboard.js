"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { Escrow } from "@/schemas/escrow.schema";
import { ProjectPost } from "@/schemas/project.schema";
import mongoose from "mongoose";
import { trackDynamicHoleInNavigation } from "next/dist/server/app-render/dynamic-rendering";

export async function getContractorProjectEscrowStats() {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };

  const userObjectId = new mongoose.Types.ObjectId(res.id);
  try {
    await dbConnect();
    const [res1, res2] = await Promise.all([
      await Escrow.aggregate([
        {
          $match: {
            contractorId: userObjectId,
            isProjectCompleted: false,
          },
        },
        {
          $lookup: {
            from: "projectposts",
            localField: "_id",
            foreignField: "escrowId",
            as: "projects",
            pipeline: [{ $project: { projectTitle: 1 } }],
          },
        },
        { $unwind: "$projects" },
        {
          $project: {
            projectTitle: "$projects.projectTitle",
            totalMoney: { $sum: "$milestones.amount" },
          },
        },
      ]),
      await Escrow.aggregate([
        {
          $facet: {
            currentAmountInEscrow: [
              {
                $match: {
                  contractorId: userObjectId,
                  isProjectCompleted: false,
                },
              },
              { $unwind: "$milestones" },
              {
                $group: {
                  _id: "$contractorId",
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
                $match: { contractorId: userObjectId },
              },
              { $unwind: "$milestones" },
              {
                $group: {
                  _id: "$contractorId",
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
    // const totalProposal = res1.reduce(
    //   (accum, elem) => (accum += elem.proposalCount),
    //   0,
    // );
    return {
      success: true,
      data: { projects: res1, ...res2[0] },
    };
  } catch (error) {
    // console.log(error);
    return { success: false };
  }
}
