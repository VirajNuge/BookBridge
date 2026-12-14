"use client";

import { useEffect, useState, use } from "react";
import dayjs from "dayjs";
import Link from "next/link";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";

interface OrderFromApi {
  _id: string;
  bookId: {
    _id: string;
    book: string;
    price: string;
    uploadedImages: string[];
  };
  buyerId: {
    _id: string;
    fname: string;
    lname: string;
    username: string;
    profilepicture?: string;
  };
  sellerId: {
    _id: string;
    fname: string;
    lname: string;
    username: string;
    profilepicture?: string;
  };
  amount: number;
  escrowStatus: "pending" | "held" | "delivery_confirmed" | "released" | "disputed";
  trackingStatus?: "order_placed" | "picked_up" | "in_transit" | "out_for_delivery" | "delivered";
  trackingHistory?: Array<{ status: string; timestamp: string | Date; note: string }>;
  createdAt: string | Date;
}

const ESCROW_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  held: "bg-blue-100 text-blue-700 border border-blue-200",
  delivery_confirmed: "bg-orange-100 text-orange-700 border border-orange-200",
  released: "bg-green-100 text-green-700 border border-green-200",
  disputed: "bg-red-100 text-red-700 border border-red-200",
};

const ESCROW_LABELS: Record<string, string> = {
  pending: "Payment Pending",
  held: "Payment Held",
  delivery_confirmed: "Delivery Confirmed",
  released: "Funds Released",
  disputed: "Disputed",
};

const TRACKING_COLORS: Record<string, string> = {
  order_placed: "bg-gray-100 text-gray-600",
  picked_up: "bg-blue-100 text-blue-600",
  in_transit: "bg-indigo-100 text-indigo-600",
  out_for_delivery: "bg-purple-100 text-purple-600",
  delivered: "bg-green-100 text-green-600",
};

const TRACKING_LABELS: Record<string, string> = {
  order_placed: "Order Placed",
  picked_up: "Picked Up",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
};

const ESCROW_STEPS = ["pending", "held", "delivery_confirmed", "released"];
const TRACKING_STEPS = ["order_placed", "picked_up", "in_transit", "out_for_delivery", "delivered"];

type FilterTab = "All" | "Pending" | "Shipped" | "Delivered" | "Disputed";

export default function SellerOrdersPage({
  params,
}: {
  params: Promise<{ userid: string }>;
}) {
  const { userid } = use(params);
  
  const [orders, setOrders] = useState<OrderFromApi[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [advancingOrderId, setAdvancingOrderId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = await res.json();
          const allOrders: OrderFromApi[] = data.orders || data || [];
          const sellerOrders = allOrders.filter(
            (o) => o.sellerId?._id === userid
          );
          sellerOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOrders(sellerOrders);
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [userid]);

  const toggleExpand = (id: string) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  const handleAdvanceTracking = async (orderId: string) => {
    setAdvancingOrderId(orderId);

    try {
      const res = await fetch(`/api/orders/${orderId}/tracking`, {
        method: "PATCH",
      });

      if (!res.ok) {
        throw new Error("Failed to advance tracking");
      }

      const data = await res.json();

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                trackingStatus: data.order?.trackingStatus,
                trackingHistory: data.order?.trackingHistory,
              }
            : order
        )
      );
    } catch (error) {
      console.error("Error advancing tracking:", error);
    } finally {
      setAdvancingOrderId(null);
    }
  };

  const getFilteredOrders = () => {
    switch (activeTab) {
      case "Pending":
        return orders.filter((o) => o.escrowStatus === "pending");
      case "Shipped":
        return orders.filter(
          (o) =>
            o.trackingStatus === "picked_up" ||
            o.trackingStatus === "in_transit" ||
            o.trackingStatus === "out_for_delivery"
        );
      case "Delivered":
        return orders.filter(
          (o) =>
            o.escrowStatus === "released" ||
            o.escrowStatus === "delivery_confirmed"
        );
      case "Disputed":
        return orders.filter((o) => o.escrowStatus === "disputed");
      default:
        return orders;
    }
  };

  const filteredOrders = getFilteredOrders();

  const getTabCount = (tab: FilterTab) => {
    switch (tab) {
      case "All": return orders.length;
      case "Pending": return orders.filter((o) => o.escrowStatus === "pending").length;
      case "Shipped": return orders.filter((o) => o.trackingStatus === "picked_up" || o.trackingStatus === "in_transit" || o.trackingStatus === "out_for_delivery").length;
      case "Delivered": return orders.filter((o) => o.escrowStatus === "released" || o.escrowStatus === "delivery_confirmed").length;
      case "Disputed": return orders.filter((o) => o.escrowStatus === "disputed").length;
      default: return 0;
    }
  };

  const tabs: FilterTab[] = ["All", "Pending", "Shipped", "Delivered", "Disputed"];

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />

        <div className="mb-8">
          <div className="flex items-center gap-4 mb-1">
            <h1 className="font-monument-ultra text-3xl text-purple m-0">My Orders</h1>
            <span className="bg-purple-100 text-purple px-3 py-1 rounded-pill text-sm font-monument-black">
              {orders.length} total
            </span>
          </div>
          <p className="font-monument text-text-secondary mt-1">Manage and track the books you have sold</p>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-pill font-monument-black text-sm transition-all ${
                activeTab === tab
                  ? "bg-purple text-white shadow-sm"
                  : "bg-bg-white border border-gray-200 text-text-secondary hover:border-purple hover:text-purple"
              }`}
            >
              {tab} ({getTabCount(tab)})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-200 rounded-card h-32 w-full" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-bg-white rounded-card border border-gray-100 p-12 flex flex-col items-center justify-center text-center shadow-sm h-64 mt-4">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="font-monument-black text-purple text-xl mb-2">No orders yet</h2>
            <p className="font-monument text-text-secondary max-w-md mb-6">
              When buyers purchase your books, the orders will appear here for you to track and manage.
            </p>
            <Link 
              href={`/pages/SellerDashboard/${userid}/AddBook`}
              className="bg-purple text-white px-6 py-3 rounded-button font-monument-black text-sm hover:bg-purple-dark transition-all"
            >
              List a Book
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderId === order._id;
              
              const currentEscrowIndex = ESCROW_STEPS.indexOf(order.escrowStatus);
              
              let progressClass = "w-0";
              if (currentEscrowIndex === 1) progressClass = "w-1/3";
              if (currentEscrowIndex === 2) progressClass = "w-2/3";
              if (currentEscrowIndex === 3) progressClass = "w-full";
              if (order.escrowStatus === "disputed") progressClass = "w-0";
              
              const tStatus = order.trackingStatus || "order_placed";
              const currentTrackingIndex = TRACKING_STEPS.indexOf(tStatus);
              const historyMap = new Map((order.trackingHistory || []).map((h) => [h.status, h]));

              return (
                <div key={order._id} className="bg-bg-white rounded-card shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-5 flex flex-col md:flex-row md:items-center gap-5">
                    {order.bookId?.uploadedImages?.[0] ? (
                      <img 
                        src={order.bookId.uploadedImages[0]} 
                        alt={order.bookId.book} 
                        className="w-16 h-20 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-20 rounded-lg bg-gray-200 flex-shrink-0 flex items-center justify-center">
                        <span className="text-gray-400 text-xs font-monument-black text-center px-1">No Image</span>
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-monument-black text-text-primary text-lg truncate mb-1">
                        {order.bookId?.book || "Unknown Book"}
                      </h3>
                      <p className="font-monument text-text-secondary text-sm mb-1">
                        Buyer: {order.buyerId?.fname} {order.buyerId?.lname}
                      </p>
                      <p className="font-monument text-text-secondary text-xs">
                        Date: {dayjs(order.createdAt).format("MMM D, YYYY")}
                      </p>
                    </div>

                    <div className="flex flex-col md:items-end gap-3 flex-shrink-0">
                      <div className="font-monument-ultra text-purple text-xl">
                        Rs.{order.amount?.toFixed(2) || "0.00"}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <span className={`px-2.5 py-1 rounded-pill text-xs font-monument-black ${ESCROW_COLORS[order.escrowStatus] || ESCROW_COLORS.pending}`}>
                          {ESCROW_LABELS[order.escrowStatus] || order.escrowStatus}
                        </span>
                        {order.trackingStatus && (
                          <span className={`px-2.5 py-1 rounded-pill text-xs font-monument-black ${TRACKING_COLORS[order.trackingStatus] || TRACKING_COLORS.order_placed}`}>
                            {TRACKING_LABELS[order.trackingStatus] || order.trackingStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div 
                    className="bg-gray-50 border-t border-gray-100 p-3 px-5 cursor-pointer flex justify-center hover:bg-gray-100 transition-colors"
                    onClick={() => toggleExpand(order._id)}
                  >
                    <span className="font-monument-black text-purple text-xs flex items-center gap-2">
                      {isExpanded ? "▲ Hide Details" : "▼ Show Details"}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="p-6 border-t border-gray-100 flex flex-col lg:flex-row gap-8 bg-white">
                      <div className="flex-1">
                        <h4 className="font-monument-black text-purple text-base mb-4">Escrow Status</h4>
                        {order.escrowStatus !== "disputed" ? (
                          <div className="flex flex-col gap-3">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div className={`bg-purple h-2 rounded-full transition-all duration-500 ${progressClass}`} />
                            </div>
                            <div className="flex justify-between relative">
                              {ESCROW_STEPS.map((step) => (
                                <span key={step} className="font-monument text-text-secondary text-xs text-center w-1/4">
                                  {ESCROW_LABELS[step]}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-red-50 border border-red-200 rounded-card p-4 text-red-600 font-monument text-sm">
                            ⚠️ This order is under dispute. Admin will review the transaction.
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <h4 className="font-monument-black text-purple text-base mb-4">Tracking Timeline</h4>
                        <div className="flex flex-col gap-0">
                          {TRACKING_STEPS.map((step, i) => {
                            const isDone = i < currentTrackingIndex;
                            const isCurrent = i === currentTrackingIndex;
                            const entry = historyMap.get(step);
                            
                            return (
                              <div key={step} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-monument-black flex-shrink-0 ${
                                      isDone ? "bg-green-500 text-white" : isCurrent ? "bg-purple text-white" : "bg-gray-200 text-gray-400"
                                    }`}
                                  >
                                    {isDone ? "✓" : i + 1}
                                  </div>
                                  {i < TRACKING_STEPS.length - 1 && (
                                    <div className={`w-0.5 h-10 ${isDone ? "bg-green-500" : "bg-gray-200"}`} />
                                  )}
                                </div>
                                <div className="pb-4 pt-1">
                                  <p className={`font-monument-black text-sm ${isDone ? "text-green-600" : isCurrent ? "text-purple" : "text-gray-400"}`}>
                                    {TRACKING_LABELS[step] || step}
                                  </p>
                                  {entry && (
                                    <p className="font-monument text-text-secondary text-xs mt-1">
                                      {dayjs(entry.timestamp).format("MMM D, YYYY h:mm A")}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {order.trackingStatus !== "delivered" && order.escrowStatus !== "disputed" && (
                        <div className="flex justify-end px-6 pb-6 border-t border-gray-100 pt-4 bg-white">
                          <button
                            onClick={() => handleAdvanceTracking(order._id)}
                            disabled={advancingOrderId === order._id}
                            className="bg-purple text-white px-6 py-3 rounded-button font-monument-black text-sm hover:bg-purple-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                          >
                            {advancingOrderId === order._id ? "Updating..." : "Advance Tracking →"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
