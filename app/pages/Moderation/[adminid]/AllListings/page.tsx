"use client";

import React, { useEffect, useState } from "react";
import TopMenu from "../../components/topmenu/topmenu";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";

// Define TypeScript interfaces for props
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

const AllListings: React.FC = () => {
  const [listings, setListings] = useState<BookListing[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        console.log("Fetching book listings...");

        const response = await fetch("/api/admin/books");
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
        console.log("Fetched books:", booksList);
      } catch (error) {
        console.error("Error fetching books:", error);
      }
    };

    fetchBooks();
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
        prevListings.map((book) =>
          book._id === bookId ? { ...book, moderationStatus: status } : book
        )
      );
    } catch (error) {
      console.error(`Error updating book status: ${error}`);
    }
  };

  const filteredListings = listings.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.sellerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || book.moderationStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gold/20 text-gold";
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <TopMenu />
      
      <div className="flex gap-6 flex-1 px-4 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        <AdminSidebar />
        
        <main className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-monument-ultra text-2xl text-purple-dark">
              All Listings
            </h1>
            <span className="bg-purple/10 text-purple rounded-pill px-3 py-1 font-monument-black text-sm">
              {filteredListings.length} Total
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              placeholder="Search books, authors, sellers..."
              className="flex-1 border border-gray-200 rounded-card px-3 py-2.5 text-sm font-monument-regular focus:ring-2 focus:ring-purple/30 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="border border-gray-200 rounded-card px-3 py-2.5 text-sm font-monument-regular focus:ring-2 focus:ring-purple/30 outline-none sm:w-48 bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block w-full bg-bg-white rounded-card shadow-sm overflow-hidden border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple text-white font-monument-black text-xs uppercase tracking-wide">
                  <th className="py-3 px-4 font-normal">Book</th>
                  <th className="py-3 px-4 font-normal">Author</th>
                  <th className="py-3 px-4 font-normal">Seller</th>
                  <th className="py-3 px-4 font-normal">Price</th>
                  <th className="py-3 px-4 font-normal">Status</th>
                  <th className="py-3 px-4 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredListings.length > 0 ? (
                  filteredListings.map((listing) => (
                    <tr key={listing._id} className="border-b border-gray-50 hover:bg-bg transition-colors">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <img src={listing.imageUrl} alt="" className="w-10 h-10 rounded-sm object-cover" />
                        <span className="font-monument-black text-text-primary text-sm line-clamp-1">{listing.title}</span>
                      </td>
                      <td className="py-3 px-4 font-monument-regular text-text-secondary text-sm">
                        {listing.author}
                      </td>
                      <td className="py-3 px-4 font-monument-regular text-text-secondary text-sm">
                        {listing.sellerName}
                      </td>
                      <td className="py-3 px-4 font-monument-ultra text-gold text-sm">
                        {listing.price}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-pill text-xs font-monument-black uppercase tracking-wider ${getStatusBadge(listing.moderationStatus)}`}>
                          {listing.moderationStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 flex justify-end gap-2">
                        {listing.moderationStatus === "pending" && (
                          <>
                            <button
                              onClick={() => handleModeration(listing._id, "approved")}
                              className="bg-green-500 text-white rounded-button px-3 py-1.5 text-xs font-monument-black hover:bg-green-600 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleModeration(listing._id, "rejected")}
                              className="bg-red-500 text-white rounded-button px-3 py-1.5 text-xs font-monument-black hover:bg-red-600 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-text-secondary font-monument-regular">
                      No listings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden flex flex-col gap-4">
            {filteredListings.length > 0 ? (
              filteredListings.map((listing) => (
                <div key={listing._id} className="bg-bg-white rounded-card overflow-hidden shadow-sm flex flex-col sm:flex-row border border-gray-100">
                  <img 
                    src={listing.imageUrl} 
                    alt={listing.title} 
                    className="w-full sm:w-32 h-48 sm:h-auto object-cover rounded-t-card sm:rounded-l-card sm:rounded-tr-none"
                  />
                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className="font-monument-black text-text-primary text-base leading-tight">{listing.title}</h3>
                      <span className={`shrink-0 px-2 py-0.5 rounded-pill text-xs font-monument-black uppercase tracking-wider ${getStatusBadge(listing.moderationStatus)}`}>
                        {listing.moderationStatus}
                      </span>
                    </div>
                    <p className="font-monument text-text-secondary text-sm">{listing.author}</p>
                    
                    <div className="mt-4 flex flex-col gap-1">
                      <span className="font-monument text-text-secondary text-xs">Seller: {listing.sellerName}</span>
                      <span className="font-monument-ultra text-gold text-base">{listing.price}</span>
                    </div>

                    {listing.moderationStatus === "pending" && (
                      <div className="mt-4 flex items-center gap-2 pt-4 border-t border-gray-100">
                        <button 
                          onClick={() => handleModeration(listing._id, "approved")}
                          className="flex-1 bg-green-500 text-white rounded-button px-3 py-2 text-sm font-monument-black hover:bg-green-600 transition-all text-center"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleModeration(listing._id, "rejected")}
                          className="flex-1 bg-red-500 text-white rounded-button px-3 py-2 text-sm font-monument-black hover:bg-red-600 transition-all text-center"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center bg-bg-white rounded-card border border-dashed border-gray-200">
                <p className="font-monument-regular text-text-secondary">No listings found.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AllListings;