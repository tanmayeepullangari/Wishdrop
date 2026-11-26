export const calcPriceDrop = (oldPrice, newPrice) => {
  if (!oldPrice || !newPrice || newPrice >= oldPrice) {
    return { difference: 0, percentageDrop: 0, isDropSignificant: (threshold) => false };
  }
  
  const difference = oldPrice - newPrice;
  const percentageDrop = (difference / oldPrice) * 100;
  
  return {
    difference,
    percentageDrop,
    isDropSignificant: (threshold) => percentageDrop >= threshold
  };
};

export const isTargetReached = (currentPrice, targetPrice) => {
  if (!targetPrice) return false;
  return currentPrice <= targetPrice;
};

export const isAlmostAtTarget = (currentPrice, targetPrice, within = 0.05) => {
  if (!targetPrice || currentPrice <= targetPrice) return false;
  const thresholdPrice = targetPrice * (1 + within);
  return currentPrice <= thresholdPrice;
};

export const calcWishDropScore = (item, product) => {
  let score = 0;

  // Need Type Points
  if (item.needType === 'NEED') score += 30;
  else if (item.needType === 'USEFUL') score += 15;
  else if (item.needType === 'WANT') score += 5;

  // Priority Points
  if (item.priority === 'HIGH') score += 30;
  else if (item.priority === 'MEDIUM') score += 15;
  else if (item.priority === 'LOW') score += 5;

  // Urgency Points
  if (item.urgency === 'THIS_WEEK') score += 25;
  else if (item.urgency === 'THIS_MONTH') score += 15;
  else if (item.urgency === 'CUSTOM_DATE' && item.deadline) {
    const daysUntilDeadline = (new Date(item.deadline) - new Date()) / (1000 * 60 * 60 * 24);
    if (daysUntilDeadline <= 3) score += 25;
    else if (daysUntilDeadline <= 7) score += 15;
    else if (daysUntilDeadline <= 30) score += 5;
  }
  
  // Deadline proximity bonus
  if (item.deadline) {
    const daysUntilDeadline = (new Date(item.deadline) - new Date()) / (1000 * 60 * 60 * 24);
    if (daysUntilDeadline >= 0 && daysUntilDeadline <= 3) score += 15;
    else if (daysUntilDeadline > 3 && daysUntilDeadline <= 7) score += 10;
  }

  // Target Proximity
  if (item.targetPrice) {
    if (product.currentPrice <= item.targetPrice) {
      score += 30; // Target reached
    } else if (product.currentPrice <= item.targetPrice * 1.05) {
      score += 20; // Within 5%
    } else if (product.currentPrice <= item.targetPrice * 1.15) {
      score += 10; // Within 15%
    }
  }

  // Price Drop Points
  if (item.priceDrop) {
    if (item.priceDrop >= 20) score += 20;
    else if (item.priceDrop >= 10) score += 10;
  }

  return score;
};
