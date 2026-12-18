import { getSocketToken } from "@/serverActions/cookieAction";
import { io } from "socket.io-client";

const socket = io("https://job-applicataion-backend.onrender.com/", {
  withCredentials: true,
  transports: ["websocket"],
  token: async (cb) => cb({ token: await getSocketToken() }),
});

export default socket;
