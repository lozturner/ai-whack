import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./db";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  providers: [
    // GitHub OAuth - configure GITHUB_ID and GITHUB_SECRET in .env
    ...(process.env.GITHUB_ID
      ? [
          GithubProvider({
            clientId: process.env.GITHUB_ID!,
            clientSecret: process.env.GITHUB_SECRET!,
          }),
        ]
      : []),
    // Demo credentials provider for local dev without OAuth
    CredentialsProvider({
      name: "Demo Account",
      credentials: {
        name: { label: "Display Name", type: "text", placeholder: "Whacker" },
      },
      async authorize(credentials) {
        if (!credentials?.name) return null;
        const name = credentials.name.trim() || "Demo User";
        // Find or create demo user
        let user = await prisma.user.findFirst({
          where: { email: `${name.toLowerCase().replace(/\s+/g, ".")}@demo.aiwhack` },
        });
        if (!user) {
          user = await prisma.user.create({
            data: {
              name,
              email: `${name.toLowerCase().replace(/\s+/g, ".")}@demo.aiwhack`,
              username: name.toLowerCase().replace(/\s+/g, "_"),
            },
          });
        }
        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
};
