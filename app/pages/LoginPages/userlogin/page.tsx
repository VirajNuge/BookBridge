"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession, getSession } from "next-auth/react";
import Link from "next/link";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      router.push(`/pages/SellerDashboard/${session.user.id}/dashboard`);
    }
  }, [session, status, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        const freshSession = await getSession();
        if (freshSession?.user?.id) {
          router.push(`/pages/SellerDashboard/${freshSession.user.id}/dashboard`);
        } else {
          router.push("/");
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full">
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
            Welcome Back, Reader
          </h1>
          <p className="font-monument text-white/70 text-lg mt-4 mb-10">
            Sign in to continue your book journey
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
      <div className="flex-1 flex items-center justify-center bg-bg p-6">
        <div className="bg-bg-white rounded-[32px] shadow-xl p-8 lg:p-10 w-full max-w-[440px]">
          <h2 className="font-monument-ultra text-3xl text-purple mb-1">
            Sign In
          </h2>
          <p className="font-monument text-text-secondary text-sm mb-8">
            Enter your details to access your account
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 border border-red-200 rounded-card text-sm font-monument-regular">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col space-y-5">
            <div className="flex flex-col">
              <label htmlFor="email" className="font-monument-black text-xs text-text-primary uppercase tracking-wide mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                placeholder="you@example.com"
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
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-gray-200 rounded-card px-4 py-3 pr-12 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple transition-colors"
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple text-white rounded-button py-3.5 font-monument-black hover:bg-purple-dark transition-all mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm font-monument-regular text-text-secondary">
            Don't have an account?{" "}
            <Link
              href="/pages/LoginPages/usersignup"
              className="text-purple font-monument-black hover:text-gold transition-colors"
            >
              Sign Up
            </Link>
          </div>

          <div className="border-t border-gray-100 mt-6 pt-6 text-center">
            <Link
              href="/pages/LoginPages/adminlogin"
              className="font-monument text-text-secondary text-xs hover:text-purple transition-colors"
            >
              Are you a moderator?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
