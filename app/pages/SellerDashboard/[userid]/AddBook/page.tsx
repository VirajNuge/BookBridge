"use client";

import React, { useState, useEffect, use, FormEvent, ChangeEvent } from "react";
import { useSession } from "next-auth/react";
import {
  cloudinaryUploadUrl,
  uploadPreset,
} from "../../../../cloudinary-config/cloudinary-config";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";

interface FormData {
  book: string;
  author: string;
  description: string;
  condition: string;
  daysUsed: string;
  price: string;
  tags: string;
  location: string;
  category: string;
  isbnnumber: string;
  publisher: string;
  publishdate: string;
  pagescount: string;
  binding: string;
  isAuction: boolean;
  auctionStartPrice: string;
  auctionEndTime: string;
  isAvailableForExchange: boolean;
  wantedBooksInput: string;
  uploadedImages: File[];
}

const Page = ({ params }: { params: Promise<{ userid: string }> }) => {
  const { userid } = use(params);
  const [formData, setFormData] = useState<FormData>({
    book: "",
    author: "",
    description: "",
    condition: "",
    daysUsed: "",
    price: "",
    tags: "",
    location: "",
    category: "",
    isbnnumber: "",
    publisher: "",
    publishdate: "",
    pagescount: "",
    binding: "",
    isAuction: false,
    auctionStartPrice: "",
    auctionEndTime: "",
    isAvailableForExchange: false,
    wantedBooksInput: "",
    uploadedImages: [],
  });

  const { data: session, status } = useSession();
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [autoFillError, setAutoFillError] = useState("");

  // Authentication check
  useEffect(() => {
    if (status === "unauthenticated") {
      window.location.href = "/login";
    }
  }, [status]);

  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 6) {
      alert("You can upload a maximum of 6 images.");
      return;
    }
    setFormData((prev) => ({ ...prev, uploadedImages: files }));
  };

  const handleToggle = (name: keyof FormData) => {
    setFormData((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleAutoFill = async () => {
    if (!formData.isbnnumber.trim()) {
      setAutoFillError("Please enter an ISBN number first.");
      return;
    }
    setIsAutoFilling(true);
    setAutoFillError("");
    try {
      const res = await fetch("/api/ai/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isbn: formData.isbnnumber }),
      });
      const data = await res.json();
      if (data.error) {
        setAutoFillError(data.error);
      } else {
        setFormData((prev) => ({
          ...prev,
          book: data.title ?? prev.book,
          author: data.author ?? prev.author,
          category: data.category ?? prev.category,
          description: data.description ?? prev.description,
          publisher: data.publisher ?? prev.publisher,
          publishdate: data.publishedYear ?? prev.publishdate,
          pagescount: data.pageCount?.toString() ?? prev.pagescount,
        }));
      }
    } catch {
      setAutoFillError("Failed to auto-fill. Please try again.");
    } finally {
      setIsAutoFilling(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!session) {
      alert("User not authenticated.");
      return;
    }

    // Validate form data
    if (
      !formData.book ||
      !formData.author ||
      !formData.description ||
      !formData.condition ||
      !formData.price ||
      !formData.location ||
      !formData.category
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      alert("Please enter a valid price.");
      return;
    }

    try {
      const imageUrls: string[] = [];
      for (const file of formData.uploadedImages) {
        const formDataUpload = new FormData();
        formDataUpload.append("file", file);
        formDataUpload.append("upload_preset", uploadPreset);

        const response = await fetch(cloudinaryUploadUrl, {
          method: "POST",
          body: formDataUpload,
        });

        const data = await response.json();
        if (data.secure_url) {
          imageUrls.push(data.secure_url);
        }
      }

      const bookPayload = {
        book: formData.book,
        author: formData.author,
        description: formData.description,
        condition: formData.condition,
        daysUsed: parseInt(formData.daysUsed, 10),
        price: formData.price,
        tags: formData.tags.split(",").map((tag) => tag.trim()),
        location: formData.location,
        category: formData.category,
        isbnnumber: formData.isbnnumber || null,
        publisher: formData.publisher || null,
        publishdate: formData.publishdate || null,
        pagescount: formData.pagescount || null,
        binding: formData.binding || null,
        uploadedImages: imageUrls,
        isAuction: formData.isAuction,
        auctionStartPrice: formData.isAuction ? parseFloat(formData.auctionStartPrice) || 0 : 0,
        auctionEndTime: formData.isAuction && formData.auctionEndTime ? new Date(formData.auctionEndTime).toISOString() : null,
        isAvailableForExchange: formData.isAvailableForExchange,
        wantedBooks: formData.isAvailableForExchange
          ? formData.wantedBooksInput.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      };

      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookPayload),
      });

      if (!res.ok) {
        throw new Error("Failed to create book");
      }

      setFormData({
        book: "",
        author: "",
        description: "",
        condition: "",
        daysUsed: "",
        price: "",
        tags: "",
        location: "",
        category: "",
        isbnnumber: "",
        publisher: "",
        publishdate: "",
        pagescount: "",
        binding: "",
        isAuction: false,
        auctionStartPrice: "",
        auctionEndTime: "",
        isAvailableForExchange: false,
        wantedBooksInput: "",
        uploadedImages: [],
      });

      alert("Book added successfully! It is now awaiting moderation.");
    } catch (error) {
      console.error("Error adding book: ", error);
      alert("Failed to add book. Please try again.");
    }
  };

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />
      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-y-auto">
        <SideTopMenu userid={userid} />
        <div className="flex gap-5 w-full flex-col lg:flex-row">
          <div className="bg-bg w-full lg:w-max rounded-[40px] flex justify-center items-center p-5">
            <form onSubmit={handleSubmit} className="w-full">
          <div className="bg-[#D9D9D9] h-auto min-h-[300px] w-full lg:w-[1025px] flex flex-col justify-center items-center my-[30px] rounded-[35px] overflow-hidden relative p-5">
            <label htmlFor="upload" className="flex justify-center items-center bg-white py-[10px] px-[20px] rounded-[25px] cursor-pointer font-bold mb-[10px]">
              <div>📤 Upload Images (Max 6 Images)</div>
            </label>
            <input
              id="upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              hidden
            />
            <div className="flex flex-wrap gap-[10px] justify-center items-center overflow-y-auto max-h-[250px] p-[10px]">
              {formData.uploadedImages.map((file, index) => {
                const imageUrl = URL.createObjectURL(file);
                return (
                  <img
                    key={index}
                    src={imageUrl}
                    alt={`Preview ${index}`}
                    onLoad={() => URL.revokeObjectURL(imageUrl)}
                    className="w-[100px] h-[100px] object-cover rounded-[10px] m-[5px]"
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-[50px] m-[30px]">
            <div className="flex flex-col gap-4 w-full lg:w-[495px]">
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Book Name</label>
                <input
                  type="text"
                  name="book"
                  value={formData.book}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Author</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Book Condition</label>
                <textarea
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                  className="h-[200px] w-full border-none rounded-[30px] bg-[#D9D9D9] mb-[10px] text-black p-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Book Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  className="h-[200px] w-full border-none rounded-[30px] bg-[#D9D9D9] mb-[10px] text-black p-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Days Used</label>
                <input
                  type="number"
                  name="daysUsed"
                  value={formData.daysUsed}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Price</label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Tags(Max: 5 Tags Separated by Commas)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 w-full lg:w-[495px]">
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                >
                  <option value="">Select a Category</option>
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

              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">ISBN Number</label>
                <input
                  type="text"
                  name="isbnnumber"
                  value={formData.isbnnumber}
                  onChange={handleChange}
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
                <button
                  type="button"
                  onClick={handleAutoFill}
                  disabled={isAutoFilling}
                  className="mt-2 flex items-center justify-center gap-2 bg-purple text-white rounded-button px-4 py-2 text-sm font-monument-black hover:bg-purple-dark transition-all disabled:opacity-50"
                >
                  {isAutoFilling ? "Filling..." : "✨ Auto-fill with AI"}
                </button>
                {autoFillError && (
                  <p className="text-red-500 font-monument text-sm mt-1 ml-2">{autoFillError}</p>
                )}
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Publisher</label>
                <input
                  type="text"
                  name="publisher"
                  value={formData.publisher}
                  onChange={handleChange}
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Published Date</label>
                <input
                  type="text"
                  name="publishdate"
                  value={formData.publishdate}
                  onChange={handleChange}
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Pages</label>
                <input
                  type="text"
                  name="pagescount"
                  value={formData.pagescount}
                  onChange={handleChange}
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[14px] font-bold mb-[10px] ml-[40px]">Binding</label>
                <input
                  type="text"
                  name="binding"
                  value={formData.binding}
                  onChange={handleChange}
                  className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] mb-[10px] text-black px-[20px]"
                />
              </div>

              {/* Listing Type */}
              <div className="flex flex-col gap-3">
                <label className="text-[14px] font-bold ml-[40px]">Listing Options</label>
                <div className="flex items-center gap-3 ml-[40px]">
                  <input
                    type="checkbox"
                    id="isAuction"
                    checked={formData.isAuction}
                    onChange={() => handleToggle("isAuction")}
                    className="w-4 h-4 accent-purple"
                  />
                  <label htmlFor="isAuction" className="font-monument-regular text-sm">List as Auction</label>
                </div>
                {formData.isAuction && (
                  <div className="flex flex-col gap-2 ml-[40px]">
                    <input
                      type="number"
                      name="auctionStartPrice"
                      placeholder="Starting bid price (LKR)"
                      value={formData.auctionStartPrice}
                      onChange={handleChange}
                      className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] text-black px-[20px]"
                    />
                    <input
                      type="datetime-local"
                      name="auctionEndTime"
                      value={formData.auctionEndTime}
                      onChange={handleChange}
                      className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] text-black px-[20px]"
                    />
                  </div>
                )}
                <div className="flex items-center gap-3 ml-[40px]">
                  <input
                    type="checkbox"
                    id="isAvailableForExchange"
                    checked={formData.isAvailableForExchange}
                    onChange={() => handleToggle("isAvailableForExchange")}
                    className="w-4 h-4 accent-purple"
                  />
                  <label htmlFor="isAvailableForExchange" className="font-monument-regular text-sm">Available for Exchange</label>
                </div>
                {formData.isAvailableForExchange && (
                  <input
                    type="text"
                    name="wantedBooksInput"
                    placeholder="Books you want in return (comma-separated)"
                    value={formData.wantedBooksInput}
                    onChange={handleChange}
                    className="h-[50px] w-full border-none rounded-[45px] bg-[#D9D9D9] text-black px-[20px] ml-[40px]"
                  />
                )}
              </div>

              <div className="mt-5">
                <button type="submit" className="py-[20px] px-[35px] bg-gold rounded-[45px] text-white font-bold cursor-pointer transition-colors duration-300 hover:bg-purple">
                  Submit
                </button>
              </div>
            </div>
          </div>
        </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
