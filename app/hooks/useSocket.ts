"use client";
import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";

interface Message {
  _id?: string;
  senderId: string;
  text: string;
  createdAt?: string | number;
}

interface UseSocketOptions {
  chatId?: string;
  userId?: string;
  onNewMessage?: (message: Message) => void;
  onUserTyping?: (data: { userId: string; userName: string }) => void;
  onUserStopTyping?: (data: { userId: string }) => void;
  onContactsUpdated?: () => void;
}

interface UseSocketReturn {
  isConnected: boolean;
  sendMessage: (message: Message) => void;
  emitTyping: () => void;
  emitStopTyping: () => void;
  emitChatUpdated: (buyerId: string, sellerId: string) => void;
}

export function useSocket(options: UseSocketOptions): UseSocketReturn {
  const {
    chatId,
    userId,
    onNewMessage,
    onUserTyping,
    onUserStopTyping,
    onContactsUpdated,
  } = options;

  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize socket connection
    const socket = io({
      path: "/api/socketio",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);

      // Join user room for contact list updates
      if (userId) {
        socket.emit("join-user", userId);
      }

      // Join chat room if chatId is provided
      if (chatId) {
        socket.emit("join-chat", chatId);
      }
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    // Listen for new messages
    socket.on("new-message", (data: { chatId: string; message: Message }) => {
      if (data.chatId === chatId && onNewMessage) {
        onNewMessage(data.message);
      }
    });

    // Listen for typing indicators
    socket.on("user-typing", (data: { userId: string; userName: string }) => {
      onUserTyping?.(data);
    });

    socket.on("user-stop-typing", (data: { userId: string }) => {
      onUserStopTyping?.(data);
    });

    // Listen for contact list updates
    socket.on("contacts-updated", () => {
      onContactsUpdated?.();
    });

    return () => {
      if (chatId) {
        socket.emit("leave-chat", chatId);
      }
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, userId]);

  const sendMessage = useCallback(
    (message: Message) => {
      if (socketRef.current?.connected && chatId) {
        socketRef.current.emit("send-message", {
          chatId,
          message,
        });
      }
    },
    [chatId]
  );

  const emitTyping = useCallback(() => {
    if (socketRef.current?.connected && chatId && userId) {
      socketRef.current.emit("typing", {
        chatId,
        userId,
        userName: "",
      });
    }
  }, [chatId, userId]);

  const emitStopTyping = useCallback(() => {
    if (socketRef.current?.connected && chatId && userId) {
      socketRef.current.emit("stop-typing", {
        chatId,
        userId,
      });
    }
  }, [chatId, userId]);

  const emitChatUpdated = useCallback(
    (buyerId: string, sellerId: string) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("chat-updated", { buyerId, sellerId });
      }
    },
    []
  );

  return {
    isConnected,
    sendMessage,
    emitTyping,
    emitStopTyping,
    emitChatUpdated,
  };
}
