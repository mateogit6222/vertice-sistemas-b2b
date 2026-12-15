import { HERO_METRICS } from './data';

interface HeroProps {
  onOpenDialog: (plan: string) => void;
}

export function Hero({ onOpenDialog }: HeroProps) {
  return (
    <section className="hero section-band">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Consultoría B2B · Madrid &amp; Remoto UE</p>
          <h1>Automatizamos la operativa repetitiva de tu pyme en 30 días.</h1>
          <p className="lead">
            Diseñamos e implantamos flujos conectados entre tu ERP, correo, facturación y CRM
            con servidores propios bajo control europeo y retorno medible desde el primer mes.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenDialog('Implementación Core (2.900 €)')}
            >
              Reservar diagnóstico técnico
            </button>
            <a className="btn btn-secondary" href="#calculadora-roi">
              Calcular ahorro estimado
            </a>
          </div>

          <div className="trust-triggers">
            <button
              type="button"
              className="chip-trigger anchor-rgpd-trigger"
              popoverTarget="popover-rgpd"
              aria-expanded="false"
              aria-controls="popover-rgpd"
              aria-label="Ver detalles de cumplimiento RGPD"
            >
              Cumplimiento RGPD / UE
            </button>
            <button
              type="button"
              className="chip-trigger anchor-sla-trigger"
              popoverTarget="popover-sla"
              aria-expanded="false"
              aria-controls="popover-sla"
              aria-label="Ver garantía de entrega y documentación"
            >
              Garantía de entrega y documentación
            </button>
          </div>

          <aside id="popover-rgpd" popover="auto" className="popover-panel popover-rgpd" role="dialog" aria-labelledby="popover-rgpd-title">
            <strong id="popover-rgpd-title">Soberanía de datos en la UE</strong>
            <p>
              Ningún documento de cliente entrena modelos externos. Operamos con instancias
              aisladas, cifrado en tránsito TLS 1.3 y claves bajo custodia de tu empresa.
            </p>
          </aside>

          <aside id="popover-sla" popover="auto" className="popover-panel popover-sla" role="dialog" aria-labelledby="popover-sla-title">
            <strong id="popover-sla-title">Entrega llave en mano sin dependencia</strong>
            <p>
              Recibes el código fuente, diagramas técnicos, manual operativo y formación del
              equipo interno al finalizar cada fase.
            </p>
          </aside>
        </div>

        <aside className="hero-ledger" aria-label="Indicadores operativos de referencia">
          <h2>Métricas objetivo por proyecto</h2>
          <dl className="ledger-list">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
          <p className="ledger-footnote">
            Rangos orientativos basados en proyectos tipo de facturación, triaje comercial y
            reporting.
          </p>
        </aside>
      </div>
    </section>
  );
}