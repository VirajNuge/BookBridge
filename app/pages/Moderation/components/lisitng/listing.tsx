 "use client";
import React from "react";

interface ListingProps {
  imageUrl: string;
  title: string;
  author: string;
  price: string;
  sellerName: string;
  onApprove: () => void;
  onReject: () => void;
  sellerUid: string; // ✅ Seller's UID needed for navigation
  bid: string | boolean;
 // ✅ Book ID for Product Page
}

const Listing: React.FC<ListingProps> = ({
  imageUrl,
  title,
  author,
  price,
  sellerName,
  onApprove,
  onReject,
  sellerUid,
  bid,
}) => {
  return (
    <div className="flex items-center gap-4 p-4 bg-white rounded-card shadow-sm border border-gray-200">
      <img src={imageUrl} alt={title} className="w-24 h-24 object-cover rounded-card flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <h2 className="font-monument-regular text-base text-gray-900 truncate">{title}</h2>
        <h3 className="font-monument text-sm text-gray-500 mt-0.5">Author: {author}</h3>
        <p className="font-monument text-sm text-purple mt-0.5">{price}</p>

        {/* ✅ Clicking Seller Name Opens Seller Page in a New Tab */}
        <button
          className="text-purple underline cursor-pointer bg-transparent border-none font-monument text-sm mt-1 p-0"
          onClick={() =>
            window.open(`/pages/seller/${sellerUid}/SellerPage`, "_blank")
          }
        >
          Seller: {sellerName}
        </button>
        <br />

        {/* ✅ Clicking Check Listing Opens Product Page in the Same Tab */}
        <button
          className="bg-gold text-purple-dark px-4 py-1.5 rounded-button font-monument text-sm cursor-pointer mt-1 border-none hover:opacity-90"
          onClick={() => window.open(`/pages/${bid}/ProductPage`, "_self")}
        >
          Check Listing
        </button>
      </div>

      <div className="ml-auto flex-shrink-0">
        <div className="flex gap-2">
          <button
            className="w-10 h-10 bg-green-500 text-white rounded-full font-bold cursor-pointer hover:bg-green-600 border-none text-lg"
            onClick={onApprove}
          >
            ✓
          </button>
          <button
            className="w-10 h-10 bg-red-500 text-white rounded-full font-bold cursor-pointer hover:bg-red-600 border-none text-lg"
            onClick={onReject}
          >
            ✘
          </button>
        </div>
      </div>
    </div>
  );
};

export default Listing;
