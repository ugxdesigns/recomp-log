// Loads the suggestion engine straight from src/js/engine.js, so tests always check the code that ships.
const fs = require('fs'), path = require('path'), vm = require('vm');
const engine = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'engine.js'), 'utf8');
if (!engine.includes('function planSession')) throw new Error('function planSession not found in src/js/engine.js');
const ctx = { console, Math, Date, JSON, Object, Array, Number, String, isNaN, parseFloat };
vm.createContext(ctx);
vm.runInContext(engine + '\n;this.E={planSession,planAssist,isAssist,setBodyKg,sessionMetric,TYPES,starterWeight,warmupSets,snapBell,nextBell,maxHrFor,zoneRange,zoneOf,hrSummary,buildPlan,buildSummary,dayMinutes,recoveryCheck,muscleOf,SPLITS,BUILD_GOALS,SLOT_EX,indexRoutine,guessMuscle,TYPES};', ctx);
module.exports = ctx.E;
