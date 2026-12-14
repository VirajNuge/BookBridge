import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl;

      // Admin/Moderation routes require admin or moderator role
      if (pathname.startsWith("/pages/Moderation")) {
        return token?.role === "admin" || token?.role === "moderator";
      }

      // Seller dashboard requires authentication
      if (pathname.startsWith("/pages/SellerDashboard")) {
        return !!token;
      }

      // Chat routes require authentication
      if (pathname.startsWith("/pages/chats")) {
        return !!token;
      }

      return true;
    },
  },
});

export const config = {
  matcher: [
    "/pages/SellerDashboard/:path*",
    "/pages/Moderation/:path*",
    "/pages/chats/:path*",
  ],
};
