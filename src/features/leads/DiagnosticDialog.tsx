import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import { PRICING_TIERS } from '../../features/marketing/data';
import type { CreateLeadInput, DiagnosticLead } from './types';
import { createLead } from './leadService';

type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

interface DiagnosticDialogProps {
  openRequestId: number;
  selectedPlan: string;
  onPlanChange: (plan: string) => void;
  onLeadCreated?: (lead: DiagnosticLead) => void;
}

export function DiagnosticDialog({
  openRequestId,
  selectedPlan,
  onPlanChange,
  onLeadCreated,
}: DiagnosticDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [company, setCompany] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [processDesc, setProcessDesc] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // ARIA sync for :user-invalid fallback (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const linkError = (el: FormControl, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const spokenText = (node: Node) => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
      return copy.textContent?.replace(/\s+/g, ' ').trim() || '';
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer: ReturnType<typeof setTimeout>;
    let announcedField: HTMLElement | null = null;

    const announceError = (el: FormControl) => {
      const error = document.getElementById(el.dataset.error || '');
      if (!error) return;
      const label = (el as HTMLInputElement).labels?.[0] ? `${spokenText((el as HTMLInputElement).labels![0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(error); }, 500);
    };

    const flagged = new WeakSet<FormControl>();
    const announced = new WeakSet<FormControl>();

    const syncAria = (el: FormControl, announce = false) => {
      const invalid = el.matches(':user-invalid') || el.classList.contains('user-invalid-fallback');
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    // Initialize all fields
    dialog.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el as FormControl));

    const handleBlur = (e: FocusEvent) => syncAria(e.target as FormControl, true);
    const handleInput = (e: Event) => { const el = e.target as FormControl; if (el.hasAttribute('aria-invalid')) syncAria(el); };
    const handleChange = (e: Event) => syncAria(e.target as FormControl, true);
    const handleInvalid = (e: Event) => { announced.add(e.target as FormControl); syncAria(e.target as FormControl); };
    const handleReset = (e: Event) => { setTimeout(() => [...(e.target as HTMLFormElement).elements].forEach((el) => syncAria(el as FormControl))); };

    dialog.addEventListener('blur', handleBlur, true);
    dialog.addEventListener('input', handleInput);
    dialog.addEventListener('change', handleChange, true);
    dialog.addEventListener('invalid', handleInvalid, true);
    dialog.addEventListener('reset', handleReset, true);

    // Fallback for browsers without :user-invalid support
    if (!CSS.supports('selector(:user-invalid)')) {
      const dirtyState = new WeakMap<FormControl, { hasInteracted: boolean; hasBlurred: boolean }>();

      const updateState = (input: FormControl) => {
        const isValid = input.validity.valid;
        input.classList.toggle('user-invalid-fallback', !isValid);
        input.classList.toggle('user-valid-fallback', isValid);
        input.setAttribute('aria-invalid', isValid ? 'false' : 'true');
        linkError(input, !isValid);
      };

      const handleFallbackEvent = (event: Event) => {
        const input = event.target as FormControl;

        if (event.type === 'reset') {
          const controls = (event.target as HTMLFormElement).elements || [];
          for (const control of controls) {
            if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) {
              dirtyState.delete(control);
              control.classList.remove('user-invalid-fallback');
              control.classList.remove('user-valid-fallback');
              control.setAttribute('aria-invalid', 'false');
              if (control.dataset.error) linkError(control, false);
            }
          }
          return;
        }

        if (event.type === 'invalid') {
          dirtyState.set(input, { hasInteracted: true, hasBlurred: true });
          updateState(input);
          return;
        }

        if (event.type === 'input' || event.type === 'change') {
          const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
          state.hasInteracted = true;
          dirtyState.set(input, state);
          if (state.hasBlurred) updateState(input);
        } else if (event.type === 'blur') {
          const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
          state.hasBlurred = true;
          dirtyState.set(input, state);
          if (state.hasInteracted) updateState(input);
        }
      };

      dialog.querySelectorAll('input, select, textarea').forEach((el) => {
        if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
      });

      dialog.addEventListener('blur', handleFallbackEvent, true);
      dialog.addEventListener('input', handleFallbackEvent);
      dialog.addEventListener('change', handleFallbackEvent);
      dialog.addEventListener('invalid', handleFallbackEvent, true);
      dialog.addEventListener('reset', handleFallbackEvent, true);

      return () => {
        dialog.removeEventListener('blur', handleFallbackEvent, true);
        dialog.removeEventListener('input', handleFallbackEvent);
        dialog.removeEventListener('change', handleFallbackEvent);
        dialog.removeEventListener('invalid', handleFallbackEvent, true);
        dialog.removeEventListener('reset', handleFallbackEvent, true);
        clearTimeout(announceTimer);
        announcer.remove();
      };
    }

    return () => {
      dialog.removeEventListener('blur', handleBlur, true);
      dialog.removeEventListener('input', handleInput);
      dialog.removeEventListener('change', handleChange, true);
      dialog.removeEventListener('invalid', handleInvalid, true);
      dialog.removeEventListener('reset', handleReset, true);
      clearTimeout(announceTimer);
      announcer.remove();
    };
  }, []);

  useEffect(() => {
    if (openRequestId > 0 && dialogRef.current && !dialogRef.current.open) {
      setFeedback('');
      setCompany('');
      setEmail('');
      setProcessDesc('');
      dialogRef.current.showModal();
    }
  }, [openRequestId]);

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    setIsSubmitting(true);

    const input: CreateLeadInput = {
      company: company.trim(),
      email: email.trim(),
      plan: selectedPlan,
      processDescription: processDesc.trim(),
    };

    try {
      const lead = await createLead(input);
      onLeadCreated?.(lead);
      setFeedback(
        `Solicitud registrada para ${lead.company} (${lead.plan}). Un ingeniero senior responderá en < 24 h laborables.`
      );
      setCompany('');
      setEmail('');
      setProcessDesc('');
    } catch {
      setFeedback('Error al guardar la solicitud. Inténtalo de nuevo o contacta directamente.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="diagnostico-dialog"
      aria-labelledby="dialog-title"
      closedby="any"
      onClick={handleBackdropClick}
    >
      <form method="dialog" className="dialog-header">
        <div>
          <p className="eyebrow">Solicitud sin compromiso</p>
          <h2 id="dialog-title">Agenda tu diagnóstico técnico</h2>
        </div>
        <button type="submit" className="btn btn-ghost" aria-label="Cerrar ventana">
          Cerrar
        </button>
      </form>

      <form className="dialog-body" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="lead-plan">Plan de interés</label>
          <select
            id="lead-plan"
            name="plan"
            value={selectedPlan}
            onChange={(e) => onPlanChange(e.target.value)}
            required
            data-error="lead-plan-error"
            disabled={isSubmitting}
          >
            {PRICING_TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.id}
              </option>
            ))}
          </select>
          <div id="lead-plan-error" className="error-msg">
            <span role="img" aria-label="Error">❌</span> Selecciona un plan.
          </div>
        </div>

        <div className="field">
          <label htmlFor="lead-company">Empresa</label>
          <input
            id="lead-company"
            name="company"
            type="text"
            required
            minLength={2}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Ej. Distribuciones Ibérica S.L."
            data-error="lead-company-error"
            aria-describedby="lead-company-hint"
            disabled={isSubmitting}
          />
          <span id="lead-company-hint" className="hint">Nombre legal o comercial de la empresa</span>
          <div id="lead-company-error" className="error-msg">
            <span role="img" aria-label="Error">❌</span> Introduce el nombre de la empresa (mín. 2 caracteres).
          </div>
        </div>

        <div className="field">
          <label htmlFor="lead-email">Correo corporativo</label>
          <input
            id="lead-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@tuempresa.es"
            data-error="lead-email-error"
            aria-describedby="lead-email-hint"
            disabled={isSubmitting}
          />
          <span id="lead-email-hint" className="hint">Usa tu dominio corporativo para prioridad</span>
          <div id="lead-email-error" className="error-msg">
            <span role="img" aria-label="Error">❌</span> Introduce un correo corporativo válido (ej. nombre@empresa.es).
          </div>
        </div>

        <div className="field">
          <label htmlFor="lead-process">¿Qué proceso quieres automatizar primero?</label>
          <textarea
            id="lead-process"
            name="process"
            rows={3}
            required
            minLength={10}
            value={processDesc}
            onChange={(e) => setProcessDesc(e.target.value)}
            placeholder="Describe brevemente facturas, leads o informes..."
            data-error="lead-process-error"
            aria-describedby="lead-process-hint"
            disabled={isSubmitting}
          />
          <span id="lead-process-hint" className="hint">Ej: facturas de proveedores, cualificación de leads, reporting mensual</span>
          <div id="lead-process-error" className="error-msg">
            <span role="img" aria-label="Error">❌</span> Describe el proceso con al menos 10 caracteres.
          </div>
        </div>

        <p className="form-feedback" aria-live="polite">
          {feedback}
        </p>

        <div className="dialog-footer">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando...' : 'Enviar solicitud de diagnóstico'}
          </button>
        </div>
      </form>
    </dialog>
  );
}