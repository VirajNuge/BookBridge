"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import LoadingScreen from "../../components/loadingscreen/loadingscreen";
import Link from "next/link";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  
  const user = session?.user as
    | {
        id: string;
        email: string;
        role: string;
        username: string;
        profilepicture: string;
      }
    | undefined;

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleNavigation = (path: string) => {
    setLoading(true);
    setMenuOpen(false);
    setTimeout(() => {
      router.push(path);
      setLoading(false);
    }, 3000); // keeping original behavior
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/pages/BrowsePage?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
      {loading && <LoadingScreen />}
      <header className="sticky top-0 z-50 bg-bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-4 transition-all">
        {/* Logo */}
        <Link href="/" className="flex-shrink-0 flex items-center">
          <img src="/logo-bookbridge.svg?v=2" alt="BOOKBRIDGE Logo" className="h-[32px] sm:h-[40px] w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 whitespace-nowrap">
          <Link href="/" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
            HOME
          </Link>
          <Link href="/pages/BrowsePage" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
            BROWSE
          </Link>
          <Link href="/pages/AboutUs" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
            ABOUT US
          </Link>
          <Link href="/pages/ContactUS" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
            CONTACT US
          </Link>
          
          {user && (
            <>
              <Link href="/pages/exchange" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
                EXCHANGE
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-200 group-hover:w-full"></span>
              </Link>
              <Link href="/pages/orders" className="inline-flex items-center text-text-primary text-sm font-monument-regular px-4 py-1.5 rounded-full border border-purple/20 transition-colors duration-200 hover:border-purple hover:text-purple hover:bg-purple/5">
                MY ORDERS
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-200 group-hover:w-full"></span>
              </Link>
            </>
          )}
        </nav>

        {/* Center Search (Desktop) */}
        <div className="hidden xl:block shrink-0">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              suppressHydrationWarning
              className="rounded-full border border-gray-200 px-4 py-1.5 text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none w-56 2xl:w-64"
            />
          </form>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3 md:gap-4 lg:gap-5 shrink-0">
          <button
            onClick={() => handleNavigation(user ? `/pages/SellerDashboard/${user.id}/AddBook/` : "/pages/LoginPages/userlogin/")}
            suppressHydrationWarning
            className="bg-purple text-white px-4 lg:px-6 py-1.5 lg:py-2 rounded-button font-monument-regular text-xs lg:text-sm hover:bg-gold transition-all duration-300 shadow-sm hover:shadow"
          >
            SELL A BOOK
          </button>
          
          <button
            onClick={() => handleNavigation(user ? `/pages/chats/${user.id}/ChatPage` : "/pages/LoginPages/userlogin/")}
            suppressHydrationWarning
            className="cursor-pointer bg-transparent border-none flex items-center justify-center transition-transform duration-300 hover:-translate-y-0.5"
          >
            <img src="/chat.png" className="h-6 sm:h-7" alt="Chat" />
          </button>

          {/* Auth Area */}
          <div className="relative">
            {user ? (
              <div 
                className="w-8 h-8 rounded-full bg-purple text-white flex items-center justify-center font-monument-black cursor-pointer hover:bg-gold transition-colors select-none"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {user.username ? user.username.charAt(0).toUpperCase() : "U"}
              </div>
            ) : (
              <Link 
                href="/pages/LoginPages/userlogin"
                className="text-purple font-monument-black text-sm hover:text-gold transition-colors"
              >
                Sign In
              </Link>
            )}

            {/* Dropdown menu */}
            {user && dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-card shadow-lg border border-gray-100 py-2 z-50">
                <Link
                  href={`/pages/SellerDashboard/${user.id}/dashboard`}
                  className="block px-4 py-2 text-sm text-text-primary hover:bg-purple-light hover:text-purple transition-colors font-monument-regular"
                  onClick={() => setDropdownOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/pages/orders"
                  className="block px-4 py-2 text-sm text-text-primary hover:bg-purple-light hover:text-purple transition-colors font-monument-regular"
                  onClick={() => setDropdownOpen(false)}
                >
                  My Orders
                </Link>
                <Link
                  href="/pages/exchange"
                  className="block px-4 py-2 text-sm text-text-primary hover:bg-purple-light hover:text-purple transition-colors font-monument-regular"
                  onClick={() => setDropdownOpen(false)}
                >
                  Exchange
                </Link>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    signOut({ callbackUrl: '/' });
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors font-monument-regular"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="block lg:hidden bg-transparent border-none cursor-pointer p-1 transition-transform duration-200 active:scale-95"
            onClick={toggleMenu}
          >
            <img src="/menu-icon.svg" alt="Menu" className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      {menuOpen && (
        <div className="lg:hidden absolute top-14 left-0 w-full bg-bg-white/95 backdrop-blur-md shadow-md z-40 border-b border-gray-100">
          <form onSubmit={handleSearch} className="px-4 pt-4 pb-2">
            <input
              type="text"
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              suppressHydrationWarning
              className="w-full rounded-full border border-gray-200 px-4 py-2 text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none"
            />
          </form>
          <nav className="flex flex-col py-2 px-4 space-y-3">
            <Link href="/" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">HOME</Link>
            <Link href="/pages/BrowsePage" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">BROWSE</Link>
            <Link href="/pages/AboutUs" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">ABOUT US</Link>
            <Link href="/pages/ContactUS" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">CONTACT US</Link>
            {user && (
              <>
                <Link href="/pages/exchange" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">EXCHANGE</Link>
                <Link href="/pages/orders" onClick={() => setMenuOpen(false)} className="block text-text-primary text-sm font-monument-regular px-4 py-2 rounded-full border border-purple/15 hover:border-purple hover:text-purple hover:bg-purple/5 transition-colors">MY ORDERS</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </>
  );
};

export default Header;
