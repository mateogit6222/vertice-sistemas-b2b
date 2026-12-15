import { useState } from 'react';
import { calculateRoi, ROI_SLIDER_CONFIG } from './roiService';
import type { RoiInputs, RoiResults } from './types';

interface RoiCalculatorProps {
  onOpenDialog: (plan: string) => void;
}

const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

export function RoiCalculator({ onOpenDialog }: RoiCalculatorProps) {
  const [inputs, setInputs] = useState<RoiInputs>({
    hoursPerWeek: ROI_SLIDER_CONFIG.hoursPerWeek.default,
    teamSize: ROI_SLIDER_CONFIG.teamSize.default,
    hourlyCost: ROI_SLIDER_CONFIG.hourlyCost.default,
  });

  const results: RoiResults = calculateRoi(inputs);

  return (
    <section id="calculadora-roi" className="section-band alt-surface">
      <div className="container roi-layout">
        <div className="roi-intro">
          <p className="eyebrow">Simulador transparente</p>
          <h2>Calcula el impacto económico antes de contratar</h2>
          <p>
            Ajusta las horas dedicadas a tareas repetitivas en tu empresa. Estimamos un factor
            conservador de automatización del <strong>65 %</strong> sobre el flujo elegido.
          </p>
          <button
            type="button"
            className="btn btn-secondary roi-cta"
            onClick={() => onOpenDialog('Implementación Core (2.900 €)')}
          >
            Validar este ahorro en diagnóstico
          </button>
        </div>

        <form className="roi-panel" onSubmit={(e) => e.preventDefault()} noValidate>
          <div className="field">
            <label htmlFor="roi-hours">
              Horas manuales por persona / semana: <strong>{inputs.hoursPerWeek} h</strong>
            </label>
            <input
              id="roi-hours"
              type="range"
              min={ROI_SLIDER_CONFIG.hoursPerWeek.min}
              max={ROI_SLIDER_CONFIG.hoursPerWeek.max}
              step={ROI_SLIDER_CONFIG.hoursPerWeek.step}
              value={inputs.hoursPerWeek}
              onChange={(e) => setInputs({ ...inputs, hoursPerWeek: Number(e.target.value) })}
              aria-describedby="roi-hours-hint"
            />
            <span id="roi-hours-hint" className="hint">Rango típico: 2–30 h/semana por persona</span>
          </div>

          <div className="field">
            <label htmlFor="roi-people">
              Personas implicadas en el proceso: <strong>{inputs.teamSize}</strong>
            </label>
            <input
              id="roi-people"
              type="range"
              min={ROI_SLIDER_CONFIG.teamSize.min}
              max={ROI_SLIDER_CONFIG.teamSize.max}
              step={ROI_SLIDER_CONFIG.teamSize.step}
              value={inputs.teamSize}
              onChange={(e) => setInputs({ ...inputs, teamSize: Number(e.target.value) })}
              aria-describedby="roi-people-hint"
            />
            <span id="roi-people-hint" className="hint">Equipo que ejecuta la tarea manual hoy</span>
          </div>

          <div className="field">
            <label htmlFor="roi-cost">
              Coste medio empresa por hora (€): <strong>{inputs.hourlyCost} €</strong>
            </label>
            <input
              id="roi-cost"
              type="range"
              min={ROI_SLIDER_CONFIG.hourlyCost.min}
              max={ROI_SLIDER_CONFIG.hourlyCost.max}
              step={ROI_SLIDER_CONFIG.hourlyCost.step}
              value={inputs.hourlyCost}
              onChange={(e) => setInputs({ ...inputs, hourlyCost: Number(e.target.value) })}
              aria-describedby="roi-cost-hint"
            />
            <span id="roi-cost-hint" className="hint">Coste total empresa (salario + SS + overhead)</span>
          </div>

          <div className="roi-results" aria-live="polite" aria-label="Resultados del cálculo de ROI">
            <div>
              <span>Ahorro mensual estimado</span>
              <strong>{currencyFormatter.format(results.monthlySavings)}</strong>
            </div>
            <div>
              <span>Ahorro anual proyectado</span>
              <strong>{currencyFormatter.format(results.annualSavings)}</strong>
            </div>
            <div>
              <span>Retorno plan Core (2.900 €)</span>
              <strong>{results.paybackWeeks} semanas</strong>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}