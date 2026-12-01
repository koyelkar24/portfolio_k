import fs from 'node:fs';

const editFile = (file, edits) => {
  let text = fs.readFileSync(file, 'utf8');
  const crlf = text.includes('\r\n');
  const norm = (s) => (crlf ? s.replace(/\n/g, '\r\n') : s);
  for (const [from, to, label] of edits) {
    const needle = norm(from);
    if (!text.includes(needle)) throw new Error(`${file}: NOT FOUND -> ${label}`);
    text = text.replace(needle, norm(to));
    console.log(`  ${label}`);
  }
  fs.writeFileSync(file, text);
};

/* A hover preview is read-only: it must stay click-through so it can never
   cover the neighbouring badges and block the hover-update the matrix is
   built on. Only a clicked (pinned) panel becomes interactive. */
editFile('style.css', [[
  `.skill-popup.is-hover-preview[aria-hidden="false"] { pointer-events: auto; }`,
  `.skill-popup.is-hover-preview[aria-hidden="false"] { pointer-events: none; }`,
  'hover preview stays click-through'
]]);

editFile('script.js', [
  [
    `    skillPopup.setAttribute('data-lenis-prevent', '');
    skillPopup.querySelector('.skill-popup-close').addEventListener('click', () => closePopup(true));
    skillPopup.addEventListener('pointerenter', cancelHoverClose);
    skillPopup.addEventListener('pointerleave', scheduleHoverClose);
    skillPopup.addEventListener('click', (event) => {
      if (event.target.closest('.skill-popup-project')) closePopup(true);
    });
    document.body.append(skillPopup);`,
    `    skillPopup.setAttribute('data-lenis-prevent', '');
    skillPopup.querySelector('.skill-popup-close').addEventListener('click', () => closePopup(true));
    skillPopup.addEventListener('click', (event) => {
      if (event.target.closest('.skill-popup-project')) closePopup(true);
    });
    document.body.append(skillPopup);`,
    'drop listeners a click-through panel can never receive'
  ],
  [
    `  /* Hover previews need a grace period: the panel sits above or below the
     badge, so the pointer crosses a gap before it can reach the build links. */`,
    `  /* A short grace period keeps the panel from flickering while the pointer
     travels between neighbouring badges. */`,
    'reword the hover timer comment'
  ],
  [
    `    hoverCloseTimer = window.setTimeout(() => {
      hoverCloseTimer = 0;
      if (!isPinned) closePopup();
    }, 260);`,
    `    hoverCloseTimer = window.setTimeout(() => {
      hoverCloseTimer = 0;
      if (!isPinned) closePopup();
    }, 150);`,
    'tighter hover grace period'
  ],
  [
    `    // A hover preview still has to accept the pointer so its build links are
    // reachable; only a pinned panel pulls focus into itself.
    popup.inert = false;
    if (pinned) popup.focus({ preventScroll: true });`,
    `    // Hover previews stay out of the tab/AT tree and never take the pointer;
    // only a pinned panel is interactive and pulls focus into itself.
    popup.inert = !pinned;
    if (pinned) popup.focus({ preventScroll: true });`,
    'hover previews stay inert'
  ],
  [
    `const projectGrid = document.getElementById('projectGrid');
const visibleCount = document.getElementById('visible-count');
const projectDialog = document.querySelector('.project-dialog');
if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll('.project-card')];
  document.querySelectorAll('.project-filter').forEach((filter) => {
    filter.addEventListener('click', () => {
      const selected = filter.dataset.filter;
      document.querySelectorAll('.project-filter').forEach((button) => {
        const active = button === filter;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      let count = 0;
      cards.forEach((card) => {
        const visible = selected === 'all' || card.dataset.categories.split(' ').includes(selected);
        card.hidden = !visible;
        if (visible) count += 1;
      });
      if (visibleCount) visibleCount.textContent = String(count).padStart(2, '0');
    });
  });
  if (projectDialog) {
    projectGrid.querySelectorAll('.report-link').forEach((button) => {
      button.addEventListener('click', () => {
        projectDialog.querySelector('#dialog-title').textContent = button.dataset.title || '';
        projectDialog.querySelector('#dialog-copy').textContent = button.dataset.report || '';
        if (!projectDialog.open) projectDialog.showModal();
      });
    });
  }
}`,
    `const projectGrid = document.getElementById('projectGrid');
const projectDialog = document.querySelector('.project-dialog');
if (projectGrid && projectDialog) {
  // Filtering belongs to the door categories now, so the grid only needs to
  // route its report buttons into the shared dialog.
  projectGrid.querySelectorAll('.report-link').forEach((button) => {
    button.addEventListener('click', () => {
      projectDialog.querySelector('#dialog-title').textContent = button.dataset.title || '';
      projectDialog.querySelector('#dialog-copy').textContent = button.dataset.report || '';
      if (!projectDialog.open) projectDialog.showModal();
    });
  });
}`,
    'remove the dead gallery filter module'
  ]
]);

console.log('done');
