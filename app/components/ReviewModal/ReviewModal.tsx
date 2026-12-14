"use client";
import React, { useState } from "react";
import { useAuth } from "../../context/authContext";

interface ReviewModalProps {
  sellerId: string;
  onClose: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ sellerId, onClose }) => {
  const { user } = useAuth();
  const [rating, setRating] = useState<number>(1);
  const [reviewText, setReviewText] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [reviewerName, setReviewerName] = useState<string>("");

  const handleSubmit = async () => {
    if (!user) {
      setError("You must be logged in to submit a review.");
      return;
    }

    if (reviewText.trim() === "") {
      setError("Review cannot be empty.");
      return;
    }

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId,
          review: reviewText,
          stars: rating,
          userName: reviewerName,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit review");
      }

      alert("Review submitted successfully!");
      onClose();
    } catch (err) {
      console.error("Error submitting review:", err);
      setError("Failed to submit review. Please try again.");
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-5 md:p-6 lg:p-8 rounded-card w-full max-w-[400px] text-center shadow-xl">
        <h2 className="mb-4 text-xl md:text-2xl font-monument-regular text-purple">Review Seller</h2>
        {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}

        <div className="text-left mb-4">
          <label className="block text-sm font-bold text-gray-700 mb-1">Rating:</label>
          <select
            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((num) => (
              <option key={num} value={num}>
                {num} Stars
              </option>
            ))}
          </select>
        </div>

        <div className="text-left mb-4">
          <label className="block text-sm font-bold text-gray-700 mb-1">Review:</label>
          <textarea
            className="w-full p-2.5 border border-gray-300 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-purple"
            rows={4}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Write your review here..."
          />
        </div>

        <div className="text-left mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-1">Your Name:</label>
          <input
            className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple"
            type="text"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <button 
            onClick={handleSubmit}
            className="flex-1 m-1 p-2.5 bg-purple text-white rounded-button font-monument hover:bg-gold transition-colors duration-300 cursor-pointer text-sm md:text-base"
          >
            Submit
          </button>
          <button 
            onClick={onClose} 
            className="flex-1 m-1 p-2.5 bg-red-500 text-white rounded-button font-monument hover:bg-red-600 transition-colors duration-300 cursor-pointer text-sm md:text-base"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
