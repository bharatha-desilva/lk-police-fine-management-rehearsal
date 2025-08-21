const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTestFines() {
  try {
    console.log('Creating test fines...');

    // Get existing users and violation types
    const drivers = await prisma.user.findMany({
      where: { role: 'DRIVER' },
      select: { id: true, name: true, email: true }
    });

    const officers = await prisma.user.findMany({
      where: { role: 'OFFICER' },
      select: { id: true, name: true, email: true }
    });

    const violationTypes = await prisma.violationType.findMany({
      select: { id: true, name: true, fineAmount: true }
    });

    if (drivers.length === 0) {
      console.log('No drivers found in database');
      return;
    }

    if (officers.length === 0) {
      console.log('No officers found in database');
      return;
    }

    if (violationTypes.length === 0) {
      console.log('No violation types found in database');
      return;
    }

    console.log(`Found ${drivers.length} drivers, ${officers.length} officers, ${violationTypes.length} violation types`);

    // Create test fines
    const testFines = [
      {
        driverId: drivers[0].id,
        officerId: officers[0].id,
        violationTypeId: violationTypes[0].id,
        amount: violationTypes[0].fineAmount,
        locationAddress: 'Colombo 03, Sri Lanka',
        locationLat: 6.9271,
        locationLng: 79.8612,
        status: 'PENDING',
        notes: 'Speeding in residential area',
        issuedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      },
      {
        driverId: drivers[0].id,
        officerId: officers[0].id,
        violationTypeId: violationTypes[1]?.id || violationTypes[0].id,
        amount: violationTypes[1]?.fineAmount || violationTypes[0].fineAmount,
        locationAddress: 'Kandy Road, Sri Lanka',
        locationLat: 7.2906,
        locationLng: 80.6337,
        status: 'PAID',
        notes: 'Parking violation in no-parking zone',
        issuedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        paidAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      },
      {
        driverId: drivers[0].id,
        officerId: officers[0].id,
        violationTypeId: violationTypes[2]?.id || violationTypes[0].id,
        amount: violationTypes[2]?.fineAmount || violationTypes[0].fineAmount,
        locationAddress: 'Galle Road, Colombo',
        locationLat: 6.9271,
        locationLng: 79.8612,
        status: 'DISPUTED',
        notes: 'Traffic light violation - driver claims light was malfunctioning',
        issuedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      }
    ];

    // Create fines
    for (const fineData of testFines) {
      const fine = await prisma.fine.create({
        data: fineData
      });
      console.log(`Created fine: ${fine.id} - ${fineData.status} - ${fineData.amount} LKR`);
    }

    // Create some fine notes
    const fines = await prisma.fine.findMany({
      where: { status: 'DISPUTED' },
      select: { id: true }
    });

    if (fines.length > 0) {
      await prisma.fineNote.create({
        data: {
          fineId: fines[0].id,
          officerId: officers[0].id,
          content: 'Driver has submitted evidence of traffic light malfunction. Investigation required.',
          type: 'INVESTIGATION'
        }
      });
      console.log('Created fine note for disputed fine');
    }

    console.log('Test fines created successfully!');
    console.log(`Total fines in database: ${await prisma.fine.count()}`);

  } catch (error) {
    console.error('Error creating test fines:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestFines();
