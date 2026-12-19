// Cast for "Chhat par 6 Murtiyan" - ORIGINAL designs, deliberately different from the Nani Ki Chhat cast
// (own hair/outfits/proportions/palette), same line style + rendering (chars2.js).
(function (G) {
  const S = G.CHARS.SPECS;
  S.tanu = { name: 'tanu', skin: '#c98a5c', skinSh: '#a46a3e', hair: 'sidebraid', hairC: '#140e18', bodyW: 158, bodyH: 262, legLen: 340,
    headRx: 110, headRy: 128, outfit: 'uniform', c1: '#233a73', c2: '#233a73', c3: '#d23a3a', shoe: '#1c1c24', scale: 0.92, lash: true, brow: 0.9, armK: 1.0 };
  S.chintu = { name: 'chintu', skin: '#d9a070', skinSh: '#b57d4c', hair: 'bowl', hairC: '#15101a', bodyW: 150, bodyH: 170, legLen: 205,
    headRx: 152, headRy: 150, outfit: 'pyjama', c1: '#7fb6e8', c2: '#5a95cc', c3: '#ffe27a', shoe: '#e8e0d0', scale: 0.62, blush: true, brow: 0.8 };
  S.maa = { name: 'maa', skin: '#d79c6e', skinSh: '#b27848', hair: 'gajra', hairC: '#1d141a', bodyW: 205, bodyH: 280, legLen: 320,
    headRx: 130, headRy: 112, outfit: 'salwar', c1: '#2f8f6a', c2: '#f0c43a', c3: '#b8323f', shoe: '#6a3a2a', scale: 0.93, blush: true, lash: true, bindi: true, brow: 1.0 };
  S.papa = { name: 'papa', skin: '#bd8454', skinSh: '#976234', hair: 'sidepart', hairC: '#22160f', bodyW: 240, bodyH: 300, legLen: 330,
    headRx: 142, headRy: 112, outfit: 'shirt', c1: '#8a2f2f', c2: '#8a2f2f', c3: '#3b3f4a', shoe: '#2a1b12', scale: 1, mustache: true, brow: 1.6, stubble: true };
  S.bua = { name: 'bua', skin: '#d8a27a', skinSh: '#b27c58', hair: 'greybob', hairC: '#3b3640', bodyW: 168, bodyH: 280, legLen: 365,
    headRx: 108, headRy: 118, outfit: 'saree', c1: '#d8d2c6', c2: '#d8d2c6', c3: '#7c7a86', shoe: '#8a7a68', scale: 0.96, wrinkles: true, nosering: true, brow: 1.2, lean: 0.03 };
  S.shastri = { name: 'shastri', skin: '#b87c4e', skinSh: '#955c30', hair: 'shikha', hairC: '#efeae0', beard: true, beardC: '#efeae0', bodyW: 232, bodyH: 300, legLen: 330,
    headRx: 134, headRy: 124, outfit: 'pandit', c1: '#f4efe2', c2: '#e8892f', c3: '#c8402f', shoe: '#6b4a2a', scale: 0.97, tilak: true, wrinkles: true, brow: 1.3 };
  S.doctor = Object.assign({}, S.papa, { name: 'doctor', skin: '#c9966a', skinSh: '#a3744a', hair: 'sidepart', hairC: '#4a4a52', c1: '#eef0ee', c2: '#eef0ee', c3: '#3b6a6a', mustache: false, stubble: false, brow: 1.0, scale: 0.98 });
  // ghosts: cold blue-grey, but Gauri is a bridal-red apparition with white eyes (NOT the dark-hair wet ghost look)
  const GH = { skin: '#b5c0c4', skinSh: '#8a979e', ghost: true, blush: false };
  S.gauri = Object.assign({}, S.maa, GH, { name: 'gauri', hair: 'long', hairC: '#0c0a10', eyes: 'white', redtears: true, smudge: true, tattered: true,
    outfit: 'chunri', c1: '#7a1420', c2: '#b0202e', c3: '#d4b350', bindi: true, lash: false, scale: 0.97, bodyH: 285 });
  S.tanuPossessed = Object.assign({}, S.tanu, GH, { name: 'tanuP', hair: 'long', hairC: '#0c0a10', eyes: 'black', redtears: true, lash: false, c1: '#2b3a58', c3: '#7a3a3a' });
})(window);
