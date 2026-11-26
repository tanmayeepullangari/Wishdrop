import { BaseAdapter } from './base.adapter.js';

const MOCK_CATALOG = [
  { externalId: 'MOCK-101', name: 'Sony WH-1000XM5 Wireless Headphones', brand: 'Sony', category: 'Electronics', currentPrice: 348.00 },
  { externalId: 'MOCK-102', name: 'Nike Air Max 270', brand: 'Nike', category: 'Shoes', currentPrice: 150.00 },
  { externalId: 'MOCK-103', name: 'Apple iPad Air (5th Gen)', brand: 'Apple', category: 'Electronics', currentPrice: 599.00 },
  { externalId: 'MOCK-104', name: 'Herschel Little America Backpack', brand: 'Herschel', category: 'Bags', currentPrice: 109.99 },
  { externalId: 'MOCK-105', name: 'Kindle Paperwhite', brand: 'Amazon', category: 'Electronics', currentPrice: 139.99 },
  { externalId: 'MOCK-106', name: 'Dyson V15 Detect Vacuum', brand: 'Dyson', category: 'Home', currentPrice: 749.99 },
  { externalId: 'MOCK-107', name: 'Nintendo Switch OLED', brand: 'Nintendo', category: 'Gaming', currentPrice: 349.99 },
  { externalId: 'MOCK-108', name: 'Patagonia Better Sweater', brand: 'Patagonia', category: 'Clothing', currentPrice: 149.00 },
  { externalId: 'MOCK-109', name: 'Logitech MX Master 3S', brand: 'Logitech', category: 'Electronics', currentPrice: 99.99 },
  { externalId: 'MOCK-110', name: 'Hydro Flask 32 oz', brand: 'Hydro Flask', category: 'Accessories', currentPrice: 44.95 },
  { externalId: 'MOCK-111', name: 'Bose QuietComfort 45', brand: 'Bose', category: 'Electronics', currentPrice: 329.00 },
  { externalId: 'MOCK-112', name: 'Lululemon Align Leggings', brand: 'Lululemon', category: 'Clothing', currentPrice: 98.00 },
  { externalId: 'MOCK-113', name: 'Ninja Foodi Air Fryer', brand: 'Ninja', category: 'Home', currentPrice: 199.99 },
  { externalId: 'MOCK-114', name: 'Anker PowerCore 10000', brand: 'Anker', category: 'Electronics', currentPrice: 25.99 },
  { externalId: 'MOCK-115', name: 'Yeti Rambler 20 oz', brand: 'Yeti', category: 'Accessories', currentPrice: 35.00 },
  { externalId: 'MOCK-116', name: 'Samsung Galaxy Watch 5', brand: 'Samsung', category: 'Electronics', currentPrice: 279.99 },
  { externalId: 'MOCK-117', name: 'Instant Pot Duo 7-in-1', brand: 'Instant Pot', category: 'Home', currentPrice: 99.95 },
  { externalId: 'MOCK-118', name: 'Vans Old Skool', brand: 'Vans', category: 'Shoes', currentPrice: 65.00 },
  { externalId: 'MOCK-119', name: 'Fujifilm Instax Mini 11', brand: 'Fujifilm', category: 'Photography', currentPrice: 76.95 },
  { externalId: 'MOCK-120', name: 'North Face Nuptse Jacket', brand: 'The North Face', category: 'Clothing', currentPrice: 280.00 }
];

export class MockAdapter extends BaseAdapter {
  async searchProducts(query, options = {}) {
    const q = (query || '').toLowerCase();
    const results = MOCK_CATALOG.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.brand.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q)
    ).map(p => ({
      ...p,
      source: 'MOCK',
      currency: 'USD',
      productUrl: `https://example.com/mock/${p.externalId}`,
      imageUrl: `https://via.placeholder.com/300?text=${encodeURIComponent(p.name)}`,
      availability: 'IN_STOCK'
    }));
    return results;
  }

  async getProductDetails(externalId) {
    const product = MOCK_CATALOG.find(p => p.externalId === externalId);
    if (!product) throw new Error('Product not found in mock catalog');
    return {
      ...product,
      source: 'MOCK',
      currency: 'USD',
      productUrl: `https://example.com/mock/${product.externalId}`,
      imageUrl: `https://via.placeholder.com/300?text=${encodeURIComponent(product.name)}`,
      availability: 'IN_STOCK'
    };
  }

  async getCurrentPrice(externalId) {
    const product = MOCK_CATALOG.find(p => p.externalId === externalId);
    if (!product) throw new Error('Product not found');
    
    // Simulate price fluctuation (-5% to +5%)
    const variation = (Math.random() * 0.1) - 0.05;
    const newPrice = product.currentPrice * (1 + variation);
    return Number(newPrice.toFixed(2));
  }
}
