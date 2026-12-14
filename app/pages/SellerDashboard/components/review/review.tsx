import React from "react";

interface ReviewProps {
  rating: number;
  text: string;
  reviewer: string;
  onDelete?: () => void; // optional delete handler
}

const Review: React.FC<ReviewProps> = ({ rating, text, reviewer, onDelete }) => {
  return (
    <div className="h-max w-full md:w-[440px] bg-purple p-[15px] justify-center items-center text-white rounded-[20px] flex gap-[10px] text-[10px] mb-[10px]">
      <div className="">
        <div className="flex items-center">
        <p className="starcount">{rating}</p>
        <img src="/star.svg" className="h-[15px]" alt="Star" />
        </div>
        <p className="reviewdash">{text}</p>
        <p className="reviewer">{reviewer}</p>
      </div>
      <div className="">
        <button className="p-[10px] cursor-pointer text-[10px] rounded-[45px] text-black bg-white transition-all duration-300 hover:bg-red-500 hover:text-white" onClick={onDelete}>Delete Review</button>
      </div>
    </div>
  );
};

export default Review;
