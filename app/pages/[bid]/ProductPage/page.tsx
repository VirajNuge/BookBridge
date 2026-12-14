"use client";
import Header from "../../../components/header/header";
import Footer from "../../../components/footer/footer";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import AuctionTimer from "../../../components/AuctionTimer/AuctionTimer";
import BidBox from "../../../components/BidBox/BidBox";

interface SellerInfo {
  fname: string;
  lname: string;
  location: string;
  contact: string;
  profilepicture?: string;
}

interface BookProps {
  _id: string;
  book: string;
  author: string;
  price: string;
  uploadedImages?: string[];
  userId: string;
  description: string;
  condition: string;
  isbnnumber: string;
  publisher: string;
  publishdate: string;
  pagescount: number;
  binding: string;
  tags?: string[];
  isAuction?: boolean;
  auctionEndTime?: string;
  currentBid?: number;
  auctionStatus?: string;
  isAvailableForExchange?: boolean;
  seller?: SellerInfo;
}

interface WishlistItem {
  bookId: { _id: string };
}

const ProductPage = () => {
  const { bid } = useParams(); // Get book ID from URL
  const router = useRouter();
  const { data: session } = useSession();
  const [book, setBook] = useState<BookProps | null>(null);
  const [mainImage, setMainImage] = useState("/product.png");
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    if (bid) {
      const fetchBook = async () => {
        try {
          const res = await fetch(`/api/books/${bid}`);
          const data = await res.json();

          if (data.success && data.book) {
            setBook({ ...data.book, seller: data.seller ?? null });
            setMainImage(data.book.uploadedImages?.[0] || "/product.png");
          } else {
            console.error("No such book found");
          }
        } catch (error) {
          console.error("Error fetching book:", error);
        }
        setLoading(false);
      };
      fetchBook();
    }
  }, [bid]);

  useEffect(() => {
    if (session && bid) {
      const checkWishlist = async () => {
        try {
          const res = await fetch("/api/wishlist");
          const data = await res.json();
          if (data.success && Array.isArray(data.items)) {
            const wishlisted = data.items.some(
              (item: WishlistItem) => item.bookId && item.bookId._id === bid
            );
            setIsWishlisted(wishlisted);
          }
        } catch (error) {
          console.error("Error checking wishlist:", error);
        }
      };
      checkWishlist();
    }
  }, [session, bid]);

  const toggleWishlist = async () => {
    if (!session?.user) {
      alert("Please login to save books to your wishlist.");
      return;
    }
    if (!book || wishlistLoading) return;
    setWishlistLoading(true);
    try {
      if (isWishlisted) {
        const res = await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId: book._id }),
        });
        const data = await res.json();
        if (data.success) setIsWishlisted(false);
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId: book._id }),
        });
        const data = await res.json();
        if (data.success) setIsWishlisted(true);
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  // Handle "Chat with Seller" Button Click
  const handleChat = async () => {
    if (!session?.user) {
      alert("Please login to chat with the seller.");
      return;
    }

    if (!book?.userId) {
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId: book.userId }),
      });

      const data = await res.json();
      if (data._id) {
        router.push(`/pages/chats/${data._id}/ChatPage`);
      }
    } catch (error) {
      console.error("Error starting chat:", error);
    }
  };

  if (loading) {
    return <p>Loading book details...</p>;
  }

  if (!book) {
    return <p>Book not found</p>;
  }

  const seller = book.seller;

  return (
    <>
      <Header />
      <main className="flex flex-col lg:flex-row gap-10 px-4 md:px-8 lg:px-12 py-8 mt-4 font-monument-regular">
        {/* Book Image Gallery */}
        <div className="flex flex-col items-center gap-4 w-full lg:w-1/2">
          <div className="w-full max-w-[740px] aspect-square p-2 md:p-4 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden">
            <img src={mainImage} alt="Main Product" className="w-full h-full object-contain rounded-md" />
          </div>
          <div className="flex gap-4 md:gap-8 justify-center flex-wrap">
            {book.uploadedImages?.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Thumbnail ${index + 1}`}
                className={`w-16 h-16 md:w-20 md:h-20 object-cover rounded-md cursor-pointer transition-all duration-300 border-2 ${mainImage === img ? "border-gold scale-110" : "border-transparent hover:border-gold hover:scale-110"}`}
                onClick={() => setMainImage(img)}
              />
            ))}
          </div>
        </div>

        {/* Book Details */}
        <div className="flex flex-col gap-6 w-full lg:w-1/2">
          <div>
            <h1 className="font-monument-black text-3xl md:text-4xl lg:text-5xl leading-tight mb-2">{book.book}</h1>
            <p className="font-monument-regular text-xl md:text-2xl text-gray-600">by {book.author}</p>
          </div>
          
          <h3 className="font-monument-black text-gold text-3xl md:text-4xl">Rs.{book.price}</h3>

          {/* Auction UI or normal buy */}
          {book.isAuction && book.auctionStatus === "active" ? (
            <div className="flex flex-col gap-4">
              <AuctionTimer endTime={book.auctionEndTime ?? ""} />
              <BidBox
                bookId={book._id}
                currentBid={book.currentBid ?? 0}
                auctionEndTime={book.auctionEndTime ?? ""}
                sellerId={book.userId}
              />
            </div>
          ) : null}

          {/* Exchange badge */}
          {book.isAvailableForExchange && (
            <span className="inline-flex items-center gap-2 bg-purple/10 text-purple rounded-pill px-4 py-2 font-monument-black text-sm self-start">
              🔄 Available for Exchange
            </span>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <button 
              className="bg-purple hover:bg-gold text-purple-dark font-bold h-14 md:h-16 px-8 rounded-full transition-colors duration-300 flex items-center justify-center min-w-[200px] w-full sm:w-auto"
              onClick={handleChat}
            >
              Chat With Seller
            </button>
            <div className="flex gap-4">
              <button onClick={toggleWishlist} disabled={wishlistLoading} className="h-10 w-10 flex items-center justify-center transition-transform hover:scale-110">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill={isWishlisted ? "#6D28D9" : "none"} stroke={isWishlisted ? "#6D28D9" : "currentColor"} strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>
              <img src="/share.svg" alt="Share" className="h-10 w-10 cursor-pointer transition-transform hover:scale-110" />
            </div>
          </div>

          {/* Seller Details */}
          <div className="border-2 border-purple p-6 md:p-8 rounded-[30px] flex flex-col gap-6">
            <div
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between cursor-pointer group"
              onClick={() => seller && router.push(`/pages/seller/${book.userId}/SellerPage`)}
            >
              <h3 className="font-monument-regular text-2xl group-hover:text-purple transition-colors">Seller Details</h3>
              <p className="font-bold text-sm text-gold group-hover:text-purple transition-colors mt-2 sm:mt-0">CHECK SELLER DETAILS</p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-gray-500 text-sm">Name</p>
                <h3 className="font-monument-regular text-xl">{seller ? `${seller.fname} ${seller.lname}` : "N/A"}</h3>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-gray-500 text-sm">Location</p>
                <h3 className="font-monument-regular text-xl">{seller ? seller.location : "N/A"}</h3>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-gray-500 text-sm">Mobile</p>
                <h3 className="font-monument-regular text-xl">{seller ? seller.contact : "N/A"}</h3>
              </div>
            </div>
          </div>

          <div className="flex justify-center w-full mt-2">
            <a href="#" className="text-gray-500 hover:text-red-500 underline text-sm transition-colors">
              Report Ad
            </a>
          </div>
        </div>
      </main>

      <section className="px-4 md:px-8 lg:px-12 py-8 flex flex-col gap-8 font-sans text-gray-800">
        {/* Book Information */}
        <div className="flex flex-col gap-2">
          <h3 className="font-monument-black text-purple text-2xl md:text-3xl">Description</h3>
          <p className="text-base md:text-lg leading-relaxed">{book.description}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-monument-black text-purple text-2xl md:text-3xl">Book Condition</h3>
          <p className="text-base md:text-lg capitalize">{book.condition}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-monument-black text-purple text-2xl md:text-3xl">Book Information</h3>
          <ul className="text-base md:text-lg space-y-2 list-none p-0">
            <li><span className="font-bold">ISBN-13:</span> {book.isbnnumber}</li>
            <li><span className="font-bold">Publisher:</span> {book.publisher}</li>
            <li><span className="font-bold">Published Date:</span> {book.publishdate}</li>
            <li><span className="font-bold">Pages:</span> {book.pagescount}</li>
            <li><span className="font-bold">Binding:</span> {book.binding}</li>
          </ul>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <h3 className="font-monument-black text-purple text-xl">Tags:</h3>
          {book.tags?.map((tag, index) => (
            <span key={index} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-full text-sm font-medium">
              {tag}
            </span>
          ))}
        </div>
      </section>

      <Footer />
    </>
  );
};

export default ProductPage;
