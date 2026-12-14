"use client";
import React, { useEffect, useState } from "react";
import BookBox from "../../components/bookbox/bookbox";
import Review from "../../components/review/review";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface BookItem {
  _id: string;
  book: string;
  price: string;
  author: string;
  condition: string;
  uploadedImages: string[];
}

const Homepage = () => {
  const { data: session } = useSession();
  const user = session?.user as {
    id: string;
    email: string;
    role: string;
    username: string;
    profilepicture: string;
  } | undefined;
  const [books, setBooks] = useState<BookItem[]>([]);
  const [reviews, setReviews] = useState([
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
      review: "I love how easy it was to find the books I needed for my college classes. The filters helped me narrow down my search quickly, and I got them at half the price of new ones!",
      name: "Sarah K.",
      type: "(buyer)",
    },
    {
      review: "Great experience selling my books here. Super easy and fast!",
      name: "David R.",
      type: "(seller)",
    },
  ]);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await fetch("/api/books?sort=newest&limit=20");
        const data = await res.json();
        if (data.success) {
          setBooks(data.books);
        }
      } catch (error) {
        console.error("Error fetching books:", error);
      }
    };

    fetchBooks();
  }, []);

  const categories = [
    "Fiction", "Non-Fiction", "Science", "Mathematics", "Technology",
    "Literature", "Biography", "Philosophy", "History", "Art",
    "Psychology", "Self-Help", "Travel", "Poetry", "Romance",
    "Thriller", "Education", "Business", "Health", "Children",
    "Comics", "Religion", "Cooking", "Sports", "Fantasy",
  ];

  return (
    <div className="flex flex-col gap-16 px-4 md:px-8 lg:px-12 w-full max-w-screen-2xl mx-auto overflow-hidden my-8">
      
      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row gap-6 w-full items-stretch">
        <div className="w-full lg:w-1/2 bg-purple rounded-[40px] p-10 lg:p-16 text-white flex flex-col justify-center">
          <div className="self-start bg-gold/20 text-gold border border-gold/30 rounded-pill px-3 py-1 text-xs font-monument-black mb-6">
            ✨ Sri Lanka&apos;s Book Marketplace
          </div>
          <h1 className="font-monument-ultra text-5xl lg:text-7xl text-white leading-tight mb-6">
            FIND YOUR NEXT GREAT READ
          </h1>
          <p className="font-monument text-white/80 text-lg mb-10 max-w-lg">
            Browse thousands of pre-loved books at unbeatable prices. Buy, sell, and exchange.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/pages/BrowsePage" className="bg-gold text-purple-dark rounded-button px-8 py-3.5 font-monument-black hover:bg-gold-dark hover:scale-105 transition-all shadow-sm">
              Browse Books
            </Link>
            <Link 
              href={user ? `/pages/SellerDashboard/${user.id}/AddBook/` : "/pages/LoginPages/userlogin"} 
              className="bg-white/20 text-white border border-white/40 rounded-button px-8 py-3.5 font-monument-black hover:bg-white/30 transition-all shadow-sm"
            >
              Sell a Book
            </Link>
          </div>
        </div>
        <div className="w-full lg:w-1/2 rounded-[40px] overflow-hidden aspect-[4/5] lg:aspect-auto">
          <img src="/hero1.png" alt="Hero" className="w-full h-full object-cover" />
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-bg-white rounded-card shadow-sm p-8 flex flex-col md:flex-row justify-around items-center gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-100">
        <div className="flex flex-col items-center text-center w-full pt-4 md:pt-0">
          <span className="font-monument-ultra text-purple text-3xl mb-1">10,000+</span>
          <span className="font-monument text-text-secondary text-sm">Books Listed</span>
        </div>
        <div className="flex flex-col items-center text-center w-full pt-4 md:pt-0">
          <span className="font-monument-ultra text-purple text-3xl mb-1">5,000+</span>
          <span className="font-monument text-text-secondary text-sm">Happy Readers</span>
        </div>
        <div className="flex flex-col items-center text-center w-full pt-4 md:pt-0">
          <span className="font-monument-ultra text-purple text-3xl mb-1">4.8★</span>
          <span className="font-monument text-text-secondary text-sm">Average Rating</span>
        </div>
      </section>

      {/* Category Section */}
      <section className="w-full">
        <h2 className="font-monument-ultra text-3xl md:text-4xl mb-6">
          <span className="text-purple">BROWSE BY </span>
          <span className="text-gold">CATEGORY</span>
        </h2>
        <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:bg-purple/20 [&::-webkit-scrollbar-thumb]:rounded-full">
          {categories.map((cat, i) => (
            <Link 
              key={i} 
              href={`/pages/BrowsePage?category=${encodeURIComponent(cat)}`}
              className="snap-start shrink-0 bg-bg-white hover:bg-purple hover:text-white text-text-primary rounded-pill px-5 py-2.5 font-monument-black text-sm transition-all duration-200 shadow-sm whitespace-nowrap cursor-pointer"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="w-full">
        <h2 className="font-monument-ultra text-3xl md:text-4xl mb-8 text-center">
          <span className="text-purple">HOW IT </span>
          <span className="text-gold">WORKS</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-bg-white rounded-card p-6 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-purple text-white rounded-full font-monument-ultra text-xl flex items-center justify-center mx-auto mb-4">
              1
            </div>
            <h3 className="font-monument-black text-text-primary text-base mb-2">List Your Book</h3>
            <p className="font-monument text-text-secondary text-sm">Upload photos, set a price, and describe the condition of your book.</p>
          </div>
          <div className="bg-bg-white rounded-card p-6 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-purple text-white rounded-full font-monument-ultra text-xl flex items-center justify-center mx-auto mb-4">
              2
            </div>
            <h3 className="font-monument-black text-text-primary text-base mb-2">Chat & Negotiate</h3>
            <p className="font-monument text-text-secondary text-sm">Connect with interested buyers directly through our messaging system.</p>
          </div>
          <div className="bg-bg-white rounded-card p-6 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-purple text-white rounded-full font-monument-ultra text-xl flex items-center justify-center mx-auto mb-4">
              3
            </div>
            <h3 className="font-monument-black text-text-primary text-base mb-2">Complete the Deal</h3>
            <p className="font-monument text-text-secondary text-sm">Exchange or sell your book safely and get your new reading material!</p>
          </div>
        </div>
      </section>

      {/* Active Auctions Banner */}
      <section className="w-full">
        <div className="bg-gradient-to-r from-gold to-gold-dark rounded-card p-8 text-white text-center shadow-md">
          <h2 className="font-monument-ultra text-3xl mb-3">🔥 Live Auctions</h2>
          <p className="font-monument text-white/90 text-lg mb-6">Bid on rare books before time runs out!</p>
          <Link 
            href="/pages/BrowsePage?auction=true" 
            className="inline-block bg-white text-gold rounded-button px-6 py-3 font-monument-black hover:bg-gold-dark hover:text-white transition-all shadow-sm"
          >
            Browse Auctions
          </Link>
        </div>
      </section>

      {/* Exchange Feature Banner */}
      <section className="w-full">
        <div className="bg-purple rounded-card p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="text-center md:text-left">
            <h2 className="font-monument-ultra text-2xl md:text-3xl mb-2">🔄 Trade Books, Not Just Money</h2>
            <p className="font-monument text-white/80">Find perfect exchange matches with AI</p>
          </div>
          <Link 
            href="/pages/exchange" 
            className="shrink-0 bg-gold text-purple-dark rounded-button px-6 py-3 font-monument-black hover:bg-white hover:text-purple transition-all shadow-sm"
          >
            Find Matches
          </Link>
        </div>
      </section>

      {/* Featured Listings Section */}
      <section className="w-full">
        <div className="flex justify-between items-end mb-6">
          <h2 className="font-monument-ultra text-3xl md:text-4xl">
            <span className="text-purple">FEATURED </span>
            <span className="text-gold">LISTINGS</span>
          </h2>
          <Link href="/pages/BrowsePage" className="text-gold font-monument-black text-sm hover:text-purple transition-colors mb-2">
            View All →
          </Link>
        </div>
        <div className="flex overflow-x-auto gap-6 pb-6 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:bg-purple/20 [&::-webkit-scrollbar-thumb]:rounded-full">
          {books.map((book, index) => (
            <div key={index} className="snap-start shrink-0">
              <Link href={`/pages/${book._id}/ProductPage`} className="block w-[260px]">
                <BookBox
                  image={book.uploadedImages?.[0] || "/default.jpg"}
                  heading={book.book}
                  price={`Rs.${book.price}/=`}
                  author={book.author}
                  condition={book.condition}
                />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews Section */}
      <section className="flex flex-col lg:flex-row gap-12 w-full mb-12 items-start">
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          <h2 className="text-3xl md:text-4xl font-monument-ultra leading-tight">
            <span className="text-purple block">SEE WHAT OUR</span>
            <span className="text-gold block">READERS SAY</span>
          </h2>
          <img src="/review.png" alt="reviews" className="w-full max-w-[250px] object-contain hidden lg:block" />
        </div>
        
        <div className="w-full lg:w-2/3 flex flex-wrap gap-6">
          {reviews.map((review, index) => (
            <div key={index} className="w-full md:w-[calc(50%-12px)]">
              <Review
                review={review.review}
                name={review.name}
                type={review.type}
              />
            </div>
          ))}
        </div>
      </section>
      
    </div>
  );
};

export default Homepage;
