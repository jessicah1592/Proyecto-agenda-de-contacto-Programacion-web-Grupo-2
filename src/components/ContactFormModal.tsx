import { FormEvent, KeyboardEvent, useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Contact, ContactFormData } from '../types/contact';
import { normalizeText } from '../utils/contactFilters';

interface ContactFormModalProps {
  isOpen: boolean;
  editingContact: Contact | null;
  suggestedTags: string[];
  onClose: () => void;
  onSave: (data: ContactFormData) => void;
}

const EMPTY_FORM: ContactFormData = {
  fullName: '',
  organization: '',
  phone: '',
  email: '',
  tags: [],
  nextFollowUp: '',
  generalNote: '',
};

export function ContactFormModal({
  isOpen,
  editingContact,
  suggestedTags,
  onClose,
  onSave,
}: ContactFormModalProps) {
  const [formData, setFormData] = useState<ContactFormData>(EMPTY_FORM);
  const [tagInput, setTagInput] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingContact) {
      setFormData({
        fullName: editingContact.fullName,
        organization: editingContact.organization,
        phone: editingContact.phone,
        email: editingContact.email,
        tags: [...editingContact.tags],
        nextFollowUp: editingContact.nextFollowUp ?? '',
        generalNote: editingContact.generalNote,
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setTagInput('');
    setError('');
  }, [editingContact, isOpen]);

  if (!isOpen) {
    return null;
  }

  function addTag(rawTag: string) {
    const cleaned = rawTag.trim();
    if (!cleaned) {
      return;
    }
    const exists = formData.tags.some((t) => normalizeText(t) === normalizeText(cleaned));
    if (!exists) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, cleaned] }));
    }
    setTagInput('');
  }

  function removeTag(tagToRemove: string) {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setError('El nombre completo es obligatorio.');
      return;
    }
    const pendingTag = tagInput.trim();
    const finalTags =
      pendingTag && !formData.tags.some((t) => normalizeText(t) === normalizeText(pendingTag))
        ? [...formData.tags, pendingTag]
        : formData.tags;

    onSave({
      ...formData,
      fullName: formData.fullName.trim(),
      organization: formData.organization.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      tags: finalTags,
      generalNote: formData.generalNote.trim(),
    });
  }

  const unusedSuggestions = suggestedTags.filter(
    (st) => !formData.tags.some((t) => normalizeText(t) === normalizeText(st))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingContact ? 'Editar contacto' : 'Nuevo contacto'}
            </h2>
            <p className="text-xs text-slate-500">
              Completa los datos del directorio profesional y programa su seguimiento.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Nombre completo <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Ej. Sofía Mendoza Castillo"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Empresa u Organización
              </label>
              <input
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                placeholder="Dónde trabaja o estudia"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Teléfono</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+504 9999-0000"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Correo electrónico</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="nombre@empresa.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Etiquetas o Grupos
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Escribe una categoría y presiona Enter"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Plus className="h-4 w-4" />
                Agregar
              </button>
            </div>

            {formData.tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="rounded-full p-0.5 hover:bg-indigo-200/70"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {unusedSuggestions.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500">Sugeridas:</span>
                {unusedSuggestions.slice(0, 6).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addTag(tag)}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">
                Próximo seguimiento
              </label>
              {formData.nextFollowUp && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, nextFollowUp: '' })}
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Quitar fecha
                </button>
              )}
            </div>
            <input
              type="date"
              value={formData.nextFollowUp}
              onChange={(e) => setFormData({ ...formData, nextFollowUp: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Nota general</label>
            <textarea
              rows={3}
              value={formData.generalNote}
              onChange={(e) => setFormData({ ...formData, generalNote: e.target.value })}
              placeholder="Información libre sobre el contacto, intereses, rol o contexto..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              {editingContact ? 'Guardar cambios' : 'Crear contacto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
