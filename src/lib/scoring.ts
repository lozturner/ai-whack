export interface ScoreInput {
  wordCount: number;
  communityScore: number;
  comprehensiveRating: number;
  ratingCount: number;
}

export function calculateWacScore(input: ScoreInput): number {
  const { wordCount, communityScore, comprehensiveRating, ratingCount } = input;

  const wordMultiplier = 10 / Math.max(wordCount, 1);

  const sign = communityScore >= 0 ? 1 : -1;
  const voteComponent = sign * Math.log2(Math.abs(communityScore) + 1) * 10;

  const ratingConfidence = Math.min(ratingCount / 10, 1.0);
  const ratingComponent = comprehensiveRating * 20 * ratingConfidence;

  return Math.round((voteComponent + ratingComponent) * wordMultiplier * 100) / 100;
}

export type TierName = "LEGENDARY" | "EPIC" | "RARE" | "UNCOMMON" | "COMMON" | "NOVICE";

export interface Tier {
  name: TierName;
  colour: string;
  bgColour: string;
  glow?: string;
}

export function getTier(wordCount: number): Tier {
  if (wordCount <= 2) return { name: "LEGENDARY", colour: "#F59E0B", bgColour: "#78350F", glow: "0 0 20px rgba(245, 158, 11, 0.5)" };
  if (wordCount === 3) return { name: "EPIC", colour: "#A855F7", bgColour: "#581C87" };
  if (wordCount === 4) return { name: "RARE", colour: "#3B82F6", bgColour: "#1E3A5F" };
  if (wordCount === 5) return { name: "UNCOMMON", colour: "#22C55E", bgColour: "#14532D" };
  if (wordCount <= 7) return { name: "COMMON", colour: "#94A3B8", bgColour: "#334155" };
  return { name: "NOVICE", colour: "#D97706", bgColour: "#451A03" };
}

export const AI_MODELS = [
  { id: "chatgpt", name: "ChatGPT", vendor: "OpenAI" },
  { id: "claude", name: "Claude", vendor: "Anthropic" },
  { id: "gemini", name: "Gemini", vendor: "Google" },
  { id: "copilot", name: "Copilot", vendor: "Microsoft" },
  { id: "llama", name: "Llama", vendor: "Meta" },
  { id: "mistral", name: "Mistral", vendor: "Mistral AI" },
  { id: "perplexity", name: "Perplexity", vendor: "Perplexity AI" },
  { id: "grok", name: "Grok", vendor: "xAI" },
  { id: "deepseek", name: "DeepSeek", vendor: "DeepSeek" },
  { id: "other", name: "Other", vendor: "" },
] as const;
