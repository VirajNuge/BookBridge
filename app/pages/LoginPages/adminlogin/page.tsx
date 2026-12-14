"use client"; // Ensure this runs only on the client side

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; // Next.js navigation for redirection
import { signIn } from "next-auth/react";
import Link from "next/link";

const AdminLoginPage = () => {
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter(); // Use Next.js router for navigation

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-purple-dark flex items-center justify-center p-6 w-full relative">
        <div className="bg-bg-white rounded-4xl shadow-2xl p-10 w-full max-w-105 flex items-center justify-center">
          <p className="font-monument text-text-secondary text-sm">Loading admin portal...</p>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      console.log("Attempting login...");

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password.");
        return;
      }

      // Fetch fresh session to verify admin role and get user id
      const sessionResponse = await fetch("/api/auth/session");
      const sessionData = await sessionResponse.json();
      const user = sessionData?.user;

      if (user && (user.role === "admin" || user.role === "moderator")) {
        console.log("Admin found:", user.id);
        sessionStorage.setItem("adminid", user.id);
        router.push(`/pages/Moderation/${user.id}/NewListings`);
      } else {
        setError("Not authorized as admin.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="min-h-screen bg-purple-dark flex items-center justify-center p-6 w-full relative">
      <div className="bg-bg-white rounded-4xl shadow-2xl p-10 w-full max-w-105 flex flex-col items-center">
        {/* Logo Container */}
        <div className="bg-white p-3 rounded-pill mb-4 shadow-sm border border-gray-100">
          <img
            src="/logo-bookbridge.svg?v=2"
            alt="BOOKBRIDGE Logo"
            className="w-40 h-auto object-contain"
          />
        </div>

        <h2 className="font-monument-ultra text-2xl text-purple text-center mt-4 mb-1">
          Admin Portal
        </h2>
        <p className="text-text-secondary font-monument text-sm text-center mb-8">
          Authorized access only
        </p>

        <div className="w-full bg-gold/10 border border-gold/30 rounded-card p-3 mb-6 text-gold font-monument text-xs text-center">
          🔐 This area is restricted to administrators
        </div>

        {error && (
          <div className="w-full mb-6 p-4 bg-red-50 text-red-600 border border-red-200 rounded-card text-sm font-monument-regular">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col w-full space-y-4">
          <div className="flex flex-col">
            <label htmlFor="email" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
              Admin Email or Username
            </label>
            <input
              type="text"
              id="email"
              placeholder="dumindu or dumindu@bookhaven.lk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="password" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
              Password
            </label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-purple-dark text-white rounded-button py-3.5 font-monument-black hover:bg-purple transition-all mt-4"
          >
            Sign In as Admin
          </button>
        </form>

        <div className="mt-8">
          <Link
            href="/"
            className="text-text-secondary text-xs font-monument hover:text-purple transition-colors"
          >
            ← Back to main site
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
