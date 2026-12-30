(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const nav = $('#nav');
  const toggle = $('.toggle');
  const compact = matchMedia('(max-width: 760px)');

  function menu(open) {
    nav.hidden = compact.matches && !open;
    toggle.hidden = !compact.matches;
    toggle.setAttribute('aria-expanded', String(open));
  }

  menu(false);
  compact.addEventListener('change', () => menu(false));
  toggle.addEventListener('click', event => {
    menu(nav.hidden);
    if (!nav.hidden && event.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !nav.hidden) {
      menu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!$('.mast').contains(event.target)) menu(false);
  });

  const diagram = $('.atlas');
  if (!diagram) return;

  const stages = [
  [
    "Input",
    "A rear-facing camera recorded 36 seconds at 30 fps. Could the footage help someone review road damage after a trip?"
  ],
  [
    "Model",
    "A detector ran on the CPU. It took 101 ms per frame on average, well over the 33.3 ms between frames."
  ],
  [
    "Output",
    "The model drew 795 boxes across 1,080 frames. Several boxes can refer to the same defect. Accuracy is still unknown."
  ],
  [
    "Review",
    "Review the recorded trip offline. Before relying on the predictions, compare them with frames a person has labelled."
  ]
];
  const buttons = Array.from(document.querySelectorAll('[data-stage]'));
  const detail = $('#stage-detail');
  let current = 0;

  function selectStage(index) {
    current = (index + stages.length) % stages.length;
    diagram.dataset.current = current;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    const label = document.createElement('strong');
    label.textContent = '0' + (current + 1) + ' / ' + stages[current][0];
    detail.replaceChildren(label, ' ' + stages[current][1]);
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectStage(index));
    button.addEventListener('keydown', event => {
      const moves = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, Home: -index, End: stages.length - 1 - index };
      if (Object.hasOwn(moves, event.key)) {
        event.preventDefault();
        selectStage(index + moves[event.key]);
        buttons[current].focus();
      }
    });
  });

  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => selectStage(current + Number(button.dataset.step)));
  });
  document.querySelectorAll('.slice').forEach((layer, i) => {
    layer.addEventListener('click', () => selectStage(stages.length - 1 - i));
  });

  $('#print').addEventListener('click', () => window.print());

  const form = $('#brief');
  const kind = $('#kind');
  const field = $('#message');
  const notice = $('#notice');
  const manual = $('#manual');
  const hint = notice.textContent;
  const requested = new URLSearchParams(location.search).get('service');
  if (Array.from(kind.options).some(option => option.value === requested)) kind.value = requested;

  function resetHint() {
    field.setCustomValidity('');
    notice.textContent = hint;
    manual.hidden = manual.labels[0].hidden = true;
    manual.value = '';
  }
  form.addEventListener('input', resetHint);

  function valid() {
    field.setCustomValidity(field.value.trim() ? '' : 'Please enter a short brief.');
    return field.reportValidity();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!valid()) return;
    resetHint();
    const subject = encodeURIComponent(kind.value);
    const body = encodeURIComponent(field.value.replace(/\n/g, '\r\n'));
    notice.textContent = 'Review the draft in your email app. If it didn’t open, copy your brief and email nurvatech@gmail.com.';
    location.href = 'mailto:nurvatech@gmail.com?subject=' + subject + '&body=' + body;
  });

  $('#copy').addEventListener('click', async () => {
    if (!valid()) return;
    resetHint();
    const contents = kind.value + '\n\n' + field.value;
    try {
      await navigator.clipboard.writeText(contents);
      notice.textContent = 'Brief copied. Paste it into an email to nurvatech@gmail.com.';
    } catch {
      notice.textContent = 'Automatic copying is unavailable. Use your device’s Copy command on the selected brief below.';
      manual.value = contents;
      manual.hidden = manual.labels[0].hidden = false;
      manual.focus();
      manual.select();
    }
  });

  form.querySelectorAll('button').forEach(button => { button.disabled = false; });
})();
