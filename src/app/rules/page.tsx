"use client";

import { motion } from "framer-motion";
import { Target, Zap, Trophy, AlertTriangle, HelpCircle, Scale, Star, Hash } from "lucide-react";
import { getTier } from "@/lib/scoring";

const tiers = [2, 3, 4, 5, 6, 8].map((wc) => ({ wordCount: wc, tier: getTier(wc) }));

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="mb-2 font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
          Rules & How to Play
        </h1>
        <p className="mb-12 text-slate-400">
          Everything you need to know about AI Whack
        </p>

        {/* What is AI Whack */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Target className="text-indigo-400" size={24} />
            What is AI Whack?
          </h2>
          <div className="rounded-xl border border-white/10 bg-[#1A1A2E] p-6 text-slate-300 leading-relaxed">
            <p className="mb-3">
              AI Whack is the <strong className="text-white">opposite of prompt engineering</strong>.
              Instead of crafting elaborate prompts to get specific results, the challenge is to use
              the <strong className="text-white">fewest words possible</strong> to get the
              <strong className="text-white"> most comprehensive AI response</strong>.
            </p>
            <p>
              Inspired by GoogleWhack (where you'd find two words that returned exactly one Google
              result), AI Whack challenges you to find the minimal input that produces maximum output
              from any AI chatbot.
            </p>
          </div>
        </section>

        {/* How to play */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Zap className="text-cyan-400" size={24} />
            How to Play
          </h2>
          <div className="space-y-4">
            {[
              { step: 1, title: "Choose your words", desc: "Pick as few words as possible. 2 words is the gold standard - Legendary tier. Maximum 10 words allowed." },
              { step: 2, title: "Type them into any AI", desc: "Use ChatGPT, Claude, Gemini, Copilot, or any AI chatbot. Type your words exactly as your prompt." },
              { step: 3, title: "Screenshot the response", desc: "If the AI gives a comprehensive, detailed response - screenshot it! That's your proof." },
              { step: 4, title: "Submit your whack", desc: "Upload your screenshot, select which model you used, and submit. The community will vote and rate your whack." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-4 rounded-xl border border-white/10 bg-[#1A1A2E] p-5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {step}
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-white">{title}</h3>
                  <p className="text-sm text-slate-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tier system */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Star className="text-amber-400" size={24} />
            Tier System
          </h2>
          <div className="overflow-hidden rounded-xl border border-white/10">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Words</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Tier</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">Multiplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { words: "2", tier: "LEGENDARY", colour: "#F59E0B", bg: "#78350F", mult: "5.0x" },
                  { words: "3", tier: "EPIC", colour: "#A855F7", bg: "#581C87", mult: "3.33x" },
                  { words: "4", tier: "RARE", colour: "#3B82F6", bg: "#1E3A5F", mult: "2.5x" },
                  { words: "5", tier: "UNCOMMON", colour: "#22C55E", bg: "#14532D", mult: "2.0x" },
                  { words: "6-7", tier: "COMMON", colour: "#94A3B8", bg: "#334155", mult: "1.4-1.7x" },
                  { words: "8-10", tier: "NOVICE", colour: "#D97706", bg: "#451A03", mult: "1.0-1.25x" },
                ].map(({ words, tier, colour, bg, mult }) => (
                  <tr key={tier} className="bg-[#1A1A2E]">
                    <td className="px-4 py-3 font-mono text-white">{words}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase"
                        style={{ color: colour, backgroundColor: bg }}
                      >
                        {tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm text-slate-300">{mult}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Scoring */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Hash className="text-green-400" size={24} />
            Scoring
          </h2>
          <div className="rounded-xl border border-white/10 bg-[#1A1A2E] p-6 text-slate-300">
            <p className="mb-4">Your WAC Score is calculated from three factors:</p>
            <ol className="mb-4 list-inside list-decimal space-y-2 text-sm">
              <li><strong className="text-white">Word count multiplier</strong> - Fewer words = much higher multiplier (2 words gets 5x)</li>
              <li><strong className="text-white">Community votes</strong> - Upvotes and downvotes from other users (logarithmic scaling)</li>
              <li><strong className="text-white">Comprehensiveness rating</strong> - 1-5 star ratings from the community</li>
            </ol>
            <p className="text-sm text-slate-400">
              The word count is the dominant factor. A 2-word whack with decent ratings will
              almost always outrank a 10-word whack with amazing ratings.
            </p>
          </div>
        </section>

        {/* Community guidelines */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Scale className="text-purple-400" size={24} />
            Community Guidelines
          </h2>
          <div className="rounded-xl border border-white/10 bg-[#1A1A2E] p-6">
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="mt-1 text-green-400">&#10003;</span>
                Submit genuine, unedited screenshots of real AI responses
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-green-400">&#10003;</span>
                Rate whacks honestly based on how comprehensive the AI response actually is
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-green-400">&#10003;</span>
                Try different models - some may respond more comprehensively to fewer words
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-red-400">&#10007;</span>
                Don't submit edited or fabricated screenshots
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-red-400">&#10007;</span>
                Don't use system prompts, custom instructions, or pre-configured contexts
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-red-400">&#10007;</span>
                Don't spam or submit low-quality whacks to game the system
              </li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <HelpCircle className="text-cyan-400" size={24} />
            FAQ
          </h2>
          <div className="space-y-3">
            {[
              {
                q: "Can I use more than 2 words?",
                a: "Yes, up to 10 words maximum. But fewer words earn a higher tier and score multiplier. 2 words is the ultimate goal.",
              },
              {
                q: "Does the AI model matter?",
                a: "Any publicly available AI chatbot counts. Different models respond differently to minimal prompts - part of the fun is finding which model is most 'whackable'.",
              },
              {
                q: "Can I submit the same words for different models?",
                a: "Yes! Same prompt on different models counts as separate whacks. Compare how each model handles it.",
              },
              {
                q: "How is 'comprehensive' defined?",
                a: "That's up to the community. Voters and raters decide how comprehensive they think the response is. Generally: longer, more detailed, well-structured responses score higher.",
              },
              {
                q: "What about custom system prompts?",
                a: "Not allowed. The AI should be in its default state with no custom instructions. The whack is purely about the words you type.",
              },
            ].map(({ q, a }) => (
              <div key={q} className="rounded-xl border border-white/10 bg-[#1A1A2E] p-5">
                <h3 className="mb-2 font-semibold text-white">{q}</h3>
                <p className="text-sm text-slate-400">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Terms */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <AlertTriangle className="text-amber-400" size={24} />
            Terms & Conditions
          </h2>
          <div className="rounded-xl border border-white/10 bg-[#1A1A2E] p-6 text-sm text-slate-400 leading-relaxed">
            <p className="mb-3">
              AI Whack is a free, community-driven project for entertainment and educational purposes.
            </p>
            <ul className="list-inside list-disc space-y-2">
              <li>Submissions are public and may be viewed, voted on, and rated by any user</li>
              <li>We reserve the right to remove submissions that violate community guidelines</li>
              <li>Screenshots are stored on our servers and may be moderated</li>
              <li>There are no monetary prizes - bragging rights and leaderboard glory only</li>
              <li>We are not affiliated with any AI provider (OpenAI, Anthropic, Google, etc.)</li>
              <li>By submitting, you confirm the screenshot is genuine and unedited</li>
              <li>Maximum 10 submissions per 24-hour period per account</li>
            </ul>
          </div>
        </section>
      </motion.div>
    </div>
  );
}
