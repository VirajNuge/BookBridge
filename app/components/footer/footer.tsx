import React from "react";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="w-full bg-purple-dark text-white pt-12 pb-6 px-6 lg:px-12 mt-16">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-12">
        
        {/* Column 1: Logo & Info */}
        <div className="flex-1 lg:max-w-sm">
          <div className="bg-white rounded-pill py-2.5 px-6 inline-block mb-6">
            <img src="/logo-bookbridge.svg?v=2" alt="BOOKBRIDGE Logo" className="h-[30px]" />
          </div>
          <p className="font-monument text-white/90 text-sm leading-relaxed mb-6">
            Your trusted marketplace for pre-loved books
          </p>
          <div className="font-monument text-sm text-white/80 space-y-2">
            <p><strong className="text-gold font-monument-black">Email:</strong> support@bookhaven.com</p>
            <p><strong className="text-gold font-monument-black">Phone:</strong> +1-800-BOOK-123</p>
            <p><strong className="text-gold font-monument-black">Address:</strong> 123 Book Lane, Reader&apos;s City, CA, USA</p>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="flex-1 lg:max-w-xs">
          <h4 className="font-monument-black text-gold text-lg mb-6 uppercase">Quick Links</h4>
          <ul className="space-y-3 font-monument text-sm">
            <li>
              <Link href="/" className="text-white/80 hover:text-gold transition-colors duration-200">Home</Link>
            </li>
            <li>
              <Link href="/pages/BrowsePage" className="text-white/80 hover:text-gold transition-colors duration-200">Browse Books</Link>
            </li>
            <li>
              <Link href="/pages/LoginPages/userlogin" className="text-white/80 hover:text-gold transition-colors duration-200">Sell Books</Link>
            </li>
            <li>
              <Link href="/pages/exchange" className="text-white/80 hover:text-gold transition-colors duration-200">Exchange</Link>
            </li>
            <li>
              <Link href="/pages/orders" className="text-white/80 hover:text-gold transition-colors duration-200">My Orders</Link>
            </li>
            <li>
              <Link href="/pages/AboutUs" className="text-white/80 hover:text-gold transition-colors duration-200">About Us</Link>
            </li>
            <li>
              <Link href="/pages/ContactUS" className="text-white/80 hover:text-gold transition-colors duration-200">Contact Us</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Social & Newsletter */}
        <div className="flex-1 lg:max-w-md">
          <h4 className="font-monument-black text-gold text-lg mb-6 uppercase">Follow Us</h4>
          <div className="flex gap-4 mb-8">
            <a href="#" className="hover:-translate-y-1 hover:scale-110 transition-transform duration-300">
              <img src="/fb.svg" alt="Facebook" className="h-8 invert opacity-80 hover:opacity-100" />
            </a>
            <a href="#" className="hover:-translate-y-1 hover:scale-110 transition-transform duration-300">
              <img src="/insta.svg" alt="Instagram" className="h-8 invert opacity-80 hover:opacity-100" />
            </a>
            <a href="#" className="hover:-translate-y-1 hover:scale-110 transition-transform duration-300">
              <img src="/twi.svg" alt="Twitter" className="h-8 invert opacity-80 hover:opacity-100" />
            </a>
            <a href="#" className="hover:-translate-y-1 hover:scale-110 transition-transform duration-300">
              <img src="/yt.svg" alt="YouTube" className="h-8 invert opacity-80 hover:opacity-100" />
            </a>
          </div>

          <h4 className="font-monument-black text-gold text-sm mb-4 uppercase">Subscribe to our newsletter</h4>
          <form className="flex flex-col sm:flex-row gap-3">
            <input 
              type="email" 
              placeholder="Enter your email" 
              suppressHydrationWarning
              className="flex-1 rounded-pill border border-white/30 bg-white/10 text-white placeholder:text-white/50 px-4 py-2.5 text-sm font-monument focus:outline-none focus:border-gold/50 transition-colors"
              required
            />
            <button 
              type="submit" 
              suppressHydrationWarning
              className="bg-gold text-purple-dark rounded-button px-6 py-2.5 font-monument-black text-sm hover:bg-white hover:text-gold transition-colors duration-300"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto border-t border-white/20 mt-12 pt-6 text-center">
        <p className="text-white/60 font-monument text-xs tracking-wider">
          © 2024 BookBridge. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
