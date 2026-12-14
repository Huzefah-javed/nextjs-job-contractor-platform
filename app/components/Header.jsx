"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="w-full bg-white border border-[#6D28D9] px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between font-sans relative">
      <div className="flex items-center shrink-0">
        <Link href="/" onClick={closeMenu} className="flex items-center">
          <img
            src="/logo.png"
            alt="Project Contract Connect Logo"
            className="h-9 sm:h-10 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Desktop Navigation & Actions */}
      <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 ml-auto">
        <nav className="flex items-center space-x-4 xl:space-x-5 text-sm font-medium">
          <Link
            href="/"
            className="text-[#22C55E] hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            Home
          </Link>
          <Link
            href="/contractor/exploreJobs"
            className="text-[#4B5563] hover:text-black transition-colors whitespace-nowrap"
          >
            Find Jobs
          </Link>
          <Link
            href="/client/activeJobs"
            className="text-[#4B5563] hover:text-black transition-colors whitespace-nowrap"
          >
            Hire Contractors
          </Link>
          <a
            href="/contractor/activeJobs"
            className="text-[#4B5563] hover:text-black transition-colors whitespace-nowrap"
          >
            My Contracted Works
          </a>
        </nav>

        <div className="flex items-center space-x-2.5 xl:space-x-3 text-sm font-medium shrink-0">
          <button
            type="button"
            className="bg-[#16A34A] text-white px-4 xl:px-5 py-2.5 rounded-full hover:bg-[#15803D] transition-colors shadow-sm whitespace-nowrap cursor-pointer"
          >
            Open Dashboard
          </button>

          <Link
            href="/login"
            className="border border-[#9CA3AF] text-[#1F2937] px-4 xl:px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            login in
          </Link>

          <Link
            href="/signup"
            className="bg-[#1F2937] text-white px-4 xl:px-5 py-2.5 rounded-xl hover:bg-[#111827] transition-colors whitespace-nowrap"
          >
            Join
          </Link>
        </div>
      </div>

      {/* Mobile Burger Trigger */}
      <button
        type="button"
        onClick={() => setIsMenuOpen(true)}
        aria-label="Open menu"
        aria-expanded={isMenuOpen}
        className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 text-[#1F2937] hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Backdrop Overlay */}
      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          isMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Left Slide-In Drawer */}
      <aside
        aria-label="Mobile navigation"
        className={`fixed top-0 left-0 z-50 h-full w-72 max-w-[85vw] bg-white border-r border-[#6D28D9] shadow-xl flex flex-col justify-between p-6 transition-transform duration-300 ease-in-out lg:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-gray-100">
            <Link href="/" onClick={closeMenu} className="flex items-center">
              <img
                src="/logo.png"
                alt="Project Contract Connect Logo"
                className="h-9 w-auto object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-gray-200 text-[#1F2937] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col space-y-4 mt-6 text-sm font-medium">
            <Link
              href="/"
              onClick={closeMenu}
              className="text-[#22C55E] hover:opacity-80 transition-opacity py-1"
            >
              Home
            </Link>
            <Link
              href="/contractor/exploreJobs"
              onClick={closeMenu}
              className="text-[#4B5563] hover:text-black transition-colors py-1"
            >
              Find Jobs
            </Link>
            <Link
              href="/client/activeJobs"
              onClick={closeMenu}
              className="text-[#4B5563] hover:text-black transition-colors py-1"
            >
              Hire Contractors
            </Link>
            <a
              href="/contractor/activeJobs"
              onClick={closeMenu}
              className="text-[#4B5563] hover:text-black transition-colors py-1"
            >
              My Contracted Works
            </a>
          </nav>
        </div>

        <div className="flex flex-col space-y-3 pt-6 border-t border-gray-100 text-sm font-medium">
          <button
            type="button"
            onClick={closeMenu}
            className="w-full bg-[#16A34A] text-white px-5 py-2.5 rounded-full hover:bg-[#15803D] transition-colors shadow-sm cursor-pointer"
          >
            Open Dashboard
          </button>

          <Link
            href="/login"
            onClick={closeMenu}
            className="w-full text-center border border-[#9CA3AF] text-[#1F2937] px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            login in
          </Link>

          <Link
            href="/signup"
            onClick={closeMenu}
            className="w-full text-center bg-[#1F2937] text-white px-5 py-2.5 rounded-xl hover:bg-[#111827] transition-colors"
          >
            Join
          </Link>
        </div>
      </aside>
    </header>
  );
}
