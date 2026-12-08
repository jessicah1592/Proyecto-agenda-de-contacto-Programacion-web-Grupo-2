import { Contact, FollowUpFilter, FollowUpStatus } from '../types/contact';
import { getFollowUpStatus } from './dateUtils';

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function matchesSearchQuery(contact: Contact, query: string): boolean {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return true;
  }
  const fields = [
    contact.fullName,
    contact.organization,
    ...contact.tags,
  ];
  return fields.some((field) => normalizeText(field).includes(normalizedQuery));
}

const STATUS_PRIORITY: Record<FollowUpStatus, number> = {
  vencido: 0,
  hoy: 1,
  proximo: 2,
  sin_seguimiento: 3,
};

export function filterAndSortContacts(
  contacts: Contact[],
  searchQuery: string,
  followUpFilter: FollowUpFilter,
  selectedTag: string | null
): Contact[] {
  const filtered = contacts.filter((contact) => {
    if (!matchesSearchQuery(contact, searchQuery)) {
      return false;
    }
    if (selectedTag && !contact.tags.some((tag) => normalizeText(tag) === normalizeText(selectedTag))) {
      return false;
    }
    const status = getFollowUpStatus(contact.nextFollowUp);
    if (followUpFilter === 'pendientes') {
      return contact.nextFollowUp !== null;
    }
    if (followUpFilter === 'vencidos') {
      return status === 'vencido';
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    const statusA = getFollowUpStatus(a.nextFollowUp);
    const statusB = getFollowUpStatus(b.nextFollowUp);
    const priorityDiff = STATUS_PRIORITY[statusA] - STATUS_PRIORITY[statusB];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    if (a.nextFollowUp && b.nextFollowUp && a.nextFollowUp !== b.nextFollowUp) {
      return a.nextFollowUp.localeCompare(b.nextFollowUp);
    }
    return a.fullName.localeCompare(b.fullName, 'es');
  });
}

export function collectAllTags(contacts: Contact[]): string[] {
  const tagMap = new Map<string, string>();
  for (const contact of contacts) {
    for (const rawTag of contact.tags) {
      const cleaned = rawTag.trim();
      if (!cleaned) {
        continue;
      }
      const key = normalizeText(cleaned);
      if (!tagMap.has(key)) {
        tagMap.set(key, cleaned);
      }
    }
  }
  return Array.from(tagMap.values()).sort((a, b) => a.localeCompare(b, 'es'));
}
