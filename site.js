const root = document.documentElement;
const theme = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
let preference;
try { preference = localStorage.getItem('portfolio-theme'); } catch {}

function renderTheme() {
  const dark = preference ? preference === 'dark' : system.matches;
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#1C2018' : '#FAF8EF';
}

renderTheme();
theme.hidden = false;
system.addEventListener('change', renderTheme);
theme.addEventListener('click', () => {
  preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
  renderTheme();
  try { localStorage.setItem('portfolio-theme', preference); } catch {}
});

// Start each project entrance once. Native content stays visible without JS.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduce.matches) {
  const observer = new IntersectionObserver(entries => {
    let index = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      observer.unobserve(item);
      item.style.setProperty('--delay', (index++ * 140) + 'ms');
      item.classList.add('arrive');
    }
  });
  document.querySelectorAll('article').forEach(item => observer.observe(item));
}
