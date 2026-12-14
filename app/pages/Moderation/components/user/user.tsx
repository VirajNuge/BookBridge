"use client";
import React from "react";

interface UserProps {
  name: string;
  profileImage: string;
  moderationStatus: string;
  onViewSeller: () => void;
  onSuspendSeller: () => void;
  onUnsuspendSeller: () => void;
}

const User: React.FC<UserProps> = ({
  name,
  profileImage,
  moderationStatus,
  onViewSeller,
  onSuspendSeller,
  onUnsuspendSeller,
}) => {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-card shadow-sm border border-gray-200">
      <img src={profileImage} alt="User Profile" className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <h3 className="font-monument-regular text-base text-gray-900">{name}</h3>
        <button
          className="text-purple underline cursor-pointer bg-transparent border-none font-monument text-sm mt-1 p-0 hover:opacity-80"
          onClick={onViewSeller}
        >
          View Seller Page
        </button>
      </div>
      <div className="ml-auto flex-shrink-0">
        <div className="flex gap-2">
          {/* Show "Suspend Seller" only if the user is not suspended */}
          {moderationStatus !== "suspended" && (
            <button
              className="bg-red-500 text-white px-4 py-2 rounded-button font-monument text-sm cursor-pointer hover:bg-red-600 border-none"
              onClick={onSuspendSeller}
            >
              Suspend Seller
            </button>
          )}

          {/* Show "Unsuspend Seller" only if the user is suspended */}
          {moderationStatus === "suspended" && (
            <button
              className="bg-green-500 text-white px-4 py-2 rounded-button font-monument text-sm cursor-pointer hover:bg-green-600 border-none"
              onClick={onUnsuspendSeller}
            >
              Unsuspend Seller
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default User;
