import { useEffect } from 'react';

interface HeaderProps {
  onOpenDialog: (plan: string) => void;
}

export function Header({ onOpenDialog }: HeaderProps) {
  // Popover API polyfill feature detection (Modern Web Guidance)
  useEffect(() => {
    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
      import('@oddbird/popover-polyfill');
    }
  }, []);

  return (
    <header className="site-header">
      <div className="container header-bar">
        <a className="brand" href="#contenido-principal" aria-label="Inicio Vértice Sistemas">
          <span className="brand-mark" aria-hidden="true">
            V
          </span>
          <span>
            <strong>Vértice Sistemas</strong>
            <small>Ingeniería Operativa &amp; IA B2B</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#soluciones">Soluciones</a>
          <a href="#calculadora-roi">Calculadora ROI</a>
          <a href="#planes">Planes</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost anchor-menu-trigger"
            popoverTarget="popover-nav"
            aria-label="Abrir menú rápido"
            aria-expanded="false"
            aria-controls="popover-nav"
          >
            Menú
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenDialog('Diagnóstico Express (950 €)')}
          >
            Solicitar diagnóstico
          </button>
        </div>
      </div>

      <nav
        id="popover-nav"
        popover="auto"
        className="popover-panel popover-menu"
        aria-label="Menú rápido móvil"
      >
        <a href="#soluciones">Soluciones</a>
        <a href="#calculadora-roi">Calculadora ROI</a>
        <a href="#planes">Planes y tarifas</a>
        <a href="#faq">Preguntas frecuentes</a>
      </nav>
    </header>
  );
}