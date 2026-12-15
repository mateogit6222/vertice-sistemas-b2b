import { useEffect, useState } from 'react';
import { listLeads, updateLeadStatus, deleteLead, getServiceMode } from './leadService';
import type { DiagnosticLead, LeadStatus, LeadServiceMode } from './types';

export function LeadsCloudPanel() {
  const [leads, setLeads] = useState<DiagnosticLead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [serviceMode, setServiceMode] = useState<LeadServiceMode>({
    isConnected: false,
    mode: 'local',
    label: 'Modo local preview',
  });

  async function loadLeads() {
    setLoading(true);
    const [fetchedLeads, mode] = await Promise.all([listLeads(), getServiceMode()]);
    setLeads(fetchedLeads);
    setServiceMode(mode);
    setLoading(false);
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleStatusChange(lead: DiagnosticLead, newStatus: LeadStatus) {
    const updated = await updateLeadStatus({ id: lead.id, status: newStatus });
    if (updated) {
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
    }
  }

  async function handleDelete(lead: DiagnosticLead) {
    if (!window.confirm(`¿Eliminar la solicitud de ${lead.company}?`)) return;
    const ok = await deleteLead(lead.id);
    if (ok) {
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    }
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function formatCurrency(value?: number): string {
    if (value === undefined || value === null) return '—';
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  }

  const badgeClass = serviceMode.mode === 'aws' ? 'badge badge-aws' : 'badge badge-local';
  const badgeIcon = serviceMode.mode === 'aws' ? '☁️' : '💾';
  const emptyMessage = serviceMode.mode === 'local'
    ? 'Los datos se guardan en localStorage del navegador (modo preview).'
    : 'Los datos se sincronizan en tiempo real con AWS AppSync / DynamoDB.';

  return (
    <section id="panel-leads" className="section-band" aria-labelledby="panel-leads-heading">
      <div className="container">
        <header className="section-head section-head-between">
          <div>
            <p className="eyebrow">Panel de evaluación</p>
            <h2 id="panel-leads-heading">Solicitudes de diagnóstico recibidas</h2>
          </div>
          <span className={badgeClass}>
            {badgeIcon} {serviceMode.label}
          </span>
        </header>

        {loading ? (
          <div className="panel-loading">Cargando solicitudes…</div>
        ) : leads.length === 0 ? (
          <div className="panel-empty">
            <p>No hay solicitudes registradas aún.</p>
            <p className="panel-empty-note">{emptyMessage}</p>
          </div>
        ) : (
          <div className="leads-table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>Email</th>
                  <th>Plan</th>
                  <th>Ahorro est. mensual</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="lead-company">{lead.company}</td>
                    <td className="lead-email">{lead.email}</td>
                    <td className="lead-plan">{lead.plan}</td>
                    <td className="lead-savings">{formatCurrency(lead.estimatedMonthlySavingsEur)}</td>
                    <td>
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                        className={`lead-status-select lead-status-select--${lead.status.toLowerCase()}`}
                      >
                        <option value="NUEVO">Nuevo</option>
                        <option value="CONTACTADO">Contactado</option>
                        <option value="CERRADO">Cerrado</option>
                      </select>
                    </td>
                    <td className="lead-date">{formatDate(lead.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleDelete(lead)}
                        className="btn btn-ghost btn-sm"
                        aria-label={`Eliminar solicitud de ${lead.company}`}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <details className="panel-details">
          <summary>Detalles técnicos de la integración</summary>
          <div className="panel-details-content">
            <p><strong>Backend:</strong> AWS Amplify Gen 2 (AppSync GraphQL + DynamoDB + Cognito)</p>
            <p><strong>Autorización:</strong> API Key pública (expira en 30 días) — permite envío y consulta sin registro.</p>
            <p><strong>Modelo:</strong> <code>DiagnosticLead</code> con campos: company, email, plan, processDescription, estimatedMonthlySavingsEur, status (NUEVO/CONTACTADO/CERRADO), createdAt.</p>
            <p><strong>Fallback local:</strong> Si <code>amplify_outputs.json</code> no existe, la app usa <code>localStorage</code> automáticamente.</p>
            <p><strong>Despliegue:</strong> <code>amplify.yml</code> configura build de frontend y backend pipeline-deploy en Amplify Hosting.</p>
          </div>
        </details>
      </div>
    </section>
  );
}