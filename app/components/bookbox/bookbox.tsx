import React from "react";

type BookBoxProps = {
  image: string;
  heading: string;
  price: string;
  author: string;
  condition: string;
  onClick?: () => void;
  isAuction?: boolean;
  isExchange?: boolean;
};

const BookBox: React.FC<BookBoxProps> = ({
  image,
  heading,
  price,
  author,
  condition,
  onClick,
  isAuction,
  isExchange,
}) => {
  return (
    <div 
      className="bg-bg-white rounded-card shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 cursor-pointer w-full max-w-[260px] flex flex-col overflow-hidden"
      onClick={onClick}
    >
      <div className="relative h-[220px] overflow-hidden rounded-t-card shrink-0">
        <img
          src={image}
          alt={heading}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        
        {/* Badges container */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end z-10">
          {isAuction && (
            <span className="bg-gold text-purple-dark rounded-pill px-2 py-0.5 text-[10px] font-monument-black shadow-sm">
              🔥 AUCTION
            </span>
          )}
          {isExchange && (
            <span className="bg-purple text-white rounded-pill px-2 py-0.5 text-[10px] font-monument-black shadow-sm">
              🔄 EXCHANGE
            </span>
          )}
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-monument-black text-text-primary text-sm leading-snug line-clamp-2 mb-1" title={heading}>
          {heading}
        </h3>
        <p className="font-monument text-text-secondary text-xs mb-3 line-clamp-1" title={author}>
          {author || "Unknown Author"}
        </p>
        
        <div className="mt-auto">
          <p className="font-monument-ultra text-purple text-xl mb-1">
            {price}
          </p>
          <p className="font-monument text-text-secondary text-[10px] mb-3 uppercase tracking-wider">
            Condition: {condition}
          </p>
          
          <button
            onClick={(e) => {
              e.stopPropagation(); // prevent double click if parent is also clickable
              if (onClick) onClick();
            }}
            className="bg-purple text-white rounded-button py-2.5 px-4 text-xs font-monument-black hover:bg-gold transition-all duration-200 w-full"
          >
            VIEW LISTING
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookBox;
