"use server";

import { dbConnect } from "@/config/db.config";
import { Escrow } from "@/schemas/escrow.schema";
import { Proposal } from "@/schemas/proposal.schema";
import { users } from "@/schemas/user.schema";
import { ProjectPost } from "@/schemas/project.schema";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { success } from "zod";

export async function getPendingEscrowProjectsAction() {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    await dbConnect();

    const projects = await Escrow.aggregate([
      {
        $match: {
          milestoneReleaseRequired: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "clientId",
          foreignField: "_id",
          as: "client",
        },
      },
      { $unwind: { path: "$client", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "users",
          localField: "contractorId",
          foreignField: "_id",
          as: "contractor",
        },
      },
      { $unwind: { path: "$contractor", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "projectposts",
          localField: "projectId",
          foreignField: "_id",
          as: "project",
        },
      },
      { $unwind: { path: "$project", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          milestones: 1,
          transactionId: 1,
          projectTitle: {
            $ifNull: ["$project.projectTitle", "Untitled Project"],
          },
          clientName: { $ifNull: ["$client.name", "Unknown Client"] },
          clientId: "$client._id",
          clientEmail: {
            $ifNull: [
              "$client.email",
              "$client.companyEmail",
              "Unknown Client",
            ],
          },
          contractorName: {
            $ifNull: ["$contractor.name", "Unknown Contractor"],
          },
          contractorId: "$contractor._id",
        },
      },
    ]);
    return { success: true, data: JSON.parse(JSON.stringify(projects)) };
  } catch (error) {
    console.error("Error fetching pending escrow projects:", error);
    return { success: false, message: "Failed to fetch projects" };
  }
}
