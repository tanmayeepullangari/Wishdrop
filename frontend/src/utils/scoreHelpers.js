export const getPriorityColor = (priority) => {
  switch(priority) {
    case 'HIGH': return 'bg-red-100 text-red-700';
    case 'MEDIUM': return 'bg-amber-100 text-amber-700';
    case 'LOW': return 'bg-slate-100 text-slate-600';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getNeedTypeColor = (needType) => {
  switch(needType) {
    case 'NEED': return 'bg-indigo-100 text-indigo-700';
    case 'USEFUL': return 'bg-purple-100 text-purple-700';
    case 'WANT': return 'bg-slate-100 text-slate-600';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getScoreColor = (score) => {
  if (score >= 91) return 'bg-emerald-100 text-emerald-700';
  if (score >= 61) return 'bg-indigo-100 text-indigo-700';
  if (score >= 31) return 'bg-amber-100 text-amber-700';
  return 'bg-gray-100 text-gray-700';
};

export const getPriorityLabel = (priority) => priority || 'Low';
export const getNeedTypeLabel = (needType) => needType || 'Want';
export const getUrgencyLabel = (urgency) => {
  const labels = {
    'THIS_WEEK': 'This Week',
    'THIS_MONTH': 'This Month',
    'SOMEDAY': 'Someday',
    'CUSTOM_DATE': 'Custom'
  };
  return labels[urgency] || 'Someday';
};
