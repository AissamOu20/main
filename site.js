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

const stages = {
  catalog: 'SentimentCommerce loads the catalog from an API. Each product page shows its reviews.',
  request: 'React sends the product ID to the pipeline endpoint. The response acknowledges the request.',
  report: 'The report previews a sentiment breakdown with sample data. It does not display live predictions.'
};
const flow = document.querySelector('#flow');
const buttons = flow.querySelectorAll('[data-step]');
function selectStage(stage) {
  flow.dataset.stage = stage;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.step === stage));
  }
  document.querySelector('#description').textContent = stages[stage];
}
flow.querySelector('[role="group"]').hidden = false;
for (const button of buttons) {
  button.addEventListener('click', () => selectStage(button.dataset.step));
}
selectStage('catalog');

const modeSwitch = document.querySelector('.switch');
const views = modeSwitch.querySelectorAll('button');
function showView(id) {
  for (const button of views) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = panel.id !== id;
    button.setAttribute('aria-pressed', String(!panel.hidden));
  }
}
modeSwitch.hidden = false;
for (const button of views) {
  button.addEventListener('click', () => showView(button.getAttribute('aria-controls')));
}
const explore = document.querySelector('.flow-link');
explore.hidden = false;
explore.addEventListener('click', () => {
  showView('flow');
  flow.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  flow.scrollIntoView({block:'center'});
});

const gallery = document.querySelector('#viewer');
const links = [...document.querySelectorAll('.preview, .extra')];
const strip = document.querySelector('#strip');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function buildStrip() {
  if (strip.childElementCount) return;
  links.forEach((link, i) => {
    const button = document.createElement('button');
    const thumbnail = new Image(64, 44);
    thumbnail.alt = '';
    thumbnail.src = link.href;
    button.setAttribute('aria-label', link.dataset.caption || link.closest('figure').querySelector('figcaption').textContent);
    button.append(thumbnail);
    button.onclick = () => present(i);
    strip.append(button);
  });
}
let index = 0;
function present(i) {
  index = (i + links.length) % links.length;
  const link = links[index];
  const image = gallery.querySelector('.canvas img');
  const label = link.dataset.caption || link.closest('figure').querySelector('figcaption').textContent;
  image.alt = link.querySelector('img')?.alt || label;
  image.src = link.href;
  buildStrip();
  for (const button of strip.children) button.removeAttribute('aria-current');
  const active = strip.children[index];
  active.setAttribute('aria-current', 'true');
  if (strip.contains(document.activeElement)) active.focus({preventScroll: true});
  requestAnimationFrame(() => {
    if (gallery.open) active.scrollIntoView({block: 'nearest', inline: 'center'});
  });
  if (!reducedMotion.matches && image.animate) {
    image.animate([{opacity: .65, transform: 'scale(.985)'}, {opacity: 1, transform: 'scale(1)'}], {duration: 220, easing: 'ease-out'});
  }
  document.querySelector('#caption').textContent = (index+1) + ' / ' + links.length + ' — ' + label;
  document.querySelector('#original').href = link.href;
}
links.forEach((link,i) => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !gallery.showModal) return;
  event.preventDefault();
  present(i);
  gallery.showModal();
}));
document.querySelector('#close').onclick = () => gallery.close();
document.querySelector('#previous').onclick = () => present(index-1);
document.querySelector('#next').onclick = () => present(index+1);
gallery.addEventListener('keydown', e => {
  if (['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
  if (e.key === 'Home') present(0);
  if (e.key === 'End') present(links.length-1);
  if (e.key === 'ArrowLeft') present(index-1);
  if (e.key === 'ArrowRight') present(index+1);
});
gallery.addEventListener('click', e => {
  if (e.target === gallery && !gallery.matches(':hover')) gallery.close();
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: .15});
  document.querySelectorAll('.preview').forEach(el => observer.observe(el));
}
