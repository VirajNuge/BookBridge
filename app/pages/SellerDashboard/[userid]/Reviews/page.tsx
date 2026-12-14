"use client";

import { useEffect, useState, use } from "react";
import dayjs from "dayjs";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";

interface Review {
  _id: string;
  sellerId: string;
  userId: string;
  userName: string;
  review: string;
  stars: number;
  createdAt: string;
}

export default function SellerReviewsPage({ params }: { params: Promise<{ userid: string }> }) {
  const { userid } = use(params);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [averageRating, setAverageRating] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await fetch(`/api/reviews/${userid}`);
        if (res.ok) {
          const data = await res.json();
          setReviews(data.reviews || []);
          setAverageRating(data.averageRating || 0);
          setTotal(data.total || 0);
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [userid]);

  const starCounts = [0, 0, 0, 0, 0];
  reviews.forEach(r => {
    if (r.stars >= 1 && r.stars <= 5) {
      starCounts[r.stars - 1]++;
    }
  });
  
  const getStarDisplay = (stars: number) => {
    const clampedStars = Math.max(0, Math.min(5, Math.round(stars)));
    return "★".repeat(clampedStars) + "☆".repeat(5 - clampedStars);
  };

  const getWidthClass = (percentage: number) => {
    if (percentage === 0) return "w-0";
    if (percentage <= 10) return "w-1/12";
    if (percentage <= 20) return "w-1/5";
    if (percentage <= 30) return "w-1/4";
    if (percentage <= 40) return "w-1/3";
    if (percentage <= 50) return "w-1/2";
    if (percentage <= 60) return "w-7/12";
    if (percentage <= 70) return "w-2/3";
    if (percentage <= 80) return "w-3/4";
    if (percentage <= 90) return "w-5/6";
    if (percentage < 100) return "w-11/12";
    return "w-full";
  };

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />
      
      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />

        <div className="mb-8">
          <div className="flex items-center gap-4 mb-1">
            <h1 className="font-monument-ultra text-3xl text-purple m-0">My Reviews</h1>
            <span className="bg-purple-100 text-purple px-3 py-1 rounded-pill text-sm font-monument-black">
              {total} total
            </span>
          </div>
          <p className="font-monument text-text-secondary mt-1">See what buyers are saying about your books</p>
        </div>

        {loading ? (
          <div className="flex flex-col gap-6">
            <div className="animate-pulse bg-gray-200 rounded-card h-40 w-full" />
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-200 rounded-card h-32 w-full" />
            ))}
          </div>
        ) : total === 0 ? (
          <div className="bg-bg-white rounded-card border border-gray-100 p-12 flex flex-col items-center justify-center text-center shadow-sm h-64 mt-4">
            <div className="text-6xl mb-4 text-gold">★</div>
            <h2 className="font-monument-black text-purple text-xl mb-2">No reviews yet</h2>
            <p className="font-monument text-text-secondary max-w-md mb-6">
              When buyers review your books, their ratings and comments will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="bg-bg-white rounded-card shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row gap-8 items-center">
              <div className="flex flex-col items-center justify-center min-w-[200px]">
                <div className="text-6xl font-monument-black text-purple mb-2">
                  {averageRating.toFixed(1)}
                </div>
                <div className="text-2xl text-gold font-monument-black mb-1 tracking-widest">
                  {getStarDisplay(averageRating)}
                </div>
                <div className="text-sm font-monument text-text-secondary">
                  Based on {total} reviews
                </div>
              </div>
              
              <div className="flex-1 w-full flex flex-col gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = starCounts[star - 1] || 0;
                  const percentage = total > 0 ? (count / total) * 100 : 0;
                  const widthClass = getWidthClass(percentage);
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <div className="w-12 text-sm font-monument-black text-text-primary flex items-center gap-1">
                        {star} <span className="text-gold">★</span>
                      </div>
                      <div className="flex-1 h-3 bg-gray-100 rounded-pill overflow-hidden">
                        <div 
                          className={`h-full bg-purple rounded-pill transition-all duration-500 ${widthClass}`}
                        />
                      </div>
                      <div className="w-8 text-right text-xs font-monument text-text-secondary">
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {reviews.map((review) => (
                <div key={review._id} className="bg-bg-white rounded-card shadow-sm border border-gray-100 p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-monument-black text-text-primary text-lg">
                        {review.userName || "Anonymous Buyer"}
                      </h3>
                      <div className="text-gold font-monument-black tracking-widest mt-1">
                        {getStarDisplay(review.stars)}
                      </div>
                    </div>
                    <div className="font-monument text-text-secondary text-sm">
                      {dayjs(review.createdAt).format("MMM D, YYYY")}
                    </div>
                  </div>
                  <p className="font-monument text-text-secondary leading-relaxed mt-4 whitespace-pre-wrap">
                    {review.review || "No written review provided."}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
