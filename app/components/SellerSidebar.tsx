"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface SidebarProps {
  userid: string;
}

const SellerSidebar: React.FC<SidebarProps> = ({ userid }) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", href: `/pages/SellerDashboard/${userid}/dashboard`, icon: "📊" },
    { name: "My Books", href: `/pages/SellerDashboard/${userid}/ViewBook`, icon: "📚" },
    { name: "Add Book", href: `/pages/SellerDashboard/${userid}/AddBook`, icon: "➕" },
    { name: "Messages", href: `/pages/SellerDashboard/${userid}/Message`, icon: "💬" },
    { name: "Exchange", href: `/pages/exchange`, icon: "🔄" },
    { name: "Orders", href: `/pages/orders`, icon: "📦" },
    { name: "Settings", href: `/pages/SellerDashboard/${userid}/Settings`, icon: "⚙️" },
  ];

  const sidebarContent = (
    <>
      <div className="font-monument-ultra text-purple text-lg mb-6 p-2 flex justify-between items-center">
        <span>Dashboard</span>
        <button className="lg:hidden text-text-primary text-xl" onClick={() => setIsOpen(false)}>
          &times;
        </button>
      </div>
      <nav className="flex-1 flex flex-col gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-card font-monument-black text-sm transition-all duration-200 ${
                isActive
                  ? "bg-purple text-white"
                  : "text-text-secondary hover:bg-bg hover:text-purple"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-4 border-t border-gray-100">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-card font-monument-black text-sm text-red-500 hover:bg-red-50 transition-all duration-200"
        >
          <span className="text-lg">🚪</span>
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-24 left-4 z-40 bg-purple text-white p-2 rounded-button shadow-md flex items-center justify-center w-10 h-10"
      >
        &#9776;
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 shrink-0 bg-bg-white rounded-card shadow-sm p-4 sticky top-20 self-start flex-col min-h-[calc(100vh-80px)]">
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
          <div className="relative w-64 max-w-[80%] bg-bg-white h-full p-4 flex flex-col overflow-y-auto shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default SellerSidebar;
