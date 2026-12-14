"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Header from "../../../components/header/header";
import Footer from "../../../components/footer/footer";
import EscrowStatusBar from "../../../components/EscrowStatusBar/EscrowStatusBar";
import TrackingTimeline from "../../../components/TrackingTimeline/TrackingTimeline";

interface TrackingEntry {
  status: string;
  timestamp: string;
  note: string;
}

interface OrderDetail {
  _id: string;
  bookId: { _id: string; book: string; author: string; uploadedImages?: string[] };
  buyerId: { _id: string; fname: string; lname: string; username: string };
  sellerId: { _id: string; fname: string; lname: string; username: string };
  amount: number;
  escrowStatus: string;
  trackingStatus: string;
  trackingHistory: TrackingEntry[];
  createdAt: string;
  payhereOrderId: string;
}

const OrderDetailPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [advancingTracking, setAdvancingTracking] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/pages/LoginPages/userlogin");
  }, [status, router]);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    const res = await fetch(`/api/orders/${orderId}`);
    const data = await res.json();
    setOrder(data.order ?? null);
    setLoading(false);
  }, [orderId]);

  useEffect(() => { if (status === "authenticated") fetchOrder(); }, [status, fetchOrder, refreshKey]);

  const handleAdvanceTracking = async () => {
    if (!orderId) return;
    setAdvancingTracking(true);
    await fetch(`/api/orders/${orderId}/tracking`, { method: "PATCH" });
    setRefreshKey((k) => k + 1);
    setAdvancingTracking(false);
  };

  if (loading) return <><Header /><main className="max-w-4xl mx-auto px-4 py-10"><p className="font-monument text-text-secondary">Loading order...</p></main><Footer /></>;
  if (!order) return <><Header /><main className="max-w-4xl mx-auto px-4 py-10"><p className="font-monument text-text-secondary">Order not found.</p></main><Footer /></>;

  const userId = (session?.user as { id?: string })?.id ?? "";
  const isBuyer = order.buyerId?._id === userId;
  const isSeller = order.sellerId?._id === userId;

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10 flex flex-col gap-6">
        <Link href="/pages/orders" className="text-purple font-monument-black text-sm hover:text-purple-dark transition-colors">
          ← Back to Orders
        </Link>

        <h1 className="font-monument-ultra text-2xl text-purple">Order Details</h1>

        {/* Book Info */}
        <div className="bg-bg-white rounded-card p-5 shadow-sm flex gap-4">
          <img
            src={order.bookId?.uploadedImages?.[0] ?? "/product.png"}
            alt={order.bookId?.book}
            className="w-20 h-20 rounded-card object-cover flex-shrink-0"
          />
          <div>
            <h2 className="font-monument-black text-text-primary text-lg">{order.bookId?.book}</h2>
            <p className="font-monument text-text-secondary">by {order.bookId?.author}</p>
            <p className="font-monument-ultra text-gold text-xl mt-1">Rs. {order.amount.toLocaleString()}</p>
          </div>
        </div>

        {/* Escrow */}
        <EscrowStatusBar
          escrowStatus={order.escrowStatus}
          role={isBuyer ? "buyer" : "seller"}
          orderId={order._id}
          onStatusUpdate={() => setRefreshKey((k) => k + 1)}
        />

        {/* Tracking */}
        <div className="bg-bg-white rounded-card p-5 shadow-sm">
          <TrackingTimeline
            trackingHistory={order.trackingHistory}
            currentStatus={order.trackingStatus}
          />
          {isSeller && order.trackingStatus !== "delivered" && (
            <button
              onClick={handleAdvanceTracking}
              disabled={advancingTracking}
              className="mt-4 bg-gold text-purple-dark rounded-button px-5 py-2.5 font-monument-black text-sm hover:bg-gold-dark transition-all disabled:opacity-50"
            >
              {advancingTracking ? "Updating..." : "Advance Tracking Status"}
            </button>
          )}
        </div>

        {/* Order Meta */}
        <div className="bg-bg-white rounded-card p-5 shadow-sm">
          <h3 className="font-monument-black text-purple text-base mb-3">Order Information</h3>
          <div className="grid grid-cols-2 gap-y-2 font-monument text-sm">
            <span className="text-text-secondary">Order ID</span>
            <span className="text-text-primary font-monument-black">{order._id}</span>
            <span className="text-text-secondary">Date</span>
            <span className="text-text-primary">{new Date(order.createdAt).toLocaleDateString()}</span>
            <span className="text-text-secondary">Buyer</span>
            <span className="text-text-primary">{order.buyerId?.fname} {order.buyerId?.lname}</span>
            <span className="text-text-secondary">Seller</span>
            <span className="text-text-primary">{order.sellerId?.fname} {order.sellerId?.lname}</span>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default OrderDetailPage;