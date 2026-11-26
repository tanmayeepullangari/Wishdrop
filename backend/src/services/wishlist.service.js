import { PrismaClient } from '@prisma/client';
import { getOrCreateProduct } from './product.service.js';
import { calcWishDropScore, isTargetReached } from '../utils/priceCalc.utils.js';

const prisma = new PrismaClient();

export const getWishlist = async (userId, filters = {}) => {
  const whereClause = {
    userId,
    archived: filters.archived === 'true',
    purchased: filters.purchased === 'true',
  };

  if (filters.priority) whereClause.priority = filters.priority;
  if (filters.needType) whereClause.needType = filters.needType;
  if (filters.targetReached) whereClause.targetReached = filters.targetReached === 'true';

  // Apply priority and needType filters directly in DB query
  if (filters.filter === 'HIGH_PRIORITY') {
    whereClause.priority = 'HIGH';
  } else if (filters.filter === 'NEED') {
    whereClause.needType = 'NEED';
  }

  let items = await prisma.wishlistItem.findMany({
    where: whereClause,
    include: {
      product: {
        include: {
          priceHistory: { orderBy: { recordedAt: 'asc' } }
        }
      }
    },
    orderBy: { wishDropScore: 'desc' }
  });

  // Calculate dynamic fields for each item
  items = items.map(item => {
    const product = item.product;
    let priceDrop = item.priceDrop;
    if ((priceDrop == null || priceDrop === 0) && product?.priceHistory?.length > 1) {
      const highest = Math.max(...product.priceHistory.map(h => h.price), product.currentPrice);
      if (highest > product.currentPrice) {
        priceDrop = ((highest - product.currentPrice) / highest) * 100;
      }
    }

    const targetReached = item.targetReached || Boolean(item.targetPrice && product?.currentPrice <= item.targetPrice);

    return {
      ...item,
      priceDrop,
      targetReached
    };
  });

  // Apply chip filter
  if (filters.filter === 'TARGET_REACHED') {
    items = items.filter(item => item.targetReached);
  } else if (filters.filter === 'PRICE_DROPPED') {
    items = items.filter(item => item.priceDrop && item.priceDrop > 0);
  } else if (filters.filter === 'STALE') {
    const staleDate = Date.now() - 7 * 24 * 60 * 60 * 1000;
    items = items.filter(item => {
      const hasLowDrop = !item.priceDrop || item.priceDrop < 5;
      const isLowPriority = item.priority === 'LOW' || item.needType === 'WANT';
      const isOld = new Date(item.addedAt).getTime() < staleDate;
      return !item.targetReached && hasLowDrop && (isOld || isLowPriority);
    });
  }

  return items;
};

export const addToWishlist = async (userId, data) => {
  const { productData, targetPrice, priority, needType, urgency, deadline, personalNote } = data;

  const product = await getOrCreateProduct(productData);

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId: product.id } }
  });

  if (existing) {
    throw new Error('Product is already in your wishlist');
  }

  // Record initial price history if not exists
  const historyExists = await prisma.priceHistory.findFirst({
    where: { productId: product.id }
  });
  if (!historyExists) {
    await prisma.priceHistory.create({
      data: {
        productId: product.id,
        price: product.currentPrice,
        currency: product.currency
      }
    });
  }

  // Calc score
  const tempItem = { targetPrice, priority, needType, urgency, deadline };
  const wishDropScore = calcWishDropScore(tempItem, product);
  const targetReached = isTargetReached(product.currentPrice, targetPrice);

  const wishlistItem = await prisma.wishlistItem.create({
    data: {
      userId,
      productId: product.id,
      targetPrice,
      priority,
      needType,
      urgency,
      deadline: deadline ? new Date(deadline) : null,
      personalNote,
      wishDropScore,
      targetReached,
      lastCheckedAt: new Date()
    },
    include: { product: true }
  });

  return wishlistItem;
};

export const getWishlistItem = async (itemId, userId) => {
  const item = await prisma.wishlistItem.findFirst({
    where: { id: itemId, userId },
    include: { 
      product: {
        include: { priceHistory: { orderBy: { recordedAt: 'asc' } } }
      }
    }
  });
  if (!item) throw new Error('Item not found');
  return item;
};

export const updateWishlistItem = async (itemId, userId, updates) => {
  const item = await prisma.wishlistItem.findFirst({
    where: { id: itemId, userId },
    include: { product: true }
  });
  if (!item) throw new Error('Item not found');

  const updatedData = { ...updates };
  if (updates.deadline) updatedData.deadline = new Date(updates.deadline);

  const tempItemForScore = { ...item, ...updatedData };
  updatedData.wishDropScore = calcWishDropScore(tempItemForScore, item.product);

  if ('targetPrice' in updates) {
    updatedData.targetReached = isTargetReached(item.product.currentPrice, updates.targetPrice);
  }

  return await prisma.wishlistItem.update({
    where: { id: itemId },
    data: updatedData,
    include: { product: true }
  });
};

export const updatePriority = async (itemId, userId, priority) => updateWishlistItem(itemId, userId, { priority });
export const updateTargetPrice = async (itemId, userId, targetPrice) => updateWishlistItem(itemId, userId, { targetPrice });
export const archiveItem = async (itemId, userId) => updateWishlistItem(itemId, userId, { archived: true });
export const restoreItem = async (itemId, userId) => updateWishlistItem(itemId, userId, { archived: false });
export const markPurchased = async (itemId, userId) => updateWishlistItem(itemId, userId, { purchased: true });

export const deleteWishlistItem = async (itemId, userId) => {
  const item = await prisma.wishlistItem.findFirst({ where: { id: itemId, userId } });
  if (!item) throw new Error('Item not found');
  await prisma.wishlistItem.delete({ where: { id: itemId } });
  return { success: true };
};

export const getArchivedItems = async (userId) => getWishlist(userId, { archived: 'true' });
export const getPurchasedItems = async (userId) => getWishlist(userId, { purchased: 'true' });
