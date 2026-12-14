"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { io, Socket } from "socket.io-client";

interface Props {
  bookId: string;
  currentBid: number;
  auctionEndTime: Date | string;
  sellerId: string;
}

const BidBox: React.FC<Props> = ({ bookId, currentBid, auctionEndTime, sellerId }) => {
  const { data: session } = useSession();
  const [localBid, setLocalBid] = useState(currentBid);
  const [bidAmount, setBidAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const socket: Socket = io({ path: "/api/socketio" });
    socket.emit("join-auction", bookId);
    socket.on("bid-update", (data: { bookId: string; currentBid: number }) => {
      if (data.bookId === bookId) setLocalBid(data.currentBid);
    });
    return () => {
      socket.emit("leave-auction", bookId);
      socket.disconnect();
    };
  }, [bookId]);

  const isExpired = new Date(auctionEndTime).getTime() < Date.now();

  const handleBid = async () => {
    setError("");
    setSuccess("");
    if (!session?.user) { setError("Please login to place a bid."); return; }
    const userId = (session.user as { id?: string }).id ?? "";
    if (userId === sellerId) { setError("Cannot bid on your own book."); return; }
    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= localBid) {
      setError(`Bid must be higher than Rs. ${localBid}`);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/bids/${bookId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed to place bid"); return; }
      setBidAmount("");
      setSuccess("Bid placed successfully!");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-white rounded-card p-5 border border-purple/20 flex flex-col gap-4">
      <h3 className="font-monument-black text-purple text-xl">Live Auction</h3>
      <div>
        <p className="font-monument text-text-secondary text-xs uppercase tracking-wide mb-1">Current Bid</p>
        <p className="font-monument-ultra text-3xl text-gold">Rs. {localBid.toLocaleString()}</p>
      </div>
      {!isExpired && (
        <>
          <input
            type="number"
            placeholder={`Enter bid above Rs. ${localBid}`}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            className="border border-gray-200 rounded-card px-4 py-3 focus:ring-2 focus:ring-purple focus:outline-none font-monument-regular"
          />
          <button
            onClick={handleBid}
            disabled={loading}
            className="bg-purple text-white rounded-button px-6 py-3 font-monument-black hover:bg-purple-dark transition-all disabled:opacity-50"
          >
            {loading ? "Placing Bid..." : "Place Bid"}
          </button>
        </>
      )}
      {error && <p className="text-red-500 font-monument text-sm">{error}</p>}
      {success && <p className="text-green-600 font-monument text-sm">{success}</p>}
    </div>
  );
};

export default BidBox;