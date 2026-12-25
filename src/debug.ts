// Mode `?debug=1` : FPS, erreurs JS et bouton « Copier le rapport », affichés par-dessus le jeu.
// Importé en premier par main.ts pour capter aussi les erreurs de démarrage.
import { addError, formatReport } from './game/report';

const MAX_ERRORS = 20;

function install(): void {
  let errors: string[] = [];
  let frames = 0;
  let fps: number | undefined;

  // Styles en ligne : le panneau reste lisible même si la feuille de style du jeu ne se charge pas
  const panel = document.createElement('div');
  panel.id = 'debug';
  panel.style.cssText =
    'position:fixed;top:env(safe-area-inset-top);left:0;z-index:2000;max-width:60vw;padding:4px;background:#000c;color:#fff;font:11px/1.3 monospace;pointer-events:none';
  const status = document.createElement('pre');
  status.style.cssText = 'margin:0;max-height:30vh;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere';
  const button = document.createElement('button');
  button.textContent = 'Copier le rapport';
  button.style.cssText = 'min-height:44px;padding:0 10px;background:#fff;color:#000;border:0;pointer-events:auto';
  const fallback = document.createElement('textarea');
  fallback.readOnly = true;
  fallback.hidden = true;
  fallback.style.cssText = 'width:100%;height:120px;pointer-events:auto';
  panel.append(status, button, fallback);
  document.body.append(panel);

  const show = (): void => {
    status.textContent = [`v${__APP_VERSION__} · ${fps ?? '–'} FPS`, ...errors].join('\n');
  };
  const note = (message: string): void => {
    errors = addError(errors, message, MAX_ERRORS);
    show();
  };
  window.addEventListener('error', (e) => note(`${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) => note(`Promesse rejetée : ${String(e.reason)}`));

  function copy(): void {
    const text = formatReport({
      version: __APP_VERSION__,
      userAgent: navigator.userAgent,
      screen: { width: window.innerWidth, height: window.innerHeight, pixelRatio: window.devicePixelRatio },
      errors,
    });
    // Appel synchrone (Safari exige le geste) ; sans contexte sécurisé, navigator.clipboard est absent
    const copied = navigator.clipboard?.writeText(text) ?? Promise.reject(new Error('presse-papiers absent'));
    copied
      .then(() => {
        button.textContent = 'Copié !';
        setTimeout(() => (button.textContent = 'Copier le rapport'), 1500);
      })
      // Presse-papiers refusé : on montre le texte à copier à la main
      .catch(() => {
        fallback.value = text;
        fallback.hidden = false;
        fallback.select();
      });
  }

  // Le tutoriel bloque les clics hors de sa cible depuis window : on écoute au même niveau, avant lui
  window.addEventListener(
    'click',
    (e) => {
      if (!panel.contains(e.target as Node)) return;
      e.stopImmediatePropagation();
      if (e.target === button) copy();
    },
    true,
  );

  const count = (): void => {
    frames++;
    requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    fps = Math.round((frames * 1000) / (now - last));
    frames = 0;
    last = now;
    show();
  }, 500);
  show();
}

if (new URLSearchParams(location.search).get('debug') === '1') install();
