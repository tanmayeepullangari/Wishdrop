import * as productService from '../services/product.service.js';

export const searchProducts = async (req, res, next) => {
  try {
    const { q } = req.query;
    const results = await productService.searchProducts(q);
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
};

export const importProductByUrl = async (req, res, next) => {
  try {
    const { url } = req.body;
    const product = await productService.importProductByUrl(url);
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const getProductPrices = async (req, res, next) => {
  try {
    const { id } = req.params;
    const stats = await productService.getPriceStats(id);
    const history = await productService.getProductPriceHistory(id);
    res.status(200).json({ success: true, data: { stats, history } });
  } catch (error) {
    next(error);
  }
};
