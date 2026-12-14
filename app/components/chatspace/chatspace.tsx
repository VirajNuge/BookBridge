"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "../../hooks/useSocket";
import Link from "next/link";
import {
  cloudinaryUploadUrl,
  uploadPreset,
} from "../../cloudinary-config/cloudinary-config";

interface ChatProps {
  chatId: string;
  name: string;
  profilePic: string;
}

interface Message {
  _id?: string;
  senderId: string;
  text: string;
  createdAt?: string | number;
}

const ChatSpace: React.FC<ChatProps> = ({ chatId, name, profilePic }) => {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
  const [isTyping, setIsTyping] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentUserId = (session?.user as { id?: string } | undefined)?.id;

  // Handle incoming real-time messages
  const handleNewMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      if (prev.some((m) => m._id === message._id)) return prev;
      return [...prev, message];
    });
  }, []);

  const handleUserTyping = useCallback(
    (data: { userId: string; userName: string }) => {
      if (data.userId !== currentUserId) {
        setIsTyping(data.userName || name);
      }
    },
    [currentUserId, name]
  );

  const handleUserStopTyping = useCallback(
    (data: { userId: string }) => {
      if (data.userId !== currentUserId) {
        setIsTyping(null);
      }
    },
    [currentUserId]
  );

  const { isConnected, sendMessage: emitMessage, emitTyping, emitStopTyping } =
    useSocket({
      chatId,
      userId: currentUserId,
      onNewMessage: handleNewMessage,
      onUserTyping: handleUserTyping,
      onUserStopTyping: handleUserStopTyping,
    });

  const fetchMessages = useCallback(async () => {
    if (!chatId) return;
    try {
      const res = await fetch(`/api/chat/${chatId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    }
  }, [chatId]);

  useEffect(() => {
    if (!chatId) return;
    fetchMessages();

    if (!isConnected) {
      pollIntervalRef.current = setInterval(fetchMessages, 3000);
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [chatId, isConnected, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleTyping = useCallback(() => {
    if (!isConnected) return;
    emitTyping();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping();
    }, 2000);
  }, [isConnected, emitTyping, emitStopTyping]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !session?.user) return;

    const textToSend = replyToMessage
      ? `Re: ${replyToMessage.text}\n${newMessage.trim()}`
      : newMessage.trim();

    try {
      const res = await fetch(`/api/chat/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSend }),
      });

      if (res.ok) {
        const data = await res.json();
        const sentMessage: Message = data.message;

        setMessages((prev) => {
          if (prev.some((m) => m._id === sentMessage._id)) return prev;
          return [...prev, sentMessage];
        });

        if (isConnected) {
          emitMessage(sentMessage);
          emitStopTyping();
        }

        setNewMessage("");
        setReplyToMessage(null);
      }
    } catch (err) {
      console.error("Failed to send text message:", err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session?.user) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const res = await fetch(cloudinaryUploadUrl, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.secure_url) {
        await sendImageMessage(data.secure_url);
      }
    } catch (err) {
      console.error("Image upload failed:", err);
    }
  };

  const sendImageMessage = async (imageUrl: string) => {
    if (!session?.user || !imageUrl) return;

    try {
      const res = await fetch(`/api/chat/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `[Image: ${imageUrl}]` }),
      });

      if (res.ok) {
        const data = await res.json();
        const sentMessage: Message = data.message;

        setMessages((prev) => {
          if (prev.some((m) => m._id === sentMessage._id)) return prev;
          return [...prev, sentMessage];
        });

        if (isConnected) {
          emitMessage(sentMessage);
        }

        setReplyToMessage(null);
      }
    } catch (err) {
      console.error("sendImageMessage failed:", err);
    }
  };

  const formatMessageTime = (createdAt?: string | number) => {
    if (!createdAt) return "Just now";
    const date = new Date(createdAt);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="bg-bg-white rounded-card shadow-sm flex flex-col flex-1 overflow-hidden h-full">
      {/* Chat header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3 bg-white z-10">
        {currentUserId && (
          <Link href={`/pages/SellerDashboard/${currentUserId}/Message`} className="text-text-secondary hover:text-purple transition-colors mr-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
        )}
        
        {profilePic && profilePic !== "/default-profile.png" ? (
          <img src={profilePic} alt={name} className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-purple/10 text-purple font-monument-ultra text-base flex items-center justify-center shrink-0">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
        
        <div className="flex flex-col">
          <h3 className="font-monument-black text-sm text-text-primary">{name}</h3>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-400" : "bg-gray-300"}`}></span>
            <span className="font-monument text-xs text-text-secondary">
              {isConnected ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 bg-white">
        {messages.length > 0 ? (
          messages.map((msg, index) => {
            const isSent = msg.senderId === currentUserId;
            const isImageMsg = msg.text?.startsWith("[Image: ");
            const imageUrl = isImageMsg ? msg.text.replace("[Image: ", "").replace("]", "") : null;
            const isReply = msg.text?.startsWith("Re: ");

            return (
              <div key={msg._id || index} className={`flex flex-col ${isSent ? "self-end items-end" : "self-start items-start"}`}>
                <div 
                  className={`px-4 py-2.5 max-w-[85%] sm:max-w-[70%] font-monument text-sm cursor-pointer shadow-sm ${
                    isSent 
                      ? "bg-purple text-white rounded-[20px_20px_4px_20px]" 
                      : "bg-bg text-text-primary rounded-[20px_20px_20px_4px] border border-gray-100"
                  }`}
                  onClick={() => setReplyToMessage(msg)}
                >
                  {isReply && (
                    <div className={`text-xs opacity-70 mb-2 border-l-2 pl-2 ${isSent ? "border-white/50" : "border-purple/30"}`}>
                      <span className="font-monument-black block mb-0.5">Replying to:</span>
                      <span className="line-clamp-1">{msg.text.split("\n")[0].replace("Re: ", "")}</span>
                    </div>
                  )}
                  
                  {isImageMsg && imageUrl ? (
                    <img src={imageUrl} alt="Shared image" className="max-w-full rounded-card my-1" />
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed m-0">
                      {isReply ? msg.text.split("\n").slice(1).join("\n") : msg.text}
                    </p>
                  )}
                </div>
                <span className={`text-xs opacity-60 mt-1 font-monument ${isSent ? "text-right" : "text-left"}`}>
                  {formatMessageTime(msg.createdAt)}
                </span>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-12 h-12 bg-purple/5 text-purple/40 rounded-full flex items-center justify-center mb-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-text-secondary font-monument text-sm">No messages yet.</p>
            <p className="text-text-secondary/60 font-monument-regular text-xs mt-1">Send a message to start the conversation.</p>
          </div>
        )}
        
        {isTyping && (
          <div className="self-start">
            <div className="bg-bg rounded-card px-4 py-3 text-text-secondary font-monument text-sm italic inline-block border border-gray-100 shadow-sm">
              <span className="flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-purple/40 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-purple/40 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                  <span className="w-1.5 h-1.5 bg-purple/40 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                </span>
                {isTyping} is typing...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="bg-white border-t border-gray-100 flex flex-col z-10">
        {replyToMessage && (
          <div className="px-5 py-2.5 bg-gray-50 border-l-4 border-purple flex items-center justify-between">
            <div className="flex flex-col min-w-0 pr-4">
              <span className="font-monument-black text-xs text-purple mb-0.5">Replying to</span>
              <p className="font-monument text-xs text-text-secondary truncate">
                {replyToMessage.text?.startsWith("[Image: ") ? "📷 Image" : replyToMessage.text}
              </p>
            </div>
            <button
              className="text-gray-400 hover:text-gray-600 bg-white rounded-full w-6 h-6 flex items-center justify-center shadow-sm shrink-0 transition-colors"
              onClick={() => setReplyToMessage(null)}
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        
        <div className="px-4 py-3 flex gap-3 items-center">
          <label htmlFor="imageUpload" className="cursor-pointer shrink-0 text-gray-400 hover:text-purple transition-colors p-2 bg-bg rounded-full">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <input
              type="file"
              id="imageUpload"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
          
          <input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            className="flex-1 border border-gray-200 rounded-full px-5 py-2.5 font-monument-regular text-sm focus:ring-2 focus:ring-purple/30 focus:outline-none transition-all shadow-sm"
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          
          <button
            className="bg-purple text-white w-11 h-11 rounded-full flex items-center justify-center hover:bg-gold transition-all shrink-0 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={sendMessage}
            disabled={!newMessage.trim()}
          >
            <svg className="w-5 h-5 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSpace;