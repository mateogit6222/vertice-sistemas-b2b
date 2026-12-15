# DESIGN.md — Contrato Visual (Impeccable + Taste Skill + Hallmark)

## Identidad y Dirección Editorial
- **Marca:** Vértice Sistemas (Consultora B2B de Automatización e IA para Pymes).
- **Stack:** React 19 + Vite 6 + TypeScript estricto.
- **Lenguaje visual:** Ingeniería europea sobria; tipografía de alto contraste sobre papel alabastro con retícula de líneas finas (`1px`).

## Paleta de Color (Tokens CSS)
- `--bg-paper`: `#F7F5F0` (fondo principal papel cálido, evita el blanco plano o degradados genéricos).
- `--bg-surface`: `#FFFFFF` (tarjetas y paneles de datos).
- `--bg-alt`: `#EFECE4` (bandas alternas de calculadora ROI y FAQ).
- `--ink`: `#141619` (texto principal con contraste superior a 14:1 sobre papel).
- `--ink-muted`: `#4E5562` (texto secundario accesible AA/AAA).
- `--accent`: `#C23B22` (bermellón técnico reservado únicamente para CTAs y etiquetas de estado).

## Reglas Anti-Slop
1. Cero gradientes neón morados/cian, cero iconos flotantes decorativos sin función.
2. Cero librerías UI externas: componentes React accesibles apoyados en primitivas nativas de plataforma web.
3. Uso explícito de Modern Web Guidance (`<dialog>`, Popover API, CSS Anchor Positioning, `@starting-style`, `<details name="...">`, `@container`, `:has()`, `:user-invalid`, `content-visibility: auto`).
