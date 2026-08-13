/**
 * Data-source abstraction layer.
 *
 * Every function here is currently backed by the local mock dataset
 * (lib/mock-data.ts). To go live, swap the implementation body for a call
 * to a real provider — the function signatures and return types are the
 * contract the rest of the app is built against, so no UI code needs to
 * change.
 *
 * Suggested real providers:
 *  - Market data / fundamentals: Financial Modeling Prep, Yahoo Finance
 *    (via RapidAPI or yfinance-compatible proxy), Alpha Vantage.
 *  - News: finanzen.net RSS feeds per ISIN/ticker, or a scraping proxy.
 *  - Sentiment / summarization: an LLM API (e.g. OpenAI GPT-4o, or
 *    Anthropic Claude) run server-side over the raw article text.
 */

import type { Asset, AssetWithNews, NewsItem, Sentiment } from "./types";
import {
  ASSETS,
  getAssetById,
  getAssetWithNews,
  getNewsForAsset,
  searchAssets,
} from "./mock-data";

// --- Search & lookup --------------------------------------------------

export async function apiSearchAssets(query: string): Promise<Asset[]> {
  // TODO(real API): GET https://financialmodelingprep.com/api/v3/search?query=...
  return Promise.resolve(searchAssets(query));
}

export async function apiGetAsset(id: string): Promise<Asset | undefined> {
  // TODO(real API): fetch quote + fundamentals by ticker/ISIN and merge.
  return Promise.resolve(getAssetById(id));
}

export async function apiGetAssetWithNews(
  id: string
): Promise<AssetWithNews | undefined> {
  return Promise.resolve(getAssetWithNews(id));
}

export async function apiListAssets(): Promise<Asset[]> {
  return Promise.resolve(ASSETS);
}

// --- News (finanzen.net) ------------------------------------------------

export interface FinanzenNetFeedOptions {
  isin?: string;
  ticker?: string;
  limit?: number;
}

/**
 * In production this would call a scraper/proxy that fetches
 * https://www.finanzen.net/aktien/<slug>/news or the RSS endpoint for a
 * given ISIN, then normalizes the HTML/RSS into `NewsItem[]` (minus the
 * sentiment fields, which are filled in by `apiAnalyzeSentiment` below).
 */
export async function apiFetchFinanzenNetNews(
  assetId: string,
  _opts: FinanzenNetFeedOptions = {}
): Promise<NewsItem[]> {
  // TODO(real API): scrape/RSS-fetch finanzen.net, then run apiAnalyzeSentiment
  // on each article body before returning.
  return Promise.resolve(getNewsForAsset(assetId));
}

// --- AI sentiment analysis ----------------------------------------------

export interface SentimentAnalysisResult {
  sentiment: Sentiment;
  score: number; // 0-100
  summary: string[]; // bullet points: impact on price
}

/**
 * Swap this for a real LLM call, e.g.:
 *
 *   const res = await openai.chat.completions.create({
 *     model: "gpt-4o",
 *     messages: [
 *       { role: "system", content: SENTIMENT_SYSTEM_PROMPT },
 *       { role: "user", content: articleText },
 *     ],
 *     response_format: { type: "json_object" },
 *   });
 *
 * and parse `{ sentiment, score, summary }` from the response.
 */
export async function apiAnalyzeSentiment(
  articleTitle: string,
  articleText: string
): Promise<SentimentAnalysisResult> {
  // TODO(real API): call an LLM (OpenAI GPT-4o / Claude) with the article
  // and a structured-output schema for { sentiment, score, summary[] }.
  void articleTitle;
  void articleText;
  return Promise.resolve({
    sentiment: "Neutral",
    score: 50,
    summary: ["KI-Zusammenfassung nicht verfügbar (Mock-Modus)."],
  });
}

// --- Forecast scenarios ---------------------------------------------------

/**
 * The bull/base/bear scenario paths are currently generated deterministically
 * from mock drift assumptions (lib/mock-data.ts:genForecast). In production
 * this could call an internal quant model or an LLM-assisted scenario
 * generator seeded with consensus analyst estimates, macro assumptions, and
 * technical indicators.
 */
export async function apiGetForecast(assetId: string) {
  const asset = await apiGetAsset(assetId);
  return asset?.forecast;
}
