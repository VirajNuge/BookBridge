# BookBridge User Guide

## Purpose

BookBridge is a full-stack marketplace for buying, selling, auctioning, and exchanging used books. This guide explains the minimum platform requirements, how to install the system for demonstration, and how to use the main features.

## Minimum Platform Specification

For local demonstration, the following setup is required:

- Operating system: Windows 10/11, macOS, or a recent Linux distribution
- Processor: Any modern dual-core CPU or better
- Memory: 4 GB RAM minimum, 8 GB recommended
- Storage: At least 1 GB free space for the source code and dependencies
- Runtime: Node.js 18 or later
- Package manager: npm
- Browser: Latest version of Chrome, Edge, Firefox, or Safari
- Network access: Internet connection for MongoDB Atlas, Cloudinary, PayHere, and Gemini API calls

The application also requires a MongoDB database and the external service credentials listed in the project overview.

## Installation For Demonstration

1. Open the project folder in a terminal.
2. Install dependencies:

```bash
npm install
```

3. Create a local environment file named `.env.local` in the project root.
4. Add the required variables:

```bash
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_session_secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
GEMINI_API_KEY=your_gemini_api_key
PAYHERE_MERCHANT_ID=your_payhere_merchant_id
PAYHERE_SECRET=your_payhere_secret
PAYHERE_SANDBOX=true
```

5. Optionally seed demo data:

```bash
npm run seed
```

6. Start the Next.js application in one terminal:

```bash
npm run dev
```

7. Start the Socket.io server in a second terminal:

```bash
npm run dev:socket
```

8. Open the app in your browser at:

```text
http://localhost:3000
```

## How To Use The System

### Sign In And Account Setup

- Create a new user account or sign in with an existing account.
- Update your profile details, contact information, and profile picture.
- Sellers can use their profile as the starting point for listing books.

### Browse And Search Books

- Use the browse pages to view available books.
- Filter by category, author, price, condition, or other listing details.
- Open a book to see the full description, seller information, and images.

### Buy A Book

- Select a listed book and follow the purchase flow.
- Complete the payment step when prompted.
- Track the order status from placement through delivery.

### Bid On Auctions

- Open an auction-enabled listing.
- Place a bid higher than the current bid before the auction ends.
- The timer shows how much time remains on the auction.

### Exchange Books

- Mark books you want to exchange and review the AI match suggestions.
- The system compares your wanted books with available exchange listings.
- Choose a suggested match and continue the exchange workflow.

### Chat With Other Users

- Use the chat area to send real-time messages to buyers, sellers, or exchange partners.
- Messages update live when the Socket.io server is running.

### Seller Functions

- Add new books from the seller dashboard.
- Edit, remove, or monitor your existing listings.
- Review seller metrics, orders, and sales activity from the dashboard.

### Admin And Moderation

- Moderators can review pending listings and approve or reject them.
- Admin users can manage user accounts, moderation status, and platform statistics.

## Demo Notes

- Some features depend on external services being configured correctly.
- If images, payments, chat, or AI matching do not work, verify the environment variables first.
- For a clean demo, seed the database before starting the application.

## Quick Start Summary

```bash
npm install
npm run seed
npm run dev
npm run dev:socket
```

Then open `http://localhost:3000` in a browser.