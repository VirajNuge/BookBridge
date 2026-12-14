"use client";

import React, { useEffect, useState } from "react";
import LoadingScreen from "../../../../components/loadingscreen/loadingscreen"; // Import Loading Screen Component
import { useRouter } from "next/navigation"; // Next.js Router

const SideMenu = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [adminid, setAdminid] = useState("");

  useEffect(() => {
    // Get adminid from sessionStorage
    const storedAdminId = sessionStorage.getItem("adminid");
    if (storedAdminId) {
      setAdminid(storedAdminId);
    } else {
      // Redirect to login page if no adminid is found
      router.push("/LoginPages/adminlogin");
    }
  }, []);

  const handleNavigation = (page: string) => {
    if (!adminid) return;
    setLoading(true);
    setTimeout(() => {
      router.push(`/pages/Moderation/${adminid}/${page}`);
      setLoading(false);
    }, 1500);
  };

  const btnClass = "flex items-center gap-3 px-4 py-3 text-white bg-transparent border-none rounded-button font-monument text-sm cursor-pointer hover:bg-[#4C1D95] w-full text-left transition-colors";

  return (
    <>
      {loading && <LoadingScreen />}
      <div className="w-full md:w-[280px] flex-shrink-0 flex flex-col gap-2 bg-purple rounded-card p-4">
        <button className={btnClass} onClick={() => handleNavigation("NewListings")}>
          <img src="/dashhome.svg" alt="Dashboard Icon" className="w-5 h-5" /> New Listings
        </button>
        <button className={btnClass} onClick={() => handleNavigation("AllListings")}>
          <img src="/dashadd.svg" alt="Add Book Icon" className="w-5 h-5" /> All Listings
        </button>
        <button className={btnClass} onClick={() => handleNavigation("AllUsers")}>
          <img src="/dashview.svg" alt="View Books Icon" className="w-5 h-5" /> View Users
        </button>
        <button className={btnClass} onClick={() => handleNavigation("AddModerator")}>
          <img src="/dashbuy.svg" alt="Settings" className="w-5 h-5" /> Add Moderator
        </button>
        <button
          className={btnClass}
          onClick={() => {
            sessionStorage.removeItem("adminid"); // Remove admin session
            router.push("/pages/LoginPages/adminlogin"); // Redirect to login
          }}
        >
          <img src="/dashout.svg" alt="Logout Icon" className="w-5 h-5" /> Log Out
        </button>
      </div>
    </>
  );
};

export default SideMenu;
