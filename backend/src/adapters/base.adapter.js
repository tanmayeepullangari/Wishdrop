export class BaseAdapter {
  async searchProducts(query, options) {
    throw new Error('Not implemented');
  }
  
  async getProductDetails(externalId) {
    throw new Error('Not implemented');
  }
  
  async getCurrentPrice(externalId) {
    throw new Error('Not implemented');
  }
}
