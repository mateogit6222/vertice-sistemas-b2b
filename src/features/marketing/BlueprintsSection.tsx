import { BLUEPRINTS } from './data';

export function BlueprintsSection() {
  return (
    <section id="soluciones" className="section-band" aria-labelledby="soluciones-heading">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Arquitectura aplicada</p>
          <h2 id="soluciones-heading">Tres sistemas probados listos para implantar</h2>
          <p>
            Cada bloque se adapta a las herramientas que ya usa tu equipo (Holded, Odoo, SAP
            Business One, Microsoft 365, Google Workspace o CRM propios).
          </p>
        </header>

        <div className="blueprint-grid" role="list" aria-label="Sistemas de automatización">
          {BLUEPRINTS.map((bp) => (
            <article key={bp.code} className="blueprint-card" role="listitem">
              <div className="blueprint-inner">
                <span className="tag-mono">{bp.code}</span>
                <h3>{bp.title}</h3>
                <p>{bp.summary}</p>
                <ul>
                  {bp.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}