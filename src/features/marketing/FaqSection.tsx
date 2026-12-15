import { FAQ_ITEMS } from './data';

export function FaqSection() {
  return (
    <section id="faq" className="section-band alt-surface" aria-labelledby="faq-heading">
      <div className="container faq-wrap">
        <header className="section-head">
          <p className="eyebrow">Dudas habituales</p>
          <h2 id="faq-heading">Preguntas frecuentes antes de empezar</h2>
        </header>

        <div className="faq-list" role="region" aria-label="Preguntas frecuentes">
          {FAQ_ITEMS.map((item) => (
            <details key={item.question} name="vertice-faq" open={Boolean(item.defaultOpen)}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}