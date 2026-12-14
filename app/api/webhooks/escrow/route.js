import { dbConnect } from "@/config/db.config";
import { checkTransactionDetails } from "@/helpers/escrowApisFunc";
import { Escrow } from "@/schemas/escrow.schema";
import { ProjectPost } from "@/schemas/project.schema";
import { createNotification } from "@/serverActions/notificationActions";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();

    await dbConnect();

    const { event, transaction_id, item_ids } = body;
    console.log(body);
    const isHappened = await checkTransactionDetails({
      event,
      item_ids,
      transaction_id,
    });
    if (!isHappened) {
      return NextResponse.json({ received: false }, { status: 403 });
    }
    switch (event) {
      case "agree":
        const agreedResult = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          {
            proposalEscrowStatus: "termsAccepted",
            clientEscrowStatus: "termsAccepted",
          },
        );
        await Promise.all([
          createNotification({
            receiverId: agreedResult.clientId,
            msg: `Both parties has agreed with the term. Escrow transaction id for that is ${agreedResult.transactionId}`,
            link: "/client/hiredProjects",
          }),
          createNotification({
            receiverId: agreedResult.contractorId,
            msg: `Both parties has agreed with the term. Escrow transaction id for that is ${agreedResult.transactionId}`,
            link: "/contractor/myProjects",
          }),
        ]);
        break;
      case "payment_sent":
        const paymentSentEscrow = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          { clientEscrowStatus: "payment_sent" },
        );
        await Promise.all([
          createNotification({
            receiverId: paymentSentEscrow.clientId,
            msg: `Your payment has successfully sent to Escrow for transaction id is ${paymentSentEscrow.transactionId} `,
            link: "/client/hiredProjects",
          }),
          createNotification({
            receiverId: paymentSentEscrow.contractorId,
            msg: `Client has successfully sent payment to Escrow for transaction id is ${paymentSentEscrow.transactionId} `,
            link: "/contractor/myProjects",
          }),
        ]);
        break;
      case "payment_approved":
        const paymentApprovedEscrow = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          { clientEscrowStatus: "payment_approved", activeAt: new Date() },
        );
        await Promise.all([
          createNotification({
            receiverId: paymentApprovedEscrow.clientId,
            msg: `Your payment has successfully approved by the Escrow for transaction id is ${paymentApprovedEscrow.transactionId} `,
            link: "/client/hiredProjects",
          }),
          createNotification({
            receiverId: paymentApprovedEscrow.contractorId,
            msg: `Client payment has successfully approved by the Escrow for transaction id is ${paymentApprovedEscrow.transactionId} `,
            link: "/contractor/myProjects",
          }),
        ]);

        break;
      case "ship":
        const shippedResponse = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          { "milestones.$[elem].status": "pending" },
          {
            arrayFilters: [{ "elem.escrowMilestoneId": { $in: item_ids } }],
          },
        );
        await Promise.all([
          createNotification({
            receiverId: shippedResponse.clientId,
            msg: `Contractor has successfully shipped one or more milestone for Escrow transaction id ${shippedResponse.transactionId}.`,
            link: "/client/hiredProjects",
          }),
          createNotification({
            receiverId: shippedResponse.contractorId,
            msg: `you successfully shipped one or more milestone for Escrow transaction id ${shippedResponse.transactionId}, wait for client response`,
            link: "/contractor/myProjects",
          }),
        ]);
        break;
      case "receive":
        const response = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          { "milestones.$[elem].status": "completed" },
          {
            arrayFilters: [{ "elem.escrowMilestoneId": { $in: item_ids } }],
            returnDocument: "after",
          },
        );
        await Promise.all([
          createNotification({
            receiverId: response.clientId,
            msg: `you have successfully received one or more milestone for Escrow transaction id ${response.transactionId}. Now wait for admin to release the fund`,
            link: "/client/hiredProjects",
          }),
          createNotification({
            receiverId: response.contractorId,
            msg: `Client has successfully received one or more milestone for Escrow transaction id ${response.transactionId}. Now wait for admin to release the fund`,
            link: "/contractor/myProjects",
          }),
        ]);
        break;

      case "accept":
        const res = await Escrow.findOneAndUpdate(
          { transactionId: transaction_id },
          { "milestones.$[elem].status": "completedWithPayment" },
          {
            arrayFilters: [{ "elem.escrowMilestoneId": { $in: item_ids } }],
            returnDocument: "after",
          },
        );

        let approvedMilestones = res.milestones.filter(
          (p) => p.status === "completedWithPayment",
        ).length;
        let totalMilestones = res.milestones.length;

        if (approvedMilestones === totalMilestones) {
          await Promise.all([
            Escrow.findByIdAndUpdate(res._id, {
              isProjectCompleted: true,
              milestoneReleaseRequired: false,
            }),
            ProjectPost.findOneAndUpdate(
              { escrowId: res._id },
              { projectPhase: "completed" },
            ),
            createNotification({
              receiverId: res.clientId,
              msg: `Contractor has successfully received payment of one or more milestone for Escrow transaction id ${agreedResult.transactionId}`,
              link: "/client/hiredProjects",
            }),
            createNotification({
              receiverId: res.contractorId,
              msg: `You has successfully received payment of one or more milestone for Escrow transaction id ${agreedResult.transactionId}`,
              link: "/contractor/myProjects",
            }),
          ]);
        }
        break;
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
