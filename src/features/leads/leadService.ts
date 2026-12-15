import type { DiagnosticLead, CreateLeadInput, UpdateLeadStatusInput, LeadServiceMode } from './types';

const LOCAL_STORAGE_KEY = 'vertice-diagnostic-leads';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getLocalLeads(): DiagnosticLead[] {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as DiagnosticLead[];
    }
  } catch {
    // Ignore parse errors, return empty
  }
  return [];
}

function saveLocalLeads(leads: DiagnosticLead[]): void {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(leads));
}

function mapAmplifyLead(item: unknown): DiagnosticLead {
  const lead = item as Record<string, unknown>;
  return {
    id: lead.id as string,
    company: lead.company as string,
    email: lead.email as string,
    plan: lead.plan as string,
    processDescription: lead.processDescription as string,
    estimatedMonthlySavingsEur: lead.estimatedMonthlySavingsEur as number | undefined,
    status: lead.status as DiagnosticLead['status'],
    createdAt: lead.createdAt as string,
  };
}

// Type-safe Amplify client shape (avoids importing Schema from amplify/ which is outside src/)
interface AmplifyModels {
  DiagnosticLead: {
    list: (options?: { filter?: unknown; limit?: number }) => Promise<{ data: unknown[] }>;
    create: (input: { company: string; email: string; plan: string; processDescription: string; estimatedMonthlySavingsEur?: number; status: string }) => Promise<{ data: unknown }>;
    update: (input: { id: string; status: string }) => Promise<{ data: unknown }>;
    delete: (input: { id: string }) => Promise<void>;
  };
}

interface AmplifyClient {
  models: AmplifyModels;
}

let amplifyClient: AmplifyClient | null = null;
let amplifyInitialized = false;

async function initAmplifyClient(): Promise<boolean> {
  if (amplifyInitialized && amplifyClient !== null) {
    return true;
  }

  try {
    const { ensureAmplifyConfigured } = await import('../../config/amplifyConfig');
    if (!ensureAmplifyConfigured()) {
      amplifyInitialized = true;
      return false;
    }

    const { generateClient } = await import('aws-amplify/data');

    // generateClient uses the synchronously configured amplify_outputs.json at runtime
    amplifyClient = generateClient({
      authMode: 'apiKey',
    }) as unknown as AmplifyClient;
    amplifyInitialized = true;

    return true;
  } catch (err) {
    console.warn('[leadService] Error al inicializar cliente Amplify:', err);
    amplifyClient = null;
    amplifyInitialized = true;
    return false;
  }
}

export async function getServiceMode(): Promise<LeadServiceMode> {
  const connected = await initAmplifyClient();
  return {
    isConnected: connected,
    mode: connected ? 'aws' : 'local',
    label: connected ? 'AWS Amplify · DynamoDB' : 'Modo local preview',
  };
}

export async function listLeads(): Promise<DiagnosticLead[]> {
  const connected = await initAmplifyClient();

  if (connected && amplifyClient) {
    try {
      const result = await amplifyClient.models.DiagnosticLead.list({ limit: 100 });
      return result.data.map(mapAmplifyLead).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err) {
      console.warn('[leadService] Fallback a localStorage en listLeads():', err);
    }
  }

  return getLocalLeads().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createLead(input: CreateLeadInput): Promise<DiagnosticLead> {
  const connected = await initAmplifyClient();
  const newLead: DiagnosticLead = {
    id: generateId(),
    ...input,
    status: 'NUEVO',
    createdAt: new Date().toISOString(),
  };

  if (connected && amplifyClient) {
    try {
      const result = await amplifyClient.models.DiagnosticLead.create({
        ...input,
        status: 'NUEVO',
      });
      return mapAmplifyLead(result.data);
    } catch (err) {
      console.warn('[leadService] Fallback a localStorage en createLead():', err);
    }
  }

  const leads = getLocalLeads();
  leads.unshift(newLead);
  saveLocalLeads(leads);
  return newLead;
}

export async function updateLeadStatus(input: UpdateLeadStatusInput): Promise<DiagnosticLead | null> {
  const connected = await initAmplifyClient();

  if (connected && amplifyClient) {
    try {
      const result = await amplifyClient.models.DiagnosticLead.update({
        id: input.id,
        status: input.status,
      });
      return mapAmplifyLead(result.data);
    } catch (err) {
      console.warn('[leadService] Fallback a localStorage en updateLeadStatus():', err);
    }
  }

  const leads = getLocalLeads();
  const index = leads.findIndex((l) => l.id === input.id);
  if (index !== -1) {
    leads[index] = { ...leads[index], status: input.status };
    saveLocalLeads(leads);
    return leads[index];
  }
  return null;
}

export async function deleteLead(id: string): Promise<boolean> {
  const connected = await initAmplifyClient();

  if (connected && amplifyClient) {
    try {
      await amplifyClient.models.DiagnosticLead.delete({ id });
      return true;
    } catch (err) {
      console.warn('[leadService] Fallback a localStorage en deleteLead():', err);
    }
  }

  const leads = getLocalLeads();
  const filtered = leads.filter((l) => l.id !== id);
  if (filtered.length !== leads.length) {
    saveLocalLeads(filtered);
    return true;
  }
  return false;
}