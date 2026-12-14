"use client";

import React, { useState, useEffect } from "react";
import TopMenu from "../../components/topmenu/topmenu";
import { usePathname, useParams } from "next/navigation";
import Link from "next/link";

interface Moderator {
  name: string;
  email: string;
  role: string;
  phone: string;
  password: string;
}

interface ModeratorRecord {
  name: string;
  email: string;
  role: string;
  phone: string;
}

interface ApiModerator {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  role: string;
  contact: string;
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

const AddModerator = () => {
  const [moderator, setModerator] = useState<Moderator>({
    name: "",
    email: "",
    role: "Moderator",
    phone: "",
    password: "",
  });

  const [moderators, setModerators] = useState<ModeratorRecord[]>([]);

  const fetchModerators = async () => {
    try {
      const response = await fetch("/api/admin/moderators");
      const data: ApiModerator[] = await response.json();

      const moderatorsList: ModeratorRecord[] = data.map((mod) => ({
        name: `${mod.fname} ${mod.lname}`.trim(),
        email: mod.email,
        role: mod.role,
        phone: mod.contact,
      }));

      setModerators(moderatorsList);
    } catch (error) {
      console.error("Error fetching moderators:", error);
    }
  };

  useEffect(() => {
    fetchModerators();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setModerator({ ...moderator, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !moderator.name ||
      !moderator.email ||
      !moderator.phone ||
      !moderator.password
    ) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const nameParts = moderator.name.split(" ");
      const fname = nameParts[0] || moderator.name;
      const lname = nameParts.slice(1).join(" ") || "";

      const response = await fetch("/api/admin/moderators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: moderator.email,
          password: moderator.password,
          fname,
          lname,
          phone: moderator.phone,
          role: moderator.role,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add moderator");
      }

      alert("Moderator added successfully!");
      setModerator({ name: "", email: "", role: "Moderator", phone: "", password: "" });
      await fetchModerators();
    } catch (error: any) {
      console.error("Error adding moderator:", error);
      alert(error.message || "An error occurred");
    }
  };

  const handleRemove = async (_email: string) => {
    alert("Remove moderator feature coming soon");
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <TopMenu />
      
      <div className="flex gap-6 flex-1 px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        <AdminSidebar />
        
        <main className="flex-1 min-w-0 flex flex-col xl:flex-row gap-8 items-start">
          
          {/* Add Moderator Form */}
          <div className="w-full xl:w-[450px] bg-bg-white rounded-card p-8 shadow-sm border border-gray-100 shrink-0">
            <h2 className="font-monument-ultra text-2xl text-purple-dark mb-6">Add Moderator</h2>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-monument-black text-text-primary">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={moderator.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. John Doe"
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-monument-black text-text-primary">Email</label>
                <input
                  type="email"
                  name="email"
                  value={moderator.email}
                  onChange={handleChange}
                  required
                  placeholder="e.g. john@example.com"
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-monument-black text-text-primary">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={moderator.phone}
                  onChange={handleChange}
                  required
                  placeholder="e.g. +1 234 567 890"
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 outline-none transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-monument-black text-text-primary">Role</label>
                <select
                  name="role"
                  value={moderator.role}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 outline-none transition-all bg-white"
                >
                  <option value="Moderator">Moderator</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-monument-black text-text-primary">Password</label>
                <input
                  type="password"
                  name="password"
                  value={moderator.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 outline-none transition-all"
                />
              </div>

              <button 
                type="submit" 
                className="mt-4 bg-purple text-white rounded-button px-6 py-3 w-full font-monument-black hover:bg-purple-dark transition-all"
              >
                Add as Moderator
              </button>
            </form>
          </div>

          {/* Current Moderators List */}
          <div className="w-full flex-1 bg-bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-monument-ultra text-xl text-purple-dark">Current Staff</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-purple/5 border-b border-gray-100">
                    <th className="py-3 px-6 font-monument-black text-xs text-text-primary uppercase tracking-wider">Name</th>
                    <th className="py-3 px-6 font-monument-black text-xs text-text-primary uppercase tracking-wider">Contact</th>
                    <th className="py-3 px-6 font-monument-black text-xs text-text-primary uppercase tracking-wider">Role</th>
                    <th className="py-3 px-6 font-monument-black text-xs text-text-primary uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {moderators.length > 0 ? (
                    moderators.map((mod, index) => (
                      <tr key={index} className="border-b border-gray-50 hover:bg-bg transition-colors">
                        <td className="py-4 px-6">
                          <p className="font-monument-black text-sm text-text-primary">{mod.name}</p>
                        </td>
                        <td className="py-4 px-6 flex flex-col gap-0.5">
                          <span className="font-monument-regular text-sm text-text-secondary">{mod.email}</span>
                          <span className="font-monument-regular text-xs text-text-secondary/70">{mod.phone}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2 py-0.5 rounded-pill text-xs font-monument-black uppercase tracking-wider ${
                            mod.role.toLowerCase() === 'admin' ? 'bg-gold/20 text-gold' : 'bg-purple/10 text-purple'
                          }`}>
                            {mod.role}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            className="bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-button font-monument-black text-xs hover:bg-red-500 hover:text-white transition-all"
                            onClick={() => handleRemove(mod.email)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-text-secondary font-monument-regular text-sm">
                        No moderators found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AddModerator;