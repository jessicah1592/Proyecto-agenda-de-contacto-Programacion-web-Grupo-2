import { useState } from 'react';
import { Building2, Calendar, Mail, MessageSquare, Pencil, Phone, Trash2 } from 'lucide-react';
import { Contact } from '../types/contact';
import { formatShortDate, getFollowUpStatus } from '../utils/dateUtils';
import { FollowUpBadge } from './FollowUpBadge';

interface ContactCardProps {
  contact: Contact;
  isSelected: boolean;
  onSelect: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contactId: string) => void;
  onTagClick: (tag: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ContactCard({
  contact,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onTagClick,
}: ContactCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const status = getFollowUpStatus(contact.nextFollowUp);
  const isOverdue = status === 'vencido';

  const cardClasses = isOverdue
    ? isSelected
      ? 'border-rose-500 border-l-4 border-l-rose-600 bg-rose-50 ring-2 ring-rose-500/25 shadow-md'
      : 'border-rose-300 border-l-4 border-l-rose-600 bg-rose-50/75 hover:bg-rose-50 hover:border-rose-400 shadow-sm'
    : isSelected
    ? 'border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-500/20 shadow-md'
    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm';

  return (
    <article
      onClick={() => onSelect(contact)}
      className={`group cursor-pointer rounded-xl border p-4 transition-all ${cardClasses}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              isOverdue
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-indigo-100 text-indigo-700'
            }`}
          >
            {getInitials(contact.fullName)}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900">
              {contact.fullName}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">
                {contact.organization || 'Sin empresa u organización'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {confirmingDelete ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 rounded-lg bg-rose-100 px-2 py-1 ring-1 ring-rose-300"
            >
              <button
                type="button"
                onClick={() => onDelete(contact.id)}
                className="rounded bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Eliminar
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-white"
              >
                No
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                title="Editar contacto"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(contact);
                }}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-indigo-600"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Eliminar contacto"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmingDelete(true);
                }}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {contact.phone && (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            {contact.phone}
          </span>
        )}
        {contact.email && (
          <span className="inline-flex items-center gap-1.5 truncate">
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            {contact.email}
          </span>
        )}
      </div>

      {contact.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {contact.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTagClick(tag);
              }}
              className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                isOverdue
                  ? 'bg-white/90 text-rose-800 ring-1 ring-rose-200 hover:bg-rose-100'
                  : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <FollowUpBadge nextFollowUp={contact.nextFollowUp} />
          {contact.nextFollowUp && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                isOverdue ? 'text-rose-700' : 'text-slate-600'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {formatShortDate(contact.nextFollowUp)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>Último: {formatShortDate(contact.lastContactDate)}</span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <MessageSquare className="h-3.5 w-3.5" />
            {contact.interactions.length}
          </span>
        </div>
      </div>
    </article>
  );
}
