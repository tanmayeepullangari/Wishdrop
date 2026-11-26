import { PrismaClient } from '@prisma/client';
import { getAdapter } from '../adapters/index.js';
import { calcPriceDrop, calcWishDropScore } from '../utils/priceCalc.utils.js';
import { createNotification } from './notification.service.js';

const prisma = new PrismaClient();

export const runPriceCheck = async () => {
  // 1. Find all actively tracked products
  const activeItems = await prisma.wishlistItem.findMany({
    where: { archived: false, purchased: false },
    include: { 
      product: true,
      user: { include: { settings: true } }
    }
  });

  if (activeItems.length === 0) return;

  // Group by productId to avoid fetching the same product price multiple times
  const uniqueProducts = new Map();
  activeItems.forEach(item => {
    if (!uniqueProducts.has(item.productId)) {
      uniqueProducts.set(item.productId, { product: item.product, items: [] });
    }
    uniqueProducts.get(item.productId).items.push(item);
  });

  const now = new Date();

  for (const [productId, { product, items }] of uniqueProducts.entries()) {
    try {
      const adapter = getAdapter(product.source);
      const newPrice = await adapter.getCurrentPrice(product.externalId);
      
      const priceCalc = calcPriceDrop(product.currentPrice, newPrice);
      
      // Update price history even if unchanged (for time series)
      await prisma.priceHistory.create({
        data: {
          productId: product.id,
          price: newPrice,
          currency: product.currency
        }
      });

      let updatedProduct = product;

      // If price changed, update product
      if (priceCalc.difference !== 0) {
        updatedProduct = await prisma.product.update({
          where: { id: product.id },
          data: { currentPrice: newPrice }
        });
      }

      // Process each wishlist item tracking this product
      for (const item of items) {
        let updates = { lastCheckedAt: now };
        let notifyType = null;
        let notifyMessage = null;

        if (priceCalc.percentageDrop > 0) {
          updates.priceDrop = priceCalc.percentageDrop;
          
          const dropThreshold = item.user.settings?.dropThresholdPercent || 10;
          if (priceCalc.percentageDrop >= dropThreshold) {
            notifyType = 'PRICE_DROP';
            notifyMessage = `Price dropped by ${priceCalc.percentageDrop.toFixed(1)}% on ${product.name}! Now $${newPrice}.`;
          }
        }

        // Check target
        if (item.targetPrice && !item.targetReached && newPrice <= item.targetPrice) {
          updates.targetReached = true;
          notifyType = 'TARGET_REACHED';
          notifyMessage = `Target price reached for ${product.name}! It is now $${newPrice} (Target: $${item.targetPrice}).`;
        }

        // Calculate new score
        const tempItemForScore = { ...item, ...updates };
        updates.wishDropScore = calcWishDropScore(tempItemForScore, updatedProduct);

        await prisma.wishlistItem.update({
          where: { id: item.id },
          data: updates
        });

        // Send notifications
        if (notifyType) {
          await createNotification(item.userId, product.id, notifyType, notifyMessage);
        }

        // Check Deadlines
        if (item.deadline) {
          const daysLeft = (new Date(item.deadline) - now) / (1000 * 60 * 60 * 24);
          if (daysLeft > 0 && daysLeft <= 3) {
            await createNotification(
              item.userId, 
              product.id, 
              'DEADLINE_APPROACHING', 
              `Deadline approaching for ${product.name} in ${Math.ceil(daysLeft)} days.`
            );
          }
        }
      }

    } catch (err) {
      console.error(`Error checking price for product ${product.id} (${product.name}):`, err.message);
    }
  }
};
