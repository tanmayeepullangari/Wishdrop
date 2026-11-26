import { MockAdapter } from './mock.adapter.js';
import { EbayAdapter } from './ebay.adapter.js';
import { parseEbayInput } from '../utils/ebayParser.utils.js';
import dotenv from 'dotenv';
dotenv.config();

const mockAdapter = new MockAdapter();
const ebayAdapter = new EbayAdapter();

export const adapters = {
  MOCK: mockAdapter,
  EBAY: ebayAdapter,
};

export function getAdapter(source) {
  if (source === 'EBAY') return ebayAdapter;
  return mockAdapter;
}

export async function searchAllSources(query) {
  if (!query) return [];
  const trimmed = query.trim();

  // 1. Check if user provided an eBay URL or eBay Item ID directly
  const parsedEbay = parseEbayInput(trimmed);
  if (parsedEbay) {
    const product = await ebayAdapter.getProductDetails(
      parsedEbay.itemId, 
      parsedEbay.title, 
      parsedEbay.url
    );
    return product ? [product] : [];
  }

  // 2. Otherwise perform keyword search
  const useMock = process.env.USE_MOCK_ADAPTER === 'true' || !ebayAdapter.hasValidCredentials();
  
  if (useMock) {
    return await mockAdapter.searchProducts(trimmed);
  }

  // Live eBay search via Browse API
  const ebayResults = await ebayAdapter.searchProducts(trimmed);
  if (ebayResults.length > 0) {
    return ebayResults;
  }

  // Fallback to mock search if eBay API returned 0 results
  return await mockAdapter.searchProducts(trimmed);
}
