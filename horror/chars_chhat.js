// Cast for "Chhat par 6 Murtiyan" (original characters), built on chars2.js
(function (G) {
  const S = G.CHARS.SPECS, BR = '#d6a070', BRS = '#b57b4f';
  S.tanu = { name: 'tanu', skin: BR, skinSh: BRS, hair: 'long', hairC: '#1a1220', bodyW: 182, bodyH: 250, legLen: 310,
    headRx: 126, headRy: 118, outfit: 'kurta', c1: '#3f8f8a', c2: '#f4e8d0', c3: '#d9533f', shoe: '#6b3a2a', scale: 0.9, blush: true, lash: true, brow: 1.1 };
  S.chintu = { name: 'chintu', skin: '#dba578', skinSh: '#b9804f', hair: 'tuft', hairC: '#1a1220', bodyW: 165, bodyH: 175, legLen: 215,
    headRx: 144, headRy: 134, outfit: 'tee', c1: '#f0a82a', c2: '#2f5d8a', c3: '#ffffff', shoe: '#e8e0d0', scale: 0.66, blush: true };
  S.maa = { name: 'maa', skin: '#d4996a', skinSh: '#b0764a', hair: 'long', hairC: '#241a20', bodyW: 196, bodyH: 275, legLen: 340,
    headRx: 124, headRy: 117, outfit: 'saree', c1: '#b8323f', c2: '#f2d9a0', c3: '#d9a441', shoe: '#5a3a2a', scale: 0.95, blush: true, lash: true, bindi: true };
  S.papa = { name: 'papa', skin: '#cc925f', skinSh: '#a87040', hair: 'short', hairC: '#2a1a14', bodyW: 215, bodyH: 300, legLen: 365,
    headRx: 128, headRy: 120, outfit: 'blazer', c1: '#5a5a66', c2: '#e8e4da', c3: '#8a3a2a', shoe: '#2a1b12', scale: 1, brow: 1.1, stubble: true };
  S.bua = { name: 'bua', skin: '#cf9566', skinSh: '#aa7448', hair: 'nanibun', hairC: '#3a2a26', bodyW: 200, bodyH: 270, legLen: 335,
    headRx: 121, headRy: 115, outfit: 'saree', c1: '#2f6f5b', c2: '#f2e0b8', c3: '#c8402f', shoe: '#6b4a3a', scale: 0.93, wrinkles: true, bindi: true, brow: 1.1 };
  S.shastri = { name: 'shastri', skin: '#c58a5a', skinSh: '#a06a40', hair: 'oldman', hairC: '#e8e4dc', beard: true, beardC: '#e8e4dc', bodyW: 210, bodyH: 285, legLen: 350,
    headRx: 128, headRy: 118, outfit: 'kurta', c1: '#f0eadb', c2: '#e8892f', c3: '#c8402f', shoe: '#6b4a2a', scale: 0.97, wrinkles: true, bindi: true, brow: 1.2 };
  const GH = { skin: '#a9b5c2', skinSh: '#7f8ea0', hairC: '#0b0912', eyes: 'black', ghost: true, blush: false };
  S.gauri = Object.assign({}, S.maa, GH, { name: 'gauri', hair: 'longwet', skirt: 0, tattered: true, c1: '#6a7488', c2: '#8a93a6', c3: '#4a4f66', bindi: false, scale: 0.97 });
  S.tanuPossessed = Object.assign({}, S.tanu, GH, { name: 'tanuP', hair: 'longwet', c1: '#6a8a8a', c3: '#7a3a3a', lash: false });
})(window);
