"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import Header from "../../components/header/header";
import Footer from "../../components/footer/footer";
import BookBox from "../../components/bookbox/bookbox";

interface WishlistBook {
  _id: string;
  book: string;
  author: string;
  price: string;
  uploadedImages?: string[];
  condition: string;
  moderationStatus: string;
}

interface WishlistItem {
  _id: string;
  bookId: WishlistBook;
  createdAt: string;
}

const WishlistPage = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user) {
      router.push("/pages/LoginPages/login");
      return;
    }
    const fetchWishlist = async () => {
      try {
        const res = await fetch("/api/wishlist");
        const data = await res.json();
        if (data.success && Array.isArray(data.items)) {
          setItems(data.items);
        }
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [session, status, router]);

  const handleRemove = async (bookId: string, itemId: string) => {
    if (removingId) return;
    setRemovingId(itemId);
    try {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.filter((item) => item._id !== itemId));
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="bg-bg min-h-screen text-text-primary">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="font-monument-ultra text-3xl sm:text-4xl text-text-primary">
              My Wishlist
            </h1>
            {!loading && (
              <span className="bg-purple text-white font-monument-black text-sm rounded-full px-3 py-1 flex items-center justify-center min-w-[2rem]">
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={() => router.push("/pages/BrowsePage")}
            className="bg-purple text-white font-monument-black rounded-button px-6 py-3 hover:bg-gold transition-all text-sm"
          >
            Browse More Books
          </button>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse bg-bg-white rounded-card overflow-hidden">
                <div className="h-[220px] bg-gray-200"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-8 bg-gray-200 rounded mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="bg-bg-white rounded-card p-16 text-center border border-dashed border-gray-200 flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-purple/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-purple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="font-monument-ultra text-2xl text-text-primary">Your wishlist is empty</h2>
              <p className="font-monument text-text-secondary text-sm max-w-sm mx-auto">
                Save books you love by clicking the heart icon on any book listing.
              </p>
            </div>
            <button
              onClick={() => router.push("/pages/BrowsePage")}
              className="bg-purple text-white font-monument-black rounded-button px-8 py-3 hover:bg-gold transition-all"
            >
              Discover Books
            </button>
          </div>
        ) : (
          /* Books Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => {
              const book = item.bookId;
              return (
                <div key={item._id} className="flex flex-col gap-2">
                  <BookBox
                    image={book.uploadedImages?.[0] || "/product.png"}
                    heading={book.book}
                    price={`Rs.${book.price}`}
                    author={book.author}
                    condition={book.condition}
                    onClick={() => router.push(`/pages/${book._id}/ProductPage`)}
                  />
                  <button
                    onClick={() => handleRemove(book._id, item._id)}
                    disabled={removingId === item._id}
                    className="w-full flex items-center justify-center gap-2 bg-bg-white border border-red-200 text-red-500 font-monument-black text-xs rounded-button py-2.5 px-4 hover:bg-red-50 hover:border-red-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                    {removingId === item._id ? "Removing..." : "Remove"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default WishlistPage;
