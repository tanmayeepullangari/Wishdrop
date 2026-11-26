import { PrismaClient } from '@prisma/client';
import { calcWishDropScore } from '../utils/priceCalc.utils.js';

const prisma = new PrismaClient();

export const recalculateItemScore = async (wishlistItem, product) => {
  const newScore = calcWishDropScore(wishlistItem, product);
  
  if (newScore !== wishlistItem.wishDropScore) {
    await prisma.wishlistItem.update({
      where: { id: wishlistItem.id },
      data: { wishDropScore: newScore }
    });
  }
  
  return newScore;
};

export const recalculateAllScores = async (userId) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId, archived: false, purchased: false },
    include: { product: true }
  });

  let updatedCount = 0;
  for (const item of items) {
    const newScore = calcWishDropScore(item, item.product);
    if (newScore !== item.wishDropScore) {
      await prisma.wishlistItem.update({
        where: { id: item.id },
        data: { wishDropScore: newScore }
      });
      updatedCount++;
    }
  }

  return { success: true, updatedCount };
};
