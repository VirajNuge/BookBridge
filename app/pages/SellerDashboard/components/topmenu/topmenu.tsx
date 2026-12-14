"use client";
import React from "react";
import { useSession } from "next-auth/react";

interface SideTopMenuProps {
  userid?: string;
}

const SideTopMenu: React.FC<SideTopMenuProps> = ({ userid }) => {
  const { data: session } = useSession();
  const user = session?.user as
    | {
        id: string;
        name: string;
        role: string;
        profilepicture: string;
      }
    | undefined;

  return (
    <div className="flex items-center justify-between w-full bg-bg-white rounded-card p-4 shadow-sm mb-6">
      <div className="flex items-center gap-4">
        {/* Placeholder for left-side actions, e.g. search or breadcrumbs if needed */}
        <h1 className="font-monument-black text-purple hidden sm:block text-lg">Seller Dashboard</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block leading-tight">
          <h1 className="text-sm font-monument-black text-text-primary">{user ? user.name : "Loading..."}</h1>
          <p className="text-xs font-monument text-text-secondary capitalize">{user?.role || "Seller"}</p>
        </div>
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gold shadow-sm shrink-0">
          <img 
            src={user?.profilepicture || "/pp.jpg"} 
            alt="profile" 
            className="object-cover w-full h-full" 
          />
        </div>
      </div>
    </div>
  );
};

export default SideTopMenu;
