"use client";

import React, { useState } from "react";
import Link from "next/link";

const UserSignup = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    location: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          fname: formData.firstName,
          lname: formData.lastName,
          phone: formData.phone,
        }),
      });

      if (response.ok) {
        setSuccess("Signup successful! You can now log in.");
      } else {
        const data = await response.json();
        setError(data.message || data.error || "Signup failed. Please try again.");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    }
  };

  return (
    <div className="flex min-h-screen w-full relative">
      {/* LEFT HALF */}
      <div className="bg-purple hidden lg:flex flex-col items-center justify-center p-16 w-1/2">
        <div className="max-w-lg w-full flex flex-col items-start">
          <div className="bg-white p-4 rounded-pill mb-12 shadow-sm border border-white/20">
            <img
              src="/logo-bookbridge.svg?v=2"
              alt="BOOKBRIDGE Logo"
              className="w-48 h-auto object-contain"
            />
          </div>
          
          <h1 className="font-monument-ultra text-white text-4xl xl:text-5xl leading-tight">
            Join BookBridge
          </h1>
          <p className="font-monument text-white/70 text-lg mt-4 mb-10">
            Create your account and start your reading adventure
          </p>

          <div className="flex flex-wrap gap-3">
            <span className="bg-white/10 rounded-pill px-4 py-2 text-white font-monument text-sm backdrop-blur-sm border border-white/5">
              📚 10,000+ Books
            </span>
            <span className="bg-white/10 rounded-pill px-4 py-2 text-white font-monument text-sm backdrop-blur-sm border border-white/5">
              🔄 AI Exchange
            </span>
            <span className="bg-white/10 rounded-pill px-4 py-2 text-white font-monument text-sm backdrop-blur-sm border border-white/5">
              🔥 Live Auctions
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT HALF */}
      <div className="flex-1 flex items-center justify-center bg-bg p-6 overflow-y-auto">
        <div className="bg-bg-white rounded-[32px] shadow-xl p-8 w-full max-w-[480px]">
          <h2 className="font-monument-ultra text-3xl text-purple mb-1">
            Create Account
          </h2>
          <p className="font-monument text-text-secondary text-sm mb-8">
            Please enter your details
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 border border-red-200 rounded-card text-sm font-monument-regular">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-4 bg-green-50 text-green-600 border border-green-200 rounded-card text-sm font-monument-regular">
              {success}
            </div>
          )}

          <form onSubmit={handleSignup} className="flex flex-col space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex flex-col w-full md:w-1/2">
                <label htmlFor="firstName" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
                />
              </div>
              <div className="flex flex-col w-full md:w-1/2">
                <label htmlFor="lastName" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label htmlFor="username" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="email" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="phone" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                Contact
              </label>
              <input
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
              />
            </div>
            
            <div className="flex flex-col">
              <label htmlFor="location" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                Location
              </label>
              <input
                type="text"
                id="location"
                value={formData.location}
                onChange={handleChange}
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
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-purple text-white rounded-button py-3.5 font-monument-black hover:bg-purple-dark transition-all mt-6"
            >
              Create Account
            </button>
          </form>

          <div className="mt-6 text-center text-sm font-monument-regular text-text-secondary">
            Already have an account?{" "}
            <Link
              href="/pages/LoginPages/userlogin"
              className="text-purple font-monument-black hover:text-gold transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSignup;
