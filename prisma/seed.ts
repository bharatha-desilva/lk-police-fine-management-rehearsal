import { PrismaClient, UserRole, SeverityLevel } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create violation types
  const violationTypes = await Promise.all([
    prisma.violationType.upsert({
      where: { name: 'Speeding' },
      update: {},
      create: {
        name: 'Speeding',
        description: 'Exceeding the posted speed limit',
        fineAmount: 5000.00,
        category: 'Traffic Violation',
        severityLevel: SeverityLevel.MEDIUM,
      },
    }),
    prisma.violationType.upsert({
      where: { name: 'Red Light Violation' },
      update: {},
      create: {
        name: 'Red Light Violation',
        description: 'Running a red traffic light',
        fineAmount: 7500.00,
        category: 'Traffic Violation',
        severityLevel: SeverityLevel.HIGH,
      },
    }),
    prisma.violationType.upsert({
      where: { name: 'Illegal Parking' },
      update: {},
      create: {
        name: 'Illegal Parking',
        description: 'Parking in a restricted area or blocking traffic',
        fineAmount: 2500.00,
        category: 'Parking Violation',
        severityLevel: SeverityLevel.LOW,
      },
    }),
    prisma.violationType.upsert({
      where: { name: 'Driving Without License' },
      update: {},
      create: {
        name: 'Driving Without License',
        description: 'Operating a vehicle without a valid driver license',
        fineAmount: 15000.00,
        category: 'License Violation',
        severityLevel: SeverityLevel.HIGH,
      },
    }),
    prisma.violationType.upsert({
      where: { name: 'Drunk Driving' },
      update: {},
      create: {
        name: 'Drunk Driving',
        description: 'Operating a vehicle under the influence of alcohol',
        fineAmount: 25000.00,
        category: 'Serious Violation',
        severityLevel: SeverityLevel.HIGH,
      },
    }),
  ]);

  console.log('✅ Violation types created:', violationTypes.length);

  // Create test users (these will be created when they first sign in)
  // For now, we'll create some placeholder users for testing
  const testUsers = await Promise.all([
    // Test Driver
    prisma.user.upsert({
      where: { email: 'driver@test.com' },
      update: {},
      create: {
        email: 'driver@test.com',
        name: 'John Driver',
        role: UserRole.DRIVER,
        licenseNumber: 'SL123456789',
        phoneNumber: '+94771234567',
      },
    }),
    // Test Police Officer
    prisma.user.upsert({
      where: { email: 'officer@test.com' },
      update: {},
      create: {
        email: 'officer@test.com',
        name: 'Sarah Officer',
        role: UserRole.OFFICER,
        badgeNumber: 'PO987654321',
        station: 'Colombo Central Police Station',
        phoneNumber: '+94779876543',
      },
    }),
    // Test Admin
    prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        email: 'admin@test.com',
        name: 'Admin User',
        role: UserRole.ADMIN,
        phoneNumber: '+94771111111',
      },
    }),
  ]);

  console.log('✅ Test users created:', testUsers.length);

  // Create sample fines
  const driver = testUsers.find(user => user.role === UserRole.DRIVER);
  const officer = testUsers.find(user => user.role === UserRole.OFFICER);
  const speedingViolation = violationTypes.find(vt => vt.name === 'Speeding');
  const parkingViolation = violationTypes.find(vt => vt.name === 'Illegal Parking');

  if (driver && officer && speedingViolation && parkingViolation) {
    const sampleFines = await Promise.all([
      prisma.fine.create({
        data: {
          driverId: driver.id,
          officerId: officer.id,
          violationTypeId: speedingViolation.id,
          amount: speedingViolation.fineAmount,
          locationLat: 6.9271,
          locationLng: 79.8612,
          locationAddress: 'Galle Road, Colombo 03',
          status: 'PENDING',
          notes: 'Vehicle was traveling at 75 km/h in a 50 km/h zone',
          evidencePhotos: ['https://example.com/photo1.jpg'],
        },
      }),
      prisma.fine.create({
        data: {
          driverId: driver.id,
          officerId: officer.id,
          violationTypeId: parkingViolation.id,
          amount: parkingViolation.fineAmount,
          locationLat: 6.9271,
          locationLng: 79.8612,
          locationAddress: 'Marine Drive, Colombo 01',
          status: 'PAID',
          notes: 'Vehicle parked in no-parking zone during peak hours',
          evidencePhotos: ['https://example.com/photo2.jpg'],
          paidAt: new Date(),
        },
      }),
    ]);

    console.log('✅ Sample fines created:', sampleFines.length);

    // Create sample fine notes
    const fineNote = await prisma.fineNote.create({
      data: {
        fineId: sampleFines[0].id,
        officerId: officer.id,
        content: 'Driver was cooperative during the stop. Explained the speed limit clearly.',
      },
    });

    console.log('✅ Sample fine note created');
  }

  console.log('🎉 Database seeding completed successfully!');
  console.log('');
  console.log('📝 Test Accounts:');
  console.log('  Driver: driver@test.com');
  console.log('  Officer: officer@test.com');
  console.log('  Admin: admin@test.com');
  console.log('');
  console.log('💡 Note: These are placeholder accounts. Real users will be created when they sign in with Google OAuth.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
