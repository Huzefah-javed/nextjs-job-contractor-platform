"use server";

import { authAndGetUser } from "@/helpers/authAndGetUser";
import { ProjectPost } from "@/schemas/project.schema";

export async function setupProjectMilestones(projectId, milestones) {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    const formattedMilestones = milestones.map((milestone) => {
      const numWeeks = parseFloat(milestone.weeks) || 0;
      return {
        title: milestone.title,
        description: milestone.description,
        amount: milestone.amount,
        deadline: `${numWeeks} ${numWeeks === 1 ? "week" : "weeks"}`,
        status: "pending",
      };
    });

    const updatedDocument = await ProjectPost.findByIdAndUpdate(
      projectId,
      {
        milestoneApproved: "pending",
        milestones: formattedMilestones,
      },
      { new: true },
    );

    if (!updatedDocument) {
      throw new Error("Project not found in the database.");
    }

    return { success: true, message: "Milestones configured successfully!" };
  } catch (error) {
    console.error("Error setting up milestones:", error);
    return { success: false, error: error.message };
  }
}
