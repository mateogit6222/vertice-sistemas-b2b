import { Amplify } from 'aws-amplify';

interface AmplifyOutputs {
  auth?: unknown;
  data?: unknown;
  [key: string]: unknown;
}

export interface AmplifyBackendConfig {
  backendUrl: string;
  publishableKey: string;
}

const amplifyOutputsModules = import.meta.glob<{ default: AmplifyOutputs }>('../../amplify_outputs.json', { eager: true });

let configured = false;

export function getAmplifyBackendConfig(): AmplifyBackendConfig | null {
  const rawUrl = (import.meta.env.AMPLIFY_BACKEND_URL ?? '').trim();
  const key = (import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? '').trim();
  if (!rawUrl || !key) {
    return null;
  }
  return {
    backendUrl: rawUrl.replace(/\/+$/, ''),
    publishableKey: key,
  };
}

export function getAmplifyOutputs(): AmplifyOutputs | null {
  const key = Object.keys(amplifyOutputsModules).find((k) => k.endsWith('amplify_outputs.json'));
  if (!key) {
    return null;
  }
  const module = amplifyOutputsModules[key];
  return module?.default ?? null;
}

export function isAmplifyConfigured(): boolean {
  return getAmplifyBackendConfig() !== null || getAmplifyOutputs() !== null;
}

/**
 * Configures Amplify synchronously and idempotently before any child data call runs.
 */
export function ensureAmplifyConfigured(): boolean {
  if (configured) {
    return true;
  }
  const outputs = getAmplifyOutputs();
  if (!outputs) {
    return false;
  }
  Amplify.configure(outputs);
  configured = true;
  return true;
}
