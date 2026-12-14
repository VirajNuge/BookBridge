"use client";
import React, { useState } from "react";

interface Props {
  escrowStatus: string;
  role: "buyer" | "seller";
  orderId: string;
  onStatusUpdate?: () => void;
}

const ESCROW_STEPS = ["pending", "held", "delivery_confirmed", "released"];
const STEP_LABELS: Record<string, string> = {
  pending: "Payment Pending",
  held: "Payment Held",
  delivery_confirmed: "Delivery Confirmed",
  released: "Funds Released",
};
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  held: "bg-blue-100 text-blue-700",
  delivery_confirmed: "bg-orange-100 text-orange-700",
  released: "bg-green-100 text-green-700",
  disputed: "bg-red-100 text-red-700",
};

const EscrowStatusBar: React.FC<Props> = ({ escrowStatus, role, orderId, onStatusUpdate }) => {
  const [loading, setLoading] = useState(false);
  const currentIndex = ESCROW_STEPS.indexOf(escrowStatus);
  const progress = escrowStatus === "disputed" ? 0 : Math.max(0, (currentIndex / (ESCROW_STEPS.length - 1)) * 100);

  const handleConfirmDelivery = async () => {
    setLoading(true);
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ escrowStatus: "delivery_confirmed" }),
      });
      onStatusUpdate?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-white rounded-card p-5 border border-gray-100 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-monument-black text-purple text-base">Escrow Status</h3>
        <span className={`rounded-pill px-3 py-1 text-xs font-monument-black ${STATUS_COLORS[escrowStatus] ?? "bg-gray-100 text-gray-600"}`}>
          {STEP_LABELS[escrowStatus] ?? escrowStatus}
        </span>
      </div>
      {escrowStatus !== "disputed" && (
        <>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-purple h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between">
            {ESCROW_STEPS.map((step) => (
              <span key={step} className="font-monument text-text-secondary text-xs">{STEP_LABELS[step]}</span>
            ))}
          </div>
        </>
      )}
      {escrowStatus === "disputed" && (
        <div className="bg-red-50 border border-red-200 rounded-card p-3 text-red-600 font-monument text-sm">
          ⚠️ This order is under dispute. Admin will review.
        </div>
      )}
      {role === "buyer" && escrowStatus === "held" && (
        <button
          onClick={handleConfirmDelivery}
          disabled={loading}
          className="bg-gold text-purple-dark rounded-button px-5 py-2.5 font-monument-black text-sm hover:bg-gold-dark transition-all disabled:opacity-50 self-start"
        >
          {loading ? "Confirming..." : "Confirm Delivery"}
        </button>
      )}
    </div>
  );
};

export default EscrowStatusBar;