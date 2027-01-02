"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { Escrow } from "@/schemas/escrow.schema.js";
import { ProjectPost } from "@/schemas/project.schema.js";
import { users } from "@/schemas/user.schema.js";

export async function adminDashboardStats() {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  await dbConnect();
  const [res1, res2, res3] = await Promise.all([
    users.aggregate([
      {
        $group: {
          _id: null,
          clientCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$profileStatus", "approved"] },
                    { $eq: ["$role", "client"] },
                  ],
                },
                1,
                0,
              ],
            },
          },

          contractorCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$profileStatus", "approved"] },
                    { $eq: ["$role", "contractor"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          pendingUserCount: {
            $sum: {
              $cond: [
                {
                  $and: [{ $eq: ["$profileStatus", "pending"] }],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          clientCount: 1,
          contractorCount: 1,
          pendingUserCount: 1,
        },
      },
    ]),

    ProjectPost.aggregate([
      {
        $group: {
          _id: null,
          pendingJobs: {
            $sum: {
              $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
            },
          },
          activeJobs: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$status", "approved"] },
                    { $eq: ["$projectPhase", "underEscrow"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          pendingJobs: 1,
          activeJobs: 1,
        },
      },
    ]),
    Escrow.aggregate([
      { $match: { milestoneReleaseRequired: true } },
      { $unwind: "$milestones" },
      { $match: { "milestones.status": "approved" } },
      {
        $group: {
          _id: null,
          totalApprovedAmount: { $sum: "$milestones.amount" },
        },
      },
      {
        $project: {
          _id: 0,
          totalApprovedAmount: 1,
        },
      },
    ]),
  ]);

  return { ...res1[0], ...res2[0], ...res3[0] };
}
