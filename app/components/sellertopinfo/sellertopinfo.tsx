import React from "react";

interface SellerTopInfoProps {
  sellerName: string;
  rating: number;
  location: string;
  joinDate: string;
  contact: string;
  status: string;
  pp: string;
}

const SellerTopInfo: React.FC<SellerTopInfoProps> = ({
  sellerName,
  rating,
  location,
  joinDate,
  contact,
  status,
  pp,
}) => {
  return (
    <>
      <div className="flex flex-col md:flex-row items-center justify-center p-6 md:p-8 border-2 border-purple rounded-card">
        <img 
          src={pp} 
          className="h-[200px] w-[200px] md:h-[320px] md:w-[320px] rounded-full object-cover shadow-md" 
          alt="Seller" 
        />
        <div className="md:ml-12 mt-6 md:mt-0 flex flex-col w-full md:w-auto text-center md:text-left">
          <div className="mb-4 md:mb-0">
            <div className="flex items-center justify-center md:justify-start -mb-2 md:-mb-10">
              <h3 className="text-black text-2xl md:text-4xl m-0 mr-2.5 font-bold">Seller Name</h3>
              <div className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                <img src="/star.svg" alt="Rating" className="h-4 md:h-5 mr-1.5" />
                <p className="text-sm md:text-base font-bold text-gray-800 m-0">{rating} RATING</p>
              </div>
            </div>
            <h1 className="font-monument-regular text-4xl md:text-[64px] text-purple md:mb-[-10px] leading-tight mt-6 md:mt-10">{sellerName}</h1>
          </div>
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 md:gap-[100px] justify-center md:justify-start mt-6 md:mt-8">
            <div className="flex flex-col gap-4 md:gap-6">
              <div className="flex flex-col">
                <h5 className="text-purple font-bold text-sm uppercase tracking-wider mb-1 m-0">Location</h5>
                <h2 className="text-xl md:text-2xl font-semibold m-0">{location}</h2>
              </div>
              <div className="flex flex-col">
                <h5 className="text-purple font-bold text-sm uppercase tracking-wider mb-1 m-0">Join Date</h5>
                <h2 className="text-xl md:text-2xl font-semibold m-0">{joinDate}</h2>
              </div>
            </div>
            <div className="flex flex-col gap-4 md:gap-6">
              <div className="flex flex-col">
                <h5 className="text-purple font-bold text-sm uppercase tracking-wider mb-1 m-0">Contact</h5>
                <h2 className="text-xl md:text-2xl font-semibold m-0">{contact}</h2>
              </div>
              <div className="flex flex-col">
                <h5 className="text-purple font-bold text-sm uppercase tracking-wider mb-1 m-0">Status</h5>
                <h2 className="text-xl md:text-2xl font-semibold m-0">{status}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SellerTopInfo;
