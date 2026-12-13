"use client";

import { useActionState, useEffect, useState } from "react";
import JoinRoleSelection from "./components/RoleSelector";
import FreelancerJoin from "./components/FreelancerJoin";
import ClientJoin from "./components/ClientJoin";
import { clientSignupAction } from "@/serverActions/clientSignup";
import { contractorSignupAction } from "@/serverActions/contractorSignup";
import { createNotification } from "@/serverActions/notificationActions";
import LoadingSpinner from "../loading";

export default function Signup() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [state, formAction, isPending] = useActionState(
    contractorSignupAction,
    {},
  );
  const clientAct = useActionState(clientSignupAction, {});

  const handleFormSubmission = async (formData) => {
    formData.append("role", selectedRole);
    if (selectedRole === "contractor") await formAction(formData);
    if (selectedRole === "client") await clientAct[1](formData);
  };

  useEffect(() => {
    const pushNotification = async () => {
      await Promise.all([
        createNotification({
          receiverId: null,
          msg: "A new user has joined the platform",
          link: "/admin/userManagement",
          forAdmin: true,
        }),
        createNotification({
          receiverId: state.userId,
          msg: "Account created, wait for admin to approve",
        }),
      ]);
    };
    if (state.success) {
      pushNotification();
    }
  }, [state]);

  return (
    <>
      {isPending && <LoadingSpinner />}
      {!selectedRole && (
        <JoinRoleSelection
          setSelectedRole={setSelectedRole}
          selectedRole={selectedRole}
        />
      )}
      {selectedRole && selectedRole === "contractor" && (
        <FreelancerJoin
          handleFormSubmission={handleFormSubmission}
          stateErrors={state.errors}
        />
      )}
      {selectedRole && selectedRole === "client" && (
        <ClientJoin
          handleFormSubmission={handleFormSubmission}
          stateErrors={state.errors}
        />
      )}
    </>
  );
}
