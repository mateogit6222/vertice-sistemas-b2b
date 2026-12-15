import { PRICING_TIERS } from './data';

interface PricingSectionProps {
  onOpenDialog: (plan: string) => void;
}

export function PricingSection({ onOpenDialog }: PricingSectionProps) {
  return (
    <section id="planes" className="section-band" aria-labelledby="planes-heading">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Tarifas cerradas</p>
          <h2 id="planes-heading">Planes sin sorpresas ni permanencias</h2>
        </header>

        <div className="tiers-grid" role="list" aria-label="Planes de precios">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={tier.featured ? 'tier-card tier-featured' : 'tier-card'}
              role="listitem"
            >
              {tier.featured && <span className="tier-badge">Más demandado</span>}
              <h3>{tier.name}</h3>
              <p className="price">
                {tier.price} <small>{tier.billingNote}</small>
              </p>
              <p>{tier.description}</p>
              <ul>
                {tier.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <button
                type="button"
                className={tier.featured ? 'btn btn-primary' : 'btn btn-secondary'}
                onClick={() => onOpenDialog(tier.id)}
                aria-label={`${tier.buttonLabel} — ${tier.name}`}
              >
                {tier.buttonLabel}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}