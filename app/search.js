// Site-wide chrome: the search sheet (pages, plan lines, tools and figures),
// the mobile menu, and the two keyboard routes into them. Both are native
// <dialog> elements, so the browser owns focus trapping and Escape.
import { escape } from './ui.js';

const SEARCH_ITEMS = [
  { kind: 'Page', name: 'Home', note: 'The idea, the sample month and the money stream', href: '#/', keywords: 'start overview hero' },
  { kind: 'Page', name: 'Plan the month', note: 'Income, fixed costs, flexible spending', href: '#/plan', keywords: 'budget ledger income fixed flexible edit' },
  { kind: 'Page', name: 'Breakdown', note: 'Donut, shelf bars, filters and national trend', href: '#/breakdown', keywords: 'chart category shares compare' },
  { kind: 'Page', name: 'Goals', note: 'Emergency fund and a named goal', href: '#/goals', keywords: 'saving savings cushion emergency fund target' },
  { kind: 'Page', name: 'Debt payoff', note: 'Snowball vs avalanche, month by month', href: '#/debt', keywords: 'debt credit card loan interest snowball avalanche payoff minimum balance apr' },
  { kind: 'Page', name: 'Sinking funds', note: 'Yearly bills divided by twelve', href: '#/sinking', keywords: 'sinking fund annual yearly insurance travel repairs christmas holiday set aside months' },
  { kind: 'Page', name: 'Data', note: 'Five sourced national figures', href: '#/insights', keywords: 'statistics census bls bea cpi income' },
  { kind: 'Page', name: 'Method and sources', note: 'Arithmetic, definitions, source register', href: '#/method', keywords: 'source method formula privacy' },
  { kind: 'Category', name: 'Housing', note: 'Rent or mortgage · plan line', href: '#/plan#in-housing', keywords: 'rent mortgage roof shelter housing' },
  { kind: 'Category', name: 'Utilities', note: 'Power, water, internet · plan line', href: '#/plan#in-utilities', keywords: 'electricity gas water internet bill' },
  { kind: 'Category', name: 'Insurance', note: 'Home, car, health · plan line', href: '#/plan#in-insurance', keywords: 'cover policy premium' },
  { kind: 'Category', name: 'Transport', note: 'Car, fuel, transit · plan line', href: '#/plan#in-transport', keywords: 'car fuel bus train commute' },
  { kind: 'Category', name: 'Debt payments', note: 'Cards, loans · plan line', href: '#/plan#in-debt', keywords: 'credit card loan minimum' },
  { kind: 'Category', name: 'Childcare', note: 'Care and school · plan line', href: '#/plan#in-childcare', keywords: 'child care school nursery' },
  { kind: 'Category', name: 'Groceries', note: 'Food at home · plan line', href: '#/plan#in-groceries', keywords: 'food supermarket shop' },
  { kind: 'Category', name: 'Dining out', note: 'Cafes, takeaway · plan line', href: '#/plan#in-dining', keywords: 'takeout takeaway restaurant cafe eating' },
  { kind: 'Category', name: 'Shopping', note: 'Clothes, home · plan line', href: '#/plan#in-shopping', keywords: 'clothes household goods' },
  { kind: 'Category', name: 'Health', note: 'Prescriptions, dental · plan line', href: '#/plan#in-health', keywords: 'doctor dentist medicine' },
  { kind: 'Category', name: 'Fun', note: 'Sport, books, out · plan line', href: '#/plan#in-fun', keywords: 'leisure sport books' },
  { kind: 'Tool', name: 'What-if scenarios', note: 'Rent, inflation and takeaway, compared', href: '#/plan#scenarios', keywords: 'scenario simulate rent inflation takeout what if' },
  { kind: 'Tool', name: 'Export plan (CSV)', note: 'Download the ledger as a spreadsheet', href: '#/plan#plan-tools', keywords: 'csv download export spreadsheet file' },
  { kind: 'Tool', name: 'Print the plan', note: 'A paper copy without the chrome', href: '#/plan#plan-tools', keywords: 'print paper pdf' },
  { kind: 'Tool', name: 'Compare snowball and avalanche', note: 'Two stacked payoff curves and the interest each costs', href: '#/debt', keywords: 'snowball avalanche debt payoff compare curve interest' },
  { kind: 'Tool', name: 'Tick a sinking-fund month', note: 'Mark a month already set aside', href: '#/sinking', keywords: 'sinking fund month tick progress ring yearly bill' },
  { kind: 'Figure', name: 'Median household income', note: '$87,460 · 2025 · Census', href: '#/insights', keywords: 'income median census 87460' },
  { kind: 'Figure', name: 'US personal saving rate', note: '5.4% · 2025 · BEA', href: '#/insights', keywords: 'saving savings rate bea 5.4' },
  { kind: 'Figure', name: 'CPI, December to December', note: '2.7% · 2025 · BLS', href: '#/insights', keywords: 'inflation cpi prices bls 2.7' },
  { kind: 'Figure', name: 'Renters who are cost-burdened', note: '49.7% · 2023 · Census', href: '#/insights', keywords: 'rent burden housing 49.7' },
  { kind: 'Figure', name: 'Average US household spending', note: '$81,905 · 2025 · BLS', href: '#/breakdown', keywords: 'spending average bls 81905' },
];

function score(item, query) {
  const haystack = `${item.name} ${item.note} ${item.keywords} ${item.kind}`.toLowerCase();
  if (!haystack.includes(query)) return -1;
  const name = item.name.toLowerCase();
  if (name === query) return 100;
  if (name.startsWith(query)) return 60;
  if (name.includes(query)) return 40;
  if (item.keywords.split(/\s+/).includes(query)) return 75;
  if (item.keywords.split(/\s+/).some((word) => word.startsWith(query))) return 20;
  return 10;
}

export function mountChrome() {
  const searchDialog = document.getElementById('search-dialog');
  const searchTrigger = document.getElementById('search-trigger');
  const mobileSearch = document.getElementById('mobile-search');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchEmpty = document.getElementById('search-empty');
  const searchClose = document.getElementById('search-close');
  const menuDialog = document.getElementById('menu-dialog');
  const menuTrigger = document.getElementById('menu-trigger');
  const menuClose = document.getElementById('menu-close');
  const toolsTrigger = document.getElementById('tools-trigger');
  const toolsPanel = document.getElementById('tools-panel');
  const toolsWrap = toolsTrigger?.closest('.nav-tool');

  let results = [];
  let selected = 0;
  let lastTrigger = null;

  const setExpanded = (open) => {
    searchTrigger?.setAttribute('aria-expanded', String(open));
    mobileSearch?.setAttribute('aria-expanded', String(open));
  };

  const closeTools = () => {
    if (!toolsPanel || toolsPanel.hidden) return;
    toolsPanel.hidden = true;
    toolsTrigger?.setAttribute('aria-expanded', 'false');
  };

  const openTools = () => {
    if (!toolsPanel) return;
    closeSearch();
    closeMenu();
    toolsPanel.hidden = false;
    toolsTrigger?.setAttribute('aria-expanded', 'true');
  };

  const choose = (index) => {
    const list = [...searchResults.querySelectorAll('[role="option"]')];
    if (list.length === 0) return;
    list.forEach((node, i) => {
      node.classList.toggle('is-selected', i === index);
      node.setAttribute('aria-selected', String(i === index));
    });
    selected = Math.max(0, Math.min(index, list.length - 1));
    searchInput.setAttribute('aria-activedescendant', list[selected].id);
    list[selected].scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    const query = searchInput.value.trim().toLowerCase();
    const pool = query
      ? SEARCH_ITEMS.map((item) => ({ item, rank: score(item, query) }))
          .filter((entry) => entry.rank >= 0)
          .sort((a, b) => b.rank - a.rank || a.item.name.localeCompare(b.item.name))
          .slice(0, 10)
          .map((entry) => entry.item)
      : SEARCH_ITEMS.filter((item) => item.kind === 'Page');
    results = pool;
    searchResults.innerHTML = pool
      .map(
        (item, index) => `<li role="option" id="search-opt-${index}" data-href="${escape(item.href)}" aria-selected="${index === 0}">
          <span class="sr-kind">${escape(item.kind)}</span>
          <span class="sr-name">${escape(item.name)}</span>
          <span class="sr-note">${escape(item.note)}</span>
        </li>`,
      )
      .join('');
    searchEmpty.hidden = pool.length > 0;
    searchInput.setAttribute('aria-expanded', String(pool.length > 0));
    if (pool.length > 0) choose(0);
    else searchInput.removeAttribute('aria-activedescendant');
  };

  const openSearch = (trigger) => {
    if (!searchDialog || searchDialog.open) return;
    lastTrigger = trigger ?? document.activeElement;
    closeTools();
    if (menuDialog?.open) menuDialog.close();
    searchDialog.showModal();
    setExpanded(true);
    searchInput.value = '';
    render();
    window.setTimeout(() => searchInput.focus(), 30);
  };

  const closeSearch = () => {
    if (!searchDialog?.open) return;
    searchInput?.setAttribute('aria-expanded', 'false');
    searchDialog.close();
  };
  const openMenu = (trigger) => {
    if (!menuDialog || menuDialog.open) return;
    lastTrigger = trigger ?? document.activeElement;
    closeTools();
    menuDialog.showModal();
    menuTrigger?.setAttribute('aria-expanded', 'true');
    menuTrigger?.setAttribute('aria-label', 'Close menu');
    window.setTimeout(() => menuDialog.querySelector('nav a')?.focus(), 30);
  };
  const closeMenu = () => {
    if (menuDialog?.open) menuDialog.close();
  };

  const navigate = (href) => {
    closeSearch();
    closeMenu();
    if (window.location.hash === href) {
      window.dispatchEvent(new Event('hashchange'));
    } else {
      window.location.hash = href;
    }
  };

  searchTrigger?.addEventListener('click', () => openSearch(searchTrigger));
  mobileSearch?.addEventListener('click', () => openSearch(mobileSearch));
  searchClose?.addEventListener('click', closeSearch);
  searchDialog?.addEventListener('close', () => {
    setExpanded(false);
    searchInput?.setAttribute('aria-expanded', 'false');
    searchInput?.removeAttribute('aria-activedescendant');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
  });
  searchDialog?.addEventListener('click', (event) => {
    if (event.target === searchDialog) closeSearch();
  });

  searchInput?.addEventListener('input', render);
  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      choose(selected + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      choose(selected - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      choose(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      choose(results.length - 1);
    } else if (event.key === 'Enter') {
      const item = results[selected];
      if (item) {
        event.preventDefault();
        navigate(item.href);
      }
    }
  });

  searchResults?.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) navigate(option.dataset.href);
  });
  searchResults?.addEventListener('pointermove', (event) => {
    const option = event.target.closest('[role="option"]');
    if (!option) return;
    const index = [...searchResults.querySelectorAll('[role="option"]')].indexOf(option);
    if (index !== selected) choose(index);
  });

  toolsTrigger?.addEventListener('click', () => {
    if (toolsPanel?.hidden) openTools();
    else closeTools();
  });
  toolsPanel?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeTools));
  toolsWrap?.addEventListener('focusout', (event) => {
    if (!event.relatedTarget || !toolsWrap.contains(event.relatedTarget)) closeTools();
  });

  menuTrigger?.addEventListener('click', () => openMenu(menuTrigger));
  menuClose?.addEventListener('click', closeMenu);
  menuDialog?.addEventListener('click', (event) => {
    if (event.target === menuDialog) closeMenu();
  });
  menuDialog?.addEventListener('close', () => {
    menuTrigger?.setAttribute('aria-expanded', 'false');
    menuTrigger?.setAttribute('aria-label', 'Open menu');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
  });
  menuDialog?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.getElementById('menu-search')?.addEventListener('click', () => {
    closeMenu();
    window.setTimeout(() => openSearch(menuTrigger), 40);
  });

  document.addEventListener('click', (event) => {
    if (!toolsPanel || toolsPanel.hidden) return;
    if (toolsWrap?.contains(event.target)) return;
    closeTools();
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch(searchTrigger);
    } else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      if (searchDialog?.open || menuDialog?.open) return;
      event.preventDefault();
      openSearch(searchTrigger);
    } else if (event.key === 'Escape' && toolsPanel && !toolsPanel.hidden) {
      closeTools();
      toolsTrigger?.focus();
    }
  });

  return { closeAll: () => { closeSearch(); closeMenu(); closeTools(); } };
}
