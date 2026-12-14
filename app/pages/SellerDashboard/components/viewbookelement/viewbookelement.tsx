import React, { useRef, useEffect, useState } from "react";
import {
  cloudinaryUploadUrl,
  uploadPreset,
} from "../../../../cloudinary-config/cloudinary-config";

interface Props {
  id: string;
  productimage: string;
  bookname: string;
  authorname: string;
  bookprice: string;
  bookdes: string;
  tag1: string;
  tag2: string;
  tag3: string;
  tag4: string;
  tag5: string;
}

const ViewBookElement: React.FC<Props> = (props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [updatedData, setUpdatedData] = useState({
    book: props.bookname,
    publisher: props.authorname,
    price: props.bookprice,
    condition: props.bookdes,
    tags: [props.tag1, props.tag2, props.tag3, props.tag4, props.tag5],
    location: "",
    description: "",
    pagescount: "",
    binding: "",
    category: "",
    isbnnumber: "",
    publishedate: "",
  });
  const titleRef = useRef<HTMLDivElement>(null);
  const [truncatedTitle, setTruncatedTitle] = useState(props.bookname);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index?: number
  ) => {
    const { name, value } = e.target;
    if (name === "tags" && typeof index === "number") {
      const newTags = [...updatedData.tags];
      newTags[index] = value;
      setUpdatedData({ ...updatedData, tags: newTags });
    } else {
      setUpdatedData({ ...updatedData, [name]: value });
    }
  };

  const handleDeleteBook = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this book? This action cannot be undone."
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/books/${props.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete book");

      alert("Book deleted successfully.");
    } catch (error) {
      console.error("Error deleting book:", error);
      alert("Failed to delete book.");
    }
  };

  const handleMarkAsSold = async () => {
    const confirm = window.confirm(
      "Are you sure you want to mark this book as SOLD?"
    );
    if (!confirm) return;

    try {
      const res = await fetch(`/api/books/${props.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus: "sold" }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      alert("Book marked as SOLD.");
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status.");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files).slice(0, 7);
      setImages(selected);
    }
  };

  const uploadToCloudinary = async (image: File) => {
    const formData = new FormData();
    formData.append("file", image);
    formData.append("upload_preset", uploadPreset);

    const res = await fetch(cloudinaryUploadUrl, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    return data.secure_url;
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      let uploadedImageURLs: string[] = [];

      if (images.length > 0) {
        const uploadPromises = images.map((img) => uploadToCloudinary(img));
        uploadedImageURLs = await Promise.all(uploadPromises);
      }

      const res = await fetch(`/api/books/${props.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updatedData,
          uploadedImages:
            uploadedImageURLs.length > 0 ? uploadedImageURLs : undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to update book");

      alert("Book updated successfully!");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error updating book:", error);
      alert("Update failed");
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;

    const measureText = () => {
      let text = props.bookname;
      el.textContent = text;

      while (el.scrollWidth > el.clientWidth && text.length > 0) {
        text = text.slice(0, -1);
        el.textContent = text + "...";
      }

      setTruncatedTitle(el.textContent || props.bookname);
    };

    measureText();
    window.addEventListener("resize", measureText);

    return () => window.removeEventListener("resize", measureText);
  }, [props.bookname]);

  return (
    <>
      <div className="bg-bg-white w-full rounded-card shadow-sm flex flex-col md:flex-row overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
        <div className="h-48 md:h-auto md:w-56 shrink-0 bg-gray-50">
          <img 
            src={props.productimage || "/product.png"} 
            alt={props.bookname}
            className="h-full w-full object-cover" 
          />
        </div>
        
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start gap-4 mb-2">
              <h3 
                ref={titleRef}
                className="font-monument-black text-lg md:text-xl text-text-primary m-0"
              >
                {props.bookname}
              </h3>
              <div className="font-monument-ultra text-purple text-xl">
                Rs.{props.bookprice}
              </div>
            </div>
            
            <p className="font-monument-black text-sm text-text-secondary mb-3 uppercase tracking-wider">
              by {props.authorname}
            </p>
            
            <p className="font-monument text-sm text-text-secondary mb-4 line-clamp-2 leading-relaxed">
              {props.bookdes}
            </p>
            
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {[props.tag1, props.tag2, props.tag3, props.tag4, props.tag5].map(
                (tag, i) =>
                  tag && (
                    <span 
                      key={i}
                      className="bg-gold/10 text-gold border border-gold/20 px-2.5 py-1 rounded-pill text-[10px] font-monument-black uppercase"
                    >
                      {tag}
                    </span>
                  )
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-50 mt-auto">
            <button 
              onClick={() => setIsModalOpen(true)} 
              className="flex-1 bg-purple text-white px-4 py-2 rounded-button font-monument-black text-xs hover:bg-purple-dark transition-colors cursor-pointer"
            >
              EDIT
            </button>
            <button 
              onClick={handleMarkAsSold} 
              className="flex-1 bg-gold text-purple-dark px-4 py-2 rounded-button font-monument-black text-xs hover:bg-gold-dark transition-colors cursor-pointer"
            >
              MARK SOLD
            </button>
            <button 
              onClick={handleDeleteBook}
              className="flex-1 bg-red-50 text-red-500 border border-red-200 px-4 py-2 rounded-button font-monument-black text-xs hover:bg-red-100 hover:text-red-600 transition-colors cursor-pointer"
            >
              DELETE
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-bg-white p-6 rounded-card w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="font-monument-black text-purple text-xl mb-6 pb-4 border-b border-gray-100">Edit Book Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Book Name</label>
                <input
                  name="book"
                  value={updatedData.book}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Author/Publisher</label>
                <input
                  name="publisher"
                  value={updatedData.publisher}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Price (Rs.)</label>
                <input
                  name="price"
                  value={updatedData.price}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Location</label>
                <input
                  name="location"
                  value={updatedData.location}
                  onChange={handleChange}
                  className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mb-4">
              <label className="text-[10px] font-monument-black text-text-secondary uppercase">Condition</label>
              <textarea
                name="condition"
                value={updatedData.condition}
                onChange={handleChange}
                className="border border-gray-200 rounded-card px-4 py-2.5 w-full h-20 resize-none font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
              />
            </div>
            
            <div className="flex flex-col gap-1.5 mb-6">
              <label className="text-[10px] font-monument-black text-text-secondary uppercase">Description</label>
              <textarea
                name="description"
                value={updatedData.description}
                onChange={handleChange}
                className="border border-gray-200 rounded-card px-4 py-2.5 w-full h-24 resize-none font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Pages</label>
                <input name="pagescount" value={updatedData.pagescount} onChange={handleChange} className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Binding</label>
                <input name="binding" value={updatedData.binding} onChange={handleChange} className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Category</label>
                <input name="category" value={updatedData.category} onChange={handleChange} className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">ISBN</label>
                <input name="isbnnumber" value={updatedData.isbnnumber} onChange={handleChange} className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-monument-black text-text-secondary uppercase">Publish Date</label>
                <input name="publishedate" value={updatedData.publishedate} onChange={handleChange} className="border border-gray-200 rounded-card px-4 py-2.5 w-full font-monument text-sm focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all" />
              </div>
            </div>

            <div className="mb-6">
              <label className="text-[10px] font-monument-black text-text-secondary uppercase mb-2 block">Tags (Max 5)</label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {updatedData.tags.map((tag, index) => (
                  <input
                    key={index}
                    name="tags"
                    value={tag}
                    onChange={(e) => handleChange(e, index)}
                    placeholder={`Tag ${index + 1}`}
                    className="border border-gray-200 rounded-pill px-3 py-1.5 w-full font-monument text-xs focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                  />
                ))}
              </div>
            </div>

            <div className="mb-8">
              <label className="text-[10px] font-monument-black text-text-secondary uppercase mb-2 block">Update Images (Max 7)</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full text-sm font-monument text-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-button file:border-0 file:text-xs file:font-monument-black file:bg-purple/10 file:text-purple hover:file:bg-purple/20 cursor-pointer"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="px-6 py-2.5 text-text-secondary font-monument-black text-sm hover:text-text-primary transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdate} 
                disabled={updating} 
                className="px-6 py-2.5 bg-purple text-white rounded-button font-monument-black text-sm hover:bg-purple-dark transition-colors disabled:opacity-50 cursor-pointer"
              >
                {updating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ViewBookElement;
