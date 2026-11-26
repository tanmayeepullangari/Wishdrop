import { BaseAdapter } from './base.adapter.js';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EbayAdapter extends BaseAdapter {
  constructor() {
    super();
    this.token = null;
    this.tokenExpiresAt = null;
  }

  get clientId() {
    return process.env.EBAY_CLIENT_ID;
  }

  get clientSecret() {
    return process.env.EBAY_CLIENT_SECRET;
  }

  get isSandbox() {
    return process.env.EBAY_ENVIRONMENT !== 'production';
  }

  get baseUrl() {
    return this.isSandbox 
      ? 'https://api.sandbox.ebay.com' 
      : 'https://api.ebay.com';
  }

  hasValidCredentials() {
    const id = this.clientId;
    const secret = this.clientSecret;
    return Boolean(
      id && 
      id !== 'your-ebay-client-id' && 
      secret && 
      secret !== 'your-ebay-client-secret' &&
      process.env.USE_MOCK_ADAPTER !== 'true'
    );
  }

  async authenticate() {
    if (!this.hasValidCredentials()) {
      throw new Error('eBay credentials not configured or mock mode enabled');
    }

    if (this.token && this.tokenExpiresAt && new Date() < this.tokenExpiresAt) {
      return this.token;
    }

    const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    
    try {
      const response = await axios.post(
        `${this.baseUrl}/identity/v1/oauth2/token`, 
        'grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope',
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': `Basic ${auth}`
          },
          timeout: 25000
        }
      );

      this.token = response.data.access_token;
      this.tokenExpiresAt = new Date(Date.now() + (response.data.expires_in - 300) * 1000);
      return this.token;
    } catch (error) {
      console.error('eBay Authentication Error:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with eBay: ' + (error.response?.data?.error_description || error.message));
    }
  }

  async searchProducts(query, options = {}) {
    if (!this.hasValidCredentials()) {
      return [];
    }

    try {
      const token = await this.authenticate();
      const response = await axios.get(`${this.baseUrl}/buy/browse/v1/item_summary/search`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US'
        },
        params: { q: query, limit: options.limit || 20 },
        timeout: 25000
      });

      return (response.data.itemSummaries || []).map(item => ({
        externalId: item.itemId,
        name: item.title,
        brand: item.brand || null,
        category: item.categories?.[0]?.categoryName || null,
        imageUrl: item.image?.imageUrl || null,
        productUrl: item.itemWebUrl,
        currentPrice: parseFloat(item.price?.value || 0),
        currency: item.price?.currency || 'USD',
        availability: item.estimatedAvailabilities?.[0]?.estimatedAvailabilityStatus || 'IN_STOCK',
        source: 'EBAY',
        isLiveEbay: true
      }));
    } catch (error) {
      console.error('eBay Search Error:', error.response?.data || error.message);
      return [];
    }
  }

  async getProductDetails(externalId, titleHint = null, urlHint = null) {
    if (this.hasValidCredentials()) {
      try {
        const token = await this.authenticate();
        const headers = { 
          'Authorization': `Bearer ${token}`,
          'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US'
        };
        let item = null;

        // 1. If numeric item ID (e.g. 255749091145)
        if (/^\d{9,19}$/.test(externalId)) {
          // Attempt A: Single legacy item lookup
          try {
            const res = await axios.get(`${this.baseUrl}/buy/browse/v1/item/get_item_by_legacy_id`, {
              headers,
              params: { legacy_item_id: externalId },
              timeout: 25000
            });
            item = res.data;
          } catch (legacyErr) {
            // Attempt B: Multi-variation item group lookup (common on eBay)
            try {
              const groupRes = await axios.get(`${this.baseUrl}/buy/browse/v1/item/get_items_by_item_group`, {
                headers,
                params: { item_group_id: externalId },
                timeout: 25000
              });
              if (groupRes.data.items?.length > 0) {
                item = groupRes.data.items[0];
              }
            } catch (groupErr) {
              // Attempt C: Search by item ID
              try {
                const sRes = await axios.get(`${this.baseUrl}/buy/browse/v1/item_summary/search`, {
                  headers,
                  params: { q: externalId, limit: 1 },
                  timeout: 25000
                });
                const summary = sRes.data.itemSummaries?.[0];
                if (summary) {
                  item = {
                    itemId: summary.itemId,
                    title: summary.title,
                    brand: summary.brand,
                    categoryPath: summary.categories?.[0]?.categoryName,
                    image: summary.image,
                    itemWebUrl: summary.itemWebUrl,
                    price: summary.price,
                    estimatedAvailabilities: summary.estimatedAvailabilities
                  };
                }
              } catch (searchErr) {
                // fall through
              }
            }
          }
        } else {
          // 2. Non-numeric or modern REST ID (v1|...|0)
          try {
            const res = await axios.get(`${this.baseUrl}/buy/browse/v1/item/${encodeURIComponent(externalId)}`, {
              headers,
              timeout: 25000
            });
            item = res.data;
          } catch (restErr) {
            // fall through
          }
        }

        if (item) {
          return {
            externalId: item.itemId || externalId,
            name: item.title,
            brand: item.brand || null,
            category: item.categoryPath || item.categories?.[0]?.categoryName || 'eBay Marketplace',
            imageUrl: item.image?.imageUrl || item.additionalImages?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60',
            productUrl: item.itemWebUrl || urlHint || `https://www.ebay.com/itm/${externalId}`,
            currentPrice: parseFloat(item.price?.value || 0),
            currency: item.price?.currency || 'USD',
            availability: item.estimatedAvailabilities?.[0]?.estimatedAvailabilityStatus || 'IN_STOCK',
            source: 'EBAY',
            isLiveEbay: true
          };
        }
      } catch (error) {
        console.warn(`eBay API lookup failed for ${externalId}:`, error.response?.data?.message || error.message);
      }
    }

    // Fallback or demo simulation when real API is not active
    return this.getMockProductDetails(externalId, titleHint, urlHint);
  }

  getMockProductDetails(externalId, titleHint = null, urlHint = null) {
    const title = titleHint || `eBay Product #${externalId}`;
    return {
      externalId,
      name: title,
      brand: 'eBay Item',
      category: 'Marketplace',
      imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60',
      productUrl: urlHint || `https://www.ebay.com/itm/${externalId}`,
      currentPrice: 199.99,
      currency: 'USD',
      availability: 'IN_STOCK',
      source: 'EBAY',
      isLiveEbay: false,
      note: 'Demo mode active. Add EBAY_CLIENT_ID & EBAY_CLIENT_SECRET in backend/.env to pull live prices.'
    };
  }

  async getCurrentPrice(externalId) {
    if (this.hasValidCredentials()) {
      try {
        const details = await this.getProductDetails(externalId);
        if (details && typeof details.currentPrice === 'number' && details.currentPrice > 0) {
          return details.currentPrice;
        }
      } catch (err) {
        console.warn(`Live eBay price check failed for ${externalId}, using simulation:`, err.message);
      }
    }

    // In demo/mock mode: simulate a realistic price fluctuation
    try {
      const existingProduct = await prisma.product.findUnique({
        where: { source_externalId: { source: 'EBAY', externalId } }
      });
      const base = existingProduct?.currentPrice || 199.99;
      // Fluctuate price between -10% and +4%
      const fluctuation = (Math.random() * 0.14) - 0.10;
      const newPrice = Math.max(1, Number((base * (1 + fluctuation)).toFixed(2)));
      return newPrice;
    } catch {
      return 189.99;
    }
  }
}
