import { PrismaClient } from '@prisma/client';
import { createNotification } from './notification.service.js';
import { calcWishDropScore } from '../utils/priceCalc.utils.js';

const prisma = new PrismaClient();

export const getSettings = async (userId) => {
  return await prisma.userSettings.upsert({
    where: { userId },
    update: {},
    create: { userId }
  });
};

/**
 * Checks all active wishlist items against the user's current saved requirements:
 * 1. Checks price drops against the saved dropThresholdPercent.
 * 2. Checks target price reached.
 * 3. Updates notifications: creates new alerts, updates existing unread alerts with new threshold,
 *    and removes unread PRICE_DROP alerts for items that no longer meet the increased threshold.
 */
export const checkAndUpdateNotifications = async (userId, dropThresholdPercent) => {
  const threshold = Number(dropThresholdPercent) || 10;

  const items = await prisma.wishlistItem.findMany({
    where: {
      userId,
      archived: false,
      purchased: false
    },
    include: {
      product: {
        include: {
          priceHistory: { orderBy: { recordedAt: 'asc' } }
        }
      }
    }
  });

  let alertsCreated = 0;

  for (const item of items) {
    const product = item.product;
    if (!product) continue;

    // 1. Calculate effective price drop
    let effectiveDrop = Number(item.priceDrop) || 0;
    if (product.priceHistory && product.priceHistory.length > 0) {
      const highestPrice = Math.max(...product.priceHistory.map(h => h.price), product.currentPrice);
      if (highestPrice > product.currentPrice) {
        const dropFromHistory = ((highestPrice - product.currentPrice) / highestPrice) * 100;
        effectiveDrop = Math.max(effectiveDrop, dropFromHistory);
      }
    }

    // Persist effective drop if higher than stored
    if (effectiveDrop > (item.priceDrop || 0)) {
      await prisma.wishlistItem.update({
        where: { id: item.id },
        data: {
          priceDrop: effectiveDrop,
          wishDropScore: calcWishDropScore({ ...item, priceDrop: effectiveDrop }, product)
        }
      });
    }

    // 2. Check Target Reached
    if (item.targetPrice && product.currentPrice <= item.targetPrice) {
      if (!item.targetReached) {
        await prisma.wishlistItem.update({
          where: { id: item.id },
          data: { targetReached: true }
        });
      }

      const existingTargetNotif = await prisma.notification.findFirst({
        where: { userId, productId: product.id, type: 'TARGET_REACHED' }
      });

      if (!existingTargetNotif) {
        await createNotification(
          userId,
          product.id,
          'TARGET_REACHED',
          `Target price reached for ${product.name}! It is now $${product.currentPrice} (Target: $${item.targetPrice}).`
        );
        alertsCreated++;
      }
    }

    // 3. Check Price Drop against the present threshold requirement
    const existingDropNotif = await prisma.notification.findFirst({
      where: { userId, productId: product.id, type: 'PRICE_DROP' }
    });

    if (effectiveDrop >= threshold) {
      const msg = `Price dropped by ${effectiveDrop.toFixed(1)}% on ${product.name}! Above your ${threshold}% drop threshold. Now $${product.currentPrice}.`;
      if (existingDropNotif) {
        await prisma.notification.update({
          where: { id: existingDropNotif.id },
          data: {
            message: msg,
            isRead: false,
            createdAt: new Date()
          }
        });
      } else {
        await createNotification(userId, product.id, 'PRICE_DROP', msg);
        alertsCreated++;
      }
    } else {
      // If the threshold was raised and this item's drop rate is below the new threshold,
      // clean up any unread notification for it so alerts match present saved requirements
      if (existingDropNotif && !existingDropNotif.isRead) {
        await prisma.notification.delete({
          where: { id: existingDropNotif.id }
        });
      }
    }
  }

  return alertsCreated;
};

export const updateSettings = async (userId, updates) => {
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    update: updates,
    create: { ...updates, userId }
  });

  const nextThreshold = settings.dropThresholdPercent ?? 10;
  const alertsCreated = await checkAndUpdateNotifications(userId, nextThreshold);

  return { settings, alertsCreated };
};
