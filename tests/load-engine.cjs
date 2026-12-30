// Loads the suggestion engine straight from src/index.html, so tests always check the code that ships.
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const engine = scripts.find(s => s.includes('function planSession'));
if (!engine) throw new Error('Engine script (function planSession) not found in src/index.html');
const ctx = { console, Math, Date, JSON, Object, Array, Number, String, isNaN, parseFloat };
vm.createContext(ctx);
vm.runInContext(engine + '\n;this.E={planSession,planAssist,isAssist,setBodyKg,sessionMetric,TYPES};', ctx);
module.exports = ctx.E;
