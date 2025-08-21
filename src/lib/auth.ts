import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { prisma } from './db';

// Get admin emails from environment variable
const getAdminEmails = (): string[] => {
  const adminEmails = process.env.ADMIN_EMAILS;
  if (!adminEmails) return [];
  return adminEmails.split(',').map(email => email.trim().toLowerCase());
};

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log('🔐 SignIn callback triggered:', { 
        email: user.email, 
        provider: account?.provider,
        userId: user.id 
      });

      if (account?.provider === 'google' && user.email) {
        try {
          // Check if user exists in database
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email },
          });

          console.log('🔍 Database lookup result:', dbUser ? 'User found' : 'User not found');

          if (!dbUser) {
            // Create new user
            const adminEmails = getAdminEmails();
            const role = adminEmails.includes(user.email.toLowerCase()) ? 'ADMIN' : 'DRIVER';
            
            console.log('👤 Creating new user with role:', role);
            
            dbUser = await prisma.user.create({
              data: {
                email: user.email,
                name: user.name,
                image: user.image,
                role,
              },
            });

            console.log('✅ New user created:', dbUser.id);
          } else {
            console.log('✅ Existing user found:', dbUser.id, 'Role:', dbUser.role);
          }

          // Update the user object with database data
          user.id = dbUser.id;
          user.role = dbUser.role;
          
          console.log('🔄 Updated user object:', { id: user.id, role: user.role });
        } catch (error) {
          console.error('❌ Error during sign in:', error);
          return false;
        }
      }
      return true;
    },
    async session({ session, token }) {
      console.log('📋 Session callback:', { 
        tokenId: token.id, 
        tokenRole: token.role,
        sessionUser: session.user?.email 
      });

      // Send properties to the client, like an access_token and user id from a provider.
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.accessToken = token.accessToken;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      console.log('🎫 JWT callback:', { 
        tokenId: token.id, 
        tokenRole: token.role,
        userEmail: user?.email,
        accountProvider: account?.provider 
      });

      // Persist the OAuth access_token and or the user id to the token right after signin
      if (account && user) {
        token.accessToken = account.access_token;
        token.id = user.id;
        token.role = user.role;
        
        console.log('🔄 Updated token with user data:', { id: token.id, role: token.role });
      }
      
      // Update role from database if it has changed
      if (token.id) {
        try {
          const currentUser = await prisma.user.findUnique({
            where: { id: token.id as string },
          });
          if (currentUser && currentUser.role !== token.role) {
            console.log('🔄 Updating token role from database:', currentUser.role);
            token.role = currentUser.role;
          }
        } catch (error) {
          console.error('❌ Error fetching user from database:', error);
        }
      }
      
      return token;
    },
  },
  pages: {
    signIn: '/signin',
    signOut: '/signout',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
