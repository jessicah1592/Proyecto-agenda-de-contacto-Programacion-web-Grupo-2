import { useEffect, useMemo, useState } from 'react';
import {
  BookUser,
  CalendarClock,
  Plus,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { ContactCard } from './components/ContactCard';
import { ContactDetailPanel } from './components/ContactDetailPanel';
import { ContactFormModal } from './components/ContactFormModal';
import { StatsBar } from './components/StatsBar';
import {
  Contact,
  ContactFormData,
  FollowUpFilter,
  Interaction,
  InteractionType,
} from './types/contact';
import {
  collectAllTags,
  filterAndSortContacts,
  normalizeText,
} from './utils/contactFilters';
import {
  createId,
  getLatestInteractionDate,
  loadContacts,
  restoreSampleContacts,
  saveContacts,
} from './utils/storage';

export function App() {
  const [contacts, setContacts] = useState<Contact[]>(() => loadContacts());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [followUpFilter, setFollowUpFilter] = useState<FollowUpFilter>('todos');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(() => {
    const initial = loadContacts();
    return initial[0]?.id ?? null;
  });
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  useEffect(() => {
    saveContacts(contacts);
  }, [contacts]);

  const allTags = useMemo(() => collectAllTags(contacts), [contacts]);

  const visibleContacts = useMemo(
    () => filterAndSortContacts(contacts, searchQuery, followUpFilter, selectedTag),
    [contacts, searchQuery, followUpFilter, selectedTag]
  );

  const selectedContact = useMemo(
    () => contacts.find((c) => c.id === selectedContactId) ?? null,
    [contacts, selectedContactId]
  );

  function handleOpenCreate() {
    setEditingContact(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(contact: Contact) {
    setEditingContact(contact);
    setIsModalOpen(true);
  }

  function handleSaveContact(data: ContactFormData) {
    if (editingContact) {
      setContacts((prev) =>
        prev.map((c) =>
          c.id === editingContact.id
            ? {
                ...c,
                fullName: data.fullName,
                organization: data.organization,
                phone: data.phone,
                email: data.email,
                tags: data.tags,
                nextFollowUp: data.nextFollowUp ? data.nextFollowUp : null,
                generalNote: data.generalNote,
              }
            : c
        )
      );
      setSelectedContactId(editingContact.id);
    } else {
      const newContact: Contact = {
        id: createId(),
        fullName: data.fullName,
        organization: data.organization,
        phone: data.phone,
        email: data.email,
        tags: data.tags,
        nextFollowUp: data.nextFollowUp ? data.nextFollowUp : null,
        generalNote: data.generalNote,
        lastContactDate: null,
        interactions: [],
        createdAt: new Date().toISOString(),
      };
      setContacts((prev) => [newContact, ...prev]);
      setSelectedContactId(newContact.id);
    }
    setIsModalOpen(false);
    setEditingContact(null);
  }

  function handleDeleteContact(contactId: string) {
    setContacts((prev) => {
      const next = prev.filter((c) => c.id !== contactId);
      if (selectedContactId === contactId) {
        setSelectedContactId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function handleAddInteraction(
    contactId: string,
    payload: {
      type: InteractionType;
      date: string;
      summary: string;
      nextFollowUp: string | null;
    }
  ) {
    const newInteraction: Interaction = {
      id: createId(),
      type: payload.type,
      date: payload.date,
      summary: payload.summary,
    };

    setContacts((prev) =>
      prev.map((contact) => {
        if (contact.id !== contactId) {
          return contact;
        }
        const updatedInteractions = [newInteraction, ...contact.interactions];
        return {
          ...contact,
          interactions: updatedInteractions,
          lastContactDate: getLatestInteractionDate(updatedInteractions),
          nextFollowUp: payload.nextFollowUp,
        };
      })
    );
  }

  function handleDeleteInteraction(contactId: string, interactionId: string) {
    setContacts((prev) =>
      prev.map((contact) => {
        if (contact.id !== contactId) {
          return contact;
        }
        const updatedInteractions = contact.interactions.filter((i) => i.id !== interactionId);
        return {
          ...contact,
          interactions: updatedInteractions,
          lastContactDate: getLatestInteractionDate(updatedInteractions),
        };
      })
    );
  }

  function handleRestoreSamples() {
    const restored = restoreSampleContacts();
    setContacts(restored);
    setSelectedContactId(restored[0]?.id ?? null);
    setSearchQuery('');
    setFollowUpFilter('todos');
    setSelectedTag(null);
  }

  function handleTagClick(tag: string) {
    setSelectedTag((current) =>
      current && normalizeText(current) === normalizeText(tag) ? null : tag
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <BookUser className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Agenda de Contactos
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Directorio profesional con historial de interacciones y seguimientos programados
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestoreSamples}
              title="Restaurar contactos de ejemplo"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cargar ejemplos</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Nuevo contacto
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <StatsBar
          contacts={contacts}
          activeFilter={followUpFilter}
          onSelectFilter={setFollowUpFilter}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, empresa o etiqueta..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFollowUpFilter((prev) => (prev === 'pendientes' ? 'todos' : 'pendientes'))
                }
                aria-pressed={followUpFilter === 'pendientes'}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
                  followUpFilter === 'pendientes'
                    ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CalendarClock className="h-4 w-4" />
                Solo seguimiento pendiente
              </button>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                {(
                  [
                    { key: 'todos', label: 'Todos' },
                    { key: 'pendientes', label: 'Pendientes' },
                    { key: 'vencidos', label: 'Vencidos' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setFollowUpFilter(option.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      followUpFilter === option.key
                        ? option.key === 'vencidos'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {allTags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Tag className="h-3.5 w-3.5" />
                Etiquetas:
              </span>
              {allTags.map((tag) => {
                const isActive =
                  selectedTag !== null && normalizeText(selectedTag) === normalizeText(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="ml-1 text-xs font-medium text-indigo-600 hover:underline"
                >
                  Limpiar etiqueta
                </button>
              )}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section className={selectedContact ? 'space-y-3 lg:col-span-7' : 'space-y-3 lg:col-span-12'}>
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-medium text-slate-600">
                Mostrando <strong className="text-slate-900">{visibleContacts.length}</strong> de{' '}
                {contacts.length} contactos
              </p>
              {(searchQuery || followUpFilter !== 'todos' || selectedTag) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFollowUpFilter('todos');
                    setSelectedTag(null);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Restablecer filtros
                </button>
              )}
            </div>

            {visibleContacts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-base font-semibold text-slate-800">
                  No se encontraron contactos
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Prueba ajustando la búsqueda o los filtros de seguimiento, o crea un nuevo contacto.
                </p>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Agregar contacto
                </button>
              </div>
            ) : (
              <div
                className={
                  selectedContact
                    ? 'grid grid-cols-1 gap-3'
                    : 'grid grid-cols-1 gap-3 md:grid-cols-2'
                }
              >
                {visibleContacts.map((contact) => (
                  <ContactCard
                    key={contact.id}
                    contact={contact}
                    isSelected={selectedContact?.id === contact.id}
                    onSelect={(c) => setSelectedContactId(c.id)}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteContact}
                    onTagClick={handleTagClick}
                  />
                ))}
              </div>
            )}
          </section>

          {selectedContact && (
            <section className="lg:sticky lg:top-6 lg:col-span-5">
              <ContactDetailPanel
                contact={selectedContact}
                onClose={() => setSelectedContactId(null)}
                onEdit={handleOpenEdit}
                onDeleteContact={handleDeleteContact}
                onAddInteraction={handleAddInteraction}
                onDeleteInteraction={handleDeleteInteraction}
              />
            </section>
          )}
        </div>
      </main>

      <ContactFormModal
        isOpen={isModalOpen}
        editingContact={editingContact}
        suggestedTags={allTags}
        onClose={() => {
          setIsModalOpen(false);
          setEditingContact(null);
        }}
        onSave={handleSaveContact}
      />
    </div>
  );
}

export default App;
