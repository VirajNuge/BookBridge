import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import User from "@/app/models/User";
import Book from "@/app/models/Book";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

type SellerProfile = {
  _id: string;
  fname: string;
  lname: string;
  username: string;
  profilepicture?: string;
};

type ExchangeCandidate = {
  _id: string;
  userId: SellerProfile;
  book: string;
  author: string;
  description?: string;
  category?: string;
  tags?: string[];
  condition?: string;
  uploadedImages?: string[];
  wantedBooks?: string[];
  createdAt?: Date;
};

type DeterministicMatch = {
  book: ExchangeCandidate;
  score: number;
  reason: string;
  reasonTags: string[];
  breakdown: {
    wantFit: number;
    reciprocalFit: number;
    qualitySignal: number;
    freshnessDiversity: number;
  };
};

const LlmItemSchema = z.object({
  bookId: z.string(),
  scoreAdjustment: z.number().min(-12).max(12).default(0),
  reason: z.string().min(4).max(220).optional(),
  reasonTags: z.array(z.string()).max(4).optional(),
});

const LlmResponseSchema = z.array(LlmItemSchema).max(15);

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(text: string): string[] {
  return normalize(text).split(" ").filter((token) => token.length > 1);
}

function overlapRatio(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let overlap = 0;
  for (const token of a) {
    if (b.has(token)) overlap += 1;
  }
  return overlap / a.size;
}

function safeJsonArray(text: string): unknown[] | null {
  const trimmed = text.trim();
  const fenced = trimmed.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();

  try {
    const parsed = JSON.parse(fenced);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    const start = fenced.indexOf("[");
    const end = fenced.lastIndexOf("]");
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      const parsed = JSON.parse(fenced.slice(start, end + 1));
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
}

function scoreCondition(condition?: string): number {
  const c = normalize(condition ?? "");
  if (c.includes("new") && c.includes("like")) return 96;
  if (c === "new") return 95;
  if (c.includes("like new")) return 92;
  if (c.includes("good")) return 80;
  if (c.includes("fair")) return 62;
  if (c.includes("acceptable")) return 45;
  return 60;
}

function scoreFreshness(createdAt?: Date): number {
  if (!createdAt) return 55;
  const ageMs = Date.now() - new Date(createdAt).getTime();
  const ageDays = Math.max(0, ageMs / (1000 * 60 * 60 * 24));
  return clamp(100 - ageDays * 1.25, 35, 100);
}

function buildReason(tags: string[], title: string, author: string): string {
  if (tags.length === 0) {
    return `Potential exchange fit for ${title} by ${author}.`;
  }

  const readable = tags
    .map((tag) => {
      if (tag === "ExactTitle") return "exact title alignment";
      if (tag === "AuthorMatch") return "author match";
      if (tag === "CategoryFit") return "category fit";
      if (tag === "ReciprocalFit") return "reciprocal exchange potential";
      if (tag === "FreshListing") return "fresh listing";
      if (tag === "HighQuality") return "good condition";
      return tag;
    })
    .slice(0, 3)
    .join(", ");

  return `Strong match due to ${readable}.`;
}

function diversifyBySeller(matches: DeterministicMatch[]): DeterministicMatch[] {
  const perSeller = new Map<string, number>();
  const diversified: DeterministicMatch[] = [];

  for (const match of matches) {
    const sellerId = String(match.book.userId._id);
    const seen = perSeller.get(sellerId) ?? 0;
    if (seen >= 2) continue;
    diversified.push(match);
    perSeller.set(sellerId, seen + 1);
  }

  if (diversified.length >= 8) return diversified;
  return matches;
}

function deterministicRank(
  wantedBooks: string[],
  userOfferBooks: ExchangeCandidate[],
  exchangeBooks: ExchangeCandidate[]
): DeterministicMatch[] {
  const wantedTokens = new Set(tokenize(wantedBooks.join(" ")));

  const userOfferCorpus = userOfferBooks
    .map((book) => `${book.book} ${book.author} ${book.category ?? ""} ${(book.tags ?? []).join(" ")}`)
    .join(" ");
  const userOfferTokens = new Set(tokenize(userOfferCorpus));

  const ranked = exchangeBooks.map((book) => {
    const candidateText = `${book.book} ${book.author} ${book.category ?? ""} ${(book.tags ?? []).join(" ")} ${book.description ?? ""}`;
    const candidateTokens = new Set(tokenize(candidateText));

    const titleAuthorTokens = new Set(tokenize(`${book.book} ${book.author}`));
    const wantedOverlap = overlapRatio(wantedTokens, candidateTokens);
    const titleAuthorOverlap = overlapRatio(wantedTokens, titleAuthorTokens);

    const normalizedCandidateText = normalize(candidateText);
    const hasExactWantedPhrase = wantedBooks.some((entry) => {
      const norm = normalize(entry);
      return norm.length > 2 && normalizedCandidateText.includes(norm);
    });

    const categoryNorm = normalize(book.category ?? "");
    const categoryBoost = categoryNorm && normalize(wantedBooks.join(" ")).includes(categoryNorm) ? 10 : 0;

    const wantFit = clamp(
      (hasExactWantedPhrase ? 25 : 0) + wantedOverlap * 58 + titleAuthorOverlap * 22 + categoryBoost,
      0,
      100
    );

    const candidateWants = new Set(tokenize((book.wantedBooks ?? []).join(" ")));
    const reciprocalFit = candidateWants.size
      ? clamp(overlapRatio(candidateWants, userOfferTokens) * 100, 0, 100)
      : 45;

    const qualitySignal = clamp(scoreCondition(book.condition) + Math.min((book.uploadedImages?.length ?? 0) * 2, 8), 0, 100);
    const freshnessDiversity = scoreFreshness(book.createdAt);

    const finalScore = clamp(
      0.45 * wantFit + 0.25 * reciprocalFit + 0.20 * qualitySignal + 0.10 * freshnessDiversity,
      0,
      100
    );

    const reasonTags: string[] = [];
    if (hasExactWantedPhrase) reasonTags.push("ExactTitle");
    if (titleAuthorOverlap >= 0.2) reasonTags.push("AuthorMatch");
    if (categoryBoost > 0) reasonTags.push("CategoryFit");
    if (reciprocalFit >= 60) reasonTags.push("ReciprocalFit");
    if (freshnessDiversity >= 75) reasonTags.push("FreshListing");
    if (qualitySignal >= 78) reasonTags.push("HighQuality");

    const reason = buildReason(reasonTags, book.book, book.author);

    return {
      book,
      score: Math.round(finalScore),
      reason,
      reasonTags,
      breakdown: {
        wantFit: Math.round(wantFit),
        reciprocalFit: Math.round(reciprocalFit),
        qualitySignal: Math.round(qualitySignal),
        freshnessDiversity: Math.round(freshnessDiversity),
      },
    };
  });

  ranked.sort((a, b) => b.score - a.score);
  return diversifyBySeller(ranked).slice(0, 12);
}

async function rerankWithLlm(matches: DeterministicMatch[], wantedBooks: string[]): Promise<DeterministicMatch[] | null> {
  const apiKey = process.env.GEMINI_API_KEY ?? "";
  if (!apiKey || matches.length === 0) return null;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const promptPayload = matches.slice(0, 12).map((m) => ({
      bookId: m.book._id,
      title: m.book.book,
      author: m.book.author,
      category: m.book.category,
      sellerWantedBooks: m.book.wantedBooks ?? [],
      deterministicScore: m.score,
      reasonTags: m.reasonTags,
      breakdown: m.breakdown,
    }));

    const prompt = `You are reranking book exchange candidates.
User wanted books: ${JSON.stringify(wantedBooks)}
Candidates: ${JSON.stringify(promptPayload)}

Return ONLY a JSON array (no markdown) with up to ${promptPayload.length} entries.
Each entry must match this schema:
{
  "bookId": "string",
  "scoreAdjustment": number, // integer between -12 and 12
  "reason": "short reason under 120 chars",
  "reasonTags": ["ExactTitle"|"AuthorMatch"|"CategoryFit"|"ReciprocalFit"|"FreshListing"|"HighQuality"]
}
Do not invent book IDs not in the input.`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        maxOutputTokens: 1400,
      },
    });

    const rawText = result.response.text();
    const parsedArray = safeJsonArray(rawText);
    if (!parsedArray) return null;

    const parsed = LlmResponseSchema.safeParse(parsedArray);
    if (!parsed.success) return null;

    const baseMap = new Map(matches.map((m) => [String(m.book._id), m]));
    const adjustments = new Map(parsed.data.map((item) => [item.bookId, item]));

    const reranked = matches.map((match) => {
      const hit = adjustments.get(String(match.book._id));
      if (!hit) return match;

      const mergedTags = [...new Set([...(match.reasonTags ?? []), ...(hit.reasonTags ?? [])])].slice(0, 4);
      return {
        ...match,
        score: clamp(Math.round(match.score + hit.scoreAdjustment), 0, 100),
        reason: hit.reason?.trim() || match.reason,
        reasonTags: mergedTags,
      };
    });

    reranked.sort((a, b) => b.score - a.score);
    return diversifyBySeller(reranked).slice(0, 12).filter((m) => baseMap.has(String(m.book._id)));
  } catch (error) {
    console.error("LLM rerank failed:", error);
    return null;
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = (session.user as { id: string }).id;
    await dbConnect();

    const currentUser = await User.findById(userId).select("wantedBooks").lean<{ wantedBooks?: string[] } | null>();
    if (!currentUser || !currentUser.wantedBooks?.length) {
      return NextResponse.json({ matches: [] });
    }

    const exchangeBooks = await Book.find({
      isAvailableForExchange: true,
      userId: { $ne: userId },
      moderationStatus: "approved",
    })
      .populate("userId", "fname lname username profilepicture")
      .select("book author description category tags condition uploadedImages wantedBooks createdAt userId")
      .lean<ExchangeCandidate[]>();

    if (!exchangeBooks.length) return NextResponse.json({ matches: [] });

    const userOfferBooks = await Book.find({
      userId,
      isAvailableForExchange: true,
      moderationStatus: "approved",
    })
      .select("book author category tags")
      .lean<ExchangeCandidate[]>();

    const deterministic = deterministicRank(currentUser.wantedBooks, userOfferBooks, exchangeBooks);
    const llmReranked = await rerankWithLlm(deterministic, currentUser.wantedBooks);
    const finalMatches = llmReranked ?? deterministic;

    return NextResponse.json({
      matches: finalMatches,
      aiReranked: Boolean(llmReranked),
      fallbackUsed: !llmReranked,
    });
  } catch (error) {
    console.error("GET /api/ai/match error:", error);
    return NextResponse.json({ error: "Failed to find matches" }, { status: 500 });
  }
}
