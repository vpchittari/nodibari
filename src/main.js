// =============================================================
// main.js — starts the game. Wires the HUD buttons to panels and
// creates the Phaser game with its three scenes.
// =============================================================

import { load } from './core/state.js';
import { events } from './core/events.js';
import { scaleConfig, watchResize } from './core/display.js';
import { initHud, setHudMode } from './ui/hud.js';
import './ui/fly.js';
import * as missions from './systems/missions.js';
import * as story from './systems/story.js';
import { HOME_TASKS, HOME_STORY } from './data/homeTasks.js';
import { BootScene } from './scenes/BootScene.js';
import { HomeScene } from './scenes/HomeScene.js';
import { ChapterScene } from './scenes/ChapterScene.js';
import { openBag } from './ui/panels/inventoryPanel.js';
import { openEnergy } from './ui/panels/energyPanel.js';
import { openMissions } from './ui/panels/missionsPanel.js';
import { openJourney } from './ui/panels/journeyPanel.js';
import { openSettings } from './ui/panels/settingsPanel.js';
import { getChapter } from './chapters/index.js';
import { SETTINGS } from './config/settings.js';
import * as energy from './systems/energy.js';

// 1. save data
load();
energy.tick(); // apply energy regained while away

// 2. home quest line + its dialogues
story.setHomeStory(HOME_STORY);
missions.registerTrack('home', HOME_TASKS);

// 3. HUD
initHud();
setHudMode('home');

// 4. Phaser game
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1d140e',
  scale: scaleConfig(),
  scene: [BootScene, HomeScene, ChapterScene],
  input: { activePointers: 3 },
  render: { antialias: true, roundPixels: false },
  disableContextMenu: true,
});
watchResize(game);
window.game = game; // handy in the browser console

function activeScene() {
  return game.scene.getScenes(true).find((s) => s.scene.key !== 'Boot');
}

// 5. HUD buttons -> panels
events.on('ui:open', (name) => {
  const scene = activeScene();
  switch (name) {
    case 'bag': return openBag();
    case 'energy': return openEnergy();
    case 'journey': return openJourney();
    case 'settings': return openSettings();
    case 'quests': {
      const sections = [];
      const ch = scene?.chapter;
      if (ch) {
        sections.push({ track: ch.id, title: ch.type === 'event' ? ch.title : `Chapter ${ch.number}: ${ch.title}` });
        if (ch.goals) sections.push({ track: `${ch.id}:goals`, title: 'Major goals' });
        if (ch.tasks) sections.push({ track: `${ch.id}:tasks`, title: 'Tasks' });
      }
      sections.push({ track: 'home', title: 'Home' });
      return openMissions(sections);
    }
  }
});

events.on('ui:start-chapter', (id) => {
  const ch = getChapter(id);
  if (!ch || ch.comingSoon) return;
  activeScene()?.scene.start('Chapter', { chapterId: id });
});

events.on('ui:go-home', () => activeScene()?.scene.start('Home'));

events.on('debug:complete-mission', () => {
  const scene = activeScene();
  const track = scene?.chapter?.id ?? 'home';
  const m = missions.activeMissions(track)[0];
  if (m) missions.forceComplete(track, m.mission.id);
});

// Stop iPad Safari from zooming/scrolling the page itself.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.target.closest?.('#game')) e.preventDefault(); }, { passive: false });

if (SETTINGS.debug) console.log('Debug mode on');
