# BookBridge - Comprehensive Project Overview

**Project Name:** BookBridge  
**Project Type:** Next.js Full-Stack Web Application  
**Domain:** E-commerce & Community Platform for Used Books  
**Current Version:** 0.1.0

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Overview & Architecture](#system-overview--architecture)
3. [Technology Stack](#technology-stack)
4. [Core Features](#core-features)
5. [Database Design & Models](#database-design--models)
6. [User Roles & Access Control](#user-roles--access-control)
7. [Key Modules & Functionality](#key-modules--functionality)
8. [API Endpoints Overview](#api-endpoints-overview)
9. [Frontend Pages & Components](#frontend-pages--components)
10. [External Integrations](#external-integrations)
11. [Project File Structure](#project-file-structure)

---

## Executive Summary

BookBridge is a modern, full-stack web application designed to facilitate the buying, selling, auctioning, and exchanging of used books. The platform connects readers in a community-driven marketplace with advanced features including real-time communication, AI-powered book matching for exchanges, seller dashboard analytics, content moderation, and secure payment processing.

**Key Value Propositions:**
- **User-Centric Marketplace:** Enables users to sell, auction, and exchange books within their community
- **Intelligent Matching:** AI-powered exchange matching system using Google's Gemini API
- **Real-Time Communication:** Socket.io-based instant messaging between buyers and sellers
- **Security & Trust:** Admin/moderator system with content moderation and seller ratings
- **Multi-Platform Support:** Responsive design with Tailwind CSS; cloud-based image hosting

### Main App Links

- Home: /
- Browse books: /pages/BrowsePage
- Exchange page: /pages/exchange
- User login: /pages/LoginPages/userlogin
- User signup: /pages/LoginPages/usersignup
- Admin login: /pages/LoginPages/adminlogin
- Seller dashboard: /pages/SellerDashboard/{userid}/dashboard
- Seller books: /pages/SellerDashboard/{userid}/ViewBook
- Seller add book: /pages/SellerDashboard/{userid}/AddBook
- Moderation dashboard: /pages/Moderation/{adminid}/NewListings
- Moderation overview: /pages/Moderation
- Wishlist: /pages/wishlist
- Orders: /pages/orders
- Chat page: /pages/chats/{chatID}/ChatPage

---

## System Overview & Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (React/Next.js)                   │
│  ├─ Pages (Home, Browse, Auctions, Seller Dashboard, etc.)  │
│  ├─ Components (UI, Charts, Forms, Real-time Chat)         │
│  └─ Context (Auth Context)                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│            Next.js Backend & API Routes                      │
│  ├─ Authentication (NextAuth.js)                            │
│  ├─ REST API Endpoints                                      │
│  ├─ Real-time Socket.io Server                             │
│  └─ Business Logic Layer                                    │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──┐  ┌──────▼────┐  ┌──▼──────────┐
│ MongoDB  │  │ Cloudinary│  │ Gemini AI   │
│ (Data)   │  │(Images)   │  │(Matching)   │
└──────────┘  └───────────┘  └─────────────┘
```

### Application Layers

1. **Presentation Layer:** React components, pages, and styling (Tailwind CSS)
2. **API Layer:** Next.js API routes for REST endpoints and WebSocket handlers
3. **Business Logic:** Services for authentication, book management, payments, AI matching
4. **Data Layer:** MongoDB with Mongoose ODM
5. **External Services:** Cloudinary (images), PayHere (payments), Gemini (AI), Socket.io (real-time)

---

## Technology Stack

### Frontend
- **Framework:** React 19.2.4
- **Meta-Framework:** Next.js 16.2.1 (App Router)
- **Styling:** Tailwind CSS 4.2.2
- **Real-time Communication:** Socket.io-client 4.8.3
- **Image Handling:** Next-Cloudinary 6.17.5
- **Data Visualization:** Chart.js 4.5.1, React-ChartJS-2 5.3.1
- **Date/Time:** DayJS 1.11.20
- **Language:** TypeScript 6.0.2

### Backend
- **Server:** Node.js with Next.js
- **Authentication:** NextAuth.js 4.24.13
- **Real-time:** Socket.io 4.8.3
- **Database:** MongoDB 6.21.0
- **ORM:** Mongoose 9.3.3
- **Password Hashing:** bcryptjs 3.0.3
- **UUID Generation:** uuid 13.0.0
- **Validation:** Zod 4.3.6

### External Services
- **Image Storage:** Cloudinary
- **Payment Gateway:** PayHere
- **AI/ML:** Google Generative AI (Gemini)
- **MongoDB:** MongoDB Atlas for cloud database

### Development Tools
- **Language:** TypeScript
- **Linting:** ESLint 9.39.4
- **Task Runner:** tsx 4.21.0
- **Package Manager:** npm

---

## Core Features

### 1. User Management & Authentication
- **User Registration & Login:** Secure authentication with NextAuth.js and MongoDB adapter
- **User Roles:** Three-tier role system (User, Moderator, Admin)
- **User Profiles:** Customizable user profiles with pictures, contact info, and "About Me" sections
- **Seller Status:** Enhanced seller profiles with ratings, response metrics, and seller dashboard
- **Session Management:** Secure session handling with NextAuth

### 2. Book Marketplace (Buy/Sell)
- **Book Listings:** Users can upload book details (title, author, ISBN, condition, price, images)
- **Book Search & Browse:** Browse books by category, search by title/author, advanced filtering
- **Book Details:** Comprehensive book information pages showing condition, seller info, images
- **Wishlist:** Users can save books to personal wishlist for later purchase
- **Moderation System:** Admin review of book listings before visibility (moderationStatus: pending/approved/rejected)

### 3. Auction System
- **Auction Creation:** Sellers can create time-limited auctions with starting prices
- **Real-time Bidding:** Users can place bids on auction items (currentBid, currentBidder tracking)
- **Auction Timer:** Countdown timer component displays time remaining
- **Auction Status:** Automated status tracking (active/ended/cancelled)
- **Bid History:** Bid model tracks all bids per book with timestamps

### 4. Book Exchange Feature
- **Exchange Listings:** Books marked as available for exchange with list of desired books
- **AI-Powered Matching:** Gemini API-based intelligent matching system
- **Exchange Matching Algorithm:**
  - Lexical term matching (title, author, category, tags)
  - Reciprocal preference scoring
  - Seller quality signals
  - Multi-factor composite scoring
- **Match Quality:** Score display with reasoning for suggested exchanges

### 5. Order & Payment Management
- **Order Creation:** Orders created after book purchase with buyer/seller tracking
- **Escrow System:** Multi-state payment holding (pending → held → delivery_confirmed → released)
- **Payment Integration:** PayHere payment gateway integration for secure transactions
- **Order Tracking:** Full order lifecycle tracking with status history
- **Tracking Updates:** Real-time order status updates (order_placed → picked_up → in_transit → out_for_delivery → delivered)

### 6. Real-Time Communication
- **Instant Messaging:** Socket.io-powered real-time chat between buyers and sellers
- **Chat Persistence:** Chat conversations stored in MongoDB
- **Message Storage:** Message model with timestamps and sender tracking
- **Chat Notifications:** Last message tracking for quick preview
- **Live Updates:** Messages appear instantly without page refresh

### 7. Review & Rating System
- **Seller Reviews:** Users can leave star ratings and text reviews for sellers
- **Rating Scale:** 1-5 star rating system
- **Review Visibility:** Reviews associated with specific sellers for transparency
- **Feedback System:** Builds trust through community-driven seller reputation

### 8. Administrative Functions
- **Content Moderation:** Admin/moderator dashboard for approving/rejecting listings
- **User Management:** Manage user accounts and roles
- **Moderation Dashboard:** View pending items, approve/reject with feedback
- **Stats & Analytics:** Admin statistics dashboard showing marketplace metrics
- **Moderator Role:** Elevated permissions for trust and safety team

### 9. Seller Dashboard
- **Personal Hub:** Dedicated seller dashboard for business management
- **Listing Management:** View, edit, and manage all personal book listings
- **Sales Analytics:** Charts showing sales trends, revenue, and order history
- **Order Management:** View and manage incoming orders
- **Performance Metrics:** Seller rating, review summary, response times

### 10. AI Features
- **Auto-Fill Intelligence:** AI-powered book information auto-fill (exploring integration)
- **Smart Matching:** Gemini-based exchange recommendation engine
- **Content Enhancement:** AI suggestions for book descriptions and tags

---

## Database Design & Models

### Data Models Overview

#### 1. **User Model** (`User.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- email: String (unique, lowercase)
- password: String (hashed with bcryptjs)
- fname, lname: String (first and last names)
- username: String (unique)
- contact: String (phone number)
- location: String (geographic location)
- aboutme: String (user biography)
- profilepicture: String (Cloudinary URL)
- status: String (active/inactive/suspended)
- moderationStatus: String (approved/pending/rejected)
- joindate: Date
- role: Enum (user/admin/moderator)
- wantedBooks: [String] (array of book titles/descriptions wanted)
- timestamps: createdAt, updatedAt

Indexes: email (unique), username (unique), role
```

#### 2. **Book Model** (`Book.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- userId: ObjectId (Seller reference)
- book: String (title)
- author: String
- description: String (full description)
- condition: String (new/like-new/good/fair/poor)
- daysUsed: Number
- price: Number
- tags: [String] (searchable tags)
- location: String (seller location)
- category: String (fiction/non-fiction/etc.)
- isbnnumber: String
- publisher: String
- publishdate: String
- pagescount: Number
- binding: String (hardcover/paperback/ebook)
- uploadedImages: [String] (Cloudinary URLs)
- moderationStatus: String (pending/approved/rejected)
- isAuction: Boolean
- auctionStartPrice: Number
- auctionEndTime: Date
- currentBid: Number
- currentBidder: ObjectId (User reference)
- auctionStatus: Enum (active/ended/cancelled)
- isAvailableForExchange: Boolean
- wantedBooks: [String] (books wanted in exchange)
- timestamps: createdAt, updatedAt

Indexes: userId, category, moderationStatus, full-text search (book, author, description)
```

#### 3. **Order Model** (`Order.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- bookId: ObjectId (Book reference)
- buyerId: ObjectId (Buyer reference)
- sellerId: ObjectId (Seller reference)
- amount: Number (order total)
- escrowStatus: Enum (pending/held/delivery_confirmed/released/disputed)
- payhereOrderId: String (payment gateway reference)
- paymentId: String (transaction ID)
- trackingStatus: Enum (order_placed/picked_up/in_transit/out_for_delivery/delivered)
- trackingHistory: [TrackingEntry] (array of status updates with timestamps)
- timestamps: createdAt, updatedAt

Indexes: bookId, buyerId, sellerId
```

#### 4. **Bid Model** (`Bid.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- bookId: ObjectId (Book reference)
- userId: ObjectId (User reference)
- amount: Number (bid amount)
- timestamps: createdAt, updatedAt

Indexes: bookId, userId; Composite index: bookId + amount (desc)
```

#### 5. **Chat Model** (`Chat.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- buyerId: ObjectId (User reference)
- sellerId: ObjectId (User reference)
- lastMessage: String (preview of most recent message)
- lastMessageTime: Date (timestamp of last message)
- timestamps: createdAt, updatedAt

Indexes: buyerId, sellerId; Unique composite index: buyerId + sellerId
```

#### 6. **Message Model** (`Message.ts`)
```typescript
Fields:
- chatId: ObjectId (Chat reference)
- senderId: ObjectId (User reference)
- senderName: String
- message: String (message content)
- timestamp: Date
```

#### 7. **Review Model** (`Review.ts`)
```typescript
Fields:
- _id: ObjectId (Primary Key)
- sellerId: ObjectId (User reference)
- userId: ObjectId (Reviewer reference)
- userName: String (reviewer name)
- review: String (review text)
- stars: Number (1-5 rating)
- createdAt: Date

Indexes: sellerId
```

#### 8. **Wishlist Model** (`Wishlist.ts`)
```typescript
Fields:
- userId: ObjectId (User reference)
- bookId: ObjectId (Book reference)
- addedAt: Date
```

### Database Schema Relationships

```
User (1) ──────────(many)─────── Book (seller)
User (1) ──────────(many)─────── Order (buyer)
User (1) ──────────(many)─────── Order (seller)
User (1) ──────────(many)─────── Bid
User (1) ──────────(many)─────── Chat (buyer)
User (1) ──────────(many)─────── Chat (seller)
User (1) ──────────(many)─────── Review (seller)
User (1) ──────────(many)─────── Review (reviewer)
User (1) ──────────(many)─────── Wishlist
Book (1) ──────────(many)─────── Order
Book (1) ──────────(many)─────── Bid
Book (1) ──────────(many)─────── Wishlist
Chat (1) ──────────(many)─────── Message
```

---

## User Roles & Access Control

### Role-Based Access Control (RBAC)

#### 1. **User Role (Default)**
**Permissions:**
- Browse book catalog
- Search and filter books
- Create book listings for sale/auction/exchange
- Place bids on auctions
- Purchase books (place orders)
- Initiate chats with sellers
- Send/receive messages
- Leave reviews for sellers
- Create and manage wishlist
- View own seller dashboard (if they have sold books)
- Update own profile

**Restrictions:**
- Cannot moderate content
- Cannot view admin statistics
- Cannot approve/reject listings
- Limited to their own data

#### 2. **Moderator Role**
**Permissions:**
- All User permissions
- Access moderation dashboard
- View pending book listings
- Approve/reject book listings
- View moderation statistics
- Flag or suspend suspicious users
- Mark books for review

**Restrictions:**
- Cannot access admin settings
- Cannot delete users (only flag)
- Cannot access payment system details
- No access to analytics beyond moderation

#### 3. **Admin Role**
**Permissions:**
- All User and Moderator permissions
- Access admin dashboard
- Full system statistics and analytics
- Manage users (view, edit, delete, role assignment)
- Manage moderators
- Access payment information
- System configuration and settings
- View all chats and messages (audit)
- System logs and activity monitoring

**Restrictions:**
- None (full system access)

### Authentication & Authorization

- **Authentication Method:** NextAuth.js with MongoDB adapter
- **Session Storage:** Database-backed sessions
- **Password Hashing:** bcryptjs with salt rounds
- **Protected Routes:** Middleware checks session on protected pages
- **Role Verification:** Utility functions (`requireAuth()`, `requireAdmin()`) for endpoint protection

---

## Key Modules & Functionality

### 1. Authentication Module
**Location:** `app/api/auth/[...nextauth]/route.ts`

**Features:**
- User login/signup with email and password
- Session management with JWT/cookies
- OAuth integration ready (configured in NextAuth options)
- Password hashing and verification
- User role assignment on creation
- Session user data including profile picture and role

### 2. Book Management Module
**Locations:** 
- `app/api/books/*` (API routes)
- `app/pages/SellerDashboard/*` (UI)

**Functionality:**
- Create new book listings with validation
- Upload book images to Cloudinary
- Update book details
- Delete listings (soft delete via status)
- List books with pagination
- Filter by category, price range, condition
- Full-text search across title, author, description
- Moderation workflow (pending → approved/rejected)

### 3. Auction Module
**Locations:**
- `app/api/bids/*` (Bidding logic)
- `app/components/AuctionTimer/` (UI timer)
- `app/pages/[bid]/ProductPage/` (Product detail page)

**Functionality:**
- Create auctions with start price and end time
- Place bids with automatic bid tracking
- Prevent bids lower than current bid
- Auto-update highest bidder
- Auction expiration handling
- Bid history viewing
- Real-time bid notifications (via Socket.io)

### 4. Order & Payment Module
**Locations:**
- `app/api/orders/*` (Order management)
- `app/api/payment/*` (Payment processing)

**Functionality:**
- Order creation upon purchase
- Escrow status management
- PayHere payment gateway integration
- Payment verification and confirmation
- Order tracking with multi-stage status
- Delivery confirmation workflow
- Dispute handling (basic framework)

### 5. Exchange Matching Module
**Location:** `app/api/ai/match/route.ts`

**Functionality:**
- Fetch user's wanted books list
- Query all available-for-exchange books (excluding own)
- Send candidates to Gemini API with structured prompt
- Parse AI response with validation (Zod)
- Return ranked matches with scores and reasoning
- Fallback to basic scoring if AI fails
- Cache results (planned)

**Matching Algorithm:**
```
Input: User's wanted books
Process:
1. Filter candidates (exchange-available, moderated, not own)
2. Calculate lexical scores (term overlap)
3. Fetch Gemini ranking:
   - Want fit score
   - Reciprocal fit score
   - Semantic understanding
4. Combine scores with weights
5. Sort by composite score
6. Return top N matches with reasons

Output: [Match] { bookId, matchScore, reason, reciprocalScore }
```

### 6. Chat & Messaging Module
**Locations:**
- `app/lib/socket/server.ts` (Socket server)
- `app/api/chat/*` (Chat API)
- `app/pages/chats/*` (Chat UI)

**Functionality:**
- Establish Socket.io connection
- Create chat conversations between buyer/seller
- Send and receive messages in real-time
- Store message history in MongoDB
- Display last message preview
- Typing indicators (extensible)
- Chat history retrieval

### 7. Review & Rating Module
**Location:** `app/api/reviews/*`

**Functionality:**
- Create reviews for sellers
- Validate star ratings (1-5)
- Store reviewer information
- Display average seller rating
- Filter reviews by seller
- Prevent duplicate reviews (enforced via business logic)

### 8. Admin & Moderation Module
**Location:** `app/api/admin/*`

**Functionality:**
- Moderation dashboard for content review
- Approve/reject pending listings
- View moderation statistics
- User management interface
- Moderator role assignment
- System analytics and reporting
- Audit logs and activity tracking

### 9. Real-Time Communication (Socket.io)
**Location:** `app/lib/socket/server.ts`

**Events:**
- `join_chat`: User joins a chat room
- `send_message`: New message sent
- `message_received`: Message delivery confirmation
- `new_bid`: Bid placed in auction
- `order_updated`: Order status change

---

## API Endpoints Overview

### Authentication Endpoints
```
POST   /api/auth/signin              - Login user
POST   /api/auth/signup              - Register new user
POST   /api/auth/signout             - Logout user
GET    /api/auth/session             - Get current session
GET    /api/auth/[...nextauth]       - NextAuth.js dynamic route
```

### Books Endpoints
```
GET    /api/books                    - List all books (paginated)
GET    /api/books/[id]               - Get book details
POST   /api/books                    - Create new book
PUT    /api/books/[id]               - Update book
DELETE /api/books/[id]               - Delete book
GET    /api/books/search?q=...       - Search books
GET    /api/books/category/[cat]     - Get books by category
```

### Bids Endpoints
```
POST   /api/bids                     - Place a bid
GET    /api/bids/[bookId]            - Get bids for book
DELETE /api/bids/[bidId]             - Cancel bid
```

### Orders Endpoints
```
POST   /api/orders                   - Create order
GET    /api/orders                   - List user's orders
GET    /api/orders/[id]              - Get order details
PUT    /api/orders/[id]              - Update order status
PUT    /api/orders/[id]/tracking     - Update tracking info
```

### Chat Endpoints
```
GET    /api/chat                     - Get all chats for user
GET    /api/chat/[chatId]            - Get chat details
POST   /api/chat                     - Start new chat
GET    /api/chat/[chatId]/messages   - Get message history
POST   /api/chat/[chatId]/messages   - Send message (also via Socket.io)
```

### AI/Matching Endpoints
```
GET    /api/ai/match                 - Get AI-matched books for exchange
POST   /api/ai/autofill              - Auto-fill book details
```

### Payment Endpoints
```
POST   /api/payment/initiate         - Initiate PayHere payment
POST   /api/payment/notify           - PayHere notification webhook
GET    /api/payment/status           - Check payment status
```

### Reviews Endpoints
```
POST   /api/reviews                  - Create review
GET    /api/reviews/[sellerId]       - Get seller reviews
GET    /api/reviews                  - Get all reviews (paginated)
DELETE /api/reviews/[reviewId]       - Delete review (owner only)
```

### User Endpoints
```
GET    /api/users/[id]               - Get user profile
PUT    /api/users/[id]               - Update user profile
GET    /api/users/[id]/wanted        - Get user's wanted books
POST   /api/users/[id]/wanted        - Add to wanted books
DELETE /api/users/[id]/wanted        - Remove from wanted books
```

### Wishlist Endpoints
```
GET    /api/wishlist                 - Get user's wishlist
POST   /api/wishlist                 - Add to wishlist
DELETE /api/wishlist/[bookId]        - Remove from wishlist
```

### Admin Endpoints
```
GET    /api/admin/stats              - Get system statistics
GET    /api/admin/books              - Get all books (moderation view)
PUT    /api/admin/books/[id]         - Moderate book listing
GET    /api/admin/users              - Get all users (admin view)
PUT    /api/admin/users/[id]         - Update user role/status
GET    /api/admin/moderators         - Manage moderators
```

### Socket.io Endpoints
```
socket.on('join_chat', {chatId, userId})
socket.on('send_message', {chatId, message, senderId})
socket.on('new_bid', {bookId, bidAmount, bidderId})
socket.emit('message_received', {messageId})
socket.emit('bid_placed', {bookId, newBid})
```

---

## Frontend Pages & Components

### Main Pages (App Pages)
1. **Home Page** (`app/page.tsx`)
   - Landing page with featured books
   - Quick navigation to main features
   - Call-to-action for browsing/selling

2. **Browse Page** (`app/pages/BrowsePage/page.tsx`)
   - Product listing with filtering
   - Category navigation
   - Search integration
   - Sorting options (price, date, relevance)

3. **Product Detail Page** (`app/pages/[bid]/ProductPage/`)
   - Book information and images
   - Seller profile snippet
   - Bid/purchase buttons
   - Reviews section
   - Chat button to contact seller

4. **Auction Page** (Integrated with Product Page)
   - Auction timer with countdown
   - Current bid display
   - Bid placement form
   - Bid history

5. **Seller Dashboard** (`app/pages/SellerDashboard/[userid]/`)
   - Seller overview with key metrics
   - Listing management
   - Sales analytics with Chart.js visualization
   - Order management
   - Performance metrics

6. **Add/Edit Book** (`app/pages/SellerDashboard/.../AddBook/`)
   - Form for book details
   - Image upload (Cloudinary integration)
   - Auction setup options
   - Exchange options
   - Validation and preview

7. **Exchange Page** (`app/pages/exchange/page.tsx`)
   - Wanted books management
   - AI-powered match finding
   - Match cards with explanations
   - Quick actions (Chat, Save)

8. **Chat Pages** (`app/pages/chats/`)
   - Chat list view
   - Individual chat interface
   - Real-time message display
   - Message input form

9. **Orders Page** (`app/pages/orders/page.tsx`)
   - Order history
   - Order status tracking
   - Tracking updates with timeline
   - Order details and seller info

10. **Wishlist Page** (`app/pages/wishlist/`)
    - Saved books display
    - Remove from wishlist
    - Quick purchase from wishlist

11. **User Profile** (Accessible via user menu)
    - Profile information editing
    - Profile picture update
    - Account settings

12. **Login/Signup Pages** (`app/pages/LoginPages/`)
    - User registration form
    - Login form
    - Form validation

13. **Contact Page** (`app/pages/ContactUS/page.tsx`)
    - Contact form
    - Contact information

14. **About Page** (`app/pages/AboutUs/page.tsx`)
    - Platform information
    - Team information
    - Platform values

15. **Admin/Moderation Dashboard** (`app/pages/Moderation/`)
    - Pending books for review
    - Approve/reject interface
    - User management
    - Statistics dashboard

### Key Components
1. **Header** (`app/components/header/`)
   - Navigation bar
   - User authentication display
   - Search bar
   - User menu

2. **Footer** (`app/components/footer/`)
   - Links
   - Contact info
   - Copyright

3. **BookBox** (`app/components/bookbox/`)
   - Reusable book card component
   - Shows book image, title, author, price
   - Quick action buttons

4. **BidBox** (`app/components/BidBox/`)
   - Bidding interface component
   - Current bid display
   - Bid input form

5. **AuctionTimer** (`app/components/AuctionTimer/`)
   - Real-time countdown timer
   - Status display (active/ended)

6. **ChatSpace** (`app/components/chatspace/`)
   - Chat interface
   - Message display
   - Message input

7. **ExchangeMatchCard** (`app/components/ExchangeMatchCard/`)
   - AI match display card
   - Match score visualization
   - Reason explanation
   - Action buttons

8. **ReviewModal** (`app/components/ReviewModal/`)
   - Modal for leaving reviews
   - Star rating input
   - Review text area

9. **SellerSidebar** (`app/components/SellerSidebar.tsx`)
   - Navigation for seller dashboard
   - Quick links to seller functions

10. **SellerStatus** (`app/components/sellerstatus/`)
    - Seller rating display
    - Review summary
    - Response metrics

11. **EscrowStatusBar** (`app/components/EscrowStatusBar/`)
    - Visual display of escrow status
    - Order payment status

12. **TrackingTimeline** (`app/components/TrackingTimeline/`)
    - Visual timeline of order tracking
    - Status steps

### Layout & Context
- **Layout** (`app/layout.tsx`)
  - Root layout
  - Header/Footer integration
  - Global style imports

- **Auth Context** (`app/context/authContext.tsx`)
  - Global authentication state
  - User session management
  - Provider wrapper

---

## External Integrations

### 1. Cloudinary (Image Management)
**Configuration:** `app/cloudinary-config/cloudinary-config.tsx`

**Features:**
- Cloud-based image hosting
- Image optimization and delivery
- Multiple format support
- Upload presets for books
- Secure URL generation

**Environment Variables:**
```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dipztwslj
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=bookimages
```

### 2. PayHere (Payment Gateway)
**Integration:** `app/api/payment/*`

**Features:**
- Secure payment processing
- Order creation and tracking
- Payment verification
- Webhook notifications
- Sandbox mode for testing

**Environment Variables:**
```
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_SECRET=your_payhere_secret
PAYHERE_SANDBOX=true
```

### 3. Google Generative AI (Gemini)
**Integration:** `app/api/ai/match/route.ts`

**Features:**
- AI-powered book exchange matching
- Natural language understanding
- Ranking and scoring
- Reason generation
- Multi-factor scoring support

**Use Case:** Exchange matching with explainability
- Takes user's wanted books
- Analyzes available exchange books
- Returns ranked matches with explanations

**Environment Variables:**
```
GEMINI_API_KEY=AIzaSyA1GfTtzj6b3zrUbMSJHtIdOnX8d2JYp2o
```

### 4. MongoDB Atlas (Database)
**Connection:** `app/lib/db/mongodb.ts`

**Features:**
- Cloud database hosting
- Automatic backups
- Scalability
- Built-in security

**Environment Variables:**
```
MONGODB_URI=mongodb+srv://dumindu123:dumindu123@bookhavencluster.lbntmtf.mongodb.net/
```

### 5. NextAuth.js (Authentication)
**Configuration:** `app/api/auth/[...nextauth]/route.ts`

**Features:**
- OAuth provider support
- JWT and session authentication
- MongoDB adapter
- Credential provider (email/password)
- Role-based session data

### 6. Socket.io (Real-Time Communication)
**Server:** `app/lib/socket/server.ts`

**Features:**
- Real-time messaging
- Event-driven architecture
- Room-based communication
- Automatic reconnection

---

## Project File Structure

```
bookbridge/
├── app/
│   ├── api/                          # API routes
│   │   ├── admin/                    # Admin endpoints
│   │   ├── ai/
│   │   │   ├── autofill/             # AI auto-fill feature
│   │   │   └── match/                # AI exchange matching
│   │   ├── auth/                     # Authentication routes
│   │   │   ├── [...nextauth]/        # NextAuth.js handler
│   │   │   └── signup/               # Registration endpoint
│   │   ├── bids/                     # Bidding system
│   │   ├── books/                    # Book management
│   │   ├── chat/                     # Chat endpoints
│   │   ├── orders/                   # Order management
│   │   ├── payment/                  # Payment processing
│   │   ├── reviews/                  # Review endpoints
│   │   ├── socket/                   # Socket.io integration
│   │   ├── upload/                   # File upload handling
│   │   ├── users/                    # User management
│   │   └── wishlist/                 # Wishlist endpoints
│   ├── components/                   # Reusable React components
│   │   ├── AuctionTimer/             # Countdown timer
│   │   ├── BidBox/                   # Bid interface
│   │   ├── EscrowStatusBar/          # Payment status display
│   │   ├── ExchangeMatchCard/        # Match display card
│   │   ├── ReviewModal/              # Review form modal
│   │   ├── SellerSidebar.tsx         # Sidebar navigation
│   │   ├── TrackingTimeline/         # Order tracking visual
│   │   ├── bookbox/                  # Book card component
│   │   ├── category/                 # Category component
│   │   ├── chatspace/                # Chat interface
│   │   ├── contactelement/           # Contact component
│   │   ├── footer/                   # Footer
│   │   ├── header/                   # Navigation header
│   │   ├── loadingscreen/            # Loading spinner
│   │   ├── review/                   # Review display
│   │   └── sellerstatus/             # Seller info display
│   ├── cloudinary-config/            # Cloudinary setup
│   ├── context/                      # React contexts
│   │   └── authContext.tsx           # Auth state management
│   ├── hooks/                        # Custom React hooks
│   │   └── useSocket.ts              # Socket.io hook
│   ├── lib/                          # Utility libraries
│   │   ├── auth.ts                   # Auth utilities
│   │   ├── db/
│   │   │   ├── mongodb.ts            # MongoDB connection
│   │   │   └── mongoose.ts           # Mongoose config
│   │   └── socket/
│   │       └── server.ts             # Socket.io server setup
│   ├── models/                       # Mongoose schemas
│   │   ├── Bid.ts                    # Bid model
│   │   ├── Book.ts                   # Book model
│   │   ├── Chat.ts                   # Chat model
│   │   ├── Message.ts                # Message model
│   │   ├── Order.ts                  # Order model
│   │   ├── Review.ts                 # Review model
│   │   ├── User.ts                   # User model
│   │   └── Wishlist.ts               # Wishlist model
│   ├── pages/                        # Page routes
│   │   ├── AboutUs/                  # About page
│   │   ├── BrowsePage/               # Browse/catalog
│   │   ├── ContactUS/                # Contact page
│   │   ├── LoginPages/               # Auth pages
│   │   ├── Moderation/               # Admin/moderator
│   │   ├── SellerDashboard/          # Seller dashboard
│   │   ├── chats/                    # Chat interface
│   │   ├── exchange/                 # Exchange feature
│   │   ├── orders/                   # Orders view
│   │   ├── seller/                   # Seller profile pages
│   │   ├── wishlist/                 # Wishlist page
│   │   └── [bid]/ProductPage/        # Product detail page
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # Home page
│   └── globals.css                   # Global styles
├── docs/                             # Documentation
│   └── exchange-ai-improvement-plan.md  # AI feature roadmap
├── public/                           # Static assets
│   ├── fonts/                        # Font files
│   └── *.html, *.css                 # Static pages/styles
├── scripts/                          # Utility scripts
│   └── seed.ts                       # Database seeding
├── types/                            # TypeScript type definitions
│   └── next-auth.d.ts                # NextAuth type extensions
├── .env.local                        # Environment variables (local)
├── next.config.ts                    # Next.js configuration
├── package.json                      # Dependencies & scripts
├── postcss.config.mjs                # PostCSS config
├── proxy.ts                          # Proxy configuration
├── server.ts                         # Custom server file
├── tsconfig.json                     # TypeScript config
├── migrate.js                        # Database migration
└── README.md                         # Project README
```

---

## Key Features & Implementation Details

### Feature: AI-Powered Book Exchange Matching

**Purpose:** Help users find compatible books to exchange using intelligent matching

**Implementation:**

1. **User Workflow:**
   - User navigates to Exchange page
   - Adds titles/authors of books they want to find
   - Marks own books as available for exchange
   - Clicks "Find AI Matches"

2. **Backend Process:**
   ```typescript
   // Pseudocode
   1. Fetch user's wantedBooks array
   2. Query MongoDB for books where:
      - isAvailableForExchange === true
      - moderationStatus === "approved"
      - userId !== currentUserId
   3. Format candidate books for Gemini
   4. Send prompt to Gemini API with candidates
   5. Parse JSON response with Zod validation
   6. Map results back to book objects
   7. Return matches with scores and reasons
   ```

3. **Gemini Prompt Strategy:**
   - Includes user wants
   - Includes all candidate books
   - Requests structured JSON with scores and reasons
   - Weights multiple factors (title match, category, reciprocal fit)

4. **Scoring Components:**
   - Lexical match: Term overlap between want list and book details
   - Semantic match: Conceptual relevance
   - Reciprocal fit: Does seller likely want user's books?
   - Quality signals: Seller ratings, response time

### Feature: Real-Time Bidding & Auctions

**Purpose:** Enable time-limited auctions with competitive bidding

**Implementation:**

1. **Auction Creation:**
   - Seller creates book listing with `isAuction: true`
   - Sets `auctionStartPrice` and `auctionEndTime`
   - Automatically starts accepting bids

2. **Bid Placement:**
   - Users browse and find auction books
   - Place bids > current bid
   - Bid stored in database with timestamp
   - Current bidder automatically updated
   - Higher bid invalidates previous bid

3. **Real-Time Updates via Socket.io:**
   - New bids broadcast to all viewers
   - Auction timer syncs across clients
   - Bid notifications sent to previous bidders

4. **Auction Completion:**
   - Automatic status update when time expires
   - Winner notification
   - Order creation for highest bidder

### Feature: Escrow Payment System

**Purpose:** Provide secure payment handling with dispute protection

**Implementation:**

1. **Payment Flow:**
   ```
   Customer Initiates → Payment Pending
        ↓
   Confirmation from PayHere → Payment Held
        ↓
   Delivery Confirmed → Released to Seller
        or Disputed → Under Review
   ```

2. **Integration with Orders:**
   - Order created with `escrowStatus: "pending"`
   - PayHere payment processed
   - Upon success, status → "held"
   - Seller notified to ship
   - Buyer confirms delivery → "release"
   - Seller receives payment

### Feature: Moderation System

**Purpose:** Ensure quality and safety of listings and users

**Implementation:**

1. **Content Moderation:**
   - All new book listings created with `moderationStatus: "pending"`
   - Moderators review in dashboard
   - Can approve (visible to all) or reject (hidden, user notified)

2. **User Moderation:**
   - User accounts can be suspended
   - Seller ratings and reviews can be flagged
   - Admin can assign/revoke moderator role

3. **Automated Checks:**
   - Word filtering for descriptions (extensible)
   - Duplicate listing detection
   - Suspicious activity alerts

---

## Development & Deployment

### Local Development Setup

**Prerequisites:**
- Node.js 18+
- npm or yarn
- MongoDB Atlas account
- Cloudinary account
- PayHere merchant account
- Google Cloud API key

**Installation:**
```bash
# Install dependencies
npm install

# Create .env.local file with required variables
cp .env.local.example .env.local

# Run database seeding (optional)
npm run seed

# Start development server
npm run dev

# Start Socket.io server (separate terminal)
npm run dev:socket
```

**Build & Production:**
```bash
# Build for production
npm run build

# Start production server
npm start

# Start Socket.io in production
npm run start:socket
```

### Testing & Validation

**Areas for Testing:**
- Authentication and authorization
- Bidding logic (bid validation, auto-update)
- Payment flow (PayHere integration)
- AI matching (Gemini responses, fallback handling)
- Chat and real-time features
- Search and filtering
- Moderation workflow

---

## Performance Considerations

### Optimizations Implemented
- Database indexing on frequently queried fields
- NextAuth session caching
- Component-level code splitting with dynamic imports
- Image optimization via Cloudinary
- Mongoose connection pooling

### Planned Optimizations
- Chat message pagination
- Exchange matching results caching (2-5 minute TTL)
- Bid result invalidation on relevant events
- Lazy loading for book images
- Search result caching

---

## Security Measures

### Implemented
- Password hashing with bcryptjs
- Session validation on protected routes
- Role-based access control
- Environment variable protection
- Input validation with Zod
- CORS configuration (if applicable)
- Secure payment webhook verification

### Recommendations for Production
- Enable HTTPS/TLS
- Rate limiting on sensitive endpoints
- SQL injection prevention (using Mongoose)
- XSS protection headers
- CSRF token validation
- Regular security audits
- Penetration testing

---

## Known Limitations & Future Enhancements

### Current Limitations
1. Single-server deployment (no horizontal scaling)
2. Basic AI matching without embedding vectors
3. Limited search capabilities (no advanced filters)
4. Manual dispute resolution (no automated system)
5. No image compression/optimization
6. No push notifications

### Planned Enhancements
1. **AI/ML Improvements:**
   - Semantic embeddings for better matching
   - User preference learning
   - Recommendation engine
   - Auto-categorization

2. **Scalability:**
   - Redis caching layer
   - Elasticsearch for search
   - Microservices architecture
   - Database sharding

3. **User Experience:**
   - Mobile app (React Native)
   - Advanced analytics for sellers
   - Notification system
   - Two-factor authentication
   - Social features (following, favorites)

4. **Business Features:**
   - Subscription tiers
   - Featured listings
   - Commission structure
   - Seller analytics API
   - Bulk upload tools

5. **Operational:**
   - Admin logging system
   - Backup and recovery procedures
   - CDN integration
   - Monitoring and alerting

---

## Conclusion

BookBridge is a comprehensive full-stack web application designed to revolutionize the used book marketplace. Combining modern technologies (Next.js, React, MongoDB, Gemini AI) with practical features (auctions, exchanges, real-time chat, secure payments), the platform provides a complete solution for book enthusiasts to buy, sell, and exchange books within their community.

The architecture is modular, scalable, and maintainable, with clear separation of concerns between frontend UI, backend APIs, and external services. The implementation demonstrates proficiency in full-stack development, from database design to real-time communication to AI integration.

Future enhancements will focus on improving the AI matching algorithm, scaling infrastructure, and expanding feature set based on user feedback and market demands.

---

## Appendix: Quick Reference

### Key Technologies at a Glance
| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19, Next.js 16 | UI and routing |
| Styling | Tailwind CSS 4 | Responsive design |
| Backend | Node.js, Next.js API | Server and APIs |
| Database | MongoDB, Mongoose | Data persistence |
| Real-Time | Socket.io | Live messaging and updates |
| Authentication | NextAuth.js | User auth and sessions |
| AI | Google Gemini | Exchange matching |
| Images | Cloudinary | Image storage and delivery |
| Payments | PayHere | Payment processing |
| Validation | Zod | Type-safe validation |

### Environment Variables Checklist
```
□ MONGODB_URI
□ NEXTAUTH_SECRET
□ NEXTAUTH_URL
□ NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
□ NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
□ GEMINI_API_KEY
□ PAYHERE_MERCHANT_ID
□ PAYHERE_SECRET
□ PAYHERE_SANDBOX
```

### Common Commands
```bash
npm run dev              # Development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run seed             # Seed database with sample data
npm run dev:socket       # Run Socket.io server
```

---

**Document Version:** 1.0  
**Last Updated:** 2024  
**Applicable to:** BookBridge v0.1.0 and above
