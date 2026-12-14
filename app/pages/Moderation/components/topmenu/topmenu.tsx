"use client";
import React from "react";
import { useSession } from "next-auth/react";

const SideTopMenu: React.FC = () => {
  const { data: session } = useSession();
  const user = session?.user as
    | {
        id: string;
        name: string;
        role: string;
      }
    | undefined;

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-purple">
      <div className="bg-white rounded-pill px-4 py-2 shadow-sm">
        <img src="/logo-bookbridge.svg?v=2" className="h-8 w-auto" alt="BOOKBRIDGE logo" />
      </div>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden">
          <img src="/pp.jpg" alt="profile" className="w-full h-full object-cover" />
        </div>
        <div className="text-white">
          <h1 className="font-monument-regular text-sm">{user?.name || "Loading..."}</h1>
          <p className="font-monument text-xs opacity-75">{user?.role || ""}</p>
        </div>
      </div>
    </div>
  );
};

export default SideTopMenu;
