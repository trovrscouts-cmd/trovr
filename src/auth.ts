import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // For Google OAuth — ensure user exists in DB and name/image are saved
      if (account?.provider === "google") {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! }
          });
          if (existingUser) {
            // Update name and image from Google profile
            await prisma.user.update({
              where: { email: user.email! },
              data: {
                name: (profile as any)?.name || existingUser.name,
                image: (profile as any)?.picture || existingUser.image,
              }
            });
          }
        } catch (e) {
          console.error("Google signIn callback error:", e);
        }
      }
      return true;
    },

    async jwt({ token, user, account, trigger, session }) {
      // On initial sign in, attach user data to token
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.image = user.image;
        // For credentials, role is already on the user object
        token.role = (user as any).role ?? null;
      }

      // On session update (e.g. after setRole is called)
      if (trigger === "update" && session?.role) {
        token.role = session.role;
      }

      // Always re-fetch role from DB on every token refresh
      // This ensures role changes (e.g. from setup page) are reflected immediately
      if (token.id) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { name: true, role: true, image: true }
          });
          if (dbUser) {
            token.name = dbUser.name ?? token.name;
            token.role = dbUser.role ?? null;
            token.image = dbUser.image ?? token.image;
          } else {
            // User was deleted from the database
            return null as any;
          }
        } catch (e) {
          // DB not reachable — keep existing token data
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.image = token.image as string;
        (session.user as any).role = token.role as string | null;
      }
      return session;
    }
  },
  pages: {
    signIn: "/auth/signin",
    newUser: "/auth/setup",
  },
  debug: process.env.NODE_ENV === "development",
});
