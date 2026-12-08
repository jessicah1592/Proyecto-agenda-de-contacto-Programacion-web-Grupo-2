import { AlertTriangle, CalendarClock, MessageSquareText, Users } from 'lucide-react';
import { Contact, FollowUpFilter } from '../types/contact';
import { getFollowUpStatus } from '../utils/dateUtils';

interface StatsBarProps {
  contacts: Contact[];
  activeFilter: FollowUpFilter;
  onSelectFilter: (filter: FollowUpFilter) => void;
}

export function StatsBar({ contacts, activeFilter, onSelectFilter }: StatsBarProps) {
  const totalContacts = contacts.length;
  const pendingCount = contacts.filter((c) => c.nextFollowUp !== null).length;
  const overdueCount = contacts.filter((c) => getFollowUpStatus(c.nextFollowUp) === 'vencido').length;
  const totalInteractions = contacts.reduce((sum, c) => sum + c.interactions.length, 0);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <button
        type="button"
        onClick={() => onSelectFilter('todos')}
        className={`rounded-xl border p-4 text-left transition-all ${
          activeFilter === 'todos'
            ? 'border-indigo-400 bg-white ring-2 ring-indigo-500/20 shadow-sm'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total contactos
          </span>
          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">{totalContacts}</p>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter(activeFilter === 'pendientes' ? 'todos' : 'pendientes')}
        className={`rounded-xl border p-4 text-left transition-all ${
          activeFilter === 'pendientes'
            ? 'border-amber-400 bg-amber-50/40 ring-2 ring-amber-500/20 shadow-sm'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Seguimiento pendiente
          </span>
          <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
            <CalendarClock className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">{pendingCount}</p>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter(activeFilter === 'vencidos' ? 'todos' : 'vencidos')}
        className={`rounded-xl border p-4 text-left transition-all ${
          overdueCount > 0
            ? activeFilter === 'vencidos'
              ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/30 shadow-sm'
              : 'border-rose-200 bg-rose-50/60 hover:border-rose-300'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-medium uppercase tracking-wide ${
              overdueCount > 0 ? 'text-rose-700' : 'text-slate-500'
            }`}
          >
            Seguimientos vencidos
          </span>
          <div
            className={`rounded-lg p-2 ${
              overdueCount > 0 ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <p className={`mt-2 text-2xl font-bold ${overdueCount > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
          {overdueCount}
        </p>
      </button>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Interacciones
          </span>
          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
            <MessageSquareText className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-900">{totalInteractions}</p>
      </div>
    </div>
  );
}
