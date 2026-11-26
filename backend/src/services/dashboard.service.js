import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardSummary = async (userId) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false },
    include: { product: true }
  });

  const staleDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

  let highPriority = 0;
  let recentPriceDrops = 0;
  let targetReached = 0;
  let staleItemsCount = 0;
  let estimatedValue = 0;
  let potentialSavings = 0;

  for (const item of items) {
    if (item.priority === 'HIGH') highPriority++;
    if (item.priceDrop && item.priceDrop > 0) recentPriceDrops++;
    if (item.targetReached) targetReached++;
    
    // Stale logic
    if (item.addedAt < staleDate && 
       (!item.priceDrop || item.priceDrop < 5) && 
       (item.priority === 'LOW' || item.needType === 'WANT')) {
      staleItemsCount++;
    }

    estimatedValue += item.product.currentPrice;
    if (item.targetPrice && item.product.currentPrice > item.targetPrice) {
      // Potential savings if they wait to buy at target price
      potentialSavings += (item.product.currentPrice - item.targetPrice);
    }
  }

  const unreadNotifications = await prisma.notification.count({
    where: { userId, isRead: false }
  });

  return {
    totalActive: items.length,
    highPriority,
    recentPriceDrops,
    targetReached,
    staleItems: staleItemsCount,
    estimatedValue,
    potentialSavings,
    unreadNotifications
  };
};

export const getPriorityPicks = async (userId) => {
  return await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false },
    orderBy: { wishDropScore: 'desc' },
    take: 5,
    include: { product: true }
  });
};

export const getRecentPriceDrops = async (userId) => {
  return await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false, priceDrop: { gt: 0 } },
    orderBy: { priceDrop: 'desc' },
    include: { product: true }
  });
};

export const getTargetReached = async (userId) => {
  return await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false, targetReached: true },
    include: { product: true }
  });
};

export const getAlmostAtTarget = async (userId) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false, targetReached: false, targetPrice: { not: null } },
    include: { product: true }
  });

  return items.filter(item => {
    const threshold = item.targetPrice * 1.05;
    return item.product.currentPrice <= threshold;
  });
};

export const getStaleItems = async (userId) => {
  const staleDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  return await prisma.wishlistItem.findMany({
    where: { 
      userId, 
      archived: false, 
      purchased: false,
      addedAt: { lt: staleDate },
      AND: [
        {
          OR: [
            { priceDrop: null },
            { priceDrop: { lt: 5 } }
          ]
        },
        {
          OR: [
            { priority: 'LOW' },
            { needType: 'WANT' }
          ]
        }
      ]
    },
    include: { product: true }
  });
};
