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

/* These entrance animations keep fill-mode `both` so the reveal survives the
   base `opacity: 0` rules. That freezes whatever they animate, so they must
   animate `translate` / `scale` instead of `transform` — otherwise the frozen
   final frame pins `transform: none` and the card tilt can never apply. */
editFile('style.css', [
  [
    `@keyframes showcase-in {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}

@keyframes showcase-rise {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}

@keyframes card-in {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: none; }
}

@keyframes doors-return {
  from { opacity: 0; transform: scale(.985); }
  to { opacity: 1; transform: none; }`,
    `@keyframes showcase-rise {
  from { opacity: 0; translate: 0 16px; }
  to { opacity: 1; translate: 0 0; }
}

@keyframes card-in {
  from { opacity: 0; translate: 0 22px; }
  to { opacity: 1; translate: 0 0; }
}

@keyframes doors-return {
  from { opacity: 0; scale: .985; }
  to { opacity: 1; scale: 1; }`,
    'entrance fills no longer freeze transform on tiltable cards'
  ]
]);

console.log('done');
