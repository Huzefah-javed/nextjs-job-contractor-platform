import { io } from "socket.io-client";

const socket = io("https://jobapplicataionbackend-xuy35zhn.back4.app", {
  withCredentials: true,
});

export default socket;
