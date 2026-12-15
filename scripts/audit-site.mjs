import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = dirname(__dirname);

const results = [];
function check(category, label, passed, detail = '') {
  results.push({ category, label, passed, detail });
}

async function readAllSourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const contents = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      contents.push(...(await readAllSourceFiles(full)));
    } else if (/\.(ts|tsx|css)$/i.test(entry.name)) {
      contents.push({ file: full, text: await readFile(full, 'utf8') });
    }
  }
  return contents;
}

async function main() {
  const indexHtml = await readFile(join(root, 'index.html'), 'utf8');
  // Read all CSS files in src/styles/ recursively
  const cssFiles = await readAllSourceFiles(join(root, 'src', 'styles'));
  const css = cssFiles.filter(f => f.file.endsWith('.css')).map(f => f.text).join('\n');
  const viteConfig = await readFile(join(root, 'vite.config.ts'), 'utf8');
  const headers = await readFile(join(root, 'public', '_headers'), 'utf8');
  const robots = await readFile(join(root, 'public', 'robots.txt'), 'utf8');
  const sitemap = await readFile(join(root, 'public', 'sitemap.xml'), 'utf8');
  const favicon = await readFile(join(root, 'public', 'favicon.svg'), 'utf8');
  const designDoc = await readFile(join(root, 'DESIGN.md'), 'utf8');
  const memoDoc = await readFile(join(root, '.claude-memo', 'decisions.md'), 'utf8');

  const srcFiles = await readAllSourceFiles(join(root, 'src'));
  const allSrcText = srcFiles.map((s) => s.text).join('\n');

  // 1. Modern Web Guidance (Google Chrome / MDN)
  check('Modern Web Guidance', 'Elemento nativo <dialog>', allSrcText.includes('<dialog'));
  check(
    'Modern Web Guidance',
    'Popover API (popover="auto" + popoverTarget)',
    allSrcText.includes('popover="auto"') && allSrcText.includes('popoverTarget=')
  );
  check(
    'Modern Web Guidance',
    'Acordeon exclusivo <details name="vertice-faq">',
    allSrcText.includes('name="vertice-faq"')
  );
  check(
    'Modern Web Guidance',
    'Animaciones Top-Layer (@starting-style + allow-discrete)',
    css.includes('@starting-style') && css.includes('allow-discrete')
  );
  check(
    'Modern Web Guidance',
    'CSS Anchor Positioning (anchor-name + position-anchor)',
    css.includes('anchor-name:') && css.includes('position-anchor:')
  );
  check(
    'Modern Web Guidance',
    'Container Queries (container-type: inline-size + @container)',
    css.includes('container-type: inline-size') && css.includes('@container')
  );
  check(
    'Modern Web Guidance',
    'Selectores modernos (:has y :user-invalid)',
    css.includes(':has(') && css.includes(':user-invalid')
  );
  check(
    'Modern Web Guidance',
    'Rendimiento (content-visibility: auto)',
    css.includes('content-visibility: auto')
  );

  // 2. Claude SEO + GEO/AEO
  const h1Matches = allSrcText.match(/<h1[\s>]/g) || [];
  check('Claude SEO', 'Jerarquia unica de <h1> en src/', h1Matches.length === 1, `count=${h1Matches.length}`);
  check(
    'Claude SEO',
    'Title y meta description en index.html',
    indexHtml.includes('<title>') && indexHtml.includes('name="description"')
  );
  check(
    'Claude SEO',
    'Metadatos OpenGraph y canonical',
    indexHtml.includes('property="og:title"') && indexHtml.includes('rel="canonical"')
  );
  check(
    'Claude SEO',
    'Archivos public/robots.txt y public/sitemap.xml',
    robots.includes('Sitemap:') && sitemap.includes('<urlset')
  );

  const ldMatches = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let ldValid = ldMatches.length >= 2;
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch {
      ldValid = false;
    }
  }
  check(
    'Claude SEO',
    'JSON-LD valido (ProfessionalService + FAQPage)',
    ldValid,
    `blocks=${ldMatches.length}`
  );

  // 3. Anti-Slop (Taste Skill + Hallmark + Impeccable) + Claude Memo
  check('Design & Memo', 'Contrato DESIGN.md presente', designDoc.includes('# DESIGN.md'));
  check('Design & Memo', 'Memoria .claude-memo/decisions.md presente', memoDoc.includes('DEC-007'));
  check('Design & Memo', 'Favicon SVG presente (evita 404 en Lighthouse)', favicon.includes('<svg'));
  check('Design & Memo', 'Sin estilos inline en JSX', !allSrcText.includes('style={{'));

  // 4. Cloudflare Security Audit
  const forbiddenSinks = [
    'dangerouslySetInnerHTML',
    'innerHTML',
    'outerHTML',
    'document.write',
    'eval(',
    'new Function',
  ];
  const foundSinks = forbiddenSinks.filter((sink) => allSrcText.includes(sink));
  check(
    'Cloudflare Security',
    'Cero sumideros XSS en src/ (sin dangerouslySetInnerHTML/eval)',
    foundSinks.length === 0,
    foundSinks.join(', ')
  );
  check(
    'Cloudflare Security',
    'Cabecera Content-Security-Policy en public/_headers',
    headers.includes('Content-Security-Policy:')
  );
  check(
    'Cloudflare Security',
    'HSTS, X-Frame-Options, nosniff en public/_headers y preview',
    headers.includes('Strict-Transport-Security:') &&
      headers.includes('X-Frame-Options: DENY') &&
      headers.includes('X-Content-Type-Options: nosniff') &&
      viteConfig.includes('X-Frame-Options')
  );
  check(
    'Cloudflare Security',
    'connect-src permite AWS AppSync/Cognito (https://*.amazonaws.com wss://*.amazonaws.com)',
    headers.includes('https://*.amazonaws.com') && headers.includes('wss://*.amazonaws.com') &&
    viteConfig.includes('https://*.amazonaws.com') && viteConfig.includes('wss://*.amazonaws.com')
  );

  // 5. Architecture & Amplify Gen 2 (verificaciones reales en disco)
  const amplifyBackend = await readFile(join(root, 'amplify', 'backend.ts'), 'utf8');
  const amplifyAuth = await readFile(join(root, 'amplify', 'auth', 'resource.ts'), 'utf8');
  const amplifyData = await readFile(join(root, 'amplify', 'data', 'resource.ts'), 'utf8');
  const amplifyTsconfig = await readFile(join(root, 'amplify', 'tsconfig.json'), 'utf8');
  const amplifyYml = await readFile(join(root, 'amplify.yml'), 'utf8');
  const customHttpYml = await readFile(join(root, 'customHttp.yml'), 'utf8');
  const amplifyCfg = await readFile(join(root, 'src', 'config', 'amplifyConfig.ts'), 'utf8');
  const leadSvc = await readFile(join(root, 'src', 'features', 'leads', 'leadService.ts'), 'utf8');
  const leadsPanel = await readFile(join(root, 'src', 'features', 'leads', 'LeadsCloudPanel.tsx'), 'utf8');

  check(
    'Architecture',
    'Estructura feature-based (src/features/)',
    srcFiles.some((f) => f.file.includes('features'))
  );
  check(
    'Architecture',
    'amplify/backend.ts defineBackend({ auth, data })',
    amplifyBackend.includes('defineBackend')
  );
  check(
    'Architecture',
    'amplify/auth/resource.ts defineAuth(email)',
    amplifyAuth.includes('defineAuth') && amplifyAuth.includes('email')
  );
  check(
    'Architecture',
    'amplify/data/resource.ts (DiagnosticLead + authorizationModes)',
    amplifyData.includes('DiagnosticLead') &&
      amplifyData.includes('authorizationModes') &&
      amplifyData.includes('allow.publicApiKey()')
  );
  check(
    'Architecture',
    'amplify/tsconfig.json presente y valido',
    Boolean(JSON.parse(amplifyTsconfig))
  );
  check(
    'Architecture',
    'amplify.yml oficial Gen 2 (npm ci + ampx pipeline-deploy)',
    amplifyYml.includes('npm ci') &&
      amplifyYml.includes('ampx pipeline-deploy') &&
      !amplifyYml.includes('appRoot:') &&
      !amplifyYml.includes('customHeaders:')
  );
  check(
    'Architecture',
    'customHttp.yml con cabeceras de seguridad Amplify Hosting',
    customHttpYml.includes('Content-Security-Policy') &&
      customHttpYml.includes('https://*.amazonaws.com')
  );
  check(
    'Architecture',
    'src/config/amplifyConfig.ts (carga segura + ensureAmplifyConfigured)',
    amplifyCfg.includes('import.meta.glob') && amplifyCfg.includes('ensureAmplifyConfigured')
  );
  check(
    'Architecture',
    'src/features/leads/leadService.ts (CRUD + fallback localStorage)',
    leadSvc.includes('listLeads') &&
      leadSvc.includes('createLead') &&
      leadSvc.includes('generateClient') &&
      leadSvc.includes('localStorage')
  );
  check(
    'Architecture',
    'LeadsCloudPanel visible con badge de modo AWS/local',
    leadsPanel.includes('AWS Amplify') && leadsPanel.includes('Modo local preview')
  );

  let failed = 0;
  console.log('=== AUDITORIA INTEGRADA: VERTICE SISTEMAS (REACT + VITE + TS + AMPLIFY GEN 2) ===');
  for (const r of results) {
    const badge = r.passed ? 'PASS' : 'FAIL';
    if (!r.passed) failed++;
    console.log(`[${badge}] (${r.category}) ${r.label}${r.detail ? ' -> ' + r.detail : ''}`);
  }
  console.log(`Resumen: ${results.length - failed}/${results.length} comprobaciones superadas.`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error('Error en audit-site.mjs:', err);
  process.exit(1);
});