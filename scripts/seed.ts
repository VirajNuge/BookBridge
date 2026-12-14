/**
 * BookBridge – Sri Lanka Sample Data Seed Script
 * Run: npm run seed
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { readFileSync } from "fs";
import path from "path";

// ─── Load .env.local ──────────────────────────────────────────────────────────
try {
  const raw = readFileSync(path.join(process.cwd(), ".env.local"), "utf-8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
} catch {
  console.error("❌  Could not load .env.local");
  process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌  MONGODB_URI missing from .env.local");
  process.exit(1);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function oid() {
  return new mongoose.Types.ObjectId();
}
function imgs(seed: string): string[] {
  return [
    `https://picsum.photos/seed/${seed}A/400/600`,
    `https://picsum.photos/seed/${seed}B/400/600`,
  ];
}
function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

// ─── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  console.log("🔗  Connecting to MongoDB…");
  await mongoose.connect(MONGODB_URI!);
  const db = mongoose.connection.db!;
  const NOW = new Date();

  console.log("🗑   Clearing existing data…");
  for (const col of ["users", "books", "orders", "reviews", "bids", "wishlists"]) {
    await db.collection(col).deleteMany({});
  }

  const pw = await bcrypt.hash("Password123", 12);
  const adminPw = await bcrypt.hash("helloworld123", 12);

  // ── Pre-generate ObjectIds ────────────────────────────────────────────────
  const U = {
    admin: oid(), mod: oid(),
    kavindu: oid(), nimasha: oid(), dasun: oid(),
    sanduni: oid(), ishara: oid(), amaya: oid(),
    hasitha: oid(), malsha: oid(), dinesh: oid(),
    sithum: oid(), upeksha: oid(),
  };

  const B = {
    // Kavindu – CS/IT
    algo: oid(), cn: oid(), db: oid(), os: oid(), se: oid(),
    // Kavindu – Auctions
    cleancode: oid(), patterns: oid(), sicp: oid(),
    // Kavindu – Pending
    deeplearn: oid(),
    // Nimasha – Literature
    village: oid(), reef: oid(), anils: oid(), running: oid(), orwell: oid(), achebe: oid(),
    // Dasun – Management
    mgmt: oid(), strat: oid(), mktg: oid(), finmgmt: oid(), bizcomm: oid(), acct: oid(),
    // Dasun – Pending
    microeco: oid(),
    // Sanduni – Medicine
    grays: oid(), pharm: oid(), clinical: oid(), harrison: oid(), robbins: oid(),
    // Sanduni – Auction
    grays_full: oid(),
    // Ishara – Engineering
    statics: oid(), circuits: oid(), thermo: oid(), calculus: oid(), engmath: oid(),
    // Ishara – Pending
    organic: oid(),
    // Amaya – Fiction / Self-help
    alchemist: oid(), richdad: oid(), atomic: oid(), sapiens: oid(), kite: oid(),
  };

  // ── USERS (13) ────────────────────────────────────────────────────────────
  console.log("👥  Seeding 13 users…");
  await db.collection("users").insertMany([
    {
      _id: U.admin, email: "admin@bookhaven.lk", password: pw,
      fname: "Admin", lname: "BookBridge", username: "admin",
      contact: "0112345678", location: "Colombo",
      aboutme: "BookBridge platform administrator.",
      profilepicture: "", status: "active", moderationStatus: "approved",
      joindate: new Date("2024-01-01"), role: "admin", wantedBooks: [],
      createdAt: new Date("2024-01-01"), updatedAt: NOW,
    },
    {
      _id: oid(), email: "dumindu@bookhaven.lk", password: adminPw,
      fname: "Dumindu", lname: "BookBridge", username: "dumindu",
      contact: "0112345680", location: "Colombo",
      aboutme: "BookBridge platform administrator.",
      profilepicture: "", status: "active", moderationStatus: "approved",
      joindate: new Date("2024-01-10"), role: "admin", wantedBooks: [],
      createdAt: new Date("2024-01-10"), updatedAt: NOW,
    },
    {
      _id: U.mod, email: "moderator@bookhaven.lk", password: pw,
      fname: "Moderator", lname: "BookBridge", username: "moderator",
      contact: "0112345679", location: "Colombo",
      aboutme: "BookBridge content moderator.",
      profilepicture: "", status: "active", moderationStatus: "approved",
      joindate: new Date("2024-01-15"), role: "moderator", wantedBooks: [],
      createdAt: new Date("2024-01-15"), updatedAt: NOW,
    },
    {
      _id: U.kavindu, email: "kavindu.perera@gmail.com", password: pw,
      fname: "Kavindu", lname: "Perera", username: "kavindu_perera",
      contact: "0771234561", location: "Colombo 6",
      aboutme: "IT undergraduate at University of Moratuwa. Selling used CS and engineering textbooks at affordable prices for fellow students.",
      profilepicture: "https://picsum.photos/seed/kavindu/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-02-10"), role: "user",
      wantedBooks: ["Machine Learning", "Deep Learning", "Computer Vision"],
      createdAt: new Date("2024-02-10"), updatedAt: NOW,
    },
    {
      _id: U.nimasha, email: "nimasha.fernando@gmail.com", password: pw,
      fname: "Nimasha", lname: "Fernando", username: "nimasha_fernando",
      contact: "0712345672", location: "Kandy",
      aboutme: "Arts graduate from University of Peradeniya. Passionate about Sri Lankan and world literature. All books are well-maintained.",
      profilepicture: "https://picsum.photos/seed/nimasha/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-03-05"), role: "user",
      wantedBooks: ["Sinhala Literature", "Contemporary Poetry"],
      createdAt: new Date("2024-03-05"), updatedAt: NOW,
    },
    {
      _id: U.dasun, email: "dasun.rajapaksa@gmail.com", password: pw,
      fname: "Dasun", lname: "Rajapaksa", username: "dasun_rajapaksa",
      contact: "0751234563", location: "Galle",
      aboutme: "MBA student at University of Sri Jayewardenepura. Selling management, accounting, and business communication textbooks.",
      profilepicture: "https://picsum.photos/seed/dasun/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-02-20"), role: "user",
      wantedBooks: ["Corporate Finance", "Investment Analysis"],
      createdAt: new Date("2024-02-20"), updatedAt: NOW,
    },
    {
      _id: U.sanduni, email: "sanduni.wickramasinghe@gmail.com", password: pw,
      fname: "Sanduni", lname: "Wickramasinghe", username: "sanduni_wick",
      contact: "0762345674", location: "Nugegoda",
      aboutme: "Final year medical student at Faculty of Medicine, University of Colombo. Selling medical textbooks from 2nd and 3rd year MBBS.",
      profilepicture: "https://picsum.photos/seed/sanduni/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-04-01"), role: "user",
      wantedBooks: ["Paediatrics", "Obstetrics and Gynaecology"],
      createdAt: new Date("2024-04-01"), updatedAt: NOW,
    },
    {
      _id: U.ishara, email: "ishara.bandara@gmail.com", password: pw,
      fname: "Ishara", lname: "Bandara", username: "ishara_bandara",
      contact: "0783456785", location: "Peradeniya",
      aboutme: "Civil engineering student at University of Peradeniya. Selling engineering, physics, and mathematics textbooks. Fast delivery within the Kandy area.",
      profilepicture: "https://picsum.photos/seed/ishara/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-03-15"), role: "user",
      wantedBooks: ["Geotechnical Engineering", "Structural Analysis"],
      createdAt: new Date("2024-03-15"), updatedAt: NOW,
    },
    {
      _id: U.amaya, email: "amaya.dissanayake@gmail.com", password: pw,
      fname: "Amaya", lname: "Dissanayake", username: "amaya_dissa",
      contact: "0714567896", location: "Colombo 7",
      aboutme: "Avid reader and book enthusiast. Selling novels, self-help, and personal development books — all in excellent condition.",
      profilepicture: "https://picsum.photos/seed/amaya/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-05-01"), role: "user",
      wantedBooks: ["Philosophy", "Mindfulness", "Stoicism"],
      createdAt: new Date("2024-05-01"), updatedAt: NOW,
    },
    {
      _id: U.hasitha, email: "hasitha.kumara@gmail.com", password: pw,
      fname: "Hasitha", lname: "Kumara", username: "hasitha_k",
      contact: "0701234507", location: "Colombo 3",
      aboutme: "Engineering student at University of Moratuwa. Looking for affordable textbooks.",
      profilepicture: "https://picsum.photos/seed/hasitha/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-04-10"), role: "user",
      wantedBooks: ["Data Structures", "Algorithms", "Linear Algebra"],
      createdAt: new Date("2024-04-10"), updatedAt: NOW,
    },
    {
      _id: U.malsha, email: "malsha.rathnayake@gmail.com", password: pw,
      fname: "Malsha", lname: "Rathnayake", username: "malsha_r",
      contact: "0712356708", location: "Kandy",
      aboutme: "Commerce student at University of Kelaniya. Interested in management and marketing books.",
      profilepicture: "https://picsum.photos/seed/malsha/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-04-15"), role: "user",
      wantedBooks: ["Marketing", "Human Resource Management"],
      createdAt: new Date("2024-04-15"), updatedAt: NOW,
    },
    {
      _id: U.dinesh, email: "dinesh.madusanka@gmail.com", password: pw,
      fname: "Dinesh", lname: "Madusanka", username: "dinesh_m",
      contact: "0723456709", location: "Galle",
      aboutme: "Law student at University of Colombo Faculty of Law. Looking for affordable law and social science books.",
      profilepicture: "https://picsum.photos/seed/dinesh/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-05-05"), role: "user",
      wantedBooks: ["Constitutional Law", "Criminal Law", "Jurisprudence"],
      createdAt: new Date("2024-05-05"), updatedAt: NOW,
    },
    {
      _id: U.sithum, email: "sithum.lakshan@gmail.com", password: pw,
      fname: "Sithum", lname: "Lakshan", username: "sithum_l",
      contact: "0734567810", location: "Moratuwa",
      aboutme: "Computer science undergraduate at University of Moratuwa. Loves programming books.",
      profilepicture: "https://picsum.photos/seed/sithum/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-05-20"), role: "user",
      wantedBooks: ["Artificial Intelligence", "Web Development", "Cloud Computing"],
      createdAt: new Date("2024-05-20"), updatedAt: NOW,
    },
    {
      _id: U.upeksha, email: "upeksha.silva@gmail.com", password: pw,
      fname: "Upeksha", lname: "Silva", username: "upeksha_s",
      contact: "0745678911", location: "Negombo",
      aboutme: "Nursing student at North Colombo Teaching Hospital. Looking for affordable medical and nursing textbooks.",
      profilepicture: "https://picsum.photos/seed/upeksha/150/150",
      status: "active", moderationStatus: "approved",
      joindate: new Date("2024-06-01"), role: "user",
      wantedBooks: ["Anatomy", "Physiology", "Clinical Nursing"],
      createdAt: new Date("2024-06-01"), updatedAt: NOW,
    },
  ]);

  // ── BOOKS (39) ────────────────────────────────────────────────────────────
  console.log("📚  Seeding 39 books…");
  await db.collection("books").insertMany([

    // ── Kavindu – CS / IT (5 regular approved) ──────────────────────────────
    {
      _id: B.algo, userId: U.kavindu,
      book: "Introduction to Algorithms", author: "Thomas H. Cormen",
      description: "The classic CLRS algorithms textbook, 3rd edition. Covers sorting, data structures, graph algorithms, and dynamic programming in detail. Used for one semester — no missing pages, minimal highlighting in early chapters only. Essential for any CS or IT student in Sri Lanka.",
      condition: "Good", daysUsed: 180, price: 1800,
      tags: ["algorithms", "computer science", "data structures", "programming"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780262033848",
      publisher: "MIT Press", publishdate: "2009", pagescount: 1292, binding: "Hardcover",
      uploadedImages: imgs("algo"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Deep Learning", "Machine Learning"],
      createdAt: daysAgo(90), updatedAt: daysAgo(90),
    },
    {
      _id: B.cn, userId: U.kavindu,
      book: "Computer Networks: A Top-Down Approach", author: "James F. Kurose",
      description: "7th edition. Covers all layers of networking from application to physical with real-world examples. Clean copy with tidy notes on TCP/IP chapters only. Used for CN3030 at UoM.",
      condition: "Good", daysUsed: 120, price: 1500,
      tags: ["networking", "computer science", "TCP/IP", "protocols"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780133594140",
      publisher: "Pearson", publishdate: "2016", pagescount: 864, binding: "Paperback",
      uploadedImages: imgs("cn"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(85), updatedAt: daysAgo(85),
    },
    {
      _id: B.db, userId: U.kavindu,
      book: "Database System Concepts", author: "Abraham Silberschatz",
      description: "6th edition. Comprehensive coverage of relational databases, SQL, ER diagrams, transaction management, and NoSQL. Some pencil notes on normalisation chapters — otherwise in great shape.",
      condition: "Fair", daysUsed: 200, price: 1200,
      tags: ["database", "SQL", "computer science", "MySQL"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780073523323",
      publisher: "McGraw-Hill", publishdate: "2010", pagescount: 1376, binding: "Hardcover",
      uploadedImages: imgs("db"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Data Mining", "Big Data Analytics"],
      createdAt: daysAgo(75), updatedAt: daysAgo(75),
    },
    {
      _id: B.os, userId: U.kavindu,
      book: "Operating System Concepts", author: "Abraham Silberschatz",
      description: "9th edition (the Dinosaur Book). Covers processes, threads, memory management, file systems, and I/O. Very clean copy — used for one module only. Notes in margins on process scheduling chapters only.",
      condition: "Good", daysUsed: 90, price: 1400,
      tags: ["operating systems", "computer science", "Linux", "processes"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9781118063330",
      publisher: "Wiley", publishdate: "2012", pagescount: 976, binding: "Hardcover",
      uploadedImages: imgs("os"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(70), updatedAt: daysAgo(70),
    },
    {
      _id: B.se, userId: U.kavindu,
      book: "Software Engineering", author: "Ian Sommerville",
      description: "10th edition. Agile methods, software design, testing, and project management. Like new condition — barely used. Perfect for SE3070 at UoM or equivalent modules at any Sri Lankan university.",
      condition: "Like New", daysUsed: 30, price: 2000,
      tags: ["software engineering", "agile", "design patterns", "testing"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780133943030",
      publisher: "Pearson", publishdate: "2015", pagescount: 816, binding: "Paperback",
      uploadedImages: imgs("se"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["System Design", "Cloud Architecture"],
      createdAt: daysAgo(60), updatedAt: daysAgo(60),
    },

    // ── Kavindu – Auction books (3) ───────────────────────────────────────────
    {
      _id: B.cleancode, userId: U.kavindu,
      book: "Clean Code: A Handbook of Agile Software Craftsmanship", author: "Robert C. Martin",
      description: "Classic programming book on writing clean, maintainable code. Chapters on naming, functions, comments, and refactoring. Minor wear on cover — excellent inside. Rare find in Sri Lanka, must go!",
      condition: "Good", daysUsed: 150, price: 900,
      tags: ["programming", "software engineering", "best practices", "agile"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780132350884",
      publisher: "Prentice Hall", publishdate: "2008", pagescount: 464, binding: "Paperback",
      uploadedImages: imgs("cleancode"), moderationStatus: "approved",
      isAuction: true, auctionStartPrice: 800, auctionEndTime: daysFromNow(3),
      currentBid: 1050, currentBidder: U.hasitha, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(10), updatedAt: daysAgo(1),
    },
    {
      _id: B.patterns, userId: U.kavindu,
      book: "Design Patterns: Elements of Reusable Object-Oriented Software", author: "Erich Gamma",
      description: "The Gang of Four classic! 23 essential design patterns with full examples. Good condition with light highlighting on Singleton and Observer chapters only. Indispensable reference for any developer.",
      condition: "Good", daysUsed: 200, price: 1400,
      tags: ["design patterns", "object-oriented", "software engineering", "OOP"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780201633610",
      publisher: "Addison-Wesley", publishdate: "1994", pagescount: 395, binding: "Hardcover",
      uploadedImages: imgs("patterns"), moderationStatus: "approved",
      isAuction: true, auctionStartPrice: 1200, auctionEndTime: daysFromNow(5),
      currentBid: 1350, currentBidder: U.sithum, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(8), updatedAt: daysAgo(2),
    },
    {
      _id: B.sicp, userId: U.kavindu,
      book: "Structure and Interpretation of Computer Programs", author: "Harold Abelson",
      description: "2nd edition — the legendary MIT SICP textbook. Covers functional programming, abstraction, recursion, and interpreters using Scheme. A collector's item for any serious programmer. Good condition with cover wear.",
      condition: "Good", daysUsed: 300, price: 1600,
      tags: ["functional programming", "computer science", "MIT", "Scheme"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780262510875",
      publisher: "MIT Press", publishdate: "1996", pagescount: 657, binding: "Hardcover",
      uploadedImages: imgs("sicp"), moderationStatus: "approved",
      isAuction: true, auctionStartPrice: 1400, auctionEndTime: daysFromNow(7),
      currentBid: 1850, currentBidder: U.sithum, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(6), updatedAt: daysAgo(1),
    },

    // ── Kavindu – Pending (1) ─────────────────────────────────────────────────
    {
      _id: B.deeplearn, userId: U.kavindu,
      book: "Deep Learning", author: "Ian Goodfellow",
      description: "The foundational deep learning textbook by Goodfellow, Bengio, and Courville. Covers neural networks, backpropagation, CNNs, RNNs, and generative models. Lightly used — very good condition.",
      condition: "Good", daysUsed: 60, price: 2500,
      tags: ["deep learning", "AI", "machine learning", "neural networks"],
      location: "Colombo 6", category: "Computer Science", isbnnumber: "9780262035613",
      publisher: "MIT Press", publishdate: "2016", pagescount: 800, binding: "Hardcover",
      uploadedImages: imgs("deeplearn"), moderationStatus: "pending",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(2), updatedAt: daysAgo(2),
    },

    // ── Nimasha – Literature (6 approved) ─────────────────────────────────────
    {
      _id: B.village, userId: U.nimasha,
      book: "The Village in the Jungle", author: "Leonard Woolf",
      description: "Leonard Woolf's masterpiece set in a remote Sri Lankan village during British colonial times. A poignant story of Silindu and his family struggling against nature and social forces. Essential reading for Sri Lankan literature courses. Good condition — slight yellowing on pages as expected for this vintage title.",
      condition: "Good", daysUsed: 365, price: 450,
      tags: ["Sri Lankan literature", "colonial fiction", "classic", "Sinhala"],
      location: "Kandy", category: "Literature", isbnnumber: "9780197220078",
      publisher: "Oxford University Press", publishdate: "1913", pagescount: 255, binding: "Paperback",
      uploadedImages: imgs("village"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Gamperaliya", "Kaliyugaya"],
      createdAt: daysAgo(100), updatedAt: daysAgo(100),
    },
    {
      _id: B.reef, userId: U.nimasha,
      book: "Reef", author: "Romesh Gunesekera",
      description: "Booker Prize shortlisted novel by Sri Lanka's own Romesh Gunesekera. A beautifully written story about a servant boy and his master in 1960s Sri Lanka as the country's politics deteriorate. Like new condition — read once.",
      condition: "Like New", daysUsed: 14, price: 550,
      tags: ["Sri Lankan literature", "Booker Prize", "fiction", "Romesh Gunesekera"],
      location: "Kandy", category: "Literature", isbnnumber: "9781566632249",
      publisher: "Granta Books", publishdate: "1994", pagescount: 190, binding: "Paperback",
      uploadedImages: imgs("reef"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(55), updatedAt: daysAgo(55),
    },
    {
      _id: B.anils, userId: U.nimasha,
      book: "Anil's Ghost", author: "Michael Ondaatje",
      description: "Ondaatje's haunting novel set during Sri Lanka's civil war. A forensic anthropologist uncovers evidence of government killings. Powerful and beautifully written. Good condition — one small bookmark crease on cover only.",
      condition: "Good", daysUsed: 90, price: 500,
      tags: ["Sri Lankan literature", "civil war", "fiction", "Michael Ondaatje"],
      location: "Kandy", category: "Literature", isbnnumber: "9780679450672",
      publisher: "Knopf", publishdate: "2000", pagescount: 307, binding: "Paperback",
      uploadedImages: imgs("anils"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["The English Patient"],
      createdAt: daysAgo(80), updatedAt: daysAgo(80),
    },
    {
      _id: B.running, userId: U.nimasha,
      book: "Running in the Family", author: "Michael Ondaatje",
      description: "Ondaatje's lyrical memoir about his return to Sri Lanka in the 1970s to trace his Burgher family history. A mix of fact and fiction exploring Sri Lankan identity. Fair condition — some pages dog-eared.",
      condition: "Fair", daysUsed: 180, price: 400,
      tags: ["memoir", "Sri Lanka", "Burgher", "Michael Ondaatje"],
      location: "Kandy", category: "Literature", isbnnumber: "9780307743947",
      publisher: "Vintage", publishdate: "1982", pagescount: 208, binding: "Paperback",
      uploadedImages: imgs("running"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(95), updatedAt: daysAgo(95),
    },
    {
      _id: B.orwell, userId: U.nimasha,
      book: "1984", author: "George Orwell",
      description: "Orwell's dystopian classic. Very clean copy — no highlighting or writing inside. Great for English Literature modules at Sri Lankan universities. A must-read for anyone studying political thought.",
      condition: "Good", daysUsed: 60, price: 600,
      tags: ["dystopia", "classic", "political fiction", "George Orwell"],
      location: "Kandy", category: "Literature", isbnnumber: "9780451524935",
      publisher: "Signet Classics", publishdate: "1961", pagescount: 328, binding: "Paperback",
      uploadedImages: imgs("orwell"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Animal Farm", "Brave New World"],
      createdAt: daysAgo(50), updatedAt: daysAgo(50),
    },
    {
      _id: B.achebe, userId: U.nimasha,
      book: "Things Fall Apart", author: "Chinua Achebe",
      description: "Achebe's landmark novel about pre-colonial Africa and the impact of European colonialism — widely studied in Sri Lankan universities. Like new condition — purchased but not required for course after all.",
      condition: "Like New", daysUsed: 5, price: 480,
      tags: ["post-colonial", "African literature", "classic fiction", "Achebe"],
      location: "Kandy", category: "Literature", isbnnumber: "9780385474542",
      publisher: "Anchor Books", publishdate: "1994", pagescount: 224, binding: "Paperback",
      uploadedImages: imgs("achebe"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(40), updatedAt: daysAgo(40),
    },

    // ── Dasun – Management / Business (6 approved) ────────────────────────────
    {
      _id: B.mgmt, userId: U.dasun,
      book: "Principles of Management", author: "Stephen P. Robbins",
      description: "14th edition. Covers all management functions: planning, organising, leading, and controlling. Used for BUS2010 at University of Ruhuna. Good condition with some yellow highlighting on key concepts only.",
      condition: "Good", daysUsed: 240, price: 1600,
      tags: ["management", "business", "MBA", "leadership"],
      location: "Galle", category: "Management", isbnnumber: "9780132391955",
      publisher: "Pearson", publishdate: "2011", pagescount: 720, binding: "Paperback",
      uploadedImages: imgs("mgmt"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Strategic HRM", "Organisational Behaviour"],
      createdAt: daysAgo(88), updatedAt: daysAgo(88),
    },
    {
      _id: B.strat, userId: U.dasun,
      book: "Strategic Management: Concepts and Cases", author: "Fred R. David",
      description: "15th edition. Covers SWOT analysis, competitive strategy, and strategy implementation. Used for MBA module at USJP. Minor pencil notes — easily erasable.",
      condition: "Fair", daysUsed: 300, price: 1400,
      tags: ["strategic management", "MBA", "business strategy", "SWOT"],
      location: "Galle", category: "Management", isbnnumber: "9780132153225",
      publisher: "Pearson", publishdate: "2012", pagescount: 832, binding: "Paperback",
      uploadedImages: imgs("strat"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(75), updatedAt: daysAgo(75),
    },
    {
      _id: B.mktg, userId: U.dasun,
      book: "Marketing Management", author: "Philip Kotler",
      description: "14th edition by Philip Kotler and Kevin Lane Keller. The bible of marketing management. Covers consumer behaviour, brand management, pricing, distribution, and digital marketing. Good condition with bookmarks.",
      condition: "Good", daysUsed: 180, price: 1800,
      tags: ["marketing", "brand management", "Kotler", "MBA"],
      location: "Galle", category: "Management", isbnnumber: "9780132102926",
      publisher: "Prentice Hall", publishdate: "2011", pagescount: 816, binding: "Hardcover",
      uploadedImages: imgs("mktg"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Digital Marketing", "Consumer Psychology"],
      createdAt: daysAgo(65), updatedAt: daysAgo(65),
    },
    {
      _id: B.finmgmt, userId: U.dasun,
      book: "Financial Management: Theory and Practice", author: "Eugene F. Brigham",
      description: "14th edition. Covers time value of money, capital budgeting, risk analysis, dividend policy, and working capital management. Very good condition — used for one semester only.",
      condition: "Good", daysUsed: 120, price: 2000,
      tags: ["finance", "financial management", "accounting", "MBA"],
      location: "Galle", category: "Management", isbnnumber: "9781111972202",
      publisher: "Cengage Learning", publishdate: "2012", pagescount: 1152, binding: "Hardcover",
      uploadedImages: imgs("finmgmt"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(55), updatedAt: daysAgo(55),
    },
    {
      _id: B.bizcomm, userId: U.dasun,
      book: "Business Communication Today", author: "Courtland L. Bovee",
      description: "13th edition. Written and oral business communication, presentations, and reports. Some pages have sticky note tabs. Overall in good shape.",
      condition: "Good", daysUsed: 150, price: 1000,
      tags: ["business communication", "writing", "MBA", "professional skills"],
      location: "Galle", category: "Management", isbnnumber: "9780133772814",
      publisher: "Pearson", publishdate: "2015", pagescount: 576, binding: "Paperback",
      uploadedImages: imgs("bizcomm"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(45), updatedAt: daysAgo(45),
    },
    {
      _id: B.acct, userId: U.dasun,
      book: "Accounting Principles", author: "Jerry J. Weygandt",
      description: "12th edition. Comprehensive financial and managerial accounting textbook. Widely used in Sri Lankan accounting and business programmes. Fair condition — pages slightly yellowed, all content intact.",
      condition: "Fair", daysUsed: 365, price: 1300,
      tags: ["accounting", "financial accounting", "ACCA", "business"],
      location: "Galle", category: "Management", isbnnumber: "9781118875056",
      publisher: "Wiley", publishdate: "2015", pagescount: 1200, binding: "Paperback",
      uploadedImages: imgs("acct"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["ACCA P1", "ACCA P2"],
      createdAt: daysAgo(100), updatedAt: daysAgo(100),
    },

    // ── Dasun – Pending (1) ───────────────────────────────────────────────────
    {
      _id: B.microeco, userId: U.dasun,
      book: "Microeconomics", author: "Robert S. Pindyck",
      description: "8th edition by Pindyck and Rubinfeld. Covers supply and demand, consumer theory, production, market structures, and game theory. Good condition — used for ECO2020 at University of Ruhuna.",
      condition: "Fair", daysUsed: 240, price: 1500,
      tags: ["economics", "microeconomics", "business", "university"],
      location: "Galle", category: "Management", isbnnumber: "9780133041492",
      publisher: "Pearson", publishdate: "2012", pagescount: 768, binding: "Paperback",
      uploadedImages: imgs("microeco"), moderationStatus: "pending",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(1), updatedAt: daysAgo(1),
    },

    // ── Sanduni – Medicine (5 approved) ───────────────────────────────────────
    {
      _id: B.grays, userId: U.sanduni,
      book: "Gray's Anatomy for Students", author: "Richard L. Drake",
      description: "3rd edition. The essential anatomy textbook for MBBS students in Sri Lanka. Covers all body systems with high-quality anatomical illustrations. Used during 1st and 2nd year MBBS at Faculty of Medicine, Colombo. Some underlining in limb anatomy chapters — otherwise great condition.",
      condition: "Good", daysUsed: 360, price: 4500,
      tags: ["anatomy", "MBBS", "medicine", "medical"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780702051319",
      publisher: "Churchill Livingstone", publishdate: "2014", pagescount: 1152, binding: "Paperback",
      uploadedImages: imgs("grays"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Netter's Atlas of Human Anatomy"],
      createdAt: daysAgo(110), updatedAt: daysAgo(110),
    },
    {
      _id: B.pharm, userId: U.sanduni,
      book: "Rang and Dale's Pharmacology", author: "Humphrey P. Rang",
      description: "8th edition. Comprehensive pharmacology textbook covering drug mechanisms, clinical applications, and drug classes. Well-maintained with clear notes on autonomic nervous system drugs. Ideal for 3rd year MBBS students.",
      condition: "Good", daysUsed: 240, price: 3500,
      tags: ["pharmacology", "MBBS", "medicine", "drugs"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780702053627",
      publisher: "Churchill Livingstone", publishdate: "2015", pagescount: 760, binding: "Paperback",
      uploadedImages: imgs("pharm"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(95), updatedAt: daysAgo(95),
    },
    {
      _id: B.clinical, userId: U.sanduni,
      book: "Kumar and Clark's Clinical Medicine", author: "Parveen Kumar",
      description: "9th edition. The go-to clinical medicine reference for MBBS students and junior doctors in Sri Lanka. Comprehensive coverage of all medical specialties. Very good condition — mostly used for reference, not heavy study use.",
      condition: "Good", daysUsed: 180, price: 3800,
      tags: ["clinical medicine", "MBBS", "internal medicine", "diagnosis"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780702066757",
      publisher: "Elsevier", publishdate: "2017", pagescount: 1440, binding: "Paperback",
      uploadedImages: imgs("clinical"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(70), updatedAt: daysAgo(70),
    },
    {
      _id: B.harrison, userId: U.sanduni,
      book: "Harrison's Principles of Internal Medicine", author: "Dennis L. Kasper",
      description: "19th edition, two-volume set. Harrison's is the definitive medical reference used by doctors and medical students worldwide. Excellent condition — minimal use. Both volumes included. Ideal for final year MBBS and postgraduate studies.",
      condition: "Good", daysUsed: 120, price: 5500,
      tags: ["internal medicine", "MBBS", "Harrison", "medical reference"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780071802154",
      publisher: "McGraw-Hill", publishdate: "2015", pagescount: 3983, binding: "Hardcover",
      uploadedImages: imgs("harrison"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(60), updatedAt: daysAgo(60),
    },
    {
      _id: B.robbins, userId: U.sanduni,
      book: "Robbins Basic Pathology", author: "Vinay Kumar",
      description: "10th edition. Essential pathology textbook for MBBS 2nd and 3rd year students. Covers all major organ system diseases with pathogenesis and clinical correlation. Some highlighting in cardiovascular and respiratory chapters.",
      condition: "Good", daysUsed: 200, price: 3200,
      tags: ["pathology", "MBBS", "medicine", "disease"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780323353175",
      publisher: "Elsevier", publishdate: "2017", pagescount: 950, binding: "Paperback",
      uploadedImages: imgs("robbins"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Robbins and Cotran Pathologic Basis of Disease"],
      createdAt: daysAgo(50), updatedAt: daysAgo(50),
    },

    // ── Sanduni – Auction (1) ─────────────────────────────────────────────────
    {
      _id: B.grays_full, userId: U.sanduni,
      book: "Gray's Anatomy: The Anatomical Basis of Clinical Practice", author: "Susan Standring",
      description: "41st edition — the full professional edition of Gray's Anatomy, not the student version. Rare in Sri Lanka and extremely expensive when new. Excellent condition with minimal use. Must-have for serious anatomy study or clinical practice. Starting bid at just LKR 5,000!",
      condition: "Like New", daysUsed: 30, price: 8500,
      tags: ["anatomy", "Gray's Anatomy", "MBBS", "professional medical reference"],
      location: "Nugegoda", category: "Medicine", isbnnumber: "9780702052309",
      publisher: "Churchill Livingstone", publishdate: "2016", pagescount: 1584, binding: "Hardcover",
      uploadedImages: imgs("grays_full"), moderationStatus: "approved",
      isAuction: true, auctionStartPrice: 5000, auctionEndTime: daysFromNow(2),
      currentBid: 5800, currentBidder: U.upeksha, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(7), updatedAt: daysAgo(1),
    },

    // ── Ishara – Engineering (5 approved) ─────────────────────────────────────
    {
      _id: B.statics, userId: U.ishara,
      book: "Engineering Mechanics: Statics", author: "R.C. Hibbeler",
      description: "14th edition. Used for CE1010 at University of Peradeniya. Covers statics, equilibrium, structural analysis, friction, and moments of inertia. Some pencil workings in later problem sets — clean overall.",
      condition: "Good", daysUsed: 180, price: 2200,
      tags: ["engineering", "statics", "mechanics", "civil engineering"],
      location: "Peradeniya", category: "Engineering", isbnnumber: "9780133918922",
      publisher: "Pearson", publishdate: "2016", pagescount: 672, binding: "Hardcover",
      uploadedImages: imgs("statics"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Engineering Mechanics: Dynamics"],
      createdAt: daysAgo(85), updatedAt: daysAgo(85),
    },
    {
      _id: B.circuits, userId: U.ishara,
      book: "Fundamentals of Electric Circuits", author: "Charles K. Alexander",
      description: "6th edition by Alexander and Sadiku. Comprehensive coverage of circuit analysis, AC/DC circuits, Thevenin's theorem, and frequency response. Like new condition — purchased but the course switched to a different textbook.",
      condition: "Like New", daysUsed: 10, price: 2800,
      tags: ["electrical engineering", "circuits", "electronics", "EE"],
      location: "Peradeniya", category: "Engineering", isbnnumber: "9780078028229",
      publisher: "McGraw-Hill", publishdate: "2016", pagescount: 976, binding: "Hardcover",
      uploadedImages: imgs("circuits"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(60), updatedAt: daysAgo(60),
    },
    {
      _id: B.thermo, userId: U.ishara,
      book: "Thermodynamics: An Engineering Approach", author: "Yunus A. Cengel",
      description: "8th edition. Covers thermodynamic laws, cycles, and applications. Used for ME2020 at Peradeniya. Fair condition — well-studied with notes on steam tables and Carnot cycle problems.",
      condition: "Fair", daysUsed: 240, price: 2000,
      tags: ["thermodynamics", "engineering", "heat transfer", "mechanical engineering"],
      location: "Peradeniya", category: "Engineering", isbnnumber: "9780073398174",
      publisher: "McGraw-Hill", publishdate: "2014", pagescount: 1024, binding: "Hardcover",
      uploadedImages: imgs("thermo"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Fluid Mechanics", "Heat Transfer"],
      createdAt: daysAgo(92), updatedAt: daysAgo(92),
    },
    {
      _id: B.calculus, userId: U.ishara,
      book: "Calculus: Early Transcendentals", author: "James Stewart",
      description: "8th edition. Comprehensive calculus textbook covering limits, derivatives, integrals, sequences, series, and multivariable calculus. Good condition with sticky note bookmarks on key theorems. Essential for first and second year engineering students across all Sri Lankan universities.",
      condition: "Good", daysUsed: 180, price: 1800,
      tags: ["calculus", "mathematics", "engineering", "university"],
      location: "Peradeniya", category: "Engineering", isbnnumber: "9781285741550",
      publisher: "Cengage", publishdate: "2015", pagescount: 1368, binding: "Hardcover",
      uploadedImages: imgs("calculus"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(70), updatedAt: daysAgo(70),
    },
    {
      _id: B.engmath, userId: U.ishara,
      book: "Engineering Mathematics", author: "K.A. Stroud",
      description: "7th edition. The best self-study engineering mathematics book. Covers algebra, trigonometry, complex numbers, matrices, differential equations, and Laplace transforms with fully worked examples. Good condition — spine slightly worn from heavy use.",
      condition: "Good", daysUsed: 270, price: 1600,
      tags: ["engineering mathematics", "calculus", "differential equations", "Laplace"],
      location: "Peradeniya", category: "Engineering", isbnnumber: "9780230275485",
      publisher: "Palgrave Macmillan", publishdate: "2013", pagescount: 1184, binding: "Paperback",
      uploadedImages: imgs("engmath"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Advanced Engineering Mathematics"],
      createdAt: daysAgo(78), updatedAt: daysAgo(78),
    },

    // ── Ishara – Pending (1) ──────────────────────────────────────────────────
    {
      _id: B.organic, userId: U.ishara,
      book: "Organic Chemistry", author: "John E. McMurry",
      description: "9th edition. Covers nomenclature, reactions, mechanisms, and spectroscopy for science and engineering students. Some pencil notes in early chapters — erased cleanly.",
      condition: "Good", daysUsed: 200, price: 2200,
      tags: ["chemistry", "organic chemistry", "science", "university"],
      location: "Peradeniya", category: "Science", isbnnumber: "9781305080485",
      publisher: "Cengage", publishdate: "2015", pagescount: 1280, binding: "Hardcover",
      uploadedImages: imgs("organic"), moderationStatus: "pending",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(1), updatedAt: daysAgo(1),
    },

    // ── Amaya – Fiction / Self-help (5 approved) ──────────────────────────────
    {
      _id: B.alchemist, userId: U.amaya,
      book: "The Alchemist", author: "Paulo Coelho",
      description: "Paulo Coelho's beloved philosophical novel about following your dreams. Like new condition — read once very carefully. One of the most gifted and re-sold books in Sri Lanka. Perfect inspirational read for students.",
      condition: "Like New", daysUsed: 7, price: 500,
      tags: ["fiction", "philosophy", "inspiration", "Paulo Coelho"],
      location: "Colombo 7", category: "Fiction", isbnnumber: "9780062315007",
      publisher: "HarperOne", publishdate: "1993", pagescount: 197, binding: "Paperback",
      uploadedImages: imgs("alchemist"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Eleven Minutes", "Brida"],
      createdAt: daysAgo(45), updatedAt: daysAgo(45),
    },
    {
      _id: B.richdad, userId: U.amaya,
      book: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki",
      description: "The classic personal finance book. Good condition — some underlining in the first three chapters on financial mindset. Great for anyone starting their financial journey in Sri Lanka.",
      condition: "Good", daysUsed: 90, price: 650,
      tags: ["personal finance", "self-help", "money", "investing"],
      location: "Colombo 7", category: "Self Help", isbnnumber: "9781612680194",
      publisher: "Plata Publishing", publishdate: "2011", pagescount: 336, binding: "Paperback",
      uploadedImages: imgs("richdad"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(35), updatedAt: daysAgo(35),
    },
    {
      _id: B.atomic, userId: U.amaya,
      book: "Atomic Habits", author: "James Clear",
      description: "James Clear's bestselling guide to building good habits and breaking bad ones. Like new — bought as a gift but already own a copy. Highly recommended for students wanting to improve productivity.",
      condition: "Like New", daysUsed: 3, price: 750,
      tags: ["self-help", "habits", "productivity", "psychology"],
      location: "Colombo 7", category: "Self Help", isbnnumber: "9780735211292",
      publisher: "Avery", publishdate: "2018", pagescount: 320, binding: "Hardcover",
      uploadedImages: imgs("atomic"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(20), updatedAt: daysAgo(20),
    },
    {
      _id: B.sapiens, userId: U.amaya,
      book: "Sapiens: A Brief History of Humankind", author: "Yuval Noah Harari",
      description: "Harari's sweeping history of the human species from the Stone Age to the present. Good condition — very popular in Sri Lankan reading circles. One coffee ring on back cover, all content pristine.",
      condition: "Good", daysUsed: 120, price: 900,
      tags: ["history", "non-fiction", "humanity", "anthropology"],
      location: "Colombo 7", category: "Self Help", isbnnumber: "9780062316097",
      publisher: "Harper", publishdate: "2015", pagescount: 464, binding: "Paperback",
      uploadedImages: imgs("sapiens"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: true, wantedBooks: ["Homo Deus", "21 Lessons for the 21st Century"],
      createdAt: daysAgo(55), updatedAt: daysAgo(55),
    },
    {
      _id: B.kite, userId: U.amaya,
      book: "The Kite Runner", author: "Khaled Hosseini",
      description: "Emotionally powerful novel about friendship, betrayal, and redemption. Good condition with one bookmark fold on page 200. A favourite among Sri Lankan readers for its themes of loyalty and sacrifice.",
      condition: "Good", daysUsed: 60, price: 550,
      tags: ["fiction", "drama", "Khaled Hosseini", "friendship"],
      location: "Colombo 7", category: "Fiction", isbnnumber: "9781594631931",
      publisher: "Riverhead Books", publishdate: "2003", pagescount: 372, binding: "Paperback",
      uploadedImages: imgs("kite"), moderationStatus: "approved",
      isAuction: false, auctionStartPrice: 0, auctionEndTime: null, currentBid: 0, currentBidder: null, auctionStatus: "active",
      isAvailableForExchange: false, wantedBooks: [],
      createdAt: daysAgo(30), updatedAt: daysAgo(30),
    },
  ]);

  // ── ORDERS (12) ───────────────────────────────────────────────────────────
  console.log("🛒  Seeding 12 orders…");
  const O = {
    o1: oid(), o2: oid(), o3: oid(), o4: oid(), o5: oid(), o6: oid(),
    o7: oid(), o8: oid(), o9: oid(), o10: oid(), o11: oid(), o12: oid(),
  };

  await db.collection("orders").insertMany([
    // o1: hasitha bought algo from kavindu – delivered & released
    {
      _id: O.o1, bookId: B.algo, buyerId: U.hasitha, sellerId: U.kavindu,
      amount: 1800, escrowStatus: "released", payhereOrderId: "PH-LK-001", paymentId: "PAY-001",
      trackingStatus: "delivered",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(48), note: "Order confirmed and payment received" },
        { status: "picked_up", timestamp: daysAgo(47), note: "Book picked up by PickMe courier from Colombo 6" },
        { status: "in_transit", timestamp: daysAgo(46), note: "Package in transit to Colombo 3" },
        { status: "out_for_delivery", timestamp: daysAgo(45), note: "Out for delivery in Colombo 3" },
        { status: "delivered", timestamp: daysAgo(45), note: "Delivered successfully. Buyer confirmed receipt." },
      ],
      createdAt: daysAgo(48), updatedAt: daysAgo(45),
    },
    // o2: malsha bought mgmt from dasun – delivered & released
    {
      _id: O.o2, bookId: B.mgmt, buyerId: U.malsha, sellerId: U.dasun,
      amount: 1600, escrowStatus: "released", payhereOrderId: "PH-LK-002", paymentId: "PAY-002",
      trackingStatus: "delivered",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(42), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(41), note: "Picked up from Galle" },
        { status: "in_transit", timestamp: daysAgo(40), note: "In transit to Kandy via Colombo" },
        { status: "out_for_delivery", timestamp: daysAgo(38), note: "Out for delivery in Kandy" },
        { status: "delivered", timestamp: daysAgo(38), note: "Delivered. Buyer confirmed." },
      ],
      createdAt: daysAgo(42), updatedAt: daysAgo(38),
    },
    // o3: dinesh bought orwell from nimasha – in_transit
    {
      _id: O.o3, bookId: B.orwell, buyerId: U.dinesh, sellerId: U.nimasha,
      amount: 600, escrowStatus: "held", payhereOrderId: "PH-LK-003", paymentId: "PAY-003",
      trackingStatus: "in_transit",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(5), note: "Order confirmed and payment received" },
        { status: "picked_up", timestamp: daysAgo(4), note: "Book picked up from Kandy" },
        { status: "in_transit", timestamp: daysAgo(3), note: "Package in transit to Galle via Expressway" },
      ],
      createdAt: daysAgo(5), updatedAt: daysAgo(3),
    },
    // o4: sithum bought os from kavindu – out_for_delivery
    {
      _id: O.o4, bookId: B.os, buyerId: U.sithum, sellerId: U.kavindu,
      amount: 1400, escrowStatus: "held", payhereOrderId: "PH-LK-004", paymentId: "PAY-004",
      trackingStatus: "out_for_delivery",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(4), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(3), note: "Picked up from Colombo 6" },
        { status: "in_transit", timestamp: daysAgo(2), note: "In transit to Moratuwa" },
        { status: "out_for_delivery", timestamp: daysAgo(1), note: "Out for delivery in Moratuwa" },
      ],
      createdAt: daysAgo(4), updatedAt: daysAgo(1),
    },
    // o5: upeksha bought grays from sanduni – order_placed
    {
      _id: O.o5, bookId: B.grays, buyerId: U.upeksha, sellerId: U.sanduni,
      amount: 4500, escrowStatus: "held", payhereOrderId: "PH-LK-005", paymentId: "PAY-005",
      trackingStatus: "order_placed",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(1), note: "Order confirmed and payment received. Seller will prepare shipment." },
      ],
      createdAt: daysAgo(1), updatedAt: daysAgo(1),
    },
    // o6: hasitha bought circuits from ishara – delivered & released
    {
      _id: O.o6, bookId: B.circuits, buyerId: U.hasitha, sellerId: U.ishara,
      amount: 2800, escrowStatus: "released", payhereOrderId: "PH-LK-006", paymentId: "PAY-006",
      trackingStatus: "delivered",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(35), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(34), note: "Picked up from Peradeniya" },
        { status: "in_transit", timestamp: daysAgo(33), note: "In transit to Colombo" },
        { status: "out_for_delivery", timestamp: daysAgo(32), note: "Out for delivery in Colombo 3" },
        { status: "delivered", timestamp: daysAgo(31), note: "Delivered. Buyer confirmed receipt." },
      ],
      createdAt: daysAgo(35), updatedAt: daysAgo(31),
    },
    // o7: malsha bought mktg from dasun – in_transit
    {
      _id: O.o7, bookId: B.mktg, buyerId: U.malsha, sellerId: U.dasun,
      amount: 1800, escrowStatus: "held", payhereOrderId: "PH-LK-007", paymentId: "PAY-007",
      trackingStatus: "in_transit",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(6), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(5), note: "Picked up from Galle" },
        { status: "in_transit", timestamp: daysAgo(4), note: "In transit from Galle to Kandy" },
      ],
      createdAt: daysAgo(6), updatedAt: daysAgo(4),
    },
    // o8: dinesh bought alchemist from amaya – picked_up
    {
      _id: O.o8, bookId: B.alchemist, buyerId: U.dinesh, sellerId: U.amaya,
      amount: 500, escrowStatus: "held", payhereOrderId: "PH-LK-008", paymentId: "PAY-008",
      trackingStatus: "picked_up",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(3), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(2), note: "Picked up from Colombo 7" },
      ],
      createdAt: daysAgo(3), updatedAt: daysAgo(2),
    },
    // o9: sithum bought db from kavindu – delivered & released
    {
      _id: O.o9, bookId: B.db, buyerId: U.sithum, sellerId: U.kavindu,
      amount: 1200, escrowStatus: "released", payhereOrderId: "PH-LK-009", paymentId: "PAY-009",
      trackingStatus: "delivered",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(28), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(27), note: "Picked up from Colombo 6" },
        { status: "in_transit", timestamp: daysAgo(26), note: "In transit to Moratuwa" },
        { status: "out_for_delivery", timestamp: daysAgo(25), note: "Out for delivery in Moratuwa" },
        { status: "delivered", timestamp: daysAgo(25), note: "Delivered to Sithum. Confirmed." },
      ],
      createdAt: daysAgo(28), updatedAt: daysAgo(25),
    },
    // o10: upeksha bought pharm from sanduni – order_placed
    {
      _id: O.o10, bookId: B.pharm, buyerId: U.upeksha, sellerId: U.sanduni,
      amount: 3500, escrowStatus: "pending", payhereOrderId: "", paymentId: "",
      trackingStatus: "order_placed",
      trackingHistory: [],
      createdAt: daysAgo(0), updatedAt: daysAgo(0),
    },
    // o11: hasitha bought reef from nimasha – delivered & released
    {
      _id: O.o11, bookId: B.reef, buyerId: U.hasitha, sellerId: U.nimasha,
      amount: 550, escrowStatus: "released", payhereOrderId: "PH-LK-011", paymentId: "PAY-011",
      trackingStatus: "delivered",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(22), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(21), note: "Picked up from Kandy" },
        { status: "in_transit", timestamp: daysAgo(20), note: "In transit to Colombo" },
        { status: "out_for_delivery", timestamp: daysAgo(19), note: "Out for delivery in Colombo 3" },
        { status: "delivered", timestamp: daysAgo(18), note: "Delivered to Hasitha. Confirmed." },
      ],
      createdAt: daysAgo(22), updatedAt: daysAgo(18),
    },
    // o12: malsha bought atomic from amaya – out_for_delivery
    {
      _id: O.o12, bookId: B.atomic, buyerId: U.malsha, sellerId: U.amaya,
      amount: 750, escrowStatus: "held", payhereOrderId: "PH-LK-012", paymentId: "PAY-012",
      trackingStatus: "out_for_delivery",
      trackingHistory: [
        { status: "order_placed", timestamp: daysAgo(4), note: "Order confirmed" },
        { status: "picked_up", timestamp: daysAgo(3), note: "Picked up from Colombo 7" },
        { status: "in_transit", timestamp: daysAgo(2), note: "In transit to Kandy" },
        { status: "out_for_delivery", timestamp: daysAgo(1), note: "Out for delivery in Kandy" },
      ],
      createdAt: daysAgo(4), updatedAt: daysAgo(1),
    },
  ]);

  // ── REVIEWS (20) ──────────────────────────────────────────────────────────
  console.log("⭐  Seeding 20 reviews…");
  await db.collection("reviews").insertMany([
    // Reviews of kavindu (seller)
    { _id: oid(), sellerId: U.kavindu, userId: U.hasitha, userName: "Hasitha Kumara", review: "Kavindu was a fantastic seller! The book arrived in exactly the condition described — no surprises. Packed really well in bubble wrap. Will definitely buy from him again.", stars: 5, createdAt: daysAgo(44) },
    { _id: oid(), sellerId: U.kavindu, userId: U.sithum, userName: "Sithum Lakshan", review: "Great experience. The Database System Concepts book was in fair condition as described. A few pencil notes but nothing major. Fast shipping from Colombo too.", stars: 4, createdAt: daysAgo(24) },
    { _id: oid(), sellerId: U.kavindu, userId: U.malsha, userName: "Malsha Rathnayake", review: "Responded quickly to messages and shipped the same day. Very honest description. Would recommend to any UoM student looking for textbooks.", stars: 5, createdAt: daysAgo(15) },

    // Reviews of nimasha (seller)
    { _id: oid(), sellerId: U.nimasha, userId: U.hasitha, userName: "Hasitha Kumara", review: "Got 'Reef' by Romesh Gunesekera — it was genuinely like new, exactly as described. Nimasha even included a small bookmark. Lovely seller!", stars: 5, createdAt: daysAgo(17) },
    { _id: oid(), sellerId: U.nimasha, userId: U.dinesh, userName: "Dinesh Madusanka", review: "The 1984 copy was clean with no markings at all. Shipping took a bit long since it came from Kandy, but arrived safely. Fair price too.", stars: 4, createdAt: daysAgo(10) },
    { _id: oid(), sellerId: U.nimasha, userId: U.upeksha, userName: "Upeksha Silva", review: "Bought 'Anil's Ghost' — amazing read and the book was in the condition stated. Nimasha is knowledgeable about literature and gave good recommendations too.", stars: 5, createdAt: daysAgo(30) },

    // Reviews of dasun (seller)
    { _id: oid(), sellerId: U.dasun, userId: U.malsha, userName: "Malsha Rathnayake", review: "Principles of Management was well described. Highlighting was minimal and useful actually! Dasun responded promptly to all my questions. Good seller.", stars: 4, createdAt: daysAgo(37) },
    { _id: oid(), sellerId: U.dasun, userId: U.malsha, userName: "Malsha Rathnayake", review: "Second purchase from Dasun. Marketing Management by Kotler was in great shape. Packaging was solid. Happy buyer!", stars: 5, createdAt: daysAgo(10) },
    { _id: oid(), sellerId: U.dasun, userId: U.sithum, userName: "Sithum Lakshan", review: "Bought the Financial Management textbook. Good condition and honest description. Priced fairly for a Galle-to-Colombo delivery. Would buy again.", stars: 4, createdAt: daysAgo(20) },

    // Reviews of sanduni (seller)
    { _id: oid(), sellerId: U.sanduni, userId: U.upeksha, userName: "Upeksha Silva", review: "Sanduni's Gray's Anatomy was in amazing condition for its age! The descriptions of highlighted sections were accurate. She was very helpful — even gave tips on which chapters to focus on for the first year.", stars: 5, createdAt: daysAgo(40) },
    { _id: oid(), sellerId: U.sanduni, userId: U.hasitha, userName: "Hasitha Kumara", review: "Got Robbins Pathology. The highlighting was a bit more than expected but the price reflected it. Content is complete and usable. Fast communication.", stars: 3, createdAt: daysAgo(25) },
    { _id: oid(), sellerId: U.sanduni, userId: U.dinesh, userName: "Dinesh Madusanka", review: "Bought Harrison's Principles of Internal Medicine — both volumes as promised. Excellent condition. Worth every rupee. Sanduni is a trustworthy seller.", stars: 5, createdAt: daysAgo(18) },

    // Reviews of ishara (seller)
    { _id: oid(), sellerId: U.ishara, userId: U.hasitha, userName: "Hasitha Kumara", review: "Fundamentals of Electric Circuits was genuinely like new — no exaggeration. Ishara even included the original receipt. Super trustworthy seller from Peradeniya.", stars: 5, createdAt: daysAgo(30) },
    { _id: oid(), sellerId: U.ishara, userId: U.sithum, userName: "Sithum Lakshan", review: "Engineering Mathematics by Stroud was very useful. Spine was worn as described, but content was fine. Packaged well for long-distance shipping to Moratuwa.", stars: 4, createdAt: daysAgo(20) },
    { _id: oid(), sellerId: U.ishara, userId: U.malsha, userName: "Malsha Rathnayake", review: "Got Calculus: Early Transcendentals. Bookmarks still in place from Ishara's own study. Good condition, accurate description, and helpful seller.", stars: 5, createdAt: daysAgo(12) },

    // Reviews of amaya (seller)
    { _id: oid(), sellerId: U.amaya, userId: U.malsha, userName: "Malsha Rathnayake", review: "Atomic Habits was LITERALLY brand new. Amaya said it was a re-gifted copy and that was 100% true. Packed beautifully. Best book purchase I've made on BookBridge!", stars: 5, createdAt: daysAgo(3) },
    { _id: oid(), sellerId: U.amaya, userId: U.dinesh, userName: "Dinesh Madusanka", review: "The Alchemist was exactly as described. Amaya ships promptly from Colombo 7. Will definitely buy again — she has great taste in books!", stars: 5, createdAt: daysAgo(8) },
    { _id: oid(), sellerId: U.amaya, userId: U.hasitha, userName: "Hasitha Kumara", review: "Rich Dad Poor Dad had light underlining in the opening chapters as stated. Still very readable. Good value at LKR 650. Amaya was helpful and friendly.", stars: 4, createdAt: daysAgo(18) },
    { _id: oid(), sellerId: U.amaya, userId: U.upeksha, userName: "Upeksha Silva", review: "Bought Sapiens. The coffee ring on the back cover is tiny and barely visible. All pages perfect. Amaya is honest and reliable. Highly recommend.", stars: 4, createdAt: daysAgo(22) },
    { _id: oid(), sellerId: U.amaya, userId: U.sithum, userName: "Sithum Lakshan", review: "The Kite Runner was well-packaged and arrived in good condition. One bookmark fold as mentioned — nothing distracting. Amaya is a top seller on BookBridge.", stars: 5, createdAt: daysAgo(14) },
  ]);

  // ── BIDS (13) ─────────────────────────────────────────────────────────────
  console.log("🔨  Seeding 13 bids…");
  await db.collection("bids").insertMany([
    // Bids on Clean Code (B.cleancode) – current highest: hasitha 1050
    { _id: oid(), bookId: B.cleancode, userId: U.sithum,  amount: 850,  createdAt: daysAgo(9),  updatedAt: daysAgo(9) },
    { _id: oid(), bookId: B.cleancode, userId: U.malsha,  amount: 950,  createdAt: daysAgo(7),  updatedAt: daysAgo(7) },
    { _id: oid(), bookId: B.cleancode, userId: U.hasitha, amount: 1050, createdAt: daysAgo(5),  updatedAt: daysAgo(5) },

    // Bids on Design Patterns (B.patterns) – current highest: sithum 1350
    { _id: oid(), bookId: B.patterns, userId: U.dinesh,  amount: 1250, createdAt: daysAgo(7),  updatedAt: daysAgo(7) },
    { _id: oid(), bookId: B.patterns, userId: U.hasitha, amount: 1280, createdAt: daysAgo(6),  updatedAt: daysAgo(6) },
    { _id: oid(), bookId: B.patterns, userId: U.sithum,  amount: 1350, createdAt: daysAgo(4),  updatedAt: daysAgo(4) },

    // Bids on SICP (B.sicp) – current highest: sithum 1850
    { _id: oid(), bookId: B.sicp, userId: U.hasitha, amount: 1600, createdAt: daysAgo(5),  updatedAt: daysAgo(5) },
    { _id: oid(), bookId: B.sicp, userId: U.malsha,  amount: 1700, createdAt: daysAgo(4),  updatedAt: daysAgo(4) },
    { _id: oid(), bookId: B.sicp, userId: U.sithum,  amount: 1850, createdAt: daysAgo(2),  updatedAt: daysAgo(2) },

    // Bids on Gray's Anatomy Full (B.grays_full) – current highest: upeksha 5800
    { _id: oid(), bookId: B.grays_full, userId: U.malsha,  amount: 5200, createdAt: daysAgo(6),  updatedAt: daysAgo(6) },
    { _id: oid(), bookId: B.grays_full, userId: U.dinesh,  amount: 5500, createdAt: daysAgo(4),  updatedAt: daysAgo(4) },
    { _id: oid(), bookId: B.grays_full, userId: U.malsha,  amount: 5650, createdAt: daysAgo(3),  updatedAt: daysAgo(3) },
    { _id: oid(), bookId: B.grays_full, userId: U.upeksha, amount: 5800, createdAt: daysAgo(2),  updatedAt: daysAgo(2) },
  ]);

  // ── WISHLISTS (9) ─────────────────────────────────────────────────────────
  console.log("❤️   Seeding 9 wishlist entries…");
  await db.collection("wishlists").insertMany([
    // hasitha's wishlist
    { _id: oid(), userId: U.hasitha, bookId: B.se,        createdAt: daysAgo(20), updatedAt: daysAgo(20) },
    { _id: oid(), userId: U.hasitha, bookId: B.cleancode, createdAt: daysAgo(15), updatedAt: daysAgo(15) },
    { _id: oid(), userId: U.hasitha, bookId: B.harrison,  createdAt: daysAgo(10), updatedAt: daysAgo(10) },
    // malsha's wishlist
    { _id: oid(), userId: U.malsha,  bookId: B.finmgmt,   createdAt: daysAgo(18), updatedAt: daysAgo(18) },
    { _id: oid(), userId: U.malsha,  bookId: B.sapiens,   createdAt: daysAgo(12), updatedAt: daysAgo(12) },
    // sithum's wishlist
    { _id: oid(), userId: U.sithum,  bookId: B.algo,      createdAt: daysAgo(25), updatedAt: daysAgo(25) },
    { _id: oid(), userId: U.sithum,  bookId: B.patterns,  createdAt: daysAgo(14), updatedAt: daysAgo(14) },
    { _id: oid(), userId: U.sithum,  bookId: B.sicp,      createdAt: daysAgo(8),  updatedAt: daysAgo(8) },
    // upeksha's wishlist
    { _id: oid(), userId: U.upeksha, bookId: B.clinical,  createdAt: daysAgo(5),  updatedAt: daysAgo(5) },
  ]);

  await mongoose.disconnect();

  console.log("\n✅  Seed complete!");
  console.log("─────────────────────────────────────────────");
  console.log("  Users   : 13  (2 admin/mod, 6 sellers, 5 buyers)");
  console.log("  Books   : 39  (32 approved, 3 pending, 4 auction)");
  console.log("  Orders  : 12  (various tracking statuses)");
  console.log("  Reviews : 20");
  console.log("  Bids    : 13  (across 4 live auctions)");
  console.log("  Wishlist:  9");
  console.log("─────────────────────────────────────────────");
  console.log("\n  All accounts use password: Password123");
  console.log("  admin@bookhaven.lk      – Admin");
  console.log("  moderator@bookhaven.lk  – Moderator");
  console.log("  kavindu.perera@gmail.com – Seller (CS books, Colombo)");
  console.log("  nimasha.fernando@gmail.com – Seller (Literature, Kandy)");
  console.log("  dasun.rajapaksa@gmail.com  – Seller (Business, Galle)");
  console.log("  sanduni.wickramasinghe@gmail.com – Seller (Medicine, Nugegoda)");
  console.log("  ishara.bandara@gmail.com   – Seller (Engineering, Peradeniya)");
  console.log("  amaya.dissanayake@gmail.com – Seller (Fiction, Colombo 7)");
  console.log("  hasitha.kumara@gmail.com   – Buyer");
  console.log("  malsha.rathnayake@gmail.com – Buyer");
  console.log("  dinesh.madusanka@gmail.com  – Buyer");
  console.log("  sithum.lakshan@gmail.com    – Buyer");
  console.log("  upeksha.silva@gmail.com     – Buyer");
}

seed().catch((e) => {
  console.error("❌  Seed failed:", e);
  process.exit(1);
});
