import React from "react";

interface ReviewProps {
  review: string;
  name: string;
  type: string;
}

const Review: React.FC<ReviewProps> = ({ review, name, type }) => {
  return (
    <div className="bg-purple h-auto min-h-[230px] sm:min-h-[250px] w-full max-w-[320px] sm:max-w-[360px] md:max-w-[400px] lg:max-w-[368px] rounded-card sm:rounded-[28px] p-4 sm:p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col">
      <div className="text-gold text-2xl sm:text-[30px] -mt-1 sm:-mt-2 mb-1.5 sm:mb-2 leading-none">
        <p className="m-0">★★★★★</p>
      </div>
      <div className="text-white flex flex-col flex-grow">
        <p className="leading-[17px] sm:leading-[18px] mb-3 sm:mb-4 mt-0 line-clamp-5 overflow-hidden text-ellipsis break-words flex-grow text-sm sm:text-base font-monument">
          {review}
        </p>
        <div className="mt-auto pt-2 border-t border-white/10">
          <h3 className="leading-[18px] text-base sm:text-lg font-monument-regular m-0 mb-1">
            -{name}
          </h3>
          <h6 className="leading-[18px] text-xs sm:text-sm opacity-70 m-0 font-monument text-gold-light">
            {type}
          </h6>
        </div>
      </div>
    </div>
  );
};

export default Review;
