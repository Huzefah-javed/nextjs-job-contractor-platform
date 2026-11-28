"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { createTransaction } from "@/helpers/escrowApisFunc";
import { Escrow } from "@/schemas/escrow.schema";
import { ProjectPost } from "@/schemas/project.schema";
import { Proposal } from "@/schemas/proposal.schema";
import { users } from "@/schemas/user.schema";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

export async function getHiredProjects(filter) {
  try {
    await dbConnect();
    const response = await authAndGetUser();
    if (!response.success)
      return { success: false, message: "Unauthorized access" };
    if (response.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    const userId = new mongoose.Types.ObjectId(response.id);
    let query = {};
    if (filter === "active") {
      query.clientEscrowStatus = "payment_approved";
      query.proposalEscrowStatus = "termsAccepted";
      query.isProjectCompleted = false;
    } else if (filter === "escrowPending") {
      query.clientEscrowStatus = {
        $in: ["termsPending", "termsAccepted", "payment_sent"],
      };
    }
    if (response.role === "client") query.clientId = userId;
    if (response.role === "contractor") query.contractorId = userId;

    let projects = await Escrow.aggregate([
      { $match: query },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "projectposts",
          localField: "projectId",
          foreignField: "_id",
          as: "project",
        },
      },
      {
        $unwind: {
          path: "$project",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "proposals",
          localField: "proposalId",
          foreignField: "_id",
          as: "proposal",
        },
      },
      {
        $unwind: {
          path: "$proposal",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "contractorId",
          foreignField: "_id",
          as: "contractor",
        },
      },
      {
        $unwind: {
          path: "$contractor",
          preserveNullAndEmptyArrays: true,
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
      {
        $unwind: {
          path: "$client",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          milestones: 1,
          transactionId: 1,
          createdAt: 1,
          project: {
            _id: "$project._id",
            projectTitle: "$project.projectTitle",
            projectDescription: "$project.projectDescription",
            projectCategory: "$project.projectCategory",
          },
          proposal: {
            _id: "$proposal._id",
            proposedBudget: "$proposal.proposedBudget",
            estimatedDuration: "$proposal.estimatedDuration",
            contractorId: "$proposal.contractorId",
            status: "$proposal.status",
          },
          contractor: {
            email: {
              $ifNull: ["$contractor.email", "$contractor.companyEmail"],
            },
          },
          client: {
            email: {
              $ifNull: ["$client.email", "$client.companyEmail"],
            },
          },
        },
      },
    ]);

    if (response.role === "client")
      projects = projects.map((p) => ({ ...p, contractor: null }));
    if (response.role === "contractor")
      projects = projects.map((p) => ({ ...p, client: null }));

    return {
      success: true,
      projects: JSON.parse(JSON.stringify(projects)),
    };
  } catch (error) {
    console.error("Error fetching hired projects:", error);
    return { success: false, error: error.message, projects: [] };
  }
}

export async function reviewMilestonesAction({ projectId, action }) {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };
    if (res.role !== "admin")
      return { success: false, message: "Only admin can take this action" };

    const newStatus = action === "approve" ? "approved" : "rejected";
    const objectJobId = new mongoose.Types.ObjectId(projectId);
    const query = { milestoneApproved: newStatus };
    if (newStatus === "approved") query.projectPhase = "pendingEscrowCreation";

    await dbConnect();
    await ProjectPost.findByIdAndUpdate(objectJobId, query);

    revalidatePath("/client/hiredProjects");
    return { success: true };
  } catch (error) {
    console.log("Escrow Error Details:", error.response?.data);
    console.log("Escrow Error:", JSON.stringify(error.response?.data, null, 2));
    console.error("Error reviewing milestones:", error);
    return { success: false, error: error.message };
  }
}
