"use client";

import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Zap, Trophy, BookOpen, Plus, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/browse", label: "Browse", icon: Zap },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    { href: "/rules", label: "Rules", icon: BookOpen },
  ];

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-[#0A0A0F]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              AI
            </span>
            <span className="text-white">WHACK</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {session?.user ? (
            <>
              <Link href="/submit">
                <Button size="sm" className="gap-1.5 bg-indigo-600 hover:bg-indigo-700">
                  <Plus size={16} />
                  Submit Whack
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={session.user.image || ""} />
                  <AvatarFallback className="bg-indigo-900 text-xs">
                    {session.user.name?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => signOut()}
                  className="text-sm text-slate-400 hover:text-white"
                >
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <Button
              size="sm"
              onClick={() => signIn()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Sign in
            </Button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-slate-400 hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0A0A0F] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
            {session?.user ? (
              <>
                <Link href="/submit" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full gap-1.5 bg-indigo-600 hover:bg-indigo-700">
                    <Plus size={16} />
                    Submit Whack
                  </Button>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="px-3 py-2 text-left text-sm text-slate-400 hover:text-white"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Button size="sm" onClick={() => signIn()} className="bg-indigo-600 hover:bg-indigo-700">
                Sign in
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
