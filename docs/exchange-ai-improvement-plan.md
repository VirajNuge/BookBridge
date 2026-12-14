# Book Exchange AI Improvement Plan

## 1. Objective

Make the exchange feature reliable, explainable, and measurably better at matching users with relevant books.

Primary outcomes:

- Better match quality (higher relevance and acceptance)
- Better reliability (no hard failures when AI output is invalid)
- Better user trust (clear reasons, stable scores, transparent matching)
- Better speed (fast first result, scalable approach)

---

## 2. Current System Audit (Codebase)

### 2.1 Frontend flow

- Exchange page: `app/pages/exchange/page.tsx`
  - Lets user manage `wantedBooks`
  - Calls `GET /api/ai/match` when user clicks "Find AI Matches"
  - Displays score + reason in cards
- Match card: `app/components/ExchangeMatchCard/ExchangeMatchCard.tsx`

### 2.2 Backend flow

- Match API: `app/api/ai/match/route.ts`
  - Reads logged-in user `wantedBooks`
  - Fetches all books with `isAvailableForExchange: true`, excluding own books
  - Sends all candidates to Gemini in one prompt
  - Expects model to return raw JSON array
  - Parses JSON and maps to books
- Wanted books CRUD:
  - `app/api/users/[id]/wanted/route.ts`
- Book model includes exchange fields:
  - `app/models/Book.ts` with `isAvailableForExchange`, `wantedBooks`

### 2.3 Add-book dependency

- Seller form supports exchange toggle + desired books:
  - `app/pages/SellerDashboard/[userid]/AddBook/page.tsx`

### 2.4 Key gaps today

1. Single-step LLM ranking only
- No deterministic prefiltering or scoring baseline
- Quality can drift by prompt/output variance

2. Fragile parsing path
- If AI returns malformed JSON, endpoint fails
- No graceful fallback ranking

3. Incomplete exchange semantics
- Matching is mostly "what current user wants" vs available books
- Missing reciprocal preference check (what other side wants)

4. No quality controls
- No diversity balancing (author/category/seller repetition)
- No freshness/popularity/seller quality blend

5. No caching / performance strategy
- Repeated requests recompute everything
- Prompt may get large as catalog grows

6. No observability
- No metrics for acceptance, click-through, failure rate, latency
- Hard to improve safely

---

## 3. Research Notes Applied to This Product

Based on recommendation-system best practices and hybrid retrieval guidance:

1. Two-stage retrieval works better than pure generation
- Stage A: fast candidate generation (lexical + semantic + filters)
- Stage B: ranking/reranking (deterministic and/or LLM-assisted)

2. Hybrid search (sparse + dense) improves out-of-domain matching
- Lexical catches exact title/author/category terms
- Semantic captures related intent and near-synonyms

3. Keep a deterministic baseline ranker
- Always return useful results even if LLM is unavailable
- Use AI as enhancement, not single point of failure

4. Explainability increases trust
- Show why a match is good (exact term overlap, category affinity, reciprocal fit)
- Stable scoring ranges and consistent labels

5. Start with batch-safe/simple architecture before real-time complexity
- Add caching, fallback, and metrics first
- Move to embeddings/ANN only when data size justifies it

---

## 4. Target Product Experience

### 4.1 User experience improvements

- User can provide:
  - Wanted books (title/author/category/free-text)
  - Offer books (books they are willing to exchange now)
  - Optional constraints (condition, location, max age)
- Results show:
  - Overall match score
  - Reciprocal score (do they likely want your books?)
  - Reason breakdown chips ("Exact title", "Same author", "Category fit", "Reciprocal fit")
  - Quick actions (Chat, Save, Not Interested)

### 4.2 Ranking behavior improvements

- Not only "can I want this?"
- Also "is this exchange likely to complete?"

Composite score includes:

- Want fit score
- Reciprocal fit score
- Condition/location compatibility
- Seller quality signals (response rate, review quality)
- Freshness/diversity weights

---

## 5. Target Technical Architecture

## 5.1 Stage A: Candidate generation (deterministic + fast)

Input:

- Current user wanted terms
- Optional user offer terms/books

Candidate pool:

- Books where:
  - `isAvailableForExchange = true`
  - `moderationStatus = approved`
  - `userId != currentUser`

Generation methods:

1. Lexical match score
- Term overlap across book, author, category, tags, description, `wantedBooks`

2. Optional semantic match score
- Embedding cosine similarity between user-intent text and candidate book text
- Start with local/simple embedding precompute job

3. Hard filters
- Exclude blocked/hidden/same seller duplicates, etc.

Output:

- Top N candidates (e.g., 50) for ranking

## 5.2 Stage B: Ranking + explanation

Deterministic ranker (always available):

```
finalScore =
  0.40 * wantFit
+ 0.25 * reciprocalFit
+ 0.15 * semanticFit
+ 0.10 * qualitySignal
+ 0.10 * freshnessDiversity
```

LLM reranking (optional enhancement):

- Only rerank top K deterministic candidates (e.g., K=15)
- Ask LLM for:
  - refined score adjustments
  - concise human-readable reasons
- Validate and clamp outputs

Fallback policy:

- If LLM fails/invalid output -> return deterministic rank results

## 5.3 Reliability and safety

- Strict schema validation for AI response (Zod or equivalent)
- Timeout + retry with backoff
- Safe parser with JSON extraction guardrails
- Hard cap on candidate prompt size

## 5.4 Performance and caching

- Cache match results per user context (short TTL, e.g., 2–5 min)
- Invalidate cache on relevant events:
  - wanted list change
  - new exchange listing
  - listing update
- Add pagination/infinite load for more results

## 5.5 Observability

Track and dashboard:

- Match API latency p50/p95
- LLM parse failure rate
- Fallback hit rate
- Click-through on match cards
- Chat-start rate from match cards
- Exchange completion rate

---

## 6. Data & API Changes

### 6.1 Data model extensions

User profile additions:

- `exchangeIntentTags: string[]`
- `exchangeHistoryStats` (acceptance/reply rate)

Book additions:

- normalized fields for matching (`normalizedTokens`, optional embedding vector reference)
- `exchangePriority` (optional)

### 6.2 API additions/updates

1. Replace current match endpoint behavior
- Keep route: `GET /api/ai/match`
- Internally switch to two-stage pipeline

2. Add actions endpoint
- `POST /api/ai/match/feedback`
  - `clicked`, `notInterested`, `chatStarted`, `exchangeCompleted`

3. Optional background indexing endpoint/job
- compute/update embeddings and normalized terms on book updates

---

## 7. Phased Implementation Plan

## Phase 1: Stabilize and make it always work (High priority)

Scope:

- Add deterministic candidate generation + scoring
- Keep LLM as optional reranker
- Add schema validation, timeout, fallback in `app/api/ai/match/route.ts`

Acceptance criteria:

- API returns valid matches even if Gemini fails
- 0 unhandled JSON parse crashes
- p95 latency target < 1.5s (without embeddings)

## Phase 2: Improve quality (High priority)

Scope:

- Reciprocal fit scoring
- Better tokenization/normalization
- Diversification logic (avoid near-duplicate results)
- UI reason chips and score breakdown in exchange cards

Acceptance criteria:

- Better qualitative relevance from manual test set
- Reduced repetitive/same-seller results

## Phase 3: Hybrid retrieval (Medium priority)

Scope:

- Add semantic embeddings for books + user intent
- Blend lexical and semantic scores
- Cache and precompute features

Acceptance criteria:

- Higher CTR/chat-start vs Phase 2 baseline in A/B or staged rollout
- No major latency regression

## Phase 4: Learning loop (Medium priority)

Scope:

- Feedback capture endpoints and event tracking
- Reweight scoring based on observed outcomes

Acceptance criteria:

- Dashboard with weekly trend lines
- Tuned weights improve chat-start and completion rate

---

## 8. Testing Strategy

### 8.1 Unit tests

- Score computation (boundary and weight tests)
- Candidate generation correctness
- Parser/schema fallback cases

### 8.2 Integration tests

- End-to-end for `/api/ai/match` with:
  - normal AI response
  - malformed AI response
  - timeout case
  - empty wanted list

### 8.3 Manual QA scenarios

- New user with 1 wanted book
- Power user with 20 wanted books
- No available exchange books
- Very similar books from same seller

---

## 9. Risks and Mitigations

1. LLM instability
- Mitigation: deterministic baseline + strict validation + fallback

2. Latency growth with catalog size
- Mitigation: prefilter + caching + capped rerank set

3. Cold start user/book
- Mitigation: default category-based recommendations + trending exchange books

4. Overfitting to popularity
- Mitigation: diversity and freshness regularization

---

## 10. Immediate Next Build Steps (Execution Order)

1. Refactor `app/api/ai/match/route.ts` into a pipeline:
- `getCandidates()`
- `deterministicScore()`
- `optionalLlmRerank()`
- `safeResponse()`

2. Add robust parser + schema validation for AI output

3. Add deterministic reasons alongside scores

4. Update `app/pages/exchange/page.tsx` to show:
- breakdown reasons
- fallback notice only when relevant (quietly handled)

5. Add telemetry events (`match_view`, `match_click`, `chat_start`)

---

## 11. Definition of Done

Feature is "better and working" when:

- Exchange API never hard-fails due to AI parsing/model issues
- Matches are returned for valid users with wanted books
- Score/reason quality is consistent and understandable
- Core performance is acceptable (p95 latency and error budget)
- Metrics are visible for ongoing improvement
