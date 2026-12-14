"use client";

import React, { useState, useEffect } from "react";
import TopMenu from "../../components/topmenu/topmenu";
import { useRouter, useParams, usePathname } from "next/navigation";
import Link from "next/link";

interface UserRecord {
  _id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  profilepicture: string;
  moderationStatus: string;
}

interface ApiUser {
  _id: string;
  username: string;
  profilepicture: string;
  moderationStatus: string;
  fname: string;
  lname: string;
  email: string;
  role: string;
}

const AdminSidebar = () => {
  const pathname = usePathname();
  const params = useParams();
  const adminid = params.adminid || "1";

  const links = [
    { name: "📊 Stats", href: `/pages/Moderation/${adminid}` },
    { name: "🆕 New Listings", href: `/pages/Moderation/${adminid}/NewListings` },
    { name: "📚 All Listings", href: `/pages/Moderation/${adminid}/AllListings` },
    { name: "👥 All Users", href: `/pages/Moderation/${adminid}/AllUsers` },
    { name: "➕ Add Moderator", href: `/pages/Moderation/${adminid}/AddModerator` },
  ];

  return (
    <div className="w-56 shrink-0 bg-purple rounded-card p-4 self-start sticky top-20 hidden md:block">
      <div className="font-monument-ultra text-white text-base mb-6 p-2">
        Admin Panel
      </div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-card font-monument-black text-sm transition-all ${
                isActive
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

const AllUsers = () => {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/admin/users");
        const data: ApiUser[] = await response.json();

        const usersList: UserRecord[] = data.map((user) => ({
          _id: user._id,
          username: user.username || "unknown",
          name: `${user.fname || ""} ${user.lname || ""}`.trim() || "Unknown User",
          email: user.email || "No email provided",
          role: user.role || "user",
          profilepicture: user.profilepicture,
          moderationStatus: user.moderationStatus || "approved",
        }));

        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  const handleSuspendSeller = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/moderate`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus: "suspended" }),
      });

      if (!response.ok) {
        throw new Error(`Failed to suspend user: ${response.statusText}`);
      }

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, moderationStatus: "suspended" } : user
        )
      );
    } catch (error) {
      console.error("Error suspending user and rejecting books:", error);
    }
  };

  const handleUnsuspendSeller = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/moderate`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus: "approved" }),
      });

      if (!response.ok) {
        throw new Error(`Failed to unsuspend user: ${response.statusText}`);
      }

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user._id === userId ? { ...user, moderationStatus: "approved" } : user
        )
      );
    } catch (error) {
      console.error("Error unsuspending user and approving books:", error);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return "bg-gold/20 text-gold";
      case "moderator":
        return "bg-purple/10 text-purple";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <TopMenu />
      
      <div className="flex gap-6 flex-1 px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        <AdminSidebar />
        
        <main className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <h1 className="font-monument-ultra text-2xl text-purple-dark">All Users</h1>
            <span className="bg-purple/10 text-purple rounded-pill px-3 py-1 font-monument-black text-sm">
              {users.length} Total
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.length > 0 ? (
              users.map((user) => (
                <div key={user._id} className="bg-bg-white rounded-card p-5 shadow-sm border border-gray-100 flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    {user.profilepicture ? (
                      <img 
                        src={user.profilepicture} 
                        alt={user.username} 
                        className="w-14 h-14 rounded-full object-cover border-2 border-purple/10"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-purple/10 text-purple font-monument-ultra text-xl flex items-center justify-center border-2 border-purple/20">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    
                    <div className="flex flex-col items-end gap-2">
                      <span className={`rounded-pill px-2 py-0.5 text-xs font-monument-black uppercase ${getRoleBadge(user.role)}`}>
                        {user.role}
                      </span>
                      <span className={`rounded-pill px-2 py-0.5 text-xs font-monument-black uppercase ${
                        user.moderationStatus === "suspended" 
                          ? "bg-red-100 text-red-700" 
                          : "bg-green-100 text-green-700"
                      }`}>
                        {user.moderationStatus === "suspended" ? "Suspended" : "Active"}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-monument-black text-text-primary text-base truncate mb-1" title={user.name}>
                    {user.name}
                  </h3>
                  <p className="font-monument text-text-secondary text-xs mb-1 truncate">@{user.username}</p>
                  <p className="font-monument text-text-secondary text-xs truncate mb-5">{user.email}</p>

                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <button
                      onClick={() => router.push(`/pages/seller/${user._id}/SellerPage`)}
                      className="bg-bg text-text-primary rounded-button px-3 py-2 text-xs font-monument-black hover:bg-gray-100 transition-colors"
                    >
                      View Profile
                    </button>
                    
                    {user.moderationStatus === "suspended" ? (
                      <button
                        onClick={() => handleUnsuspendSeller(user._id)}
                        className="bg-green-500 text-white rounded-button px-3 py-2 text-xs font-monument-black hover:bg-green-600 transition-colors"
                      >
                        Activate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSuspendSeller(user._id)}
                        className="bg-red-500 text-white rounded-button px-3 py-2 text-xs font-monument-black hover:bg-red-600 transition-colors"
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 py-12 text-center bg-bg-white rounded-card border border-dashed border-gray-200">
                <p className="font-monument-regular text-text-secondary">No users found.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AllUsers;