import { Contact, Interaction } from '../types/contact';
import { getRelativeOffsetIsoDate, getRelativeOffsetIsoDateTime } from './dateUtils';

const STORAGE_KEY = 'agenda_contactos_v1';
const SEED_FLAG_KEY = 'agenda_contactos_seed_v1';

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getLatestInteractionDate(interactions: Interaction[]): string | null {
  if (interactions.length === 0) {
    return null;
  }
  const sorted = [...interactions].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0].date;
}

export function buildSampleContacts(): Contact[] {
  const sampleOneInteractions: Interaction[] = [
    {
      id: createId(),
      type: 'reunion',
      date: getRelativeOffsetIsoDateTime(-8, 11, 0),
      summary: 'Revisión de propuesta de arquitectura cloud y presupuesto del primer trimestre.',
    },
    {
      id: createId(),
      type: 'correo',
      date: getRelativeOffsetIsoDateTime(-5, 15, 20),
      summary: 'Enviado borrador de contrato y cronograma de entregables.',
    },
  ];

  const sampleTwoInteractions: Interaction[] = [
    {
      id: createId(),
      type: 'llamada',
      date: getRelativeOffsetIsoDateTime(-4, 9, 45),
      summary: 'Confirmó interés en la demo del módulo de analítica para su equipo.',
    },
  ];

  const sampleThreeInteractions: Interaction[] = [
    {
      id: createId(),
      type: 'correo',
      date: getRelativeOffsetIsoDateTime(-2, 16, 10),
      summary: 'Compartió los requisitos de integración con ERP y API interna.',
    },
    {
      id: createId(),
      type: 'nota',
      date: getRelativeOffsetIsoDateTime(-1, 10, 0),
      summary: 'Prefiere contacto por correo antes de las 11:00 a.m.',
    },
  ];

  const sampleFourInteractions: Interaction[] = [
    {
      id: createId(),
      type: 'llamada',
      date: getRelativeOffsetIsoDateTime(-12, 14, 15),
      summary: 'Charla inicial sobre colaboración académica y pasantías.',
    },
  ];

  const sampleFiveInteractions: Interaction[] = [
    {
      id: createId(),
      type: 'reunion',
      date: getRelativeOffsetIsoDateTime(-6, 17, 0),
      summary: 'Cierre de proyecto piloto de diseño UX sin pendientes inmediatos.',
    },
  ];

  return [
    {
      id: createId(),
      fullName: 'Sofía Mendoza Castillo',
      organization: 'Grupo InnovaTech',
      phone: '+504 9845-2130',
      email: 'sofia.mendoza@innovatech.hn',
      tags: ['Cliente VIP', 'Tecnología', 'Licitación'],
      nextFollowUp: getRelativeOffsetIsoDate(-2),
      generalNote: 'Directora de Operaciones. Toma decisiones técnicas junto al área financiera.',
      lastContactDate: getLatestInteractionDate(sampleOneInteractions),
      interactions: sampleOneInteractions,
      createdAt: getRelativeOffsetIsoDateTime(-15, 9, 0),
    },
    {
      id: createId(),
      fullName: 'Carlos Eduardo Mejía',
      organization: 'Banco Atlántico',
      phone: '+504 3312-8840',
      email: 'cmejia@bancoatlantico.com',
      tags: ['Fintech', 'Prospecto'],
      nextFollowUp: getRelativeOffsetIsoDate(-1),
      generalNote: 'Solicitó demostración ejecutiva del sistema de reportes.',
      lastContactDate: getLatestInteractionDate(sampleTwoInteractions),
      interactions: sampleTwoInteractions,
      createdAt: getRelativeOffsetIsoDateTime(-10, 12, 0),
    },
    {
      id: createId(),
      fullName: 'Valeria Paredes Núñez',
      organization: 'Logística del Norte',
      phone: '+504 9710-4419',
      email: 'vparedes@logisticanorte.hn',
      tags: ['Alianza', 'Logística'],
      nextFollowUp: getRelativeOffsetIsoDate(0),
      generalNote: 'Coordinar reunión técnica para revisar endpoints de inventario.',
      lastContactDate: getLatestInteractionDate(sampleThreeInteractions),
      interactions: sampleThreeInteractions,
      createdAt: getRelativeOffsetIsoDateTime(-7, 8, 30),
    },
    {
      id: createId(),
      fullName: 'Andrés Felipe Rivera',
      organization: 'CEUTEC — Facultad de Ingeniería',
      phone: '+504 2239-5501',
      email: 'andres.rivera@ceutec.edu',
      tags: ['Académico', 'Mentor'],
      nextFollowUp: getRelativeOffsetIsoDate(4),
      generalNote: 'Coordinador de vinculación empresarial y proyectos finales.',
      lastContactDate: getLatestInteractionDate(sampleFourInteractions),
      interactions: sampleFourInteractions,
      createdAt: getRelativeOffsetIsoDateTime(-20, 10, 0),
    },
    {
      id: createId(),
      fullName: 'Lucía Fernanda Gómez',
      organization: 'Estudio Creativo Nexo',
      phone: '+504 8876-1290',
      email: 'lucia@nexoestudio.co',
      tags: ['Proveedor', 'Diseño'],
      nextFollowUp: null,
      generalNote: 'Colaboración puntual en identidad visual y prototipos.',
      lastContactDate: getLatestInteractionDate(sampleFiveInteractions),
      interactions: sampleFiveInteractions,
      createdAt: getRelativeOffsetIsoDateTime(-25, 14, 0),
    },
  ];
}

export function loadContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
    const alreadySeeded = localStorage.getItem(SEED_FLAG_KEY);
    if (!alreadySeeded) {
      const seed = buildSampleContacts();
      saveContacts(seed);
      localStorage.setItem(SEED_FLAG_KEY, '1');
      return seed;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    localStorage.setItem(SEED_FLAG_KEY, '1');
  } catch {
    return;
  }
}

export function restoreSampleContacts(): Contact[] {
  const seed = buildSampleContacts();
  saveContacts(seed);
  return seed;
}
