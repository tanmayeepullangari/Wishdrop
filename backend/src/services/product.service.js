import { PrismaClient } from '@prisma/client';
import { searchAllSources } from '../adapters/index.js';

const prisma = new PrismaClient();

export const searchProducts = async (query) => {
  if (!query) return [];
  return await searchAllSources(query);
};

export const importProductByUrl = async (url) => {
  if (!url) throw new Error('Product URL or Item ID is required');
  const results = await searchAllSources(url);
  if (!results || results.length === 0) {
    throw new Error('Could not identify a valid product from this eBay URL. Please ensure it contains a valid item ID.');
  }
  return results[0];
};

export const getOrCreateProduct = async (productData) => {
  const existingProduct = await prisma.product.findUnique({
    where: {
      source_externalId: {
        source: productData.source,
        externalId: productData.externalId
      }
    }
  });

  if (existingProduct) {
    // Optionally update price if needed, but for now just return
    return existingProduct;
  }

  return await prisma.product.create({
    data: {
      name: productData.name,
      brand: productData.brand,
      category: productData.category,
      imageUrl: productData.imageUrl,
      productUrl: productData.productUrl,
      source: productData.source,
      externalId: productData.externalId,
      currentPrice: productData.currentPrice,
      currency: productData.currency,
      availability: productData.availability,
    }
  });
};

export const getProductById = async (productId) => {
  return await prisma.product.findUnique({
    where: { id: productId },
    include: {
      priceHistory: {
        orderBy: { recordedAt: 'asc' }
      }
    }
  });
};

export const getProductPriceHistory = async (productId) => {
  const product = await getProductById(productId);
  return product ? product.priceHistory : [];
};

export const getPriceStats = async (productId) => {
  const history = await getProductPriceHistory(productId);
  if (!history || history.length === 0) return null;

  const currentPrice = history[history.length - 1].price;
  const firstPrice = history[0].price;
  const prices = history.map(h => h.price);
  
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  
  const totalDropPercent = firstPrice > currentPrice 
    ? ((firstPrice - currentPrice) / firstPrice) * 100 
    : 0;

  return {
    currentPrice,
    lowestPrice,
    highestPrice,
    averagePrice,
    firstPrice,
    totalDropPercent
  };
};
