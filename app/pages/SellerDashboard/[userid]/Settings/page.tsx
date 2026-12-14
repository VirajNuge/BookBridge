"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent, use } from "react";
import { useSession } from "next-auth/react";
import {
  cloudinaryUploadUrl,
  uploadPreset,
} from "../../../../cloudinary-config/cloudinary-config";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";

type ProfileData = {
  profilepicture: string;
  fname: string;
  lname: string;
  email: string;
  joindate: string;
  contact: string;
  location: string;
  username: string;
  aboutme: string;
};

const defaultProfile: ProfileData = {
  profilepicture: "",
  fname: "",
  lname: "",
  email: "",
  joindate: "",
  contact: "",
  location: "",
  username: "",
  aboutme: "",
};

const UserSettings = ({ params }: { params: Promise<{ userid: string }> }) => {
  const { userid } = use(params);
  const { data: session, status } = useSession();
  const [profileData, setProfileData] = useState<ProfileData>(defaultProfile);

  useEffect(() => {
    if (status === "unauthenticated") {
      window.location.href = "/login";
      return;
    }

    if (status === "authenticated" && session?.user?.id) {
      const fetchProfile = async () => {
        try {
          const res = await fetch(`/api/users/${session.user.id}`);
          if (!res.ok) return;
          const data = await res.json();
          const user = data.user || data;
          setProfileData({
            profilepicture: user.profilepicture || "",
            fname: user.fname || "",
            lname: user.lname || "",
            email: user.email || "",
            joindate: user.joindate || "",
            contact: user.contact || "",
            location: user.location || "",
            username: user.username || "",
            aboutme: user.aboutme || "",
          });
        } catch (err) {
          console.error("Error fetching profile:", err);
        }
      };

      fetchProfile();
    }
  }, [session, status]);

  const handleDeleteProfile = async () => {
    if (!session?.user?.id) return;
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your profile? This action cannot be undone."
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/users/${session.user.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete profile");
      }

      alert("Profile deleted successfully!");
      window.location.href = "/";
    } catch (error) {
      console.error("Error deleting profile:", error);
      alert("Failed to delete profile. Please try again.");
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const response = await fetch(cloudinaryUploadUrl, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (data.secure_url) {
        setProfileData((prev) => ({
          ...prev,
          profilepicture: data.secure_url,
        }));
      }
    } catch (error) {
      console.error("Image upload failed:", error);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session?.user?.id) return;
    try {
      const res = await fetch(`/api/users/${session.user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      });

      if (!res.ok) {
        throw new Error("Failed to update profile");
      }

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    }
  };

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />

        <div className="mb-8">
          <h1 className="font-monument-ultra text-3xl text-purple">Account Settings</h1>
          <p className="font-monument text-text-secondary mt-1">Manage your profile and preferences</p>
        </div>

        <div className="max-w-4xl">
          <form onSubmit={handleSubmit}>
            {/* Section 1 - Profile */}
            <div className="bg-bg-white rounded-card p-6 md:p-8 shadow-sm border border-gray-100 mb-8">
              <h2 className="font-monument-black text-purple text-lg mb-6 pb-4 border-b border-gray-100">
                Personal Information
              </h2>
              
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-8">
                <div className="relative group cursor-pointer">
                  {profileData.profilepicture ? (
                    <img
                      src={profileData.profilepicture}
                      alt="Profile"
                      className="w-24 h-24 rounded-full object-cover shadow-sm border-4 border-white ring-2 ring-purple/10"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-purple/10 text-purple font-monument-ultra text-4xl flex items-center justify-center shadow-sm border-4 border-white ring-2 ring-purple/10">
                      {profileData.fname ? profileData.fname[0].toUpperCase() : "?"}
                    </div>
                  )}
                  <label htmlFor="upload" className="absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-sm">
                    Edit
                  </label>
                </div>
                <div>
                  <label
                    htmlFor="upload"
                    className="bg-bg border border-gray-200 text-text-primary px-5 py-2.5 rounded-button font-monument-black text-xs cursor-pointer hover:border-purple hover:text-purple transition-all inline-block shadow-sm"
                  >
                    Upload New Photo
                  </label>
                  <input
                    id="upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    hidden
                  />
                  <p className="text-text-secondary text-xs mt-3 font-monument">JPG, GIF or PNG. Max size of 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">First Name</label>
                  <input
                    type="text"
                    name="fname"
                    value={profileData.fname}
                    onChange={handleChange}
                    required
                    className="border border-gray-200 rounded-card px-4 py-3 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">Last Name</label>
                  <input
                    type="text"
                    name="lname"
                    value={profileData.lname}
                    onChange={handleChange}
                    required
                    className="border border-gray-200 rounded-card px-4 py-3 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">Email <span className="lowercase normal-case opacity-60">(Read Only)</span></label>
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    readOnly
                    className="border border-gray-100 rounded-card px-4 py-3 w-full font-monument text-sm bg-gray-50 cursor-not-allowed text-text-secondary"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={profileData.username}
                    onChange={handleChange}
                    required
                    className="border border-gray-200 rounded-card px-4 py-3 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">Contact Number</label>
                  <input
                    type="text"
                    name="contact"
                    value={profileData.contact}
                    onChange={handleChange}
                    required
                    className="border border-gray-200 rounded-card px-4 py-3 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                </div>
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={profileData.location}
                    onChange={handleChange}
                    required
                    className="border border-gray-200 rounded-card px-4 py-3 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 mb-8">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase tracking-wider">About Me</label>
                <textarea
                  name="aboutme"
                  value={profileData.aboutme}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-card px-4 py-3 w-full h-32 resize-none font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  placeholder="Write a little bit about yourself..."
                />
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  className="bg-purple text-white rounded-button px-8 py-3 font-monument-black text-sm hover:bg-purple-dark transition-all shadow-sm cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </div>

            {/* Section 2 - Danger Zone */}
            <div className="bg-red-50/50 border border-red-100 rounded-card p-6 md:p-8">
              <h2 className="font-monument-black text-red-600 text-lg mb-3">
                Danger Zone
              </h2>
              <p className="font-monument text-red-500/80 text-sm mb-6 max-w-2xl leading-relaxed">
                Once you delete your account, there is no going back. All your listings, messages, and account data will be permanently wiped. Please be certain.
              </p>
              <button
                type="button"
                className="bg-red-500 text-white rounded-button px-6 py-2.5 font-monument-black text-sm hover:bg-red-600 transition-all shadow-sm cursor-pointer"
                onClick={handleDeleteProfile}
              >
                Delete Account
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default UserSettings;
