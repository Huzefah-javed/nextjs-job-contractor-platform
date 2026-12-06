import { authAndGetUser } from "@/helpers/authAndGetUser";
import ContractorProfileCard from "../components/ContractorProfileBar";
import ContractorSidebar from "../components/ContractorSidebar";
import socket from "@/config/socket.config";

export default function ClientLayout({ children }) {


  useEffect(() => {
    async function joinRooms() {
      const res = await authAndGetUser();
      if (!res.success) return;
      socket.emit("joinAllRooms", { userId: res.id });
    }
    socket.on("connect", () => {
      console.log(`Connected to server with ID: ${socket.id}`);
      joinRooms();
    });

    if (socket.connected) joinRooms();
    return () => {
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    const handleReceiveMsg = async () => {
    not
    }
    socket.on("receiveMsg", handleReceiveMsg)
    return () => socket.off("receiveMsg", handleReceiveMsg);
  }, []);


  return (
    <div className="min-h-full flex ">
      <ContractorSidebar />
      <div className="flex-[80%]">{children}</div>
      <ContractorProfileCard />
    </div>
  );
}
