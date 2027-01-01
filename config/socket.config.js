import { io } from "socket.io-client";

const socket = io("https://job-applicataion-backend.onrender.com", {
  transports: ["websocket"],
  auth: async (cb) => {
    try {
      const r = await fetch("/api/socketToken", { credentials: "include" });
      const data = r.ok ? await r.json() : { token: null };
      cb({ token: data.token });
    } catch {
      cb({ token: null });
    }
  },
  withCredentials: true,
});

export default socket;
