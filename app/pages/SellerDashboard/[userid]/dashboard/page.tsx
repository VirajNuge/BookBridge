"use client";

import { useEffect, useState, use } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import Link from "next/link";
import Chart from "../../components/chart/chart";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";
import CalculateBookWorth from "../../components/bookcal/bookcal";

dayjs.extend(relativeTime);

interface BookFromApi {
  _id: string;
  createdAt: string;
  book?: string;
  author?: string;
  price?: string;
  moderationStatus?: string;
  isAuction?: boolean;
  auctionStartPrice?: string;
  auctionEndTime?: string;
  currentBid?: string;
  currentBidder?: string;
  auctionStatus?: string;
  isAvailableForExchange?: boolean;
  wantedBooks?: string;
}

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
  };
  sellerId: string | {
    _id: string;
    fname: string;
    lname: string;
    username: string;
  };
  amount: number;
  escrowStatus: string;
  trackingStatus?: string;
  createdAt: string;
}

interface ActivityItem {
  id: string;
  type: "order" | "book";
  title: string;
  date: string;
  status: string;
  amount?: number;
}

export default function SellerDashboard({
  params,
}: {
  params: Promise<{ userid: string }>;
}) {
  const { userid } = use(params);

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Seller");
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [activeListings, setActiveListings] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [chartData, setChartData] = useState<{ date: string; count: number }[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [activeAuctions, setActiveAuctions] = useState<BookFromApi[]>([]);
  const [showCalculator, setShowCalculator] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, booksRes, ordersRes, reviewsRes] = await Promise.allSettled([
          fetch(`/api/users/${userid}`),
          fetch(`/api/books/user/${userid}`),
          fetch(`/api/orders`),
          fetch(`/api/reviews/${userid}`)
        ]);

        if (userRes.status === "fulfilled" && userRes.value.ok) {
          const userJson = await userRes.value.json();
          const user = userJson.user || userJson;
          setUserName(user.fname || user.name || "Seller");
        }

        let fetchedBooks: BookFromApi[] = [];
        if (booksRes.status === "fulfilled" && booksRes.value.ok) {
          const booksJson = await booksRes.value.json();
          fetchedBooks = booksJson.books || [];
          setActiveListings(fetchedBooks.length);

          const auctions = fetchedBooks.filter(b => b.isAuction && b.auctionStatus === "active");
          setActiveAuctions(auctions.slice(0, 5));

          const startOfMonth = dayjs().startOf("month");
          const endOfMonth = dayjs().endOf("month");
          const tempData: { [date: string]: number } = {};

          for (const book of fetchedBooks) {
            if (book.createdAt) {
              const createdDate = dayjs(book.createdAt);
              if (
                createdDate.isAfter(startOfMonth.subtract(1, "ms")) &&
                createdDate.isBefore(endOfMonth.add(1, "ms"))
              ) {
                const date = createdDate.format("YYYY-MM-DD");
                tempData[date] = (tempData[date] || 0) + 1;
              }
            }
          }

          const daysInMonth = dayjs().daysInMonth();
          const chartArray = Array.from({ length: daysInMonth }, (_, index) => {
            const date = dayjs().startOf("month").add(index, "day").format("YYYY-MM-DD");
            return { date, count: tempData[date] || 0 };
          });
          setChartData(chartArray);
        }

        let fetchedOrders: OrderFromApi[] = [];
        if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
          const ordersJson = await ordersRes.value.json();
          const allOrders = ordersJson.orders || ordersJson || [];
          fetchedOrders = allOrders.filter((o: OrderFromApi) => {
            if (typeof o.sellerId === "string") return o.sellerId === userid;
            return o.sellerId?._id === userid;
          });
          
          setTotalOrders(fetchedOrders.length);

          const revenue = fetchedOrders
            .filter(o => o.escrowStatus === "released" || o.escrowStatus === "delivery_confirmed")
            .reduce((acc, o) => acc + (o.amount || 0), 0);
          setTotalRevenue(revenue);
        }

        if (reviewsRes.status === "fulfilled" && reviewsRes.value.ok) {
          const reviewsJson = await reviewsRes.value.json();
          setAverageRating(reviewsJson.averageRating || null);
        }

        // Build Activity Feed
        const combinedActivities: ActivityItem[] = [];
        
        fetchedOrders.forEach(o => {
          combinedActivities.push({
            id: `order-${o._id}`,
            type: "order",
            title: o.bookId?.book || "Unknown Book",
            date: o.createdAt,
            status: o.escrowStatus,
            amount: o.amount
          });
        });

        fetchedBooks.forEach(b => {
          combinedActivities.push({
            id: `book-${b._id}`,
            type: "book",
            title: b.book || "Unknown Book",
            date: b.createdAt,
            status: b.moderationStatus || "pending"
          });
        });

        combinedActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setActivities(combinedActivities.slice(0, 8));

      } catch (error) {
        console.error("Error loading dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userid]);

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />

        <div className="mb-8">
          <h1 className="font-monument-ultra text-3xl text-purple m-0">Welcome back, {userName}!</h1>
          <p className="font-monument text-text-secondary mt-1">{dayjs().format("MMMM D, YYYY")}</p>
        </div>

        {loading ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse bg-gray-200 rounded-card h-28" />
              ))}
            </div>
            <div className="flex flex-col lg:flex-row gap-6 mb-8">
              <div className="animate-pulse bg-gray-200 rounded-card h-64 flex-1" />
              <div className="animate-pulse bg-gray-200 rounded-card h-64 lg:w-96" />
            </div>
            <div className="flex flex-col gap-4 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse bg-gray-200 rounded-card h-12" />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-bg-white rounded-card p-5 shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-monument-ultra text-purple text-3xl">Rs.{totalRevenue.toFixed(2)}</div>
                  <div className="font-monument text-text-secondary text-sm mt-1">Total Revenue</div>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-monument-black text-xl">
                  Rs
                </div>
              </div>
              
              <div className="bg-bg-white rounded-card p-5 shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-monument-ultra text-purple text-3xl">{activeListings}</div>
                  <div className="font-monument text-text-secondary text-sm mt-1">Active Listings</div>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple text-xl">
                  B
                </div>
              </div>

              <div className="bg-bg-white rounded-card p-5 shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-monument-ultra text-purple text-3xl">{totalOrders}</div>
                  <div className="font-monument text-text-secondary text-sm mt-1">Total Orders</div>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xl">
                  O
                </div>
              </div>

              <div className="bg-bg-white rounded-card p-5 shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-monument-ultra text-purple text-3xl">{averageRating !== null ? averageRating.toFixed(1) : "N/A"}</div>
                  <div className="font-monument text-text-secondary text-sm mt-1">Average Rating</div>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 text-xl">
                  ★
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 mb-8">
              <div className="bg-bg-white rounded-card p-6 shadow-sm flex-1 border border-gray-100">
                <h2 className="font-monument-black text-purple text-lg mb-4">Books Listed This Month</h2>
                <Chart data={chartData} />
              </div>

              <div className="bg-bg-white rounded-card p-6 shadow-sm lg:w-96 flex flex-col border border-gray-100">
                <h2 className="font-monument-black text-purple text-lg mb-4">Active Auctions</h2>
                <div className="flex flex-col flex-1 overflow-y-auto gap-4 pr-2">
                  {activeAuctions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <p className="font-monument text-text-secondary text-sm mb-4">No active auctions</p>
                      <Link href={`/pages/SellerDashboard/${userid}/AddBook`} className="text-purple text-sm font-monument-black hover:underline">
                        Start an Auction
                      </Link>
                    </div>
                  ) : (
                    activeAuctions.map((book) => (
                      <div key={book._id} className="flex flex-col py-2 border-b border-gray-50 last:border-0">
                        <p className="font-monument-black text-text-primary text-sm truncate">{book.book}</p>
                        <div className="flex justify-between mt-2 items-end">
                          <div>
                            <p className="font-monument text-text-secondary text-xs">Current Bid</p>
                            <p className="font-monument-ultra text-purple text-sm">Rs.{book.currentBid || book.auctionStartPrice || "0"}</p>
                          </div>
                          {book.auctionEndTime && (
                            <div className="text-right">
                              <p className="font-monument text-text-secondary text-xs">Ends In</p>
                              <p className="font-monument-black text-gold text-xs">{dayjs(book.auctionEndTime).fromNow(true)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="bg-bg-white rounded-card p-6 shadow-sm border border-gray-100 mb-8 w-full">
              <h2 className="font-monument-black text-purple text-lg mb-4">Recent Activity</h2>
              {activities.length === 0 ? (
                <p className="font-monument text-text-secondary text-sm text-center py-4">No recent activity.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {activities.map((act) => (
                    <div key={act.id} className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                        act.type === 'order' ? 'bg-blue-500' :
                        act.status === 'approved' ? 'bg-green-500' :
                        act.status === 'rejected' ? 'bg-red-500' : 'bg-purple'
                      }`} />
                      <div className="flex-1">
                        <p className="font-monument-regular text-sm text-text-primary">
                          {act.type === 'order' 
                            ? `New order for ${act.title} — Rs.${act.amount}` 
                            : act.status === 'pending' ? `${act.title} listed` : `${act.title} ${act.status}`}
                        </p>
                      </div>
                      <div className="text-xs font-monument text-text-secondary">
                        {dayjs(act.date).fromNow()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-auto mb-4">
              <Link href={`/pages/SellerDashboard/${userid}/AddBook`} className="bg-purple text-white text-center px-4 py-4 rounded-card font-monument-black text-sm hover:bg-purple-dark transition-all shadow-sm">
                Add New Book
              </Link>
              <Link href={`/pages/SellerDashboard/${userid}/Orders`} className="bg-bg-white border border-gray-200 text-purple text-center px-4 py-4 rounded-card font-monument-black text-sm hover:bg-gray-50 transition-all shadow-sm">
                View Orders
              </Link>
              <Link href={`/pages/SellerDashboard/${userid}/Message`} className="bg-bg-white border border-gray-200 text-purple text-center px-4 py-4 rounded-card font-monument-black text-sm hover:bg-gray-50 transition-all shadow-sm">
                Messages
              </Link>
              <Link href={`/pages/exchange`} className="bg-gold text-purple-dark text-center px-4 py-4 rounded-card font-monument-black text-sm hover:bg-gold-dark transition-all shadow-sm">
                Find Exchanges
              </Link>
              <button 
                onClick={() => setShowCalculator(true)} 
                className="bg-purple-light text-white text-center px-4 py-4 rounded-card font-monument-black text-sm hover:bg-purple transition-all shadow-sm col-span-2 md:col-span-4"
              >
                Book Calculator
              </button>
            </div>
          </>
        )}
      </main>

      {showCalculator && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-white rounded-card w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
            <button 
              onClick={() => setShowCalculator(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 z-10 font-monument-black text-purple"
            >
              X
            </button>
            <CalculateBookWorth />
          </div>
        </div>
      )}
    </div>
  );
}
