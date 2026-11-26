import React, { useState } from 'react';
import { Search, Link as LinkIcon, Sparkles, ExternalLink, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { productService } from '../services/product.service';
import ProductCard from '../components/product/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AddToWishlistModal from '../components/wishlist/AddToWishlistModal';
import toast from 'react-hot-toast';

export default function ProductSearch() {
  const [activeTab, setActiveTab] = useState('url'); // 'url' or 'keyword'
  const [query, setQuery] = useState('');
  const [ebayUrl, setEbayUrl] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [importedProduct, setImportedProduct] = useState(null);

  // Example URLs user can try with one click
  const sampleEbayUrls = [
    { label: 'AirPods Pro (Sample Item)', url: 'https://www.ebay.com/itm/Apple-AirPods-Pro-2nd-Gen-MagSafe-USB-C/325890123456' },
    { label: 'Sony PS5 Console', url: 'https://www.ebay.com/itm/Sony-PlayStation-5-Digital-Edition-Console/225890123456' },
    { label: 'Legacy Item ID (12 Digits)', url: 'https://www.ebay.com/itm/145678901234' }
  ];

  const handleKeywordSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setImportedProduct(null);
    try {
      // If query is an eBay URL, redirect to URL import logic
      if (/ebay\.[a-z.]+/i.test(query) || /^\d{9,19}$/.test(query.trim())) {
        const product = await productService.importByUrl(query.trim());
        setImportedProduct(product);
        setResults([product]);
        toast.success('eBay item identified!');
      } else {
        const data = await productService.searchProducts(query);
        setResults(Array.isArray(data) ? data : []);
        if (Array.isArray(data) && data.length === 0) {
          toast('No products found matching your search', { icon: '' });
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to search products');
    } finally {
      setLoading(false);
    }
  };

  const handleUrlImport = async (e) => {
    e?.preventDefault();
    const urlToImport = ebayUrl.trim();
    if (!urlToImport) {
      toast.error('Please enter an eBay item URL or item ID');
      return;
    }
    setLoading(true);
    setImportedProduct(null);
    try {
      const product = await productService.importByUrl(urlToImport);
      setImportedProduct(product);
      setResults([product]);
      toast.success('eBay product imported successfully! ');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to fetch eBay product from URL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add & Track Products</h1>
        <p className="text-sm text-slate-500 mt-1">
          Paste an eBay product URL to track live price drops, or search our product catalog.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('url')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'url'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <LinkIcon className="w-4 h-4" /> Import from eBay URL
        </button>
        <button
          onClick={() => setActiveTab('keyword')}
          className={`flex items-center gap-2 py-3 px-5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'keyword'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Search className="w-4 h-4" /> Catalog Search
        </button>
      </div>

      {/* eBay URL Import Tab */}
      {activeTab === 'url' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-800">
                eBay Product URL or Item ID
              </label>
              <span className="text-xs bg-indigo-50 text-indigo-700 font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> eBay Browse API Integration
              </span>
            </div>

            <form onSubmit={handleUrlImport} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm outline-none"
                  placeholder="https://www.ebay.com/itm/123456789012 or item ID..."
                  value={ebayUrl}
                  onChange={(e) => setEbayUrl(e.target.value)}
                />
                <LinkIcon className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? 'Fetching...' : 'Import from eBay'}
              </button>
            </form>

            {/* Quick Sample Links */}
            <div className="pt-2">
              <span className="text-xs text-slate-400 block mb-2 font-medium">Try quick sample URLs:</span>
              <div className="flex flex-wrap gap-2">
                {sampleEbayUrls.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => { setEbayUrl(sample.url); }}
                    className="text-xs bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* eBay Credentials Guide Callout */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-600">
            <Info className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800">How eBay Price Tracking Works:</p>
              <p className="mt-0.5">
                WishDrop queries the official <strong>eBay Browse API</strong>. When configured in <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-indigo-700 font-mono">backend/.env</code> with your <code className="bg-white px-1 rounded border">EBAY_CLIENT_ID</code> and <code className="bg-white px-1 rounded border">EBAY_CLIENT_SECRET</code>, real-time live eBay data and price movements are tracked automatically. If keys are not yet provided, WishDrop runs in smooth demo mode with simulated price tracking.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Keyword Search Tab */}
      {activeTab === 'keyword' && (
        <form onSubmit={handleKeywordSearch} className="mb-6">
          <div className="relative max-w-3xl mx-auto">
            <input
              type="text"
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-300 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base outline-none"
              placeholder="Search products by title, category, or brand..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2.5 top-2.5 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm transition-colors"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      )}

      {/* Loading state */}
      {loading && <LoadingSpinner />}

      {/* Imported Product Card Preview */}
      {importedProduct && !loading && (
        <div className="bg-white rounded-2xl border-2 border-indigo-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span className="font-bold text-slate-900">Found eBay Item</span>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase ${
              importedProduct.isLiveEbay 
                ? 'bg-emerald-50 text-emerald-700' 
                : 'bg-amber-50 text-amber-700'
            }`}>
              {importedProduct.isLiveEbay ? ' Live eBay API' : ' Fallback / Sandbox Mode'}
            </span>
          </div>

          {!importedProduct.isLiveEbay && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Why the placeholder info?</strong> Real products from <code>ebay.com</code> only exist in eBay's <strong>Production</strong> environment. If you are using <strong>Sandbox</strong> keys, eBay returns <em>404 Not Found</em> for live listings and WishDrop falls back to simulation. Switch to <strong>Production keys</strong> in <code>backend/.env</code> to load live photos and prices.
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <img
              src={importedProduct.imageUrl || 'https://placehold.co/200x200?text=eBay+Item'}
              alt={importedProduct.name}
              className="w-32 h-32 object-cover rounded-xl border border-slate-200 flex-shrink-0"
              onError={(e) => { e.target.src = 'https://placehold.co/200x200?text=eBay+Item'; }}
            />
            <div className="flex-1 space-y-2">
              <h3 className="text-lg font-bold text-slate-900 leading-snug">
                {importedProduct.name}
              </h3>
              <p className="text-xs text-slate-500">
                Item ID: <code className="font-mono text-slate-700">{importedProduct.externalId}</code> • Category: {importedProduct.category}
              </p>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="text-2xl font-extrabold text-slate-900">
                  ${importedProduct.currentPrice?.toFixed(2)}
                </span>
                <span className="text-xs text-slate-500 font-medium">{importedProduct.currency || 'USD'}</span>
              </div>
              {importedProduct.productUrl && (
                <a
                  href={importedProduct.productUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium pt-1"
                >
                  View on eBay <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <button
              onClick={() => setSelectedProduct(importedProduct)}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm transition-colors text-sm flex items-center justify-center gap-2"
            >
              + Add to Wishlist & Track
            </button>
          </div>
        </div>
      )}

      {/* Grid of Results */}
      {!loading && results.length > 0 && !importedProduct && (
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            Available Products ({results.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map((product, idx) => (
              <ProductCard
                key={product.externalId || idx}
                product={product}
                onAdd={setSelectedProduct}
              />
            ))}
          </div>
        </div>
      )}

      {/* Modal to configure Target Price, Priority, Urgency */}
      {selectedProduct && (
        <AddToWishlistModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
