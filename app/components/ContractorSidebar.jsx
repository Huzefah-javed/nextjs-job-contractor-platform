"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Menu, MessageSquare, X } from "lucide-react";
import { logoutAction } from "@/serverActions/login";

export default function ContractorSidebar({
  setMsgCount,
  msgCount,
  setIsNotificationOpen,
  setNotificationCount,
  notificationCount,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { label: "Dashboard", href: "/contractor/dashboard" },
    { label: "My projects", href: "/contractor/myProjects" },
    { label: "find Jobs", href: "/contractor/exploreJobs" },
    { label: "chats", href: "/contractor/chats" },
  ];

  const clients = [
    {
      name: "Michael Harper",
      role: "Commercial Property Manager",
      image: "/clients/michael.jpg",
    },
    {
      name: "Olivia Bennett",
      role: "Real Estate Investor",
      image: "/clients/olivia.jpg",
    },
  ];

  const handleLogout = async () => {
    const response = await logoutAction();
    if (response.success) {
      router.push("/login");
    }
  };

  const sidebarContent = (
    <>
      <div className="flex flex-col gap-8">
        <div className="space-y-5">
          <div className="flex items-center justify-between pl-2">
            <div className="text-gray-500 text-xs font-bold tracking-wider uppercase">
              Contractor Panel
            </div>
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-5">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const isChatItem = item.label === "chats";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (isChatItem) setMsgCount(0);
                    setIsMobileOpen(false);
                  }}
                  className={`inline-flex items-center gap-2 text-sm font-semibold pl-2 transition-colors ${
                    isActive
                      ? "text-[#22C55E]"
                      : "text-gray-700 hover:text-gray-900"
                  }`}
                >
                  {isChatItem && (
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{item.label}</span>
                  {isChatItem && msgCount > 0 && (
                    <span className="ml-0.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#22C55E]/15 px-1 text-[11px] font-bold leading-none text-[#16A34A] ring-1 ring-[#22C55E]/30 align-middle">
                      {msgCount > 99 ? "99+" : msgCount}
                    </span>
                  )}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setIsNotificationOpen(true);
                setNotificationCount(0);
                setIsMobileOpen(false);
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold pl-2 transition-colors text-[#22C55E]"
            >
              <Bell className="w-4 h-4 flex-shrink-0" />
              <span>Notifications</span>
              {notificationCount > 0 && (
                <span className="ml-0.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#22C55E]/15 px-1 text-[11px] font-bold leading-none text-[#16A34A] ring-1 ring-[#22C55E]/30 align-middle">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="space-y-4">
          <div className="text-gray-500 text-xs font-bold tracking-wider uppercase pl-2">
            Contractors
          </div>

          <div className="flex flex-col gap-4 pl-2">
            <Link
              href="/contractor/field-representatives"
              onClick={() => setIsMobileOpen(false)}
              className={`text-sm font-semibold transition-colors ${
                pathname === "/contractor/field-representatives"
                  ? "text-[#22C55E]"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              Field Representatives
            </Link>

            <Link
              href="/contractor/add-representative"
              onClick={() => setIsMobileOpen(false)}
              className="text-xs font-bold text-gray-300 hover:text-gray-400 transition-colors flex items-center gap-1"
            >
              <span>+</span> Add Representative
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-gray-500 text-xs font-bold tracking-wider uppercase pl-2">
            Clients
          </div>

          <div className="flex flex-col gap-4 pl-2">
            {clients.map((client, index) => (
              <div key={index} className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                  <Image
                    src={client.image}
                    alt={client.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-gray-800 leading-tight truncate">
                    {client.name}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium truncate">
                    {client.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 pt-8">
        <div className="text-gray-500 text-xs font-bold tracking-wider uppercase pl-2">
          Settings
        </div>

        <div className="flex flex-col gap-4">
          <Link
            href="/contractor/settings"
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-2 text-sm font-semibold pl-2 transition-colors ${
              pathname === "/contractor/settings"
                ? "text-[#22C55E]"
                : "text-gray-700 hover:text-gray-900"
            }`}
          >
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.99l1.005.831a1.125 1.125 0 01.26 1.43l-1.297 2.247a1.125 1.125 0 01-1.37.491l-1.216-.456c-.356-.133-.751-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.37-.49l-1.296-2.247a1.125 1.125 0 01.26-1.43l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.831a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>Settings</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsMobileOpen(false);
              handleLogout();
            }}
            className="flex items-center gap-2 text-sm font-semibold pl-2 text-[#EF4444] hover:text-red-700 transition-colors w-full text-left cursor-pointer"
          >
            <svg
              className="w-4 h-4 flex-shrink-0 rotate-180"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
              />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Fixed Left-Corner Burger Button on Small Screens */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="Open contractor menu"
        aria-expanded={isMobileOpen}
        className="fixed top-4 left-4 z-40 lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#16A34A] text-white shadow-lg hover:bg-[#15803D] transition-colors cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Backdrop */}
      <div
        onClick={() => setIsMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          isMobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Mobile Left Slide-In Drawer */}
      <aside
        aria-label="Contractor Sidebar Mobile"
        className={`fixed top-0 left-0 z-50 h-screen w-72 max-w-[85vw] bg-white border-r border-gray-100 flex flex-col justify-between px-6 py-8 font-sans overflow-y-auto shadow-xl transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      <aside className="hidden lg:flex lg:flex-[25%] lg:min-w-[250px] lg:max-w-[300px] h-screen sticky top-0 bg-white border-r border-gray-100 flex-col justify-between px-6 py-8 font-sans overflow-y-auto">
        {sidebarContent}
      </aside>
    </>
  );
}
