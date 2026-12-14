"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../../components/header/header";
import Footer from "../../components/footer/footer";
import EscrowStatusBar from "../../components/EscrowStatusBar/EscrowStatusBar";

interface OrderBook {
  _id: string;
  book: string;
  author: string;
  uploadedImages?: string[];
}

interface OrderUser {
  _id: string;
  fname: string;
  lname: string;
  username: string;
}

interface Order {
  _id: string;
  bookId: OrderBook;
  buyerId: OrderUser;
  sellerId: OrderUser;
  amount: number;
  escrowStatus: string;
  trackingStatus: string;
  createdAt: string;
}

const OrdersPage: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"buying" | "selling">("buying");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/pages/LoginPages/userlogin");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/orders")
        .then((r) => r.json())
        .then((d) => { setOrders(d.orders ?? []); setLoading(false); });
    }
  }, [status]);

  const userId = (session?.user as { id?: string })?.id ?? "";
  const buying = orders.filter((o) => o.buyerId?._id === userId);
  const selling = orders.filter((o) => o.sellerId?._id === userId);
  const displayed = activeTab === "buying" ? buying : selling;

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-monument-ultra text-3xl text-purple mb-8">My Orders</h1>

        <div className="flex gap-2 mb-6">
          {(["buying", "selling"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-button px-6 py-2.5 font-monument-black text-sm transition-all ${
                activeTab === tab ? "bg-purple text-white" : "bg-bg-white text-text-primary hover:bg-gray-100"
              }`}
            >
              {tab === "buying" ? "Buying" : "Selling"}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="font-monument text-text-secondary">Loading orders...</p>
        ) : displayed.length === 0 ? (
          <div className="bg-bg-white rounded-card p-10 text-center">
            <p className="font-monument text-text-secondary">No {activeTab} orders found.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {displayed.map((order) => (
              <div key={order._id} className="bg-bg-white rounded-card p-5 shadow-sm flex flex-col gap-4">
                <div className="flex gap-4 items-start">
                  <img
                    src={order.bookId?.uploadedImages?.[0] ?? "/product.png"}
                    alt={order.bookId?.book}
                    className="w-16 h-16 rounded-card object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <h3 className="font-monument-black text-text-primary">{order.bookId?.book}</h3>
                    <p className="font-monument text-text-secondary text-sm">by {order.bookId?.author}</p>
                    <p className="font-monument-ultra text-gold text-lg">Rs. {order.amount.toLocaleString()}</p>
                  </div>
                </div>
                <EscrowStatusBar
                  escrowStatus={order.escrowStatus}
                  role={activeTab === "buying" ? "buyer" : "seller"}
                  orderId={order._id}
                />
                <Link
                  href={`/pages/orders/${order._id}`}
                  className="text-purple font-monument-black text-sm hover:text-purple-dark transition-colors self-start"
                >
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default OrdersPage;