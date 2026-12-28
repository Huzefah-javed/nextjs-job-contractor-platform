"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { escrowMilestone } from "@/helpers/escrowApisFunc";
import { Escrow } from "@/schemas/escrow.schema";
import { ProjectPost } from "@/schemas/project.schema";

export async function updateMilestoneStatusAction(
  escrowId,
  milestoneId,
  newStatus,
  clientEmail,
  transactionId,
  escrowMilestoneId,
  allReleaseStatusDone = false,
  allMilestoneDone = false,
) {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    let allowedStatuses;
    if (res.role === "admin") {
      allowedStatuses = ["completed"];
    } else {
      allowedStatuses = ["approved", "underprogress"];
    }

    let normalizedStatus = newStatus?.toLowerCase();

    if (!allowedStatuses.includes(normalizedStatus.toLowerCase())) {
      return { success: false, message: "Invalid status value provided" };
    }
    if (normalizedStatus === "completed" && res.role === "admin") {
      const res = await escrowMilestone.receiveMilestone(
        transactionId,
        escrowMilestoneId,
        clientEmail,
      );
    }

    dbConnect();

    const updateFieldQuery = {
      $set: { "milestones.$.status": newStatus },
    };

    if (allReleaseStatusDone && res.role === "admin") {
      updateFieldQuery.$set.milestoneReleaseRequired = false;
    }

    if (allMilestoneDone && res.role === "admin") {
      updateFieldQuery.$set.milestoneReleaseRequired = false;
      updateFieldQuery.$set.isProjectCompleted = true;
    }

    if (normalizedStatus === "approved") {
      updateFieldQuery.$set.milestoneReleaseRequired = true;
    }

    const updatedProject = await Escrow.findOneAndUpdate(
      {
        _id: escrowId,
        "milestones._id": milestoneId,
      },
      updateFieldQuery,
      { new: true },
    );

    if (!updatedProject) {
      return { success: false, message: "Project or milestone not found" };
    }

    

    return {
      success: true,
      message: `Milestone status successfully updated to ${normalizedStatus}`,
    };
  } catch (error) {
    console.error("Error updating milestone status:", error);
    return { success: false, message: "Internal server error" };
  }
}
