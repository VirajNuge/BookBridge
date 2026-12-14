"use client";
import React, { useState, useEffect } from "react";
import Header from "../../components/header/header";
import Footer from "../../components/footer/footer";
import BookBox from "../../components/bookbox/bookbox";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface Book {
  _id: string;
  book: string;
  author: string;
  price: number;
  condition: string;
  category: string;
  isbnnumber: string;
  publisher: string;
  publishedate: string;
  location: string;
  pagescount: number;
  tags: string[];
  uploadedImages: string[];
  createdAt: string;
}

const BrowsePageContent: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [author, setAuthor] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [condition, setCondition] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const searchParams = useSearchParams();

  useEffect(() => {
    const categoryFromURL = searchParams.get("category") || "";
    setCategory(categoryFromURL);
    const searchFromURL = searchParams.get("search") || "";
    if (searchFromURL) {
      setSearchTerm(searchFromURL);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const params = new URLSearchParams();
        params.set("sort", "newest");
        if (category) params.set("category", category);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);

        const res = await fetch(`/api/books?${params.toString()}`);
        const data = await res.json();

        if (data.success) {
          let result = data.books;
          if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            result = result.filter((book: Book) =>
              book.book.toLowerCase().includes(lowerSearch) ||
              book.author.toLowerCase().includes(lowerSearch)
            );
          }
          setBooks(result);
          setFilteredBooks(result);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching books:", error);
        setLoading(false);
      }
    };

    fetchBooks();
  }, [category, minPrice, maxPrice]); 

  const handleSearch = async () => {
    if (searchTerm.trim() === "") {
      setFilteredBooks(books);
      return;
    }

    try {
      const res = await fetch(
        `/api/books?search=${encodeURIComponent(searchTerm)}`
      );
      const data = await res.json();
      if (data.success) {
        setFilteredBooks(data.books);
      }
    } catch (error) {
      console.error("Error searching books:", error);
    }
  };

  const handleFilter = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (category) params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);

      if (sortOrder === "lowToHigh") {
        params.set("sort", "priceAsc");
      } else if (sortOrder === "highToLow") {
        params.set("sort", "priceDesc");
      } else {
        params.set("sort", "newest");
      }

      const res = await fetch(`/api/books?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        let result: Book[] = data.books;

        if (author) {
          const lowerAuthor = author.toLowerCase();
          result = result.filter((book) =>
            book.author.toLowerCase().includes(lowerAuthor)
          );
        }

        if (condition) {
          result = result.filter(
            (book) =>
              book.condition.toLowerCase() === condition.toLowerCase()
          );
        }

        if (searchTerm) {
          const lowerSearch = searchTerm.toLowerCase();
          result = result.filter((book) =>
            book.book.toLowerCase().includes(lowerSearch) ||
            book.author.toLowerCase().includes(lowerSearch)
          );
        }

        setFilteredBooks(result);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error filtering books:", error);
      setLoading(false);
    }
  };

  const handleClearAll = () => {
    setCategory("");
    setAuthor("");
    setMinPrice("");
    setMaxPrice("");
    setCondition("");
    setSortOrder("");
    setSearchTerm("");
    setTimeout(() => {
      handleFilter();
    }, 0);
  };

  return (
    <div className="flex flex-col min-h-screen font-monument-regular bg-bg">
      <Header />
      
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-8">
        
        {/* Search Banner */}
        <div className="bg-purple rounded-card p-6 md:p-8 mb-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
          <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-3">
            <div className="flex w-full gap-3">
              <input
                type="text"
                placeholder="Search by title, author, or ISBN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 bg-white rounded-pill px-6 py-3.5 text-sm font-monument-regular text-text-primary focus:ring-4 focus:ring-gold/30 focus:outline-none shadow-sm"
              />
              <button 
                onClick={handleSearch}
                className="bg-gold text-purple-dark px-8 py-3.5 rounded-pill font-monument-black text-sm hover:bg-gold-dark transition-all duration-200 shadow-sm shrink-0"
              >
                SEARCH
              </button>
            </div>
            {!loading && (
              <p className="text-white/80 font-monument text-xs mt-2">
                {filteredBooks.length} result{filteredBooks.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 lg:self-start bg-bg-white rounded-card p-6 shadow-sm border border-gray-100/50">
            <h2 className="font-monument-black text-purple text-lg mb-6 flex items-center justify-between">
              FILTERS
            </h2>

            <div className="space-y-5">
              <div>
                <label className="font-monument-black text-text-primary text-[10px] uppercase tracking-wider mb-2.5 block">
                  Category
                </label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-white appearance-none"
                >
                  <option value="">All Categories</option>
                  <option value="Fiction">Fiction</option>
                  <option value="Non-Fiction">Non-Fiction</option>
                  <option value="Science">Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Technology">Technology</option>
                  <option value="Literature">Literature</option>
                  <option value="Biography">Biography</option>
                  <option value="Philosophy">Philosophy</option>
                  <option value="History">History</option>
                  <option value="Art">Art</option>
                  <option value="Psychology">Psychology</option>
                  <option value="Self-Help">Self-Help</option>
                  <option value="Travel">Travel</option>
                  <option value="Poetry">Poetry</option>
                </select>
              </div>

              <div>
                <label className="font-monument-black text-text-primary text-[10px] uppercase tracking-wider mb-2.5 block">
                  Author
                </label>
                <input 
                  type="text"
                  placeholder="e.g. J.K. Rowling"
                  value={author} 
                  onChange={(e) => setAuthor(e.target.value)} 
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="font-monument-black text-text-primary text-[10px] uppercase tracking-wider mb-2.5 block">
                  Price Range (Rs.)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-white"
                  />
                  <span className="text-text-secondary font-monument-black text-xs">-</span>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-monument-black text-text-primary text-[10px] uppercase tracking-wider mb-2.5 block">
                  Condition
                </label>
                <select 
                  value={condition} 
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full border border-gray-200 rounded-card px-4 py-3 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-white appearance-none"
                >
                  <option value="">Any Condition</option>
                  <option value="New">New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Acceptable">Acceptable</option>
                </select>
              </div>

              <button 
                onClick={handleFilter}
                className="w-full bg-purple text-white rounded-button py-3.5 font-monument-black text-sm hover:bg-purple-dark transition-all mt-2 shadow-sm"
              >
                APPLY FILTERS
              </button>
              
              <div className="text-center pt-2">
                <button 
                  onClick={handleClearAll}
                  className="text-text-secondary font-monument-black text-[10px] hover:text-purple uppercase tracking-widest transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h1 className="font-monument-black text-xl text-text-primary">
                Explore Books
              </h1>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="font-monument text-text-secondary text-xs whitespace-nowrap hidden sm:inline">Sort by:</span>
                <select 
                  value={sortOrder} 
                  onChange={(e) => {
                    setSortOrder(e.target.value);
                    setTimeout(() => handleFilter(), 0);
                  }}
                  className="w-full sm:w-48 border border-gray-200 rounded-pill px-4 py-2 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none bg-bg-white cursor-pointer shadow-sm appearance-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="lowToHigh">Price: Low to High</option>
                  <option value="highToLow">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="animate-pulse flex flex-col bg-bg-white rounded-card shadow-sm h-[380px]">
                    <div className="h-[220px] bg-gray-200 rounded-t-card w-full"></div>
                    <div className="p-4 flex flex-col gap-3 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/3 mt-auto"></div>
                      <div className="h-10 bg-gray-200 rounded-button w-full mt-2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredBooks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <div key={book._id} className="flex justify-center w-full">
                    <Link
                      href={`/pages/${book._id}/ProductPage`}
                      className="w-full flex justify-center outline-none"
                    >
                      <BookBox
                        image={book.uploadedImages?.[0] || "/default.jpg"}
                        heading={book.book}
                        price={`Rs.${book.price}/=`}
                        author={book.author}
                        condition={book.condition}
                      />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center bg-bg-white rounded-card p-12 text-center shadow-sm h-[50vh]">
                <div className="text-6xl mb-6">📚</div>
                <h3 className="font-monument-black text-xl text-text-primary mb-2">No books found</h3>
                <p className="font-monument text-text-secondary text-sm max-w-sm">
                  We couldn&apos;t find any books matching your current filters and search terms. Try adjusting them or clear all filters.
                </p>
                <button 
                  onClick={handleClearAll}
                  className="mt-6 bg-purple text-white px-6 py-2.5 rounded-button font-monument-black text-sm hover:bg-gold transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

import { Suspense } from "react";

export default function BrowsePage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col min-h-screen font-monument-regular bg-bg">
        <Header />
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col bg-bg-white rounded-card shadow-sm h-[380px]">
                <div className="h-[220px] bg-gray-200 rounded-t-card w-full"></div>
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-6 bg-gray-200 rounded w-1/3 mt-auto"></div>
                  <div className="h-10 bg-gray-200 rounded-button w-full mt-2"></div>
                </div>
              </div>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    }>
      <BrowsePageContent />
    </Suspense>
  );
}
