import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";

let io: SocketIOServer | null = null;

export function getIO(): SocketIOServer | null {
  return io;
}

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  if (io) return io;

  io = new SocketIOServer(httpServer, {
    path: "/api/socketio",
    addTrailingSlash: false,
    cors: {
      origin: process.env.NEXTAUTH_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket: Socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join a chat room
    socket.on("join-chat", (chatId: string) => {
      socket.join(`chat:${chatId}`);
      console.log(`[Socket.io] ${socket.id} joined chat:${chatId}`);
    });

    // Leave a chat room
    socket.on("leave-chat", (chatId: string) => {
      socket.leave(`chat:${chatId}`);
      console.log(`[Socket.io] ${socket.id} left chat:${chatId}`);
    });

    // Handle new message
    socket.on(
      "send-message",
      (data: { chatId: string; message: { _id: string; senderId: string; text: string; createdAt: string } }) => {
        // Broadcast to all clients in the chat room (except sender)
        socket.to(`chat:${data.chatId}`).emit("new-message", {
          chatId: data.chatId,
          message: data.message,
        });
      }
    );

    // Handle typing indicator
    socket.on("typing", (data: { chatId: string; userId: string; userName: string }) => {
      socket.to(`chat:${data.chatId}`).emit("user-typing", {
        userId: data.userId,
        userName: data.userName,
      });
    });

    // Handle stop typing
    socket.on("stop-typing", (data: { chatId: string; userId: string }) => {
      socket.to(`chat:${data.chatId}`).emit("user-stop-typing", {
        userId: data.userId,
      });
    });

    // Join user's personal room for contact list updates
    socket.on("join-user", (userId: string) => {
      socket.join(`user:${userId}`);
      console.log(`[Socket.io] ${socket.id} joined user:${userId}`);
    });

    // Handle new chat notification (contact list update)
    socket.on("chat-updated", (data: { buyerId: string; sellerId: string }) => {
      io?.to(`user:${data.buyerId}`).emit("contacts-updated");
      io?.to(`user:${data.sellerId}`).emit("contacts-updated");
    });

    // Join auction room for real-time bid updates
    socket.on("join-auction", (bookId: string) => {
      socket.join(`auction:${bookId}`);
      console.log(`[Socket.io] ${socket.id} joined auction:${bookId}`);
    });

    // Leave auction room
    socket.on("leave-auction", (bookId: string) => {
      socket.leave(`auction:${bookId}`);
      console.log(`[Socket.io] ${socket.id} left auction:${bookId}`);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  console.log("[Socket.io] Server initialized");
  return io;
}
