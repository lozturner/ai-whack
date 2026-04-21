import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function calculateWacScore(input: { wordCount: number; communityScore: number; comprehensiveRating: number; ratingCount: number }): number {
  const { wordCount, communityScore, comprehensiveRating, ratingCount } = input;
  const wordMultiplier = 10 / Math.max(wordCount, 1);
  const sign = communityScore >= 0 ? 1 : -1;
  const voteComponent = sign * Math.log2(Math.abs(communityScore) + 1) * 10;
  const ratingConfidence = Math.min(ratingCount / 10, 1.0);
  const ratingComponent = comprehensiveRating * 20 * ratingConfidence;
  return Math.round((voteComponent + ratingComponent) * wordMultiplier * 100) / 100;
}

async function main() {
  // Create demo users
  const alice = await prisma.user.upsert({
    where: { email: "alice@demo.aiwhack" },
    update: {},
    create: { name: "Alice Whacker", email: "alice@demo.aiwhack", username: "alice_whacker", totalWhacks: 3 },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@demo.aiwhack" },
    update: {},
    create: { name: "Bob Prompts", email: "bob@demo.aiwhack", username: "bob_prompts", totalWhacks: 2 },
  });

  const charlie = await prisma.user.upsert({
    where: { email: "charlie@demo.aiwhack" },
    update: {},
    create: { name: "Charlie Minimal", email: "charlie@demo.aiwhack", username: "charlie_minimal", totalWhacks: 2 },
  });

  const sampleWhacks = [
    {
      promptWords: "quantum consciousness",
      wordCount: 2,
      aiModel: "chatgpt",
      screenshotUrl: "/uploads/sample-1.png",
      description: "Just two words and ChatGPT wrote an entire essay on the intersection of quantum mechanics and consciousness.",
      communityScore: 42,
      comprehensiveRating: 4.5,
      ratingCount: 12,
      userId: alice.id,
    },
    {
      promptWords: "explain everything",
      wordCount: 2,
      aiModel: "claude",
      screenshotUrl: "/uploads/sample-2.png",
      description: "Claude absolutely went off. Covered philosophy, science, history, and the meaning of life.",
      communityScore: 38,
      comprehensiveRating: 4.8,
      ratingCount: 15,
      userId: bob.id,
    },
    {
      promptWords: "recursive paradox",
      wordCount: 2,
      aiModel: "gemini",
      screenshotUrl: "/uploads/sample-3.png",
      description: "Gemini gave a mind-bending deep dive into self-referential paradoxes.",
      communityScore: 29,
      comprehensiveRating: 4.2,
      ratingCount: 8,
      userId: charlie.id,
    },
    {
      promptWords: "synthesise chaos theory",
      wordCount: 3,
      aiModel: "chatgpt",
      screenshotUrl: "/uploads/sample-4.png",
      description: "Three words. Got a full breakdown of butterfly effects, Lorenz attractors, and emergent complexity.",
      communityScore: 21,
      comprehensiveRating: 4.0,
      ratingCount: 10,
      userId: alice.id,
    },
    {
      promptWords: "entropy emergence creativity",
      wordCount: 3,
      aiModel: "claude",
      screenshotUrl: "/uploads/sample-5.png",
      description: "Claude connected thermodynamics, complex systems, and creative processes in one sweeping response.",
      communityScore: 18,
      comprehensiveRating: 3.9,
      ratingCount: 7,
      userId: bob.id,
    },
    {
      promptWords: "deconstruct human motivation",
      wordCount: 3,
      aiModel: "gemini",
      screenshotUrl: "/uploads/sample-6.png",
      communityScore: 15,
      comprehensiveRating: 3.7,
      ratingCount: 6,
      userId: charlie.id,
    },
    {
      promptWords: "why does music exist",
      wordCount: 5,
      aiModel: "chatgpt",
      screenshotUrl: "/uploads/sample-7.png",
      description: "Five words that triggered a deep response covering evolution, neuroscience, culture, and emotion.",
      communityScore: 12,
      comprehensiveRating: 4.1,
      ratingCount: 9,
      userId: alice.id,
    },
  ];

  for (const data of sampleWhacks) {
    const wacScore = calculateWacScore(data);
    await prisma.whack.create({
      data: { ...data, wacScore },
    });
  }

  console.log("Seeded database with sample data");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
