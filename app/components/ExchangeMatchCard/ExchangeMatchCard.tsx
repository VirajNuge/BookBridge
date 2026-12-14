"use client";
import React from "react";
import Link from "next/link";

interface BookOwner {
  username: string;
  profilepicture?: string;
  fname: string;
  lname: string;
}

interface MatchBook {
  _id: string;
  book: string;
  author: string;
  uploadedImages?: string[];
  category: string;
  userId: BookOwner;
}

interface Props {
  book: MatchBook;
  score: number;
  reason: string;
  onViewBook?: (bookId: string, score: number) => void;
  reasonTags?: string[];
  breakdown?: {
    wantFit: number;
    reciprocalFit: number;
    qualitySignal: number;
    freshnessDiversity: number;
  };
}

const ExchangeMatchCard: React.FC<Props> = ({ book, score, reason, reasonTags, breakdown, onViewBook }) => {
  const scoreColor = score >= 80 ? "bg-green-500" : score >= 60 ? "bg-gold" : "bg-gray-400";
  const coverImage = book.uploadedImages?.[0] ?? "/product.png";

  return (
    <div className="bg-bg-white rounded-card p-5 shadow-sm hover:shadow-md transition-all duration-200 flex gap-4">
      <img
        src={coverImage}
        alt={book.book}
        className="w-20 h-20 rounded-card object-cover shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-monument-black text-text-primary text-sm leading-tight">{book.book}</h4>
            <p className="font-monument text-text-secondary text-xs mt-0.5">by {book.author}</p>
            <p className="font-monument text-text-secondary text-xs mt-0.5">
              @{book.userId.username} · {book.category}
            </p>
          </div>
          <span className={`${scoreColor} text-white rounded-pill px-3 py-1 font-monument-black text-xs shrink-0`}>
            {score}% match
          </span>
        </div>
        <p className="font-monument text-text-secondary text-xs mt-2 italic">{reason}</p>
        {reasonTags && reasonTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {reasonTags.map((tag) => (
              <span key={tag} className="text-[10px] bg-purple/10 text-purple px-2 py-0.5 rounded-pill font-monument-black">
                {tag}
              </span>
            ))}
          </div>
        )}
        {breakdown && (
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-text-secondary font-monument">
            <span>Want Fit: {breakdown.wantFit}</span>
            <span>Reciprocal: {breakdown.reciprocalFit}</span>
            <span>Quality: {breakdown.qualitySignal}</span>
            <span>Freshness: {breakdown.freshnessDiversity}</span>
          </div>
        )}
        <Link
          href={`/pages/${book._id}/ProductPage`}
          onClick={() => onViewBook?.(book._id, score)}
          className="inline-block mt-2 text-purple font-monument-black text-xs hover:text-purple-dark transition-colors"
        >
          View Book →
        </Link>
      </div>
    </div>
  );
};

export default ExchangeMatchCard;