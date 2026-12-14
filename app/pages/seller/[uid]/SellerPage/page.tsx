"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import Header from "../../../../components/header/header";
import Footer from "../../../../components/footer/footer";
import Review from "../../../../components/review/review";
import BookBox from "../../../../components/bookbox/bookbox";
import ReviewModal from "../../../../components/ReviewModal/ReviewModal";

type ReviewItem = {
  id: string;
  review: string;
  rating: number;
  name: string;
  type: string;
};

type BookItem = {
  _id: string;
  image: string;
  heading: string;
  price: string;
  author: string;
  condition: string;
  moderationStatus?: string;
};

type SellerData = {
  _id: string;
  fname: string;
  lname: string;
  location: string;
  contact: string;
  profilepicture: string;
  aboutme: string;
  status: string;
  joindate: string;
};

const SellerPage = () => {
  const { uid } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [sellerData, setSellerData] = useState<SellerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isReviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [books, setBooks] = useState<BookItem[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);

  const sellerId = typeof uid === "string" ? uid : uid?.[0] || "";

  // Fetch Seller Data
  useEffect(() => {
    if (sellerId) {
      const fetchSellerData = async () => {
        try {
          const res = await fetch(`/api/users/${sellerId}`);
          const data = await res.json();
          if (data && !data.error) {
            setSellerData(data);
          }
        } catch (error) {
          console.error("Error fetching seller data:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchSellerData();
    }
  }, [sellerId]);

  // Fetch Reviews & Calculate Average Rating
  useEffect(() => {
    if (sellerId) {
      const fetchReviews = async () => {
        try {
          const res = await fetch(`/api/reviews/${sellerId}`);
          const data = await res.json();

          if (data.success) {
            setAverageRating(data.averageRating || 0);
            const reviewsData: ReviewItem[] = data.reviews.map(
              (r: { _id: string; review: string; stars: number; userName: string; timestamp: string }) => ({
                id: r._id,
                review: r.review,
                rating: r.stars || 0,
                name: r.userName || "Anonymous",
                type: r.timestamp
                  ? new Date(r.timestamp).toLocaleString()
                  : "",
              })
            );
            setReviews(reviewsData);
          }
        } catch (error) {
          console.error("Error fetching reviews:", error);
        }
      };

      fetchReviews();
    }
  }, [sellerId]);

  // Fetch Books Listed by Seller
  useEffect(() => {
    if (sellerId) {
      const fetchBooks = async () => {
        try {
          const res = await fetch(`/api/books/user/${sellerId}`);
          const data = await res.json();

          if (data.success) {
            const booksData: BookItem[] = data.books.map(
              (b: { _id: string; uploadedImages?: string[]; book: string; price: string; author: string; condition: string; moderationStatus?: string }) => ({
                _id: b._id,
                image: b.uploadedImages?.[0] || "/default-book.jpg",
                heading: b.book || "Untitled",
                price: b.price || "N/A",
                author: b.author || "Unknown",
                condition: b.condition || "Good",
                moderationStatus: b.moderationStatus || "pending",
              })
            ).filter((b: BookItem) => b.moderationStatus === "approved");
            setBooks(booksData);
          }
        } catch (error) {
          console.error("Error fetching books:", error);
        }
      };

      fetchBooks();
    }
  }, [sellerId]);

  const handleMessageSeller = async () => {
    if (!session?.user) {
      alert("Please login to message the seller.");
      return;
    }
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId }),
      });
      const data = await res.json();
      const chatId = data._id || data.chat?._id;
      if (chatId) {
        router.push(`/pages/chats/${chatId}/ChatPage`);
      }
    } catch (error) {
      console.error("Error starting chat:", error);
    }
  };

  return (
    <div className="bg-bg min-h-screen text-text-primary">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {loading ? (
          <div className="animate-pulse flex flex-col space-y-6">
            <div className="h-48 bg-gray-200 rounded-card"></div>
            <div className="grid grid-cols-3 gap-6">
              <div className="h-24 bg-gray-200 rounded-card"></div>
              <div className="h-24 bg-gray-200 rounded-card"></div>
              <div className="h-24 bg-gray-200 rounded-card"></div>
            </div>
          </div>
        ) : sellerData ? (
          <>
            {/* Banner / Header */}
            <div className="bg-purple rounded-card p-8 lg:p-12 flex flex-col sm:flex-row items-center sm:items-start gap-6 shadow-lg mt-6">
              <div className="shrink-0">
                {sellerData.profilepicture && sellerData.profilepicture !== "/default-profile.png" ? (
                  <img 
                    src={sellerData.profilepicture} 
                    alt={sellerData.fname} 
                    className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gold text-purple-dark font-monument-ultra text-4xl flex items-center justify-center shadow-md">
                    {sellerData.fname?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                )}
              </div>
              
              <div className="flex-1 text-center sm:text-left flex flex-col items-center sm:items-start w-full">
                <h1 className="font-monument-ultra text-white text-3xl mb-1">
                  {sellerData.fname} {sellerData.lname}
                </h1>
                <p className="font-monument text-white/70 mb-4">
                  @{sellerData.fname?.toLowerCase() || "user"}{sellerId.substring(0,4)}
                </p>
                
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-6 w-full">
                  <span className="bg-white/10 text-white rounded-pill px-3 py-1 font-monument text-xs backdrop-blur-sm">
                    📍 {sellerData.location || "Earth"}
                  </span>
                  <span className="bg-white/10 text-white rounded-pill px-3 py-1 font-monument text-xs backdrop-blur-sm">
                    🗓 Joined {sellerData.joindate ? new Date(sellerData.joindate).getFullYear() : "Recently"}
                  </span>
                  {averageRating > 0 && (
                    <span className="bg-white/10 text-white rounded-pill px-3 py-1 font-monument text-xs backdrop-blur-sm">
                      ⭐ {averageRating.toFixed(1)} Rating
                    </span>
                  )}
                </div>

                <div className="w-full flex justify-center sm:justify-start">
                  <button 
                    onClick={handleMessageSeller}
                    className="bg-gold text-purple-dark rounded-button px-6 py-3 font-monument-black hover:bg-gold-dark transition-all"
                  >
                    Message Seller
                  </button>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-bg-white rounded-card p-4 text-center shadow-sm">
                <div className="font-monument-ultra text-purple text-2xl mb-1">{books.length}</div>
                <div className="font-monument text-text-secondary text-sm">Active Listings</div>
              </div>
              <div className="bg-bg-white rounded-card p-4 text-center shadow-sm">
                <div className="font-monument-ultra text-purple text-2xl mb-1">{reviews.length}</div>
                <div className="font-monument text-text-secondary text-sm">Reviews</div>
              </div>
              <div className="bg-bg-white rounded-card p-4 text-center shadow-sm">
                <div className="font-monument-ultra text-purple text-2xl mb-1">
                  {sellerData.joindate ? new Date(sellerData.joindate).getFullYear() : new Date().getFullYear()}
                </div>
                <div className="font-monument text-text-secondary text-sm">Member Since</div>
              </div>
            </div>

            {/* Books Grid */}
            <section className="space-y-6">
              <h2 className="font-monument-ultra text-2xl text-purple flex items-center gap-3">
                <span>📚</span> Seller's Listings
              </h2>
              
              {books.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {books.map((book) => (
                    <div key={book._id} className="h-full">
                      <BookBox
                        image={book.image}
                        heading={book.heading}
                        price={book.price}
                        author={book.author}
                        condition={book.condition}
                        onClick={() => router.push(`/pages/${book._id}/ProductPage`)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-bg-white rounded-card p-12 text-center border border-gray-100 border-dashed">
                  <p className="text-text-secondary font-monument">No active listings at the moment.</p>
                </div>
              )}
            </section>

            {/* Reviews Section */}
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="font-monument-ultra text-2xl text-purple flex items-center gap-3">
                  <span>⭐</span> Customer Reviews
                </h2>
                <button 
                  className="bg-purple/10 text-purple font-monument-black rounded-button px-6 py-2 hover:bg-purple hover:text-white transition-all text-sm"
                  onClick={() => setReviewModalOpen(true)}
                >
                  Write a Review
                </button>
              </div>

              {isReviewModalOpen && (
                <ReviewModal
                  sellerId={sellerId}
                  onClose={() => setReviewModalOpen(false)}
                />
              )}

              {reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reviews.map((review, index) => (
                    <div key={index} className="h-full">
                      <Review
                        review={review.review}
                        name={review.name}
                        type={review.type}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-bg-white rounded-card p-12 text-center border border-gray-100 border-dashed">
                  <p className="text-text-secondary font-monument">No reviews yet for this seller.</p>
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="bg-bg-white rounded-card p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-text-primary font-monument-ultra text-xl">Seller not found</p>
            <p className="text-text-secondary mt-2">The profile you are looking for does not exist.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default SellerPage;
