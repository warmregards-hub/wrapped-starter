import { topics, cards, soundtrack } from './story.js';
import { presets, geometries, controlRanges, createLook } from './presets.js';
import { createRenderer } from './renderer.js';
import { createRhythmDetector } from './rhythm.js';

const $ = id => document.getElementById(id);
const story = $('story');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const storageKey = 'wrapped-lab:' + location.pathname;
const defaults = await (await fetch('./looks.json')).json();
let drafts = {};
try { if (local) drafts = JSON.parse(localStorage.getItem(storageKey)) ?? {}; } catch {}
const looks = {};
for (const [id, topic] of Object.entries(topics)) {
  looks[id] = { ...createLook(topic.preset), ...defaults[id], ...drafts[id] };
}
let draw;
try {
  draw = createRenderer(story.querySelector('canvas'), await (await fetch('./background.frag')).text());
} catch (error) { console.warn('Background renderer unavailable', error); }

let index = 0;
let timer, countFrame, transition, rhythm, audioContext, player;
let openingAudio = false;
const card = () => cards[index];
const look = () => looks[card().topic];
const inLab = () => local && location.hash === '#lab';

async function playAudio() {
  if (!soundtrack || openingAudio || (player && !player.paused)) return;
  openingAudio = true;
  try {
    if (!player) {
      player = new Audio(soundtrack);
      player.loop = true;
      audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      audioContext.createMediaElementSource(player).connect(analyser).connect(audioContext.destination);
      rhythm = createRhythmDetector(analyser, audioContext.sampleRate);
    }
    await Promise.all([audioContext.resume(), player.play()]);
  } catch (error) { console.warn('Could not play soundtrack', error); }
  finally { openingAudio = false; }
}

function frame(ms) {
  const still = reduced.matches;
  if (transition) {
    transition.t = (ms - transition.start) / 1200;
    if (transition.t >= 1 || still) transition = null;
  }
  if (!document.hidden) draw?.(still ? 0 : ms / 1000, look(), still ? 0 : rhythm?.(ms / 1000) || 0, transition);
  requestAnimationFrame(frame);
}

function reveal(element, delay = 0) {
  if (reduced.matches) return;
  element.animate([
    { opacity: 0, transform: 'translateY(.20em)', filter: 'blur(5px)' },
    { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }
  ], { duration: 560, delay, easing: 'cubic-bezier(.16,.82,.25,1)', fill: 'backwards' });
}

function addText(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  $('card').append(node);
  return node;
}

function renderCard(destination) {
  clearTimeout(timer);
  cancelAnimationFrame(countFrame);
  const prev = card().topic;
  const previousIndex = index;
  index = destination;
  const data = card();
  if (prev !== data.topic) {
    transition = { previous: looks[prev], start: performance.now(), t: 0, direction: destination >= previousIndex ? 1 : -1 };
  }
  story.style.setProperty('--paper', look().colors[0]);
  story.style.setProperty('--ink', topics[data.topic].ink);
  $('card').replaceChildren();
  if (data.label) reveal(addText('p', data.label));
  if (data.title) reveal(addText('h1', data.title));
  if (data.count != null) {
    const number = addText('h1', data.count.toLocaleString());
    number.classList.add('number');
    number.setAttribute('aria-label', data.count.toLocaleString());
    if (!reduced.matches) {
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / 1350);
        number.textContent = Math.round(data.count * (1 - (1-p)**3)).toLocaleString();
        if (p < 1) countFrame = requestAnimationFrame(tick);
      }
      tick(start);
    }
  }
  if (data.items) {
    const list = addText('ol', '');
    for (const [i, item] of data.items.entries()) {
      const li = document.createElement('li');
      li.textContent = item;
      list.append(li);
      reveal(li, i * 140);
    }
  }
  if (data.caption) reveal(addText('p', data.caption), 220);
  [...$('progress').children].forEach((dot, i) => dot.classList.toggle('lit', i <= index));
  $('progress').setAttribute('aria-label', 'Page ' + (index + 1) + ' of ' + cards.length);
  $('next').hidden = Boolean(data.advanceAfter);
  $('next').textContent = index === cards.length - 1 ? 'Replay ↺' : 'Next →';
  if (!$('next').hidden && !reduced.matches) $('next').animate([{opacity:0},{opacity:1}], {duration:2000});
  if (data.advanceAfter && !inLab()) timer = setTimeout(() => navigate(1), data.advanceAfter);
  if (inLab()) syncLab();
}

function navigate(direction) {
  renderCard(direction < 0 ? Math.max(0, index - 1) : (index + 1) % cards.length);
}
story.addEventListener('click', event => {
  void playAudio();
  const box = story.getBoundingClientRect();
  navigate(event.target !== $('next') && event.clientX - box.left < box.width * .16 ? -1 : 1);
});
window.addEventListener('keydown', event => {
  if (event.target.closest('#lab,button') || event.repeat) return;
  if (['ArrowLeft','ArrowRight',' '].includes(event.key)) {
    event.preventDefault();
    void playAudio();
    navigate(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

function setLook(next) {
  looks[card().topic] = next;
  drafts[card().topic] = next;
  try { localStorage.setItem(storageKey, JSON.stringify(drafts)); } catch {}
  story.style.setProperty('--paper', next.colors[0]);
  syncLab();
}

function syncLab() {
  const settings = look();
  $('card-select').value = String(index);
  $('preset').value = settings.preset;
  $('geometry').value = settings.shape;
  for (const key of Object.keys(controlRanges)) {
    $(key).value = settings[key];
    $(key + '-value').value = key === 'angle' ? settings[key] + '°' : Math.round(settings[key] * 100) + '%';
  }
  [...$('colors').children].forEach((input, i) => input.value = settings.colors[i]);
}

for (const [i, data] of cards.entries()) {
  $('card-select').add(new Option((i + 1) + ' · ' + (data.label || data.title).replaceAll('\n', ' '), i));
  $('progress').append(document.createElement('i'));
}
for (const name of Object.keys(presets)) $('preset').add(new Option(name));
geometries.forEach((name, i) => $('geometry').add(new Option(name, i)));
for (const [key, [name, min, max, step]] of Object.entries(controlRanges)) {
  const label = document.createElement('label');
  const value = document.createElement('output');
  const input = document.createElement('input');
  label.htmlFor = key;
  value.id = key + '-value';
  Object.assign(input, { type: 'range', id: key, min, max, step });
  input.addEventListener('input', () => setLook({ ...look(), [key]: input.valueAsNumber }));
  label.append(name, value, input);
  $('sliders').append(label);
}
for (let i = 0; i < 6; i++) {
  const input = document.createElement('input');
  input.type = 'color';
  input.setAttribute('aria-label', 'Palette colour ' + (i + 1));
  input.addEventListener('input', () => {
    const colors = [...look().colors];
    colors[i] = input.value;
    setLook({ ...look(), colors });
  });
  $('colors').append(input);
}
$('card-select').onchange = event => renderCard(Number(event.target.value));
$('preset').onchange = event => setLook(createLook(event.target.value));
$('geometry').onchange = event => setLook({ ...look(), shape: Number(event.target.value) });
$('reset').onclick = () => setLook({ ...createLook(topics[card().topic].preset), ...defaults[card().topic] });
$('export').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(looks, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'looks.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
function toggleLab() {
  $('lab').hidden = !inLab();
  renderCard(index);
}
window.addEventListener('hashchange', toggleLab);
toggleLab();
requestAnimationFrame(frame);
