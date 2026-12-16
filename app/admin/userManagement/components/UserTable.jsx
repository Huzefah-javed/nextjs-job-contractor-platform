"use client";

import { getPaginatedUsers } from "@/serverActions/getPaginatedUsers";
import { useState, useEffect, useActionState, useTransition } from "react";
import ContractorDetailsModal from "./ContractorDetailModal";
import ClientDetailsModal from "./ClientDetailModal";
import { userProfileStatus } from "@/serverActions/userProfileStatus";
import LoadingSpinner from "@/app/loading";
import socket from "@/config/socket.config";

export default function UserTable() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All Roles");
  const [status, setStatus] = useState("All Status");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(true);
  const [view, setView] = useState(null);

  const [isPending, startTransition] = useTransition();

  const handleAdminAction = (action, user) => {
    if (action === "view") return setView(user);
    if (!["approved", "suspend", "reject"].includes(action)) return;
    startTransition(async () => {
      await userProfileStatus(user, action);
      if (view) setView(null);
      setRefreshKey((prev) => !prev);
      socket.emit("notification", {
        receiverId: user,
        msg: `Your account has been ${action} by admin`,
        byAdmin: true,
      });
    });
  };
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      const result = await getPaginatedUsers({
        page,
        limit: 10,
        search,
        role,
        status,
      });

      if (result.success) {
        setUsers(result.Users);
        setTotalPages(result.totalPages);
      }
      setIsLoading(false);
    }

    loadData();
  }, [page, search, role, status, refreshKey]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {isPending && <LoadingSpinner />}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full">
          <div className="relative w-full sm:w-64 min-w-0">
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[38px] pl-4 pr-4 py-2 bg-gray-100 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto min-h-[38px] bg-gray-100 px-4 py-2 text-sm rounded-full focus:outline-none text-gray-700 cursor-pointer"
          >
            <option>All Roles</option>
            <option>Client</option>
            <option>Contractor</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-auto min-h-[38px] bg-gray-100 px-4 py-2 text-sm rounded-full focus:outline-none text-gray-700 cursor-pointer"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Suspended</option>
            <option>Pending</option>
          </select>
        </div>
      </div>

      <div className="bg-white border rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400 text-xs sm:text-sm">
            Updating table view...
          </div>
        ) : users?.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-xs sm:text-sm">
            No matching user records found.
          </div>
        ) : (
          <>
            {/* Mobile / Tablet Card View (< lg) */}
            <div className="divide-y divide-gray-100 lg:hidden">
              {users?.map((user) => (
                <div
                  key={user._id}
                  className="p-4 space-y-3 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-gray-800 break-words">
                        {user.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-gray-500 mt-0.5">
                        <span className="capitalize">{user.role}</span>
                        <span>•</span>
                        <span className="break-words">
                          {user.region || "N/A"}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white capitalize ${
                        user.profileStatus === "approved"
                          ? "bg-green-500"
                          : user.profileStatus === "suspend"
                            ? "bg-orange-500"
                            : user.profileStatus === "reject"
                              ? "bg-red-500"
                              : "bg-yellow-500"
                      }`}
                    >
                      {user.profileStatus}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAdminAction("view", user)}
                      className="px-3 py-1.5 min-h-[30px] bg-gray-300 text-white rounded-full text-[10px] font-bold hover:bg-gray-400 transition-colors cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminAction("approved", user._id)}
                      className="px-3 py-1.5 min-h-[30px] bg-green-600 text-white rounded-full text-[10px] font-bold hover:bg-green-700 transition-colors cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminAction("suspend", user._id)}
                      className="px-3 py-1.5 min-h-[30px] bg-orange-600 text-white rounded-full text-[10px] font-bold hover:bg-orange-700 transition-colors cursor-pointer"
                    >
                      Suspend
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdminAction("reject", user._id)}
                      className="px-3 py-1.5 min-h-[30px] bg-red-600 text-white rounded-full text-[10px] font-bold hover:bg-red-700 transition-colors cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (lg+) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-[11px] font-bold text-emerald-600 uppercase bg-gray-50">
                    <th className="py-4 px-6">Name</th>
                    <th className="py-4 px-6">Role</th>
                    <th className="py-4 px-6">Region</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs font-semibold text-gray-600 divide-y">
                  {users?.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-4 px-6 text-gray-800">{user.name}</td>
                      <td className="py-4 px-6 capitalize">{user.role}</td>
                      <td className="py-4 px-6">{user.region || "N/A"}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] text-white capitalize ${
                            user.profileStatus === "approved"
                              ? "bg-green-500"
                              : user.profileStatus === "suspend"
                                ? "bg-orange-500"
                                : user.profileStatus === "reject"
                                  ? "bg-red-500"
                                  : "bg-yellow-500"
                          }`}
                        >
                          {user.profileStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAdminAction("view", user)}
                            className="px-3 py-1 bg-gray-300 text-white rounded-full text-[10px] font-bold hover:bg-gray-400 transition-colors cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleAdminAction("approved", user._id)
                            }
                            className="px-3 py-1 bg-green-600 text-white rounded-full text-[10px] font-bold hover:bg-green-700 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleAdminAction("suspend", user._id)
                            }
                            className="px-3 py-1 bg-orange-600 text-white rounded-full text-[10px] font-bold hover:bg-orange-700 transition-colors cursor-pointer"
                          >
                            Suspend
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleAdminAction("reject", user._id)
                            }
                            className="px-3 py-1 bg-red-600 text-white rounded-full text-[10px] font-bold hover:bg-red-700 transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t text-xs font-semibold text-gray-600">
              <div>
                Page {page} of {totalPages}
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex-1 sm:flex-initial min-h-[36px] px-4 py-1.5 rounded-full border disabled:opacity-50 hover:bg-gray-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex-1 sm:flex-initial min-h-[36px] px-4 py-1.5 rounded-full border disabled:opacity-50 hover:bg-gray-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {view && view?.role === "contractor" && (
        <ContractorDetailsModal
          user={view}
          onClose={() => setView(null)}
          onApprove={() => handleAdminAction("approved", view._id)}
          onReject={() => handleAdminAction("reject", view._id)}
        />
      )}
      {view && view?.role === "client" && (
        <ClientDetailsModal
          client={view}
          onClose={() => setView(null)}
          onApprove={() => handleAdminAction("approved", view._id)}
          onReject={() => handleAdminAction("reject", view._id)}
        />
      )}
    </div>
  );
}
