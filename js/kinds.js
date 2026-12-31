// Kinds of places: name, icon, label colour, rank on the map and how far away the name still shows.
const I={
  bed:'M3 18v-8m0 5h18v3m0-3v-1.5A3.5 3.5 0 0 0 17.5 10H11v5M7 12.500a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.400Z',
  fork:'M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21V3c-2 1.5-3 4-3 7.500h3',
  arch:'M4 21V10l8-6 8 6v11M9 21v-6a3 3 0 0 1 6 0v6M2.5 21h19',
  book:'M12 6.500C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.500V5C17 4.5 14 5 12 6.500Zm0 0v13',
  health:'M16.5 5.500a8 8 0 1 0 0 13 6.6 6.6 0 1 1 0-13Z',
  fuel:'M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3.5 21h12M7.5 7h4v3.500h-4zM14 11h2.500a1.5 1.5 0 0 1 1.5 1.500V16a1.5 1.5 0 0 0 3 0V9l-3-3',
  fort:'M4 21V8h3v2h3V8h4v2h3V8h3v13M10 21v-4a2 2 0 0 1 4 0v4M3 21h18',
  home:'M4 21v-9l8-6.500L20 12v9M9.5 21v-5.500h5V21M3 21h18',
  peak:'M2.5 19.5 9.5 6l4 7 2-3 6 9.500zM7.3 10.300l2.2 1.5 1.7-2.4',
  ice:'M5 4c4 2 1 5 5 7s2 6 6 9M10.5 3.500c3 2.5 1 4.5 4.5 6.500s1.5 5 4.5 7M3 11c2.5 1.5 2 4 4.5 5.5',
  lake:'M3 9c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 14c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M7 19c1.7-1.2 3.3-1.2 5 0s3.3 1.2 5 0',
  bridge:'M2.5 16h19M5 16V9m14 7V9M5 9c2 4 12 4 14 0M2.5 11 5 9m16.5 2L19 9M9 16v-4m6 4v-4',
  ball:'M4 6h16v12H4zM12 6v12M12 14.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  view:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 14.800a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.600Z',
  leaf:'M12 21v-9M12 12C7 12 5 9 5 4c5 0 7 3 7 8Zm0 4c0-4 2-6.5 7-6.5 0 4.5-2.5 6.5-7 6.500Z',
  bag:'M5 8h14l1 13H4zM8.5 8V6.500a3.5 3.5 0 0 1 7 0V8'};
export const icon=(k,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[KIND[k]?.i]||I[k]||UI[k]}"/></svg>`;
const UI={check:'M12 3l7.500 3v5.500c0 4.700-3.200 8-7.500 9.500-4.300-1.500-7.500-4.800-7.500-9.500V6zM8.500 12l2.500 2.500 4.500-5',search:'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20.5 20.5',route:'M6 20.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 8.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6 6 18',swap:'M8 4v16m0 0-3.5-3.500M8 20l3.5-3.500M16 20V4m0 0-3.5 3.500M16 4l3.5 3.5',link:'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.700l1-1',play:'M7 4.500v15l12-7.500z',pause:'M8 5v14M16 5v14',plus:'M12 5v14M5 12h14',minus:'M5 12h14',tag:'M4 12V4.500h7.500L20 13l-7 7zM8 8.500h.01',road:'M8 3 4 21M16 3l4 18M12 4v3m0 3.500v3m0 3.500v4',spin:'M20 12a8 8 0 1 1-2.5-5.800M20 3.500V7h-3.5'};
export const KIND={
  stay:{n:'Hotels',one:'Hotel or guest house',i:'bed',c:'#6b4aa8',r:6,far:26,d:1.2},
  eat:{n:'Food',one:'Restaurant or cafe',i:'fork',c:'#b4540f',r:7,far:18,d:.95},
  jamat:{n:'Jamatkhanas',one:'Jamatkhana',i:'arch',c:'#1f7a4d',r:6,far:30,d:1.1},
  heritage:{n:'Heritage',one:'Heritage site',i:'fort',c:'#94400f',r:4,far:34,d:4},
  school:{n:'Schools',one:'School or college',i:'book',c:'#1f5a9e',r:8,far:16,d:1.5},
  health:{n:'Hospitals',one:'Hospital or health centre',i:'health',c:'#b3233e',r:6.5,far:24,d:1.5},
  service:{n:'Fuel, bank, police',one:'Service',i:'fuel',c:'#3f4f58',r:7,far:20,d:1.6},
  village:{n:'Towns and villages',one:'Village',i:'home',c:'#17343f',r:3,far:170,d:8},
  bazaar:{n:'Bazaars',one:'Bazaar',i:'bag',c:'#94400f',r:2,far:45,d:4},
  view:{n:'Viewpoints',one:'Viewpoint or sight',i:'view',c:'#7a5a00',r:5.5,far:60,d:9},
  lake:{n:'Lakes',one:'Lake',i:'lake',c:'#08788c',r:3,far:250,d:14},
  peak:{n:'Peaks',one:'Peak',i:'peak',c:'#2b4258',r:2.5,far:700,d:70},
  glacier:{n:'Glaciers',one:'Glacier',i:'ice',c:'#1a6f96',r:5,far:260,d:60},
  bridge:{n:'Bridges, tunnels',one:'Bridge or tunnel',i:'bridge',c:'#5a4632',r:6,far:50,d:4},
  ground:{n:'Shabarans',one:'Shabaran or sports ground',i:'ball',c:'#55681c',r:5,far:60,d:3.2},
  pasture:{n:'Pastures',one:'Pasture',i:'leaf',c:'#56662a',r:7,far:120,d:11},
  pass:{n:'Passes',one:'Mountain pass',i:'peak',c:'#65397f',r:4,far:420,d:45}};
// towns are villages on the button, forts and heritage share one, but they rank higher on the map
export const group=k=>k==='town'?'village':k==='fort'?'heritage':k;
KIND.town={...KIND.village,one:'Town',r:0,far:900,d:14};KIND.fort={...KIND.heritage,one:'Fort',r:1,far:70,d:1.1};
export const MENU=['stay','eat','jamat','heritage','village','bazaar','view','lake','peak','glacier','ground','school','health','service','bridge','pasture','pass'];
