export type InteractionType = 'llamada' | 'reunion' | 'correo' | 'nota';

export interface Interaction {
  id: string;
  type: InteractionType;
  date: string;
  summary: string;
}

export type FollowUpStatus = 'vencido' | 'hoy' | 'proximo' | 'sin_seguimiento';

export type FollowUpFilter = 'todos' | 'pendientes' | 'vencidos';

export interface Contact {
  id: string;
  fullName: string;
  organization: string;
  phone: string;
  email: string;
  tags: string[];
  nextFollowUp: string | null;
  generalNote: string;
  lastContactDate: string | null;
  interactions: Interaction[];
  createdAt: string;
}

export interface ContactFormData {
  fullName: string;
  organization: string;
  phone: string;
  email: string;
  tags: string[];
  nextFollowUp: string;
  generalNote: string;
}
