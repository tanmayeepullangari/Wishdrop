/**
 * Utility to parse eBay item URLs and item IDs
 */
export function parseEbayInput(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  // Pattern 1: Pure item ID (9-19 digits)
  if (/^\d{9,19}$/.test(trimmed)) {
    return {
      itemId: trimmed,
      title: null,
      url: `https://www.ebay.com/itm/${trimmed}`
    };
  }

  // Pattern 2: REST Item ID format: v1|123456789012|0
  if (/^v1\|\d+\|\d+$/.test(trimmed)) {
    const numericPart = trimmed.split('|')[1];
    return {
      itemId: trimmed,
      legacyId: numericPart,
      title: null,
      url: `https://www.ebay.com/itm/${numericPart}`
    };
  }

  // Check if it's an eBay domain or has /itm/ or /p/
  const isEbay = /ebay\.[a-z.]+/i.test(trimmed);
  if (!isEbay && !trimmed.includes('/itm/') && !trimmed.includes('/p/')) {
    return null;
  }

  // Pattern 3: eBay URL with slug: https://www.ebay.com/itm/Title-Slug/123456789012
  // Or without slug: https://www.ebay.com/itm/123456789012
  const itmMatch = trimmed.match(/\/itm\/(?:([^\/?#]+)\/)?(\d{9,19})/i);
  if (itmMatch) {
    const rawSlug = itmMatch[1];
    const itemId = itmMatch[2];
    const title = rawSlug && !/^\d+$/.test(rawSlug)
      ? decodeURIComponent(rawSlug).replace(/[-_+]/g, ' ').trim()
      : null;
    return {
      itemId,
      legacyId: itemId,
      title,
      url: trimmed.split('?')[0]
    };
  }

  // Pattern 4: /p/<itemId>
  const pMatch = trimmed.match(/\/p\/(\d{9,19})/i);
  if (pMatch) {
    return {
      itemId: pMatch[1],
      legacyId: pMatch[1],
      title: null,
      url: trimmed.split('?')[0]
    };
  }

  // Pattern 5: URL query parameter ?itemId=123456789012 or ?item=123456789012
  const queryMatch = trimmed.match(/[?&](?:itemId|item|id)=(\d{9,19})/i);
  if (queryMatch) {
    return {
      itemId: queryMatch[1],
      legacyId: queryMatch[1],
      title: null,
      url: trimmed.split('?')[0]
    };
  }

  return null;
}
