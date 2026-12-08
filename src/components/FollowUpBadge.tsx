import { AlertTriangle, Calendar, Clock } from 'lucide-react';
import { getFollowUpLabel, getFollowUpStatus } from '../utils/dateUtils';

interface FollowUpBadgeProps {
  nextFollowUp: string | null;
}

export function FollowUpBadge({ nextFollowUp }: FollowUpBadgeProps) {
  const status = getFollowUpStatus(nextFollowUp);
  const label = getFollowUpLabel(nextFollowUp);

  if (status === 'vencido') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
        <AlertTriangle className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }

  if (status === 'hoy') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-300">
        <Clock className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }

  if (status === 'proximo') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
        <Calendar className="h-3.5 w-3.5" />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
      {label}
    </span>
  );
}
