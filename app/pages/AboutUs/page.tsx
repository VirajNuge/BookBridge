"use client";
import React, { useState } from 'react';
import Image from "next/image";
import MenuBar from '../../components/header/header';
import Footer from '../../components/footer/footer';
import Review from "../../components/review/review";

const AboutUs = () => {
  const [reviews] = useState([
    {
      review: "I love how easy it was to find the books I needed for my college classes. The filters helped me narrow down my search quickly, and I got them at half the price of new ones!",
      name: "Sarah K.",
      type: "(buyer)",
    },
    {
      review: "Great experience selling my books here. Super easy and fast!",
      name: "David R.",
      type: "(seller)",
    },
    {
      review: "Found rare editions I've been hunting for years. The condition matching was perfect.",
      name: "Emily W.",
      type: "(buyer)",
    },
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-bg text-text-primary">
      <MenuBar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-10 flex flex-col gap-16 font-monument-regular w-full">
        {/* Hero Section */}
        <section className="bg-purple rounded-card p-12 lg:p-20 text-center mb-12 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            {/* Subtle background texture or pattern could go here */}
          </div>
          <div className="relative z-10">
            <h1 className="font-monument-ultra text-5xl md:text-6xl text-white mb-4">
              About BookBridge
            </h1>
            <p className="font-monument text-white/80 text-xl max-w-2xl mx-auto leading-relaxed mt-4">
              Connecting Book Lovers, One Page at a Time. Rediscover the joy of reading in a community-driven marketplace.
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="flex flex-col md:flex-row items-center gap-12 w-full">
          <div className="flex-1 flex flex-col gap-6">
            <h2 className="font-monument-ultra text-3xl md:text-4xl text-purple">
              Our Mission
            </h2>
            <div className="space-y-4 text-text-secondary text-base leading-relaxed">
              <p>
                Our mission is to create a seamless, trustworthy, and community-driven marketplace that bridges the gap between book buyers and sellers. We strive to empower readers to rediscover the joy of reading while giving pre-loved books a second life.
              </p>
              <p>
                Book Bridge is more than just a marketplace; it's a community of book enthusiasts united by their love for stories, knowledge, and learning. We understand the struggles of finding affordable books or selling used ones, and we're here to make that process as smooth as turning the pages of your favorite novel.
              </p>
            </div>
          </div>
          <div className="flex-1 flex justify-center items-center w-full">
            <div className="relative w-full max-w-[500px] aspect-square rounded-card overflow-hidden shadow-lg border border-gray-100 bg-bg-white p-4">
              <img 
                src="/about1.png" 
                alt="Our Mission" 
                className="w-full h-full object-contain" 
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo-bookbridge.svg?v=2';
                }}
              />
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="flex flex-col gap-8 w-full mt-8">
          <div className="text-center max-w-3xl mx-auto mb-4">
            <h2 className="font-monument-ultra text-3xl md:text-4xl text-purple mb-4">Our Core Values</h2>
            <p className="text-text-secondary font-monument">The principles that guide everything we do.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-bg-white rounded-card p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4 bg-purple/10 w-16 h-16 flex items-center justify-center rounded-full">🤝</div>
              <h3 className="font-monument-black text-xl text-purple mb-3">Community</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                We foster a trustworthy, book-centric environment where readers and sellers can connect safely and share their passion for literature.
              </p>
            </div>
            
            <div className="bg-bg-white rounded-card p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4 bg-gold/10 w-16 h-16 flex items-center justify-center rounded-full">🌱</div>
              <h3 className="font-monument-black text-xl text-gold mb-3">Sustainability</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                By giving pre-loved books a second life, we reduce waste and promote an eco-friendly approach to reading and knowledge sharing.
              </p>
            </div>
            
            <div className="bg-bg-white rounded-card p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4 bg-purple-dark/10 w-16 h-16 flex items-center justify-center rounded-full">📖</div>
              <h3 className="font-monument-black text-xl text-text-primary mb-3">Accessibility</h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                We believe everyone deserves access to great books. Our platform ensures affordable prices for buyers and fair value for sellers.
              </p>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="flex flex-col gap-8 w-full mt-8">
          <div className="text-center max-w-3xl mx-auto mb-4">
            <h2 className="font-monument-ultra text-3xl md:text-4xl text-purple mb-4">Our Team</h2>
            <p className="text-text-secondary font-monument">The passionate readers behind BookBridge.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Alex Chen", role: "Founder & CEO" },
              { name: "Jordan Smith", role: "Head of Community" },
              { name: "Taylor Reed", role: "Lead Developer" },
              { name: "Morgan Lin", role: "Design Director" }
            ].map((member, i) => (
              <div key={i} className="bg-bg-white rounded-card p-8 text-center shadow-sm border border-gray-100 flex flex-col items-center group hover:-translate-y-1 transition-transform">
                <div className="w-24 h-24 rounded-full bg-gray-200 mb-4 border-4 border-white shadow-sm flex items-center justify-center text-gray-400 font-monument-ultra text-2xl overflow-hidden">
                  {member.name.charAt(0)}
                </div>
                <h3 className="font-monument-black text-lg text-purple mb-1">{member.name}</h3>
                <p className="text-gold text-sm font-monument-regular">{member.role}</p>
              </div>
            ))}
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
