import type { MetricItem, Blueprint, PricingTier, FaqItem } from '../types';

export const HERO_METRICS: MetricItem[] = [
  { label: 'Reducción de carga administrativa', value: '60 % – 75 %' },
  { label: 'Plazo de puesta en producción', value: '3 – 4 semanas' },
  { label: 'Retorno estimado (payback)', value: '< 90 días' },
  { label: 'Propiedad del código y flujos', value: '100 % cliente' },
];

export const BLUEPRINTS: Blueprint[] = [
  {
    code: 'BP-01 · COMERCIAL',
    title: 'Triaje y enriquecimiento automático de leads',
    summary:
      'Captura formularios y correos entrantes, clasifica prioridad por tamaño de oportunidad, genera borrador de respuesta y registra la ficha en el CRM en menos de 15 segundos.',
    highlights: [
      'Webhook HTTPS + n8n + validación estructurada',
      'Alertas instantáneas en Slack o Microsoft Teams',
    ],
  },
  {
    code: 'BP-02 · ADMINISTRACIÓN',
    title: 'Lectura OCR de facturas y conciliación ERP',
    summary:
      'Extrae proveedor, NIF, base imponible, IVA y vencimiento desde PDFs o correo, valida reglas contables y prepara el asiento para revisión humana con un clic.',
    highlights: [
      'Trazabilidad completa con registro de auditoría',
      'Eliminación de errores manuales de tecleo',
    ],
  },
  {
    code: 'BP-03 · CONOCIMIENTO',
    title: 'Copiloto interno privado sobre manuales y PDFs',
    summary:
      'Indexa procedimientos internos, tarifas vigentes y contratos con búsqueda híbrida y citas exactas de página para que soporte y ventas respondan sin buscar en carpetas.',
    highlights: [
      'Permisos por departamento y cero alucinaciones sin cita',
      'Despliegue en nube europea o servidor dedicado',
    ],
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'Diagnóstico Express (950 €)',
    name: 'Diagnóstico Express',
    price: '950 €',
    billingNote: 'pago único · 10 días',
    description:
      'Mapa completo de procesos, auditoría de herramientas y plan de ROI priorizado.',
    features: [
      '2 entrevistas operativas con responsables',
      'Arquitectura técnica y presupuesto cerrado',
      'Descontable si contratas Implementación Core',
    ],
    buttonLabel: 'Elegir Diagnóstico',
  },
  {
    id: 'Implementación Core (2.900 €)',
    name: 'Implementación Core',
    price: '2.900 €',
    billingNote: 'llave en mano · 3-4 semanas',
    description:
      'Desarrollo, pruebas, puesta en marcha y formación de hasta 2 flujos críticos.',
    features: [
      'Integración segura con ERP / CRM / correo',
      'Monitorización de errores y alertas automáticas',
      '30 días de soporte post-lanzamiento incluidos',
    ],
    buttonLabel: 'Contratar Core',
    featured: true,
  },
  {
    id: 'Socio Técnico Continuo (890 €/mes)',
    name: 'Socio Técnico Continuo',
    price: '890 €',
    billingNote: '/ mes · sin permanencia',
    description:
      'Evolución mensual de automatizaciones, mantenimiento API y nuevos agentes internos.',
    features: [
      'Bolsa mensual de mejoras y nuevos conectores',
      'Revisión trimestral de seguridad y costes cloud',
      'Respuesta prioritaria en horario laboral',
    ],
    buttonLabel: 'Solicitar Socio Técnico',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Los datos de nuestra empresa entrenan modelos públicos de IA?',
    answer:
      'No. Configuramos endpoints empresariales con política de cero retención o servidores dedicados en Europa para garantizar cumplimiento estricto con el RGPD.',
    defaultOpen: true,
  },
  {
    question: '¿Qué ocurre si cambiamos de ERP o de proveedor en el futuro?',
    answer:
      'La arquitectura es modular: al entregar el código, los flujos n8n y las credenciales bajo tu dominio, solo se adapta el conector de destino sin rehacer la lógica de negocio.',
  },
  {
    question: '¿Necesitamos contratar servidores costosos para ejecutar los flujos?',
    answer:
      'En la mayoría de pymes basta un servidor contenedor ligero (por ejemplo, en nube europea o infraestructura Always Free/VPS) con copias automáticas cifradas.',
  },
  {
    question: '¿Cómo funciona este sitio como ejemplo de ingeniería web moderna?',
    answer:
      'Combina React 19 + TypeScript con primitivas nativas de Modern Web Guidance (HTML <dialog>, Popover API, CSS Anchor Positioning, <details name="...">, Container Queries y validación :user-invalid) para lograr carga rápida y máxima accesibilidad.',
  },
];