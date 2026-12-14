"use client";

import React from "react";
import Head from "next/head";
import Image from "next/image";
import Header from "../../components/header/header";
import Footer from "../../components/footer/footer";

const ContactPage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-bg">
      <Header />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="font-monument-ultra text-4xl md:text-5xl lg:text-6xl text-purple mb-4">
            Get in Touch
          </h1>
          <p className="font-monument-regular text-text-secondary text-lg max-w-2xl mx-auto">
            Have a question, feedback, or just want to say hi? We'd love to hear from you.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left: Contact Info Card */}
          <div className="w-full lg:w-1/3 bg-purple rounded-card p-8 lg:p-10 text-white shadow-xl flex flex-col h-full min-h-[500px]">
            <h2 className="font-monument-ultra text-3xl mb-8">Contact Information</h2>
            
            <div className="flex flex-col gap-8 flex-1">
              <div className="flex items-start gap-4">
                <div className="bg-gold w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-md">
                  <span className="text-xl">📍</span>
                </div>
                <div>
                  <h3 className="font-monument-black text-sm uppercase tracking-wide text-gold mb-1">Location</h3>
                  <p className="font-monument-regular text-white/90 leading-relaxed">
                    A/26/A, Gonakumbura,<br />
                    Ratnapura, Sri Lanka
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-gold w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-md">
                  <span className="text-xl">📞</span>
                </div>
                <div>
                  <h3 className="font-monument-black text-sm uppercase tracking-wide text-gold mb-1">Phone</h3>
                  <p className="font-monument-regular text-white/90">
                    +94 74 370 3311
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-gold w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-md">
                  <span className="text-xl">✉️</span>
                </div>
                <div>
                  <h3 className="font-monument-black text-sm uppercase tracking-wide text-gold mb-1">Email</h3>
                  <p className="font-monument-regular text-white/90">
                    contact@bookhaven.com
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/20 mt-8">
              <h3 className="font-monument-black text-sm uppercase tracking-wide text-white/70 mb-4">Follow Us</h3>
              <div className="flex gap-4">
                {["youtube", "instagram", "facebook", "twitter"].map((social) => (
                  <a key={social} href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold transition-colors hover:-translate-y-1 transform duration-200">
                    <img src={`/${social}.png`} alt={social} className="w-5 h-5 object-contain filter brightness-0 invert" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="w-full lg:w-2/3 bg-bg-white rounded-card p-8 lg:p-12 shadow-sm border border-gray-100">
            <h2 className="font-monument-ultra text-3xl text-purple mb-6">Send a Message</h2>
            
            <form className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 flex flex-col gap-2">
                  <label htmlFor="name" className="font-monument-black text-xs text-text-primary uppercase tracking-wide">Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    required 
                    placeholder="Your name"
                    className="w-full border border-gray-200 rounded-card px-4 py-3.5 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all bg-gray-50/50" 
                  />
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <label htmlFor="email" className="font-monument-black text-xs text-text-primary uppercase tracking-wide">Email</label>
                  <input 
                    type="email" 
                    id="email" 
                    required 
                    placeholder="you@example.com"
                    className="w-full border border-gray-200 rounded-card px-4 py-3.5 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all bg-gray-50/50" 
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <label htmlFor="subject" className="font-monument-black text-xs text-text-primary uppercase tracking-wide">Subject</label>
                <input 
                  type="text" 
                  id="subject" 
                  required 
                  placeholder="How can we help?"
                  className="w-full border border-gray-200 rounded-card px-4 py-3.5 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all bg-gray-50/50" 
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="font-monument-black text-xs text-text-primary uppercase tracking-wide">Message</label>
                <textarea 
                  id="message" 
                  required 
                  placeholder="Type your message here..."
                  className="w-full border border-gray-200 rounded-card px-4 py-3.5 h-40 font-monument-regular focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all bg-gray-50/50 resize-none"
                ></textarea>
              </div>
              
              <div className="mt-2">
                <button 
                  type="submit" 
                  className="bg-purple text-white rounded-button px-8 py-4 font-monument-black hover:bg-gold transition-all w-full sm:w-auto shadow-md hover:shadow-lg"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
