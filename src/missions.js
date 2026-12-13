const tasks = [
  { text:'Explore the main island', check:s=>s.mainIsland },
  { text:'Gather 5 wood and 3 stone', check:s=>s.inventory.wood>=5&&s.inventory.stone>=3 },
  { text:'Discover and enter a cave', check:s=>s.inCave },
  { text:'Observe wildlife on the island', check:s=>s.nearAnimal },
  { text:'Reach a waterfall', check:s=>s.nearWaterfall },
  { text:'Board the boat and travel to another island', check:s=>s.visitedOtherIsland },
  { text:'Survive a storm and explore the islands', check:s=>s.stormSurvived }
];
export function createMissions(){return {index:0,tasks};}
export function currentMission(m){return m.tasks[m.index]?.text||'Island survivor: all missions complete';}
export function completeMission(m){m.index=Math.min(m.index+1,m.tasks.length);return currentMission(m);}
export function updateMissionProgress(m,state){const task=m.tasks[m.index];if(task&&task.check(state)){m.index=Math.min(m.index+1,m.tasks.length);return true;}return false;}
