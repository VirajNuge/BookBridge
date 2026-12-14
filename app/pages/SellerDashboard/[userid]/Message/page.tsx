"use client";
import { useEffect, useState, useCallback, use } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "../../../../hooks/useSocket";
import ChatSpace from "../../../../components/chatspace/chatspace";
import SideMenu from "../../components/sidemenu/sidemenu";
import SideTopMenu from "../../components/topmenu/topmenu";

interface ContactType {
  chatId: string;
  name: string;
  profilePic: string;
  lastMessage: string;
  lastMessageTime: string;
}

interface ChatFromApi {
  _id: string;
  sellerId: string;
  buyerId: string;
  lastMessage?: string;
  lastMessageTime?: string;
  contact?: {
    _id: string;
    name: string;
    profilepicture?: string;
  };
}

const SellerChatPage = ({ params }: { params: Promise<{ userid: string }> }) => {
  const { userid } = use(params);
  
  const [contacts, setContacts] = useState<ContactType[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<ContactType[]>([]);
  const [selectedContact, setSelectedContact] = useState<ContactType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: session, status } = useSession();
  const currentUserId = (session?.user as { id?: string } | undefined)?.id;

  const fetchChats = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch("/api/chat");
      const json = await res.json();
      const chats: ChatFromApi[] = json.chats || [];

      // Filter for chats where current user is the seller
      const sellerChats = chats.filter((chat) => chat.sellerId === currentUserId);

      const contactsList: ContactType[] = sellerChats.map((chat) => ({
        chatId: chat._id,
        name: chat.contact?.name || "Unknown Buyer",
        profilePic: chat.contact?.profilepicture || "/default-profile.png",
        lastMessage: chat.lastMessage || "",
        lastMessageTime: chat.lastMessageTime || "",
      }));

      setContacts(contactsList);
      setFilteredContacts(contactsList);
    } catch (error) {
      console.error("Error loading seller chats:", error);
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  // Socket.io for real-time contact list updates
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

    // Poll only when socket is not connected
    if (!isConnected) {
      const interval = setInterval(fetchChats, 10000);
      return () => clearInterval(interval);
    }
  }, [session, status, isConnected, fetchChats]);

  // Handle Search Filtering
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredContacts(contacts);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredContacts(
        contacts.filter(c => c.name.toLowerCase().includes(query))
      );
    }
  }, [searchQuery, contacts]);

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    const date = new Date(timeStr);
    if (isNaN(date.getTime())) return timeStr;
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex bg-bg min-h-screen font-monument">
      <SideMenu userid={userid} />

      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-8 h-screen overflow-hidden">
        <SideTopMenu userid={userid} />

        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-6">
          {/* Contacts List */}
          <div className="w-full lg:w-80 shrink-0 bg-bg-white rounded-card shadow-sm border border-gray-100 flex flex-col h-[400px] lg:h-full overflow-hidden">
            <div className="p-5 border-b border-gray-100 bg-gray-50/50">
              <h2 className="font-monument-ultra text-purple text-xl mb-4">Messages</h2>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search contacts..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-card border border-gray-200 pl-10 pr-4 py-2.5 w-full text-sm font-monument focus:ring-2 focus:ring-purple/30 focus:border-purple outline-none transition-all"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center flex flex-col items-center justify-center h-full">
                  <div className="w-8 h-8 border-4 border-purple border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-monument text-sm text-text-secondary">Loading messages...</p>
                </div>
              ) : filteredContacts.length > 0 ? (
                filteredContacts.map(chat => {
                  const isActive = selectedContact?.chatId === chat.chatId;
                  return (
                    <div 
                      key={chat.chatId} 
                      onClick={() => setSelectedContact(chat)}
                      className={`flex items-center gap-4 px-5 py-4 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-all ${
                        isActive ? "bg-purple/5 border-l-4 border-l-purple pl-4" : "border-l-4 border-l-transparent"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-purple/10 border border-purple/20 text-purple font-monument-black text-lg flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                        {chat.profilePic && chat.profilePic !== "/default-profile.png" ? (
                          <img src={chat.profilePic} alt={chat.name} className="w-full h-full object-cover" />
                        ) : (
                          chat.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-monument-black text-sm text-text-primary truncate">{chat.name}</h4>
                          <span className="text-[10px] font-monument text-text-secondary whitespace-nowrap ml-2">
                            {formatTime(chat.lastMessageTime)}
                          </span>
                        </div>
                        <p className={`font-monument text-xs truncate ${isActive ? 'text-purple' : 'text-text-secondary'}`}>
                          {chat.lastMessage || "No messages yet"}
                        </p>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="p-8 text-center flex flex-col items-center justify-center h-full text-text-secondary">
                  <span className="text-3xl mb-3 opacity-50">📬</span>
                  <p className="font-monument text-sm">
                    {searchQuery ? "No contacts found matching search" : "No active conversations"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 bg-bg-white rounded-card shadow-sm border border-gray-100 flex flex-col h-[500px] lg:h-full overflow-hidden">
            {selectedContact ? (
              <ChatSpace
                chatId={selectedContact.chatId}
                name={selectedContact.name}
                profilePic={selectedContact.profilePic}
              />
            ) : (
              <div className="flex-1 flex flex-col justify-center items-center h-full p-8 text-center bg-gray-50/30">
                <div className="w-24 h-24 bg-purple/5 rounded-full flex items-center justify-center mb-6">
                  <span className="text-5xl">💬</span>
                </div>
                <h3 className="font-monument-black text-xl text-text-primary mb-3">Your Messages</h3>
                <p className="font-monument text-sm text-text-secondary max-w-sm leading-relaxed">
                  Select a conversation from the list to start chatting or view previous messages.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SellerChatPage;
