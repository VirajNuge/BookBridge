"use client";

import React, { useEffect, useState } from "react";
import TopMenu from "../../components/topmenu/topmenu";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

// Define TypeScript interfaces
interface SellerInfo {
  fname: string;
  lname: string;
}

interface BookListing {
  _id: string;
  title: string;
  author: string;
  price: string;
  sellerUid: string;
  sellerName: string;
  isAuction: boolean;
  imageUrl: string;
  moderationStatus: "pending" | "approved" | "rejected";
}

interface ApiBook {
  _id: string;
  book: string;
  author: string;
  price: string | number;
  userId: string;
  seller?: { fname: string; lname: string } | null;
  isAuction: boolean;
  uploadedImages: string[];
  moderationStatus: "pending" | "approved" | "rejected";
}

const AdminSidebar = () => {
  const pathname = usePathname();
  const params = useParams();
  const adminid = params.adminid || "1";

  const links = [
    { name: "📊 Stats", href: `/pages/Moderation/${adminid}` },
    { name: "🆕 New Listings", href: `/pages/Moderation/${adminid}/NewListings` },
    { name: "📚 All Listings", href: `/pages/Moderation/${adminid}/AllListings` },
    { name: "👥 All Users", href: `/pages/Moderation/${adminid}/AllUsers` },
    { name: "➕ Add Moderator", href: `/pages/Moderation/${adminid}/AddModerator` },
  ];

  return (
    <div className="w-56 shrink-0 bg-purple rounded-card p-4 self-start sticky top-20 hidden md:block">
      <div className="font-monument-ultra text-white text-base mb-6 p-2">
        Admin Panel
      </div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-card font-monument-black text-sm transition-all ${
                isActive
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

const NewListings: React.FC = () => {
  const [listings, setListings] = useState<BookListing[]>([]);

  useEffect(() => {
    const fetchBooksForModeration = async () => {
      try {
        console.log("Fetching books awaiting moderation...");

        const response = await fetch("/api/admin/books?status=pending");
        const result = await response.json();
        const data: ApiBook[] = result.books || result;

        const booksList: BookListing[] = data.map((book) => {
          const sellerName = book.seller
            ? `${book.seller.fname} ${book.seller.lname}`.trim()
            : "Unknown Seller";
          const sellerUid = typeof book.userId === "string" ? book.userId : "unknown";

          return {
            _id: book._id,
            title: book.book,
            author: book.author,
            price: `Rs.${book.price}.00`,
            sellerUid,
            sellerName,
            isAuction: book.isAuction,
            imageUrl: book.uploadedImages?.[0] || "/placeholder.png",
            moderationStatus: book.moderationStatus || "pending",
          };
        });

        setListings(booksList);
        console.log("Fetched pending books:", booksList);
      } catch (error) {
        console.error("Error fetching books:", error);
      }
    };

    fetchBooksForModeration();
  }, []);

  const handleModeration = async (
    bookId: string,
    status: "approved" | "rejected"
  ) => {
    try {
      console.log(`Updating book ID ${bookId} status to: ${status}`);

      const response = await fetch(`/api/admin/books/${bookId}/moderate`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update book status: ${response.statusText}`);
      }

      setListings((prevListings) =>
        prevListings.filter((book) => book._id !== bookId)
      );
    } catch (error) {
      console.error(`Error updating book status: ${error}`);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <TopMenu />
      
      <div className="flex gap-6 flex-1 px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        <AdminSidebar />
        
        <main className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-6">
            <h1 className="font-monument-ultra text-2xl text-purple-dark">New Listings</h1>
            <span className="bg-gold/20 text-gold rounded-pill px-3 py-1 font-monument-black text-sm">
              {listings.length} Pending
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {listings.length > 0 ? (
              listings.map((listing) => (
                <div key={listing._id} className="bg-bg-white rounded-card overflow-hidden shadow-sm flex flex-col sm:flex-row">
                  <img 
                    src={listing.imageUrl} 
                    alt={listing.title} 
                    className="w-full sm:w-32 h-48 sm:h-auto object-cover rounded-t-card sm:rounded-l-card sm:rounded-tr-none"
                  />
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-monument-black text-text-primary text-lg leading-tight mb-1">{listing.title}</h3>
                    <p className="font-monument text-text-secondary text-sm">{listing.author}</p>
                    
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-pill px-2 py-0.5 text-xs font-monument-black bg-purple/10 text-purple uppercase tracking-wider">
                        {listing.isAuction ? "Auction" : "Fixed"}
                      </span>
                    </div>

                    <div className="mt-auto pt-4 flex flex-col gap-1">
                      <span className="font-monument text-text-secondary text-xs">Seller: {listing.sellerName}</span>
                      <span className="font-monument-ultra text-gold text-lg">{listing.price}</span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 pt-4 border-t border-gray-100">
                      <button 
                        onClick={() => handleModeration(listing._id, "approved")}
                        className="flex-1 bg-green-500 text-white rounded-button px-4 py-2 text-sm font-monument-black hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                      >
                        ✓ Approve
                      </button>
                      <button 
                        onClick={() => handleModeration(listing._id, "rejected")}
                        className="flex-1 bg-red-500 text-white rounded-button px-4 py-2 text-sm font-monument-black hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-1 lg:col-span-2 py-12 text-center bg-bg-white rounded-card border border-dashed border-gray-200">
                <p className="font-monument-regular text-text-secondary">No new listings pending moderation.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default NewListings;