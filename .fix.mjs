import fs from 'node:fs';

const editFile = (file, edits) => {
  let text = fs.readFileSync(file, 'utf8');
  const crlf = text.includes('\r\n');
  const norm = (s) => (crlf ? s.replace(/\n/g, '\r\n') : s);
  const applied = [];
  for (const [from, to, label] of edits) {
    const needle = norm(from);
    if (!text.includes(needle)) throw new Error(`${file}: NOT FOUND -> ${label}`);
    if (text.includes(norm(to)) && norm(to) !== needle) throw new Error(`${file}: already applied -> ${label}`);
    text = text.replace(needle, norm(to));
    applied.push(label);
  }
  fs.writeFileSync(file, text);
  return applied;
};

/* =====================================================================
   style.css — resolve CSS-animation / GSAP transform ownership conflicts
   ===================================================================== */
const cssEdits = [
  /* GSAP drives the hero globe's y/scale; keep its centring on the
     independent `translate` property so the two no longer overwrite. */
  [
    `  aspect-ratio: 1;
  transform: translateY(-50%);
  filter: none;`,
    `  aspect-ratio: 1;
  translate: 0 -50%;
  filter: none;`,
    'hero globe centring uses translate (GSAP owns transform)'
  ],

  /* Hero orbs: the CSS drift used to own `transform`, so the GSAP
     scroll parallax on the same elements never rendered. */
  [
    `@keyframes hero-orb-drift-a {
  0%   { transform: translate3d(0, 0, 0) scale(1); opacity: .75; }
  50%  { transform: translate3d(-44px, 28px, 0) scale(1.08); opacity: .95; }
  100% { transform: translate3d(24px, -22px, 0) scale(.94); opacity: .7; }
}
@keyframes hero-orb-drift-b {
  0%   { transform: translate3d(0, 0, 0) scale(1); opacity: .65; }
  50%  { transform: translate3d(48px, -30px, 0) scale(1.12); opacity: .9; }
  100% { transform: translate3d(-24px, 24px, 0) scale(.92); opacity: .6; }
}
@keyframes hero-orb-drift-c {
  0%   { transform: translate3d(0, 0, 0) scale(.95); opacity: .55; }
  100% { transform: translate3d(-32px, -36px, 0) scale(1.18); opacity: .9; }
}`,
    `@keyframes hero-orb-drift-a {
  0%   { translate: 0 0; scale: 1; opacity: .75; }
  50%  { translate: -44px 28px; scale: 1.08; opacity: .95; }
  100% { translate: 24px -22px; scale: .94; opacity: .7; }
}
@keyframes hero-orb-drift-b {
  0%   { translate: 0 0; scale: 1; opacity: .65; }
  50%  { translate: 48px -30px; scale: 1.12; opacity: .9; }
  100% { translate: -24px 24px; scale: .92; opacity: .6; }
}
@keyframes hero-orb-drift-c {
  0%   { translate: 0 0; scale: .95; opacity: .55; }
  100% { translate: -32px -36px; scale: 1.18; opacity: .9; }
}`,
    'hero orb drift keyframes hand transform back to GSAP'
  ],

  /* Same story for the skills orbs. */
  [
    `@keyframes skills-orbit-1 {
  0%   { transform: translate3d(0, 0, 0); }
  25%  { transform: translate3d(130px, -60px, 0); }
  50%  { transform: translate3d(220px, 40px, 0); }
  75%  { transform: translate3d(80px, 95px, 0); }
  100% { transform: translate3d(0, 0, 0); }
}
@keyframes skills-orbit-2 {
  0%   { transform: translate3d(0, 0, 0); }
  25%  { transform: translate3d(-90px, 55px, 0); }
  50%  { transform: translate3d(-180px, -30px, 0); }
  75%  { transform: translate3d(-65px, -85px, 0); }
  100% { transform: translate3d(0, 0, 0); }
}
@keyframes skills-orbit-3 {
  0%   { transform: translate3d(0, 0, 0) scale(1); }
  33%  { transform: translate3d(70px, -90px, 0) scale(1.3); }
  66%  { transform: translate3d(-85px, -30px, 0) scale(.85); }
  100% { transform: translate3d(0, 0, 0) scale(1); }
}`,
    `@keyframes skills-orbit-1 {
  0%   { translate: 0 0; }
  25%  { translate: 130px -60px; }
  50%  { translate: 220px 40px; }
  75%  { translate: 80px 95px; }
  100% { translate: 0 0; }
}
@keyframes skills-orbit-2 {
  0%   { translate: 0 0; }
  25%  { translate: -90px 55px; }
  50%  { translate: -180px -30px; }
  75%  { translate: -65px -85px; }
  100% { translate: 0 0; }
}
@keyframes skills-orbit-3 {
  0%   { translate: 0 0; scale: 1; }
  33%  { translate: 70px -90px; scale: 1.3; }
  66%  { translate: -85px -30px; scale: .85; }
  100% { translate: 0 0; scale: 1; }
}`,
    'skills orb orbit keyframes hand transform back to GSAP'
  ],

  /* Morph blob: keep the -50% centring on `translate`, morph with
     rotate/scale so the GSAP scroll scale is no longer masked. */
  [
    `  filter: blur(26px);
  transform: translate(-50%, -50%);
  animation: about-blob-morph 11s ease-in-out infinite;`,
    `  filter: blur(26px);
  translate: -50% -50%;
  animation: about-blob-morph 11s ease-in-out infinite;`,
    'morph blob centring uses translate'
  ],
  [
    `@keyframes about-blob-morph {
  0%, 100% { border-radius: 42% 58% 65% 35% / 55% 42% 58% 45%; transform: translate(-50%, -50%) rotate(0deg) scale(1); }
  33%      { border-radius: 62% 38% 35% 65% / 40% 60% 45% 55%; transform: translate(-50%, -50%) rotate(14deg) scale(1.09); }
  66%      { border-radius: 35% 65% 58% 42% / 65% 35% 42% 58%; transform: translate(-50%, -50%) rotate(-10deg) scale(.94); }
}`,
    `@keyframes about-blob-morph {
  0%, 100% { border-radius: 42% 58% 65% 35% / 55% 42% 58% 45%; rotate: 0deg; scale: 1; }
  33%      { border-radius: 62% 38% 35% 65% / 40% 60% 45% 55%; rotate: 14deg; scale: 1.09; }
  66%      { border-radius: 35% 65% 58% 42% / 65% 35% 42% 58%; rotate: -10deg; scale: .94; }
}`,
    'morph blob keyframes hand transform back to GSAP'
  ],

  /* The canvas is a static, full-screen layer: keeping `will-change`
     on it pinned a permanent compositing layer for nothing. */
  [
    `  z-index: 0;
  pointer-events: none;
  opacity: 0.65;
  will-change: transform;
}`,
    `  z-index: 0;
  pointer-events: none;
  opacity: 0.65;
}`,
    'drop permanent will-change from the ambient canvas'
  ],

  /* Only promote a filter layer while the shear is actually moving. */
  [
    `html.motion-ready main#main.is-motion {
  will-change: filter, transform;
}`,
    `html.motion-ready main#main.is-motion {
  will-change: transform;
}`,
    'stop reserving a filter layer on main'
  ],

  /* Hover previews must accept the pointer so their project links work. */
  [
    `.skill-popup.is-hover-preview[aria-hidden="false"] { pointer-events: none; }`,
    `.skill-popup.is-hover-preview[aria-hidden="false"] { pointer-events: auto; }`,
    'hover preview panel accepts pointer input'
  ],

  /* Park the robot's decorative keyframes while its section is off screen. */
  [
    `@keyframes bot-body-bob {`,
    `.section-bot-lane.is-parked svg * { animation-play-state: paused; }
@keyframes bot-body-bob {`,
    'pause robot limb keyframes off screen'
  ]
];

/* =====================================================================
   script.js — correctness and frame-cost fixes
   ===================================================================== */
const jsEdits = [
  /* The HUD dot stayed lit forever: it was only cleared at page top. */
  [
    `      scrollIdleTimer = window.setTimeout(() => {
        if (progress <= 0.01) scrollProgressHud.classList.remove('is-scrolling');
      }, 650);`,
    `      scrollIdleTimer = window.setTimeout(() => {
        scrollProgressHud.classList.remove('is-scrolling');
      }, 650);`,
    'scroll HUD idle state actually clears'
  ],

  /* A malformed hash used to throw and abort the boot sequence. */
  [
    `    const initialTarget = document.querySelector(window.location.hash);
    if (initialTarget) lenis.scrollTo(initialTarget, { immediate: true, force: true });`,
    `    let initialTarget = null;
    try {
      initialTarget = document.querySelector(window.location.hash);
    } catch (error) {
      initialTarget = null;
    }
    if (initialTarget) lenis.scrollTo(initialTarget, { immediate: true, force: true });`,
    'hash target lookup cannot throw'
  ],

  /* A full-viewport blur of <main> is the single most expensive frame
     this page can produce: keep it light and only above a real flick. */
  [
    `  blurMax: 5,
  blurMaxMobile: 2,`,
    `  blurMax: 2.4,
  blurMaxMobile: 1.2,`,
    'lighter motion blur ceiling'
  ],
  [
    `  velocityNorm: 55,
  damping: 0.14
};`,
    `  velocityNorm: 55,
  blurThreshold: 0.18,
  damping: 0.14
};`,
    'add blur threshold'
  ],
  [
    `    const speed = Math.min(Math.abs(scrollVelocity) / SCROLL_MOTION.velocityNorm, 1);
    const targetBlur = speed * maxBlur;`,
    `    const speed = Math.min(Math.abs(scrollVelocity) / SCROLL_MOTION.velocityNorm, 1);
    // Below the threshold the filter is skipped entirely; rasterising a
    // full-page blur is far more expensive than the transform beside it.
    const targetBlur = speed > SCROLL_MOTION.blurThreshold ? speed * maxBlur : 0;`,
    'gate motion blur behind a speed threshold'
  ],
  [
    `    if (moving) {
      mainEl.style.filter = \`blur(\${blur.toFixed(2)}px)\`;
      mainEl.style.transform = \`skewY(\${skew.toFixed(2)}deg) scaleY(\${scale.toFixed(4)})\`;
    } else if (mainEl.style.filter) {`,
    `    if (moving) {
      mainEl.style.filter = blur > 0.01 ? \`blur(\${blur.toFixed(2)}px)\` : '';
      mainEl.style.transform = \`skewY(\${skew.toFixed(2)}deg) scaleY(\${scale.toFixed(4)})\`;
    } else if (mainEl.style.filter || mainEl.style.transform) {`,
    'never write a zero-radius blur filter'
  ],

  /* Half-resolution canvas at ~38fps: same look, roughly half the fill. */
  [
    `    const frameBudget = lowPowerFrame ? 32 : 0;`,
    `    const frameBudget = lowPowerFrame ? 40 : 26;`,
    'throttle the ambient canvas'
  ],
  [
    `      const dpr = Math.min(window.devicePixelRatio || 1, 2);`,
    `      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);`,
    'cap ambient canvas pixel density'
  ],

  /* ---- Skills popup: hover grace period + pinned-state integrity ---- */
  [
    `  let repositionFrame = 0;`,
    `  let repositionFrame = 0;
  let hoverCloseTimer = 0;

  /* Hover previews need a grace period: the panel sits above or below the
     badge, so the pointer crosses a gap before it can reach the build links. */
  const cancelHoverClose = () => {
    if (!hoverCloseTimer) return;
    window.clearTimeout(hoverCloseTimer);
    hoverCloseTimer = 0;
  };

  const scheduleHoverClose = () => {
    cancelHoverClose();
    if (isPinned) return;
    hoverCloseTimer = window.setTimeout(() => {
      hoverCloseTimer = 0;
      if (!isPinned) closePopup();
    }, 260);
  };`,
    'hover grace timer'
  ],
  [
    `    skillPopup.querySelector('.skill-popup-close').addEventListener('click', () => closePopup(true));
    document.body.append(skillPopup);`,
    `    skillPopup.setAttribute('data-lenis-prevent', '');
    skillPopup.querySelector('.skill-popup-close').addEventListener('click', () => closePopup(true));
    skillPopup.addEventListener('pointerenter', cancelHoverClose);
    skillPopup.addEventListener('pointerleave', scheduleHoverClose);
    skillPopup.addEventListener('click', (event) => {
      if (event.target.closest('.skill-popup-project')) closePopup(true);
    });
    document.body.append(skillPopup);`,
    'popup keeps itself open and lets its links be clicked'
  ],
  [
    `    const popup = getPopup();

    if (activeBadge === badge && popupOpen && isPinned === pinned) return;`,
    `    const popup = getPopup();
    cancelHoverClose();

    if (activeBadge === badge && popupOpen && isPinned === pinned) return;`,
    'opening cancels a pending hover close'
  ],
  [
    `    // Hover previews stay out of the tab/AT tree; only a pinned panel is
    // interactive. This also prevents hover from hijacking keyboard focus.
    popup.inert = !pinned;
    if (pinned) popup.focus({ preventScroll: true });`,
    `    // A hover preview still has to accept the pointer so its build links are
    // reachable; only a pinned panel pulls focus into itself.
    popup.inert = false;
    if (pinned) popup.focus({ preventScroll: true });`,
    'hover previews are reachable with the pointer'
  ],
  [
    `  function closePopup(returnFocus = false) {
    if (!popupOpen) return;
    const focusTarget = activeBadge;
    popupOpen = false;`,
    `  function closePopup(returnFocus = false) {
    if (!popupOpen) return;
    cancelHoverClose();
    const focusTarget = activeBadge;
    const hadFocus = !!skillPopup && skillPopup.contains(document.activeElement);
    popupOpen = false;`,
    'closing cancels the timer and notices trapped focus'
  ],
  [
    `    updateBadgeStates(null);
    if (returnFocus && focusTarget) focusTarget.focus({ preventScroll: true });
  }`,
    `    updateBadgeStates(null);
    if ((returnFocus || hadFocus) && focusTarget) focusTarget.focus({ preventScroll: true });
  }`,
    'focus always returns from a closing popup'
  ],
  [
    `    if (canHover) {
      badge.addEventListener('pointerenter', () => openPopup(badge, false));
      badge.addEventListener('pointerleave', () => {
        if (!isPinned && activeBadge === badge) closePopup();
      });
    }`,
    `    if (canHover) {
      badge.addEventListener('pointerenter', () => {
        cancelHoverClose();
        // A pinned panel keeps its own content until it is dismissed.
        if (isPinned) return;
        openPopup(badge, false);
      });
      badge.addEventListener('pointerleave', () => {
        if (isPinned) return;
        scheduleHoverClose();
      });
    }`,
    'hovering no longer unpins an open panel'
  ],

  /* The reveal left an inline transform on every badge, which overrode the
     CSS hover lift. Release it once the entrance has finished. */
  [
    `        .to(matrixBadges, { y: 0, opacity: 1, duration: .45, stagger: .018 }, .40)`,
    `        .to(matrixBadges, { y: 0, opacity: 1, duration: .45, stagger: .018, clearProps: 'transform' }, .40)`,
    'release skill badge transforms after reveal'
  ],
  [
    `        .to(toolBadges, { y: 0, opacity: 1, duration: .4, stagger: .018 }, .72);`,
    `        .to(toolBadges, { y: 0, opacity: 1, duration: .4, stagger: .018, clearProps: 'transform' }, .72);`,
    'release toolkit transforms after reveal'
  ],

  /* Robots: park the decorative CSS keyframes when the section is away. */
  [
    `        end: 'bottom 10%',
        toggleActions: 'play pause resume pause'
      }`,
    `        end: 'bottom 10%',
        toggleActions: 'play pause resume pause',
        onToggle: (self) => lane.classList.toggle('is-parked', !self.isActive)
      }`,
    'park robot motion off screen'
  ],

  /* Dead work: the diamond CSS animation owns `transform`, so this scrub
     tween could never render. */
  [
    `    /* -- Contact: Ambient diamonds parallax drift on scroll ------------------ */
    document.querySelectorAll('.contact-diamond').forEach((diamond, i) => {
      gsap.to(diamond, {
        y: (i % 2 === 0 ? -36 : 36),
        scrollTrigger: {
          trigger: '#contact',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.6
        }
      });
    });`,
    `    /* -- Contact: the diamond drift is owned by its CSS keyframes, so no
       competing transform tween is created here. --------------------------- */`,
    'remove unreachable diamond parallax tween'
  ]
];

const cssDone = editFile('style.css', cssEdits);
const jsDone = editFile('script.js', jsEdits);
console.log(`style.css (${cssDone.length}):\n  ${cssDone.join('\n  ')}`);
console.log(`script.js (${jsDone.length}):\n  ${jsDone.join('\n  ')}`);
