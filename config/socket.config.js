import { getSocketToken } from "@/serverActions/cookieAction";
import { io } from "socket.io-client";

const socket = io("https://job-applicataion-backend.onrender.com", {
  transports: ["websocket"],
  auth: async (cb) => cb({ token: await getSocketToken() }),
  withCredentials: true,
});

export default socket;
