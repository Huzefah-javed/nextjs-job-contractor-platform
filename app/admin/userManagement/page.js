import { users } from "@/schemas/user.schema";
import UserTable from "./components/UserTable";
import { dbConnect } from "@/config/db.config";

export const revalidate = 600;

async function getMetricsData() {
  await dbConnect();

  const result = await users.aggregate([
    {
      $match: { role: { $in: ["contractor", "client"] } },
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: {
          $sum: {
            $cond: [
              { $eq: [{ $toLower: "$profileStatus" }, "approved"] },
              1,
              0,
            ],
          },
        },
        suspended: {
          $sum: {
            $cond: [{ $eq: [{ $toLower: "$profileStatus" }, "suspend"] }, 1, 0],
          },
        },
        pending: {
          $sum: {
            $cond: [{ $eq: [{ $toLower: "$profileStatus" }, "pending"] }, 1, 0],
          },
        },
      },
    },
  ]);

  return result[0] || { total: 0, active: 0, suspended: 0, pending: 0 };
}

export default async function UserManagementPage() {
  const metrics = await getMetricsData();

  return (
    <div className="w-full space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8 bg-[#FAFAFA] min-h-screen font-sans text-gray-800">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 min-w-0">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            User Management
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="min-w-0 bg-white border border-gray-100 rounded-xl p-3.5 sm:p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Users
          </div>
          <div className="text-lg sm:text-xl font-bold text-gray-800 break-words">
            {metrics.total}
          </div>
        </div>

        <div className="min-w-0 bg-white border border-gray-100 rounded-xl p-3.5 sm:p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Active Accounts
          </div>
          <div className="text-lg sm:text-xl font-bold text-gray-800 break-words">
            {metrics.active}
          </div>
        </div>

        <div className="min-w-0 bg-white border border-gray-100 rounded-xl p-3.5 sm:p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Suspended Accounts
          </div>
          <div className="text-lg sm:text-xl font-bold text-gray-800 break-words">
            {metrics.suspended}
          </div>
        </div>

        <div className="min-w-0 bg-white border border-gray-100 rounded-xl p-3.5 sm:p-4 text-center shadow-sm">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Pending Verifications
          </div>
          <div className="text-lg sm:text-xl font-bold text-gray-800 break-words">
            {metrics.pending}
          </div>
        </div>
      </div>

      <UserTable />
    </div>
  );
}
