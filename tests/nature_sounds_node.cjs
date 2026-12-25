'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const context={document:{addEventListener(){},querySelector(){return null}},studioWords:(a,b)=>a,ST:{lang:'ar'},R(){},setInterval,clearInterval};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'feel-needs.js'),'utf8')+'\nthis.tunes=FEEL_TUNES;',context);
assert.equal(context.tunes.length,8);
for(const tune of context.tunes){assert.equal(tune.group,'nature');assert.ok(fs.statSync(path.join(root,'feel-audio',tune.id+'.mp3')).size>0);assert.ok(fs.statSync(path.join(root,'feel-art','audio-'+tune.id+'.webp')).size>0)}
const html=context.feelMusicView({music:null,volume:.6,musicError:false});
assert.equal((html.match(/data-feel-track=/g)||[]).length,8);assert.ok(!html.includes('data-feel-audio-group'));assert.ok(html.includes('feelStopTune'));assert.ok(html.includes('feelMusicVolume'));assert.ok(!html.includes('window-piano'));
console.log('PASS: eight playable nature asset paths, no music tab, volume and stop controls retained');
