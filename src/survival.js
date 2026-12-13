import { CONFIG } from './config.js';

export function createSurvival() { return { ...CONFIG.survival }; }

export function updateSurvival(stats, dt, swimming) {
  stats.hunger = Math.max(0, stats.hunger - dt * 0.045);
  stats.thirst = Math.max(0, stats.thirst - dt * (swimming ? 0.11 : 0.075));
  if (stats.hunger < 12 || stats.thirst < 12) stats.health = Math.max(0, stats.health - dt * 0.5);
}

export function renderSurvival(stats) {
  document.querySelector('#health').textContent = `❤ ${Math.round(stats.health)}`;
  document.querySelector('#hunger').textContent = `🍖 ${Math.round(stats.hunger)}`;
  document.querySelector('#thirst').textContent = `💧 ${Math.round(stats.thirst)}`;
}
