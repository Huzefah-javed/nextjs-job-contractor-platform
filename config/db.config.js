import mongoose from "mongoose";

export const dbConnect = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  try {
    await mongoose.connect(process.env.MONGOOSE_URL);
    console.log("mongo connected");
  } catch (error) {
    console.error("Error happens in database connection:", error);
    throw error;
  }
};
