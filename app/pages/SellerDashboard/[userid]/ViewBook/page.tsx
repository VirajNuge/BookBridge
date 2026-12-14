"use client";

import React, { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";
import ViewBookElement from "../../components/viewbookelement/viewbookelement";

interface BookFromApi {
  _id: string;
  book: string;
  publisher?: string;
  price: string;
  condition?: string;
  description?: string;
  uploadedImages?: string[];
  tags?: string[];
  status?: string;
}

const ViewBookPage = ({ params }: { params: Promise<{ userid: string }> }) => {
  const { userid } = use(params);
  const [books, setBooks] = useState<BookFromApi[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const { data: session, status } = useSession();

  const fetchUserBooks = async (userId: string) => {
    try {
      const res = await fetch(`/api/books/user/${userId}`);
      const json = await res.json();
      setBooks(json.books || []);
    } catch (error) {
      console.error("Error fetching user books:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }
    fetchUserBooks(session.user.id);
  }, [session, status]);

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <h1 className="font-monument-ultra text-3xl text-purple m-0">My Books</h1>
            <span className="bg-purple/10 text-purple rounded-pill px-3 py-1 font-monument-black text-sm border border-purple/20">
              {books.length} Total
            </span>
          </div>
          <Link
            href={`/pages/SellerDashboard/${userid}/AddBook`}
            className="bg-purple text-white px-6 py-2.5 rounded-button font-monument-black text-sm hover:bg-purple-dark transition-all shadow-sm"
          >
            Add New Book
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64 bg-bg-white rounded-card border border-gray-100 shadow-sm">
            <p className="font-monument text-text-secondary text-sm">Loading your collection...</p>
          </div>
        ) : books.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {books.map((book) => (
              <ViewBookElement
                key={book._id}
                id={book._id}
                productimage={book.uploadedImages?.[0] || "/product.png"}
                bookname={book.book || "Untitled"}
                authorname={book.publisher || "Unknown"}
                bookprice={book.price || "0"}
                bookdes={book.description || book.condition || "No description available."}
                tag1={book.tags?.[0] || ""}
                tag2={book.tags?.[1] || ""}
                tag3={book.tags?.[2] || ""}
                tag4={book.tags?.[3] || ""}
                tag5={book.tags?.[4] || ""}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center bg-bg-white rounded-card shadow-sm py-20 px-4 text-center border border-gray-100">
            <div className="w-20 h-20 bg-purple/5 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl">📚</span>
            </div>
            <h3 className="font-monument-black text-xl text-text-primary mb-3">No books listed yet</h3>
            <p className="font-monument text-sm text-text-secondary max-w-md mb-8 leading-relaxed">
              You haven't added any books to your store yet. Start selling by adding your first book to your collection.
            </p>
            <Link
              href={`/pages/SellerDashboard/${userid}/AddBook`}
              className="bg-purple text-white px-8 py-3 rounded-button font-monument-black text-sm hover:bg-purple-dark transition-all shadow-sm"
            >
              Add Your First Book
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default ViewBookPage;
