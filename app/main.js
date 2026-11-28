// The router. Five tools and a method page, all on hash routes, all rendered
// from the same plan. No build step and no request after index.html loads.
import { homeView, mountHome } from './views/home.js';
import { planView, mountPlan } from './views/plan.js';
import { breakdownView, mountBreakdown } from './views/breakdown.js';
import { goalsView, mountGoals } from './views/goals.js';
import { insightsView } from './views/insights.js';
import { methodView } from './views/method.js';
import { arrow } from './ui.js';

const app = document.getElementById('app');

const routes = {
  '': { view: homeView, mount: mountHome, title: 'A household budget, kept like a cupboard', nav: 'home' },
  '/': { view: homeView, mount: mountHome, title: 'A household budget, kept like a cupboard', nav: 'home' },
  '/plan': { view: planView, mount: mountPlan, title: 'Plan the month', nav: 'plan' },
  '/breakdown': { view: breakdownView, mount: mountBreakdown, title: 'Where the money sits', nav: 'breakdown' },
  '/goals': { view: goalsView, mount: mountGoals, title: 'Build the cushion', nav: 'goals' },
  '/insights': { view: insightsView, title: 'The data', nav: 'insights' },
  '/method': { view: methodView, title: 'Method and sources', nav: 'method' },
};

let cleanup = null;

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const split = raw.indexOf('#');
  const path = split === -1 ? raw : raw.slice(0, split);
  const anchor = split === -1 ? '' : raw.slice(split + 1);
  return { path: path || '/', anchor };
}

function setActive(nav) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const active = link.dataset.nav === nav;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function missingView() {
  return `<section class="missing">
    <p class="kicker">404</p>
    <h1>That shelf is empty.</h1>
    <p>The page you followed does not exist. The plan, the breakdown, the cushion and the data are all still here.</p>
    <div class="hero-actions">
      <a class="button button-primary" href="#/plan">Plan the month ${arrow()}</a>
      <a class="text-link" href="#/">Back home</a>
    </div>
  </section>`;
}

function render(options = {}) {
  window.__shotReady = false;
  const { path, anchor } = parseHash();
  const route = routes[path];
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;

  app.innerHTML = `<div class="page-wrap">${route ? route.view() : missingView()}</div>`;
  document.title = route ? `${route.title} | Hutch` : 'Not found | Hutch';
  document.documentElement.dataset.route = route?.nav ?? 'missing';
  document.body.dataset.route = route?.nav ?? 'missing';
  setActive(route?.nav ?? '');

  if (route?.mount) {
    const result = route.mount();
    if (typeof result === 'function') cleanup = result;
  }

  if (!options.keepScroll) window.scrollTo(0, 0);
  if (anchor) {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(anchor);
      if (target) target.scrollIntoView({ block: 'start' });
    });
  }

  const finish = () => {
    window.__shotReady = true;
    document.body.dataset.ready = 'true';
  };
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(finish)));
  } else {
    requestAnimationFrame(() => requestAnimationFrame(finish));
  }
}

window.addEventListener('hashchange', () => render());
window.addEventListener('hutch:refresh', (event) => render({ keepScroll: Boolean(event.detail?.keepScroll) }));

document.getElementById('skip-link')?.addEventListener('click', (event) => {
  event.preventDefault();
  app.focus();
  app.scrollIntoView();
});

render();
