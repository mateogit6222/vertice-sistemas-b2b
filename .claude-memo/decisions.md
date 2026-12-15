# Decisiones de Arquitectura — Vértice Sistemas B2B

## DEC-001: Stack Base (React 19 + Vite 6 + TypeScript Estricto)
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Necesidad de una base moderna, rápida y tipada para landing B2B.
**Decisión:** React 19 con concurrent features, Vite 6 para build ultra-rápido, TypeScript en modo estricto (`strict: true`, `noUnusedLocals`, `noUnusedParameters`).
**Consecuencias:** Build reproducible, cero `any` implícitos, HMR instantáneo.

## DEC-002: Modern Web Guidance como Estándar de UI
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Evitar dependencias de librerías UI pesadas (MUI, Chakra, Radix) y usar primitivas nativas.
**Decisión:** Implementar todo con APIs nativas: `<dialog closedby="any">`, Popover API (`popover="auto"` + `popoverTarget`), CSS Anchor Positioning (`anchor-name`, `position-anchor`), `@starting-style` + `transition-behavior: allow-discrete`, `<details name="vertice-faq">` para acordeón exclusivo, `:user-invalid` + ARIA live regions para validación, `@container` queries, `content-visibility: auto`.
**Consecuencias:** Bundle mínimo, accesibilidad nativa, future-proof, cero polyfills salvo Popover (condicional `@oddbird/popover-polyfill`).

## DEC-003: SEO/GEO/AAO Completo desde el Inicio
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Visibilidad en buscadores tradicionales y motores de respuesta (AI Overviews, ChatGPT, Perplexity).
**Decisión:** `index.html` con 3 bloques JSON-LD válidos (`ProfessionalService` + `OfferCatalog`, `FAQPage`, `WebSite` + `SearchAction`), `robots.txt` optimizado para crawlers de búsqueda (permitir) y entrenamiento (bloquear GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended), `sitemap.xml` con `xhtml:link` hreflang, `llms.txt` para indexación LLM.
**Consecuencias:** Citabilidad máxima en respuestas de IA, cobertura técnica SEO completa.

## DEC-004: Contrato Visual Anti-Slop (DESIGN.md)
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Evitar estética "generada por IA" genérica.
**Decisión:** Paleta ingeniería europea (papel alabastro `#F7F5F0`, tinta `#141619`, bermellón técnico `#C23B22` solo para CTAs), tipografía sistema, retícula 1px, cero gradientes neón, cero iconos decorativos sin función, cero librerías UI externas.
**Consecuencias:** Identidad visual propia, coherente, profesional, distinguible de plantillas.

## DEC-005: Seguridad — CSP Estricta + Auditoría Automatizada
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Cumplimiento enterprise, cero XSS, headers de endurecimiento.
**Decisión:** CSP `default-src 'self'` sin `unsafe-inline` ni `unsafe-eval`, HSTS 1 año + preload, `X-Frame-Options: DENY`, `COOP/COEP/CORP` same-origin/require-corp, `scripts/audit-site.mjs` verifica ausencia de `dangerouslySetInnerHTML`, `eval`, `innerHTML` en `src/`, y presencia de headers en `public/_headers` y `vite.config.ts`.
**Consecuencias:** Postura de seguridad dura, validable en CI/CD.

## DEC-006: Arquitectura Inicial Plana (Componentes en src/components/)
**Fecha:** 2026-12-15
**Estado:** Superada (ver DEC-007)
**Contexto:** Prototipo rápido inicial.
**Decisión:** Componentes sueltos en `src/components/`, datos en `src/data/`, estilos monolíticos en `src/styles.css`.
**Consecuencias:** Funcional pero no escalable para equipo creciente ni features aisladas.

---

## DEC-007: Refactor a Arquitectura Feature-Based (Bulletproof React) + AWS Amplify Gen 2
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** Escalabilidad, ownership de features, backend real serverless, despliegue continuo en Amplify Hosting.

### Cambios Estructurales
- **Nueva estructura `src/`:**
  ```
  src/
  ├── app/                    # App root + providers
  │   ├── App.tsx
  │   └── providers/AmplifyProvider.tsx
  ├── config/                 # Configuración de runtime
  │   └── amplifyConfig.ts    # Carga segura de amplify_outputs.json via import.meta.glob
  ├── features/               # Features aisladas (Bulletproof React)
  │   ├── marketing/          # Hero, Blueprints, Pricing, FAQ + data/types
  │   ├── roi-calculator/     # Calculadora + service + types
  │   └── leads/              # DiagnosticDialog, LeadsCloudPanel, leadService, types
  ├── shared/                 # Componentes transversales (Header, Footer)
  └── styles/                 # CSS modular (tokens, base, layout, components, modern-web)
  ```

### Backend AWS Amplify Gen 2
- **`amplify/backend.ts`**: Orquesta `auth` + `data`.
- **`amplify/auth/resource.ts`**: Cognito con login por email.
- **`amplify/data/resource.ts`**: Modelo `DiagnosticLead` en DynamoDB con campos:
  - `company: a.string().required()`
  - `email: a.string().required()`
  - `plan: a.string().required()`
  - `processDescription: a.string().required()`
  - `estimatedMonthlySavingsEur: a.integer()`
  - `status: a.enum(['NUEVO', 'CONTACTADO', 'CERRADO'])`
  - `createdAt: a.datetime()`
- **Autorización**: `defaultAuthorizationMode: 'apiKey'` con `expiresInDays: 30` y `allow.publicApiKey()` en `DiagnosticLead` → cualquier cliente/evaluador puede enviar/consultar desde URL pública sin registro.
- **`amplify/package.json`**: `"type": "module"` para ESM nativo.

### Integración Frontend ↔ Backend Segura
- **`src/config/amplifyConfig.ts`**: Carga `amplify_outputs.json` via `import.meta.glob('../../amplify_outputs.json', { eager: true })` — **no import estático**, evita rotura en local si el archivo no existe.
- **`src/features/leads/leadService.ts`**: CRUD real (`listLeads`, `createLead`, `updateLeadStatus`, `deleteLead`) usando `generateClient<Schema>()` cuando Amplify está configurado; **fallback automático a `localStorage`** cuando no hay `amplify_outputs.json`.
- **`LeadsCloudPanel`**: Panel visible bajo calculadora/planes que lista solicitudes en tiempo real, permite cambiar estado (`NUEVO`/`CONTACTADO`/`CERRADO`) y eliminar. Muestra badge claro: **"AWS Amplify · DynamoDB"** o **"Modo local preview"**.

### Despliegue Amplify Hosting
- **`amplify.yml`** oficial Gen 2:
  - `backend.phases.build.commands`: `npx ampx pipeline-deploy --branch $AWS_BRANCH --app-id $AWS_APP_ID`
  - `frontend.phases.build.commands`: `npm run build`
  - `artifacts.baseDirectory: dist`
  - `customHeaders` de seguridad replicados (CSP con `connect-src 'self' https://*.amazonaws.com wss://*.amazonaws.com`, HSTS, COOP/COEP/CORP, etc.)

### Actualizaciones de Seguridad y Auditoría
- **`vite.config.ts`** y **`public/_headers`**: `connect-src` actualizado a `'self' https://*.amazonaws.com wss://*.amazonaws.com` para permitir peticiones reales a AppSync/Cognito sin debilitar CSP.
- **`scripts/audit-site.mjs`**: Extendido para leer todos los `.css` en `src/` recursivamente y verificar existencia de `amplify/backend.ts`, `amplify/data/resource.ts`, `amplify.yml`, y checks de arquitectura feature-based + Amplify Gen 2.

### Decisiones de Diseño Preservadas (100%)
- Todas las primitivas nativas: `<dialog closedby="any">`, `popover="auto"` + `popoverTarget` + polyfill condicional, CSS Anchor Positioning bajo `@supports`, `@starting-style` + `allow-discrete`, `<details name="vertice-faq">`, `:user-invalid` + ARIA, `@container`, `content-visibility: auto`.
- SEO/GEO completo: `index.html` (3 JSON-LD), `robots.txt`, `sitemap.xml`, `llms.txt`.
- Estética anti-slop: `DESIGN.md` intacto, tokens CSS, sin estilos inline en JSX.
- Auditoría de seguridad: cero sumideros XSS, headers endurecidos.

**Consecuencias:** Proyecto listo para `git push` → Amplify Hosting despliega frontend + backend (AppSync + DynamoDB + Cognito) en una sola pipeline. Equipo puede trabajar en features aisladas (`marketing`, `roi-calculator`, `leads`) sin colisiones. Evaluadores pueden probar persistencia real en la nube desde la URL pública sin registrarse.


---

## DEC-008: Conexión Real a AWS Amplify (PostgreSQL 17 + PostgREST Data API + RLS)
**Fecha:** 2026-12-15
**Estado:** Aceptada
**Contexto:** El entorno Amplify aprovisionó backend PostgreSQL gestionado con `AMPLIFY_BACKEND_URL` y `AMPLIFY_BACKEND_PUBLISHABLE_KEY`.
**Decisión:**
- Exponer `import.meta.env.AMPLIFY_BACKEND_URL` y `import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY` mediante `define` en `vite.config.ts` y declararlos en `src/vite-env.d.ts`.
- Implementar soporte directo contra `${backendUrl}/rest/diagnostic_leads` en `src/features/leads/leadService.ts` usando la cabecera `apikey`, manteniendo el fallback a `localStorage`.
- Definir migración SQL reproducible en `amplify/migrations/001_create_diagnostic_leads.sql` con RLS habilitado (`anon, authenticated`).
- Ampliar `connect-src` de la CSP en `customHttp.yml`, `public/_headers` y `vite.config.ts` para incluir `https://*.amplify.aws` y `https://*.amplifyapp.com`.
- Refrescar automáticamente `LeadsCloudPanel` al crear un nuevo lead desde `DiagnosticDialog` (`onLeadCreated` / `refreshKey`).
