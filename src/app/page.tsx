"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Zap, Trophy, Target, ArrowRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { WhackCard } from "@/components/whack/whack-card";

function AnimatedCounter({ target, label }: { target: number; label: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const duration = 1500;
    const steps = 30;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <div className="text-center">
      <div className="font-mono text-3xl font-bold text-white">{count.toLocaleString()}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
}

function FloatingWord({ word, delay }: { word: string; delay: number }) {
  return (
    <motion.span
      className="absolute font-mono text-xs text-indigo-500/20 select-none pointer-events-none"
      initial={{ opacity: 0, y: 100 }}
      animate={{
        opacity: [0, 0.5, 0],
        y: [-20, -200],
        x: [0, Math.random() * 40 - 20],
      }}
      transition={{ duration: 6, delay, repeat: Infinity, ease: "linear" }}
      style={{ left: `${Math.random() * 100}%` }}
    >
      {word}
    </motion.span>
  );
}

const floatingWords = [
  "quantum", "explain", "universe", "philosophy", "consciousness",
  "recursion", "infinity", "paradox", "entropy", "emergence",
  "synergy", "abstract", "catalyse", "transcend", "synthesise",
];

export default function Home() {
  const { data: session } = useSession();
  const [recentWhacks, setRecentWhacks] = useState<unknown[]>([]);
  const [stats, setStats] = useState({ whacks: 0, users: 0 });

  useEffect(() => {
    fetch("/api/whacks?limit=6&sort=newest")
      .then((r) => r.json())
      .then((d) => {
        setRecentWhacks(d.whacks || []);
        setStats({ whacks: d.total || 0, users: 0 });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Floating words background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {floatingWords.map((word, i) => (
          <FloatingWord key={word} word={word} delay={i * 0.8} />
        ))}
      </div>

      {/* Hero */}
      <section className="relative flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="mb-2 font-[family-name:var(--font-heading)] text-6xl font-bold tracking-tight sm:text-8xl">
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              AI
            </span>{" "}
            <span className="text-white typewriter-cursor">WHACK</span>
          </h1>

          <motion.p
            className="mx-auto mb-8 max-w-lg text-lg text-slate-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Fewest words. Greatest response.
            <br />
            <span className="text-slate-500">The opposite of prompt engineering.</span>
          </motion.p>

          <motion.div
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Link href={session ? "/submit" : "/api/auth/signin"}>
              <Button size="lg" className="gap-2 bg-indigo-600 px-8 text-lg hover:bg-indigo-700">
                <Zap size={20} />
                Submit a Whack
              </Button>
            </Link>
            <Link href="/browse">
              <Button size="lg" variant="outline" className="gap-2 border-white/10 px-8 text-lg hover:bg-white/5">
                Browse Whacks
                <ArrowRight size={18} />
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-16 flex gap-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <AnimatedCounter target={stats.whacks} label="Whacks submitted" />
          <AnimatedCounter target={stats.users} label="Whackers" />
        </motion.div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 py-20">
        <h2 className="mb-12 text-center font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
          How It Works
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: "Choose Your Words",
              desc: "Pick as few words as possible (2 is legendary, 10 max). Type them into any AI chatbot.",
              colour: "text-indigo-400",
            },
            {
              icon: Zap,
              title: "Capture the Response",
              desc: "Screenshot the AI's response. The more comprehensive and detailed it is, the better your score.",
              colour: "text-cyan-400",
            },
            {
              icon: Trophy,
              title: "Submit & Compete",
              desc: "Upload your whack. Community votes and rates on comprehensiveness. Climb the leaderboard.",
              colour: "text-amber-400",
            },
          ].map(({ icon: Icon, title, desc, colour }) => (
            <motion.div
              key={title}
              className="rounded-xl border border-white/10 bg-[#1A1A2E] p-6 text-center"
              whileHover={{ scale: 1.03, borderColor: "rgba(99, 102, 241, 0.3)" }}
            >
              <div className={`mb-4 inline-flex rounded-full bg-white/5 p-3 ${colour}`}>
                <Icon size={28} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
              <p className="text-sm text-slate-400">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent whacks */}
      {recentWhacks.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-20">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
              Recent Whacks
            </h2>
            <Link href="/browse" className="text-sm text-indigo-400 hover:text-indigo-300">
              View all <ArrowRight size={14} className="inline" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentWhacks.map((whack: any, i: number) => (
              <WhackCard key={whack.id} whack={whack} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-600">
        AI Whack - Inspired by GoogleWhack. The anti-prompt-engineering challenge.
      </footer>
    </div>
  );
}
