import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const { isbn } = await request.json();
    if (!isbn?.trim()) {
      return NextResponse.json({ error: "ISBN is required" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `You are a book database assistant. Given the ISBN number ${isbn}, provide the book details in valid JSON format with exactly these fields: { "title": string, "author": string, "category": string, "description": string, "publisher": string, "publishedYear": string, "pageCount": number }. If the book cannot be found, return { "error": "Book not found for this ISBN" }. Return ONLY the raw JSON object, no markdown, no explanation, no code blocks.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Strip markdown code blocks if present
    const cleaned = text.replace(/^```json\n?/, "").replace(/^```\n?/, "").replace(/\n?```$/, "").trim();
    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch book details" }, { status: 500 });
  }
}
