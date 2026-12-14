import React from "react";

interface SellerStatusProps {
  sales: number;
  responseRate: string;
  rating: number;
  listings: number;
  aboutMe: string;
}

const SellerStatus: React.FC<SellerStatusProps> = ({
  sales,
  responseRate,
  rating,
  listings,
  aboutMe,
}) => {
  return (
    <>
      <div className="flex flex-col md:flex-row flex-wrap items-center justify-center gap-6 md:gap-10 p-5 md:p-8 border-2 border-purple rounded-card">
        <div className="flex items-center gap-5">
          <div className="px-3 py-2.5 border-[10px] border-purple rounded-full flex items-center justify-center">
            <img src="/book.png" alt="Sales" className="h-[46px] w-[46px] object-contain" />
          </div>
          <div className="flex flex-col items-center leading-none text-center">
            <p className="font-monument-black text-4xl md:text-5xl m-0 mt-2">{sales}</p>
            <p className="font-monument-black text-sm md:text-base m-0 mt-1 uppercase">SALES</p>
          </div>
        </div>
        
        <div className="flex items-center gap-5">
          <div className="px-3 py-2.5 border-[10px] border-purple rounded-full flex items-center justify-center">
            <img src="/dialog.png" alt="Response Rate" className="h-[46px] w-[46px] object-contain" />
          </div>
          <div className="flex flex-col items-center leading-none text-center">
            <p className="font-monument-black text-4xl md:text-5xl m-0 mt-2">{responseRate}</p>
            <p className="font-monument-black text-sm md:text-base m-0 mt-1 uppercase">RESPONSE RATE</p>
          </div>
        </div>
        
        <div className="flex items-center gap-5">
          <div className="px-3 py-2.5 border-[10px] border-purple rounded-full flex items-center justify-center">
            <img src="/star.svg" alt="Rating" className="h-[46px] w-[46px] object-contain" />
          </div>
          <div className="flex flex-col items-center leading-none text-center">
            <p className="font-monument-black text-4xl md:text-5xl m-0 mt-2">{rating}</p>
            <p className="font-monument-black text-sm md:text-base m-0 mt-1 uppercase">RATING</p>
          </div>
        </div>
        
        <div className="flex items-center gap-5">
          <div className="px-3 py-2.5 border-[10px] border-purple rounded-full flex items-center justify-center">
            <img src="/star.svg" alt="Listings" className="h-[46px] w-[46px] object-contain" />
          </div>
          <div className="flex flex-col items-center leading-none text-center">
            <p className="font-monument-black text-4xl md:text-5xl m-0 mt-2">{listings}</p>
            <p className="font-monument-black text-sm md:text-base m-0 mt-1 uppercase">LISTINGS</p>
          </div>
        </div>
      </div>
      
      <div className="p-5 md:p-8 border-2 border-purple rounded-card mt-6">
        <h2 className="font-monument-regular text-purple text-xl md:text-2xl mb-4">About Me</h2>
        <p className="text-gray-700 leading-relaxed text-sm md:text-base">{aboutMe}</p>
      </div>
    </>
  );
};

export default SellerStatus;
