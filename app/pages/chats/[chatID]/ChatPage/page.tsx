"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "../../../../hooks/useSocket";
import Header from "../../../../components/header/header";
import Footer from "../../../../components/footer/footer";
import Contact from "../../../../components/contactelement/contactelement";
import ChatSpace from "../../../../components/chatspace/chatspace";
import Link from "next/link";

interface ContactType {
  chatId: string;
  name: string;
  profilePic: string;
  lastMessage: string;
  lastMessageTime: string;
}

const BuyerChatPage = () => {
  const { data: session, status } = useSession();
  const [contacts, setContacts] = useState<ContactType[]>([]);
  const [selectedChat, setSelectedChat] = useState<ContactType | null>(null);
  const [loading, setLoading] = useState(true);

  const currentUserId = (session?.user as { id?: string } | undefined)?.id;

  const fetchChats = useCallback(async () => {
    try {
      const res = await fetch("/api/chat");
      if (!res.ok) throw new Error("Failed to fetch chats");
      const data = await res.json();

      const contactsList: ContactType[] = data.chats.map(
        (chat: {
          _id: string;
          contact: { fname?: string; lname?: string; name?: string; profilepicture?: string };
          lastMessage?: string;
          lastMessageTime?: string;
        }) => ({
          chatId: chat._id,
          name: chat.contact.name || `${chat.contact.fname || ""} ${chat.contact.lname || ""}`.trim(),
          profilePic: chat.contact.profilepicture || "/default-profile.png",
          lastMessage: chat.lastMessage || "",
          lastMessageTime: chat.lastMessageTime || "",
        })
      );

      setContacts(contactsList);
    } catch (error) {
      console.error("Error loading chats:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const { isConnected } = useSocket({
    userId: currentUserId,
    onContactsUpdated: fetchChats,
  });

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    fetchChats();

    if (!isConnected) {
      const interval = setInterval(fetchChats, 10000);
      return () => clearInterval(interval);
    }
  }, [session, status, isConnected, fetchChats]);

  const formatTime = (timestamp: string) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-bg flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 flex items-center justify-center">
          <p className="font-monument-regular text-text-secondary">Loading...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col md:flex-row gap-6">
        
        {/* Contacts Sidebar */}
        <div className="w-full md:w-80 flex-shrink-0 bg-bg-white rounded-card shadow-sm flex flex-col h-[80vh] border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-monument-black text-purple-dark text-lg">Messages</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
            {loading ? (
              <p className="font-monument text-sm text-text-secondary p-2 text-center mt-4">Loading contacts...</p>
            ) : contacts.length > 0 ? (
              contacts.map((chat) => {
                const isSelected = selectedChat?.chatId === chat.chatId;
                return (
                  <div
                    key={chat.chatId}
                    onClick={() => setSelectedChat(chat)}
                    className={`cursor-pointer rounded-card p-3 transition-all border ${
                      isSelected 
                        ? 'bg-purple/5 border-purple/20' 
                        : 'bg-white border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        {chat.profilePic && chat.profilePic !== "/default-profile.png" ? (
                          <img src={chat.profilePic} alt={chat.name} className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-purple/10 text-purple font-monument-ultra text-lg flex items-center justify-center">
                            {chat.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                          <h4 className="font-monument-black text-sm text-text-primary truncate">{chat.name}</h4>
                          <span className="font-monument text-xs text-text-secondary whitespace-nowrap ml-2">
                            {formatTime(chat.lastMessageTime)}
                          </span>
                        </div>
                        <p className="font-monument-regular text-xs text-text-secondary truncate">
                          {chat.lastMessage || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="font-monument text-sm text-text-secondary text-center mt-8">No active chats</p>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col h-[80vh] min-w-0">
          {selectedChat ? (
            <ChatSpace
              chatId={selectedChat.chatId}
              name={selectedChat.name}
              profilePic={selectedChat.profilePic}
            />
          ) : (
            <div className="flex-1 bg-bg-white rounded-card shadow-sm border border-gray-100 flex flex-col items-center justify-center p-8 text-center h-full">
              <div className="w-16 h-16 bg-purple/10 text-purple rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="font-monument-black text-lg text-text-primary mb-2">Your Messages</h3>
              <p className="font-monument text-sm text-text-secondary max-w-md">
                Select a conversation from the sidebar to view your messages and chat with other members.
              </p>
            </div>
          )}
        </div>

      </main>
      <Footer />
    </div>
  );
};

export default BuyerChatPage;