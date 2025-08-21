#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Police Fine Management System Database...\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local file not found!');
  console.log('Please create a .env.local file with the following variables:');
  console.log('');
  console.log('DATABASE_URL="postgresql://username:password@host:port/database"');
  console.log('NEXTAUTH_SECRET="your-nextauth-secret-key-here"');
  console.log('NEXTAUTH_URL="http://localhost:3000"');
  console.log('GOOGLE_CLIENT_ID="your-google-client-id"');
  console.log('GOOGLE_CLIENT_SECRET="your-google-client-secret"');
  console.log('ADMIN_EMAILS="admin@yourdomain.com"');
  console.log('');
  process.exit(1);
}

try {
  // Generate Prisma client
  console.log('📦 Generating Prisma client...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  // Push schema to database
  console.log('🗄️  Pushing schema to database...');
  execSync('npx prisma db push', { stdio: 'inherit' });
  
  // Seed the database
  console.log('🌱 Seeding database...');
  execSync('npm run db:seed', { stdio: 'inherit' });
  
  console.log('\n✅ Database setup completed successfully!');
  console.log('');
  console.log('🎯 Next steps:');
  console.log('1. Start the development server: npm run dev');
  console.log('2. Visit http://localhost:3000');
  console.log('3. Sign in with Google OAuth');
  console.log('');
  console.log('📝 Test accounts (if you want to use them):');
  console.log('  Driver: driver@test.com');
  console.log('  Officer: officer@test.com');
  console.log('  Admin: admin@test.com');
  console.log('');
  console.log('💡 Note: Real users will be created automatically when they sign in with Google OAuth.');
  
} catch (error) {
  console.error('❌ Error during database setup:', error.message);
  process.exit(1);
}
