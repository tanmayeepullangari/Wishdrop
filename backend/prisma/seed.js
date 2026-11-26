import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create demo user
  const passwordHash = await bcrypt.hash('demo123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@wishdrop.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@wishdrop.com',
      passwordHash,
      settings: {
        create: {
          dropThresholdPercent: 10,
          emailNotificationsEnabled: false,
        }
      }
    },
  });

  // Create products
  const product1 = await prisma.product.upsert({
    where: { source_externalId: { source: 'MOCK', externalId: 'MOCK-101' } },
    update: {},
    create: {
      name: 'Sony WH-1000XM5 Wireless Headphones',
      brand: 'Sony',
      category: 'Electronics',
      productUrl: 'https://example.com/sony-headphones',
      source: 'MOCK',
      externalId: 'MOCK-101',
      currentPrice: 348.00,
      currency: 'USD',
      priceHistory: {
        create: [
          { price: 398.00, currency: 'USD', recordedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          { price: 380.00, currency: 'USD', recordedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
          { price: 360.00, currency: 'USD', recordedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
          { price: 348.00, currency: 'USD', recordedAt: new Date() }
        ]
      }
    }
  });

  const product2 = await prisma.product.upsert({
    where: { source_externalId: { source: 'MOCK', externalId: 'MOCK-102' } },
    update: {},
    create: {
      name: 'Nike Air Max 270',
      brand: 'Nike',
      category: 'Shoes',
      productUrl: 'https://example.com/nike-air-max',
      source: 'MOCK',
      externalId: 'MOCK-102',
      currentPrice: 150.00,
      currency: 'USD',
      priceHistory: {
        create: [
          { price: 180.00, currency: 'USD', recordedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
          { price: 160.00, currency: 'USD', recordedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
          { price: 150.00, currency: 'USD', recordedAt: new Date() }
        ]
      }
    }
  });

  // Create wishlist items
  await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: user.id, productId: product1.id } },
    update: {},
    create: {
      userId: user.id,
      productId: product1.id,
      targetPrice: 300.00,
      priority: 'HIGH',
      needType: 'WANT',
      urgency: 'THIS_MONTH',
      priceDrop: 12.5,
      wishDropScore: 65,
    }
  });

  await prisma.wishlistItem.upsert({
    where: { userId_productId: { userId: user.id, productId: product2.id } },
    update: {},
    create: {
      userId: user.id,
      productId: product2.id,
      targetPrice: 140.00,
      priority: 'MEDIUM',
      needType: 'NEED',
      urgency: 'SOMEDAY',
      priceDrop: 6.25,
      wishDropScore: 45,
    }
  });

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
