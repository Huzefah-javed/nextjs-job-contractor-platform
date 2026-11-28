"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { Escrow } from "@/schemas/escrow.schema";

export async function projectEscrowDetails(projectId) {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    let selectedFields =
      "clientEscrowStatus proposalEscrowStatus transactionId";
    if (res.role === "client")
      selectedFields += " clientNextUrl clientEscrowVerified";
    if (res.role === "contractor")
      selectedFields += " contractorNextUrl contractorEscrowVerified";

    await dbConnect();
    const result = await Escrow.findOne({ projectId })
      .select(selectedFields)
      .lean();
    if (
      res.role === "client" &&
      result.clientEscrowStatus !== "termsPending" &&
      result.proposalEscrowStatus !== "termsPending"
    ) {
      result.paymentLink = `https://www.escrow-sandbox.com/transactions/${result?.transactionId}/payment`;
    }
    if (result.clientEscrowStatus === "payment_sent") {
      result.checkStatusLink = `https://www.escrow-sandbox.com/transactions/${result?.transactionId}`;
    }
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      data: "something went wrong",
    };
  }
}
