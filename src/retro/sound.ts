import back from './sounds/back.wav?url';
import click from './sounds/click.wav?url';
import enter from './sounds/enter.mp3?url';
import music from './sounds/intro-theme.mp3?url';
import turn from './sounds/turn-music.wav?url';

const effects = { click, enter, back };
const cache = new Map<string, HTMLAudioElement>();
let on = true;
let started = false;
let intro: HTMLAudioElement | undefined;
let loop: HTMLAudioElement | undefined;

const ignore = () => {}; // El navegador puede negar el audio; la consola sigue funcionando.

export function play(name: keyof typeof effects) {
  if (!on) return;
  let audio = cache.get(name);
  if (!audio) cache.set(name, (audio = new Audio(effects[name])));
  audio.currentTime = 0;
  audio.play().catch(ignore);
}

function playMusic() {
  if (!on || !started || document.hidden) return;
  if (loop) { loop.play().catch(ignore); return; }
  if (intro) return;
  const startLoop = () => {
    loop = new Audio(music);
    loop.loop = true;
    loop.volume = 0.1;
    playMusic();
  };
  intro = new Audio(turn);
  intro.addEventListener('ended', startLoop, { once: true });
  intro.play().catch(startLoop);
}

/** Empieza la música. Debe llamarse desde una acción de la persona. */
export function startMusic() {
  started = true;
  playMusic();
}

export function setSound(value: boolean) {
  on = value;
  if (on) { playMusic(); return; }
  for (const audio of [intro, loop, ...cache.values()]) audio?.pause();
  if (!loop) intro = undefined;
}

document.addEventListener('visibilitychange', () => (document.hidden ? loop?.pause() : playMusic()));
