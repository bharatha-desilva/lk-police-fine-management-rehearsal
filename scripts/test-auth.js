#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Test user count
    const userCount = await prisma.user.count();
    console.log(`📊 Current users in database: ${userCount}`);
    
    // Test violation types count
    const violationTypeCount = await prisma.violationType.count();
    console.log(`📊 Current violation types in database: ${violationTypeCount}`);
    
    // List all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    
    console.log('\n👥 Users in database:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email}) - ${user.role} - Created: ${user.createdAt.toISOString()}`);
    });
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

async function testUserCreation() {
  try {
    console.log('\n🧪 Testing user creation...');
    
    const testUser = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        role: 'DRIVER',
      },
    });
    
    console.log('✅ Test user created successfully:', testUser.id);
    
    // Clean up - delete the test user
    await prisma.user.delete({
      where: { id: testUser.id },
    });
    
    console.log('✅ Test user cleaned up');
    return true;
  } catch (error) {
    console.error('❌ User creation test failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Testing Police Fine Management System Database Integration\n');
  
  const dbConnection = await testDatabaseConnection();
  
  if (dbConnection) {
    await testUserCreation();
  }
  
  console.log('\n🎯 Next steps:');
  console.log('1. Start the development server: npm run dev');
  console.log('2. Visit http://localhost:3000');
  console.log('3. Try signing in with Google OAuth');
  console.log('4. Check the database to see if users are created');
}

main()
  .catch((error) => {
    console.error('❌ Test failed:', error);
    process.exit(1);
  });
