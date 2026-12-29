// Run the shipped Three.js rig without a DOM, network calls or a graphics driver.
// Use the original binary path and skip image decoding (affects shading only).
import {readFileSync} from 'node:fs';
export function createRig(){
 const path = file => new URL('../public/'+file,import.meta.url);
 const module={exports:{}};
 const source=readFileSync(path('model4322.js'),'utf8');
 const THREE=module.exports;
 new Function('module','exports',readFileSync(path('three43.js'),'utf8'))(module,THREE);
 const window={THREE};
 new Function('window',readFileSync(path('guide-equipment.js'),'utf8'))(window);
 const bin=readFileSync(path('body4322.bin'));
 const setup=source.replace('let surface, motion, original;', 'let surface, motion, original=binary;')
   .replace('window.hfVolumeColor=volumeColor;', 'window.bodyLighting=bodyLighting;');
 new Function('window','binary','navigator','HTMLElement','customElements',setup)(
   window,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength),
   {connection:{saveData:true}},class {},{define(){}}
 );
 return {window,body:window.hfRig(),names:Object.keys(window.hfZones),THREE,
   lighting:window.bodyLighting,summary:window.hfActivitySummary};
}
