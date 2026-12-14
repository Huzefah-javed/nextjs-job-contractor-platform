"use server";

import { authAndGetUser } from "@/helpers/authAndGetUser";

export const isAlreadyLogin = async () => {
  try {
    const response = await authAndGetUser();
    if (response.success) {
      return {
        success: true,
        redirectUrl: `/${response.role}/dashboard`,
      };
    } else {
      return {
        success: false,
      };
    }
  } catch (error) {
    return {
      success: false,
    };
  }
};
