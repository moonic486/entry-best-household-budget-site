// Restrained motion, one place. Hutch counts a figure up once when it first
// appears and draws the money stream in when it is seen; anything that moves
// for decoration is not here. Every function obeys prefers-reduced-motion.

export function reducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Count a number from `from` to `to`. The caller supplies the formatter, so a
 * dollar stays a dollar and a rate keeps its decimal. Returns a cancel
 * function. Screen readers get the final value through the element's
 * aria-label, never through a stream of intermediate ones.
 */
export function animateValue(node, to, options = {}) {
  if (!node) return () => {};
  const { from = 0, format = (value) => String(Math.round(value)), duration = 620, label = null } = options;
  const target = Number.isFinite(to) ? to : 0;
  const start = Number.isFinite(from) ? from : 0;

  const settle = () => {
    node.textContent = format(target);
    if (label) node.setAttribute('aria-label', label);
  };

  if (reducedMotion() || duration <= 0) {
    settle();
    return () => {};
  }

  let frame = 0;
  const began = performance.now();
  const tick = (now) => {
    const progress = Math.max(0, Math.min(1, (now - began) / duration));
    const value = start + (target - start) * easeOut(progress);
    node.textContent = format(value);
    if (progress < 1) frame = requestAnimationFrame(tick);
    else settle();
  };
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    settle();
  };
}

/** Count each [data-count] element once, when it is at least a third in view. */
export function countOnReveal(root = document) {
  const nodes = [...root.querySelectorAll('[data-count]')];
  if (nodes.length === 0) return () => {};

  const settle = (node) => {
    const value = Number(node.dataset.count);
    const format = node.dataset.countFormat === 'money' ? moneyText : node.dataset.countFormat === 'pct' ? (v) => `${v.toFixed(1)}%` : (v) => String(Math.round(v));
    node.textContent = format(value);
  };

  if (reducedMotion() || !('IntersectionObserver' in window)) {
    nodes.forEach(settle);
    return () => {};
  }

  // Start from zero only for the figures just below the fold or below; the
  // first screen's hero numbers are handled by their own mount.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        observer.unobserve(node);
        const value = Number(node.dataset.count);
        const format = node.dataset.countFormat === 'money' ? moneyText : node.dataset.countFormat === 'pct' ? (v) => `${v.toFixed(1)}%` : (v) => String(Math.round(v));
        animateValue(node, value, { from: 0, format, duration: 680 });
      }
    },
    { threshold: 0.35 },
  );
  // Leave the published value in place until the figure is actually in view;
  // a screenshot of the top of the page must never catch a row of zeroes.
  nodes.forEach((node) => observer.observe(node));
  return () => observer.disconnect();
}

const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
function moneyText(value) {
  const n = Number.isFinite(value) ? value : 0;
  return n < 0 ? `−${usd0.format(Math.abs(n))}` : usd0.format(n);
}
