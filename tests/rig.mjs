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
 const patch=readFileSync(path(source.match(/"shoulders": "([^"]+)"/)[1].slice(1)));
 new Function('window',readFileSync(path('guide-equipment.js'),'utf8'))(window);
 const bin=readFileSync(path(source.match(/"rig": "([^"]+)"/)[1].slice(1)));
 const setup=source.replace('let shoulderData;', 'let shoulderData=patch;').replace('let surface, motion, original;', 'let surface, motion, original=binary;')
   .replace('window.hfVolumeColor=volumeColor;', 'window.bodyLighting=bodyLighting;');
 new Function('window','binary','patch','navigator','HTMLElement','customElements',setup)(
   window,bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength),
   patch.buffer.slice(patch.byteOffset,patch.byteOffset+patch.byteLength),{connection:{saveData:true}},class {},{define(){}}
 );
 const [offset,bytes]=window.hfArticulation4314.inv;
 return {window,inv:new Uint32Array(bin.buffer,bin.byteOffset+offset,bytes/4),body:window.hfRig(),names:Object.keys(window.hfZones),THREE,
   lighting:window.bodyLighting,summary:window.hfActivitySummary};
}
