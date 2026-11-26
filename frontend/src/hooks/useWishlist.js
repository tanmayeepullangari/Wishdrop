import { useState, useCallback } from 'react';
import { wishlistService } from '../services/wishlist.service';
import toast from 'react-hot-toast';

export const useWishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWishlist = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await wishlistService.getWishlist(filters);
      setItems(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch wishlist');
    } finally {
      setLoading(false);
    }
  }, []);

  const removeItem = async (id) => {
    try {
      await wishlistService.deleteWishlistItem(id);
      setItems(prev => prev.filter(item => item.id !== id));
      toast.success('Item removed from wishlist');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove item');
    }
  };

  const archiveItem = async (id) => {
    try {
      await wishlistService.archiveItem(id);
      setItems(prev => prev.filter(item => item.id !== id));
      toast.success('Item archived');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to archive item');
    }
  };
  
  const markPurchased = async (id) => {
    try {
      await wishlistService.markPurchased(id);
      setItems(prev => prev.filter(item => item.id !== id));
      toast.success('Marked as purchased! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to mark as purchased');
    }
  };

  const updateItem = async (id, updates) => {
    try {
      const updated = await wishlistService.updateWishlistItem(id, updates);
      setItems(prev => prev.map(item => item.id === id ? (updated.data || updated) : item));
      toast.success('Wishlist item updated');
      return updated;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update item');
      throw err;
    }
  };

  return { items, setItems, loading, error, fetchWishlist, removeItem, archiveItem, markPurchased, updateItem };
};
