import React from 'react';
import { getScoreColor } from '../../utils/scoreHelpers';
import { Zap } from 'lucide-react';

export default function WishDropScoreBadge({ score }) {
  return (
    <div className={`inline-flex items-center px-2 py-1 rounded border text-xs font-bold ${getScoreColor(score)}`}>
      <Zap className="h-3 w-3 mr-1" />
      {score}
    </div>
  );
}
