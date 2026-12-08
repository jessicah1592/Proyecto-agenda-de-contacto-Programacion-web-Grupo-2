import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Clock,
  FileText,
  Mail,
  Pencil,
  Phone,
  Plus,
  StickyNote,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Contact, InteractionType } from '../types/contact';
import {
  formatInteractionDateTime,
  formatShortDate,
  getCurrentLocalDateTimeInput,
  getFollowUpStatus,
} from '../utils/dateUtils';
import { FollowUpBadge } from './FollowUpBadge';

interface ContactDetailPanelProps {
  contact: Contact;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDeleteContact: (contactId: string) => void;
  onAddInteraction: (
    contactId: string,
    payload: {
      type: InteractionType;
      date: string;
      summary: string;
      nextFollowUp: string | null;
    }
  ) => void;
  onDeleteInteraction: (contactId: string, interactionId: string) => void;
}

const INTERACTION_META: Record<
  InteractionType,
  {
    label: string;
    badgeClass: string;
    icon: typeof Phone;
  }
> = {
  llamada: {
    label: 'Llamada',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
    icon: Phone,
  },
  reunion: {
    label: 'Reunión',
    badgeClass: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    icon: Users,
  },
  correo: {
    label: 'Correo',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    icon: Mail,
  },
  nota: {
    label: 'Nota',
    badgeClass: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    icon: FileText,
  },
};

const INTERACTION_TYPES: InteractionType[] = ['llamada', 'reunion', 'correo', 'nota'];

export function ContactDetailPanel({
  contact,
  onClose,
  onEdit,
  onDeleteContact,
  onAddInteraction,
  onDeleteInteraction,
}: ContactDetailPanelProps) {
  const [interactionType, setInteractionType] = useState<InteractionType>('llamada');
  const [interactionDate, setInteractionDate] = useState<string>(getCurrentLocalDateTimeInput());
  const [summary, setSummary] = useState<string>('');
  const [nextFollowUpInput, setNextFollowUpInput] = useState<string>(contact.nextFollowUp ?? '');
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  useEffect(() => {
    setNextFollowUpInput(contact.nextFollowUp ?? '');
    setInteractionDate(getCurrentLocalDateTimeInput());
    setSummary('');
    setConfirmDelete(false);
  }, [contact.id, contact.nextFollowUp]);

  const status = getFollowUpStatus(contact.nextFollowUp);
  const isOverdue = status === 'vencido';

  const sortedInteractions = [...contact.interactions].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = summary.trim();
    if (!trimmed) {
      return;
    }
    const isoDate = interactionDate ? new Date(interactionDate).toISOString() : new Date().toISOString();
    onAddInteraction(contact.id, {
      type: interactionType,
      date: isoDate,
      summary: trimmed,
      nextFollowUp: nextFollowUpInput.trim() ? nextFollowUpInput.trim() : null,
    });
    setSummary('');
    setInteractionDate(getCurrentLocalDateTimeInput());
  }

  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {isOverdue && (
        <div className="flex items-center gap-2.5 bg-rose-600 px-5 py-3 text-sm font-medium text-white">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Este contacto tiene un seguimiento vencido desde el {formatShortDate(contact.nextFollowUp)}.
          </span>
        </div>
      )}

      <div className="border-b border-slate-200 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-900">{contact.fullName}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{contact.organization || 'Sin empresa u organización'}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(contact)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Cerrar detalle"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-slate-700">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{contact.phone || 'Sin teléfono'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Mail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{contact.email || 'Sin correo'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Próximo:{' '}
              <strong className={isOverdue ? 'text-rose-700' : 'text-slate-900'}>
                {formatShortDate(contact.nextFollowUp)}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              Último contacto:{' '}
              <strong className="text-slate-900">{formatShortDate(contact.lastContactDate)}</strong>
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-slate-400" />
            {contact.tags.length > 0 ? (
              contact.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                >
                  #{tag}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">Sin etiquetas</span>
            )}
          </div>
          <FollowUpBadge nextFollowUp={contact.nextFollowUp} />
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <StickyNote className="h-3.5 w-3.5" />
            Nota general
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-sm text-slate-700">
            {contact.generalNote || 'Sin notas generales registradas.'}
          </p>
        </div>

        <div className="mt-4 flex justify-end">
          {confirmDelete ? (
            <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-1.5 ring-1 ring-rose-200">
              <span className="text-xs font-medium text-rose-800">¿Eliminar este contacto?</span>
              <button
                type="button"
                onClick={() => onDeleteContact(contact.id)}
                className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Sí, eliminar
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar contacto
            </button>
          )}
        </div>
      </div>

      <div className="border-b border-slate-200 bg-slate-50/70 p-5">
        <h3 className="text-sm font-bold text-slate-900">Registrar nueva interacción</h3>
        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <div className="grid grid-cols-4 gap-1.5">
            {INTERACTION_TYPES.map((type) => {
              const meta = INTERACTION_META[type];
              const Icon = meta.icon;
              const active = interactionType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInteractionType(type)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600">
                Fecha y hora
              </label>
              <input
                type="datetime-local"
                value={interactionDate}
                onChange={(e) => setInteractionDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-600">
                  Próximo seguimiento
                </label>
                {nextFollowUpInput && (
                  <button
                    type="button"
                    onClick={() => setNextFollowUpInput('')}
                    className="text-[11px] font-medium text-indigo-600 hover:underline"
                  >
                    Limpiar
                  </button>
                )}
              </div>
              <input
                type="date"
                value={nextFollowUpInput}
                onChange={(e) => setNextFollowUpInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={`Describe lo ocurrido en la ${INTERACTION_META[interactionType].label.toLowerCase()}...`}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Guardar interacción y actualizar último contacto
          </button>
        </form>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Historial de interacciones ({sortedInteractions.length})
          </h3>
        </div>

        {sortedInteractions.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
            Aún no hay interacciones registradas para este contacto.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sortedInteractions.map((item) => {
              const meta = INTERACTION_META[item.type];
              const Icon = meta.icon;
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">
                        {formatInteractionDateTime(item.date)}
                      </span>
                      <button
                        type="button"
                        title="Eliminar interacción"
                        onClick={() => onDeleteInteraction(contact.id, item.id)}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{item.summary}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
