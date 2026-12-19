/* js/overworld-species.js — 地圖四向生物註冊表（新增物種只需在此加一筆設定） */
(function (global) {
  const OVERWORLD_SPECIES = {
    blackBear: {
      skeleton: "quadruped",
      fur: "#2B2827", muzzle: "#C69C72", belly: "#3A3533", outline: "#1A1514",
      ear: "round", tail: "stub", pawCol: "#E2D5BE",
      chestV: true, hump: true,
      chibi: { bw: 14, bh: 9, lh: 4, headW: 10, headH: 8 },
      rpg:   { bw: 18, bh: 11, lh: 6, headW: 12, headH: 9 }
    },
    leopardCat: {
      skeleton: "quadruped",
      fur: "#D99B52", muzzle: "#FFF8F0", belly: "#FFF8F0", outline: "#34221B",
      ear: "round", tail: "longUp", spots: true,
      chibi: { bw: 13, bh: 7, lh: 4, headW: 9, headH: 7 },
      rpg:   { bw: 17, bh: 8, lh: 6, headW: 10, headH: 8 }
    },
    sambarDeer: {
      skeleton: "quadruped",
      fur: "#8C5A32", muzzle: "#EBD4B8", belly: "#F5E6D3", outline: "#34221B",
      ear: "deer", tail: "paleStub", pawCol: "#1E1815",
      antlers: true, longNeck: true,
      chibi: { bw: 13, bh: 7, lh: 6, headW: 8, headH: 6 },
      rpg:   { bw: 16, bh: 8, lh: 9, headW: 9, headH: 7 }
    },
    fishOwl: {
      skeleton: "bird",
      fur: "#B8844A", muzzle: "#E8DFD3", belly: "#D9B382", outline: "#34221B",
      chibi: { bw: 12, bh: 12 },
      rpg:   { bw: 14, bh: 16 }
    },
    rabbit: {
      skeleton: "quadruped",
      fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3E5", outline: "#34221B",
      ear: "rabbit", tail: "pom", hop: true,
      chibi: { bw: 11, bh: 8, lh: 3, headW: 8, headH: 7 },
      rpg:   { bw: 13, bh: 9, lh: 4, headW: 9, headH: 8 }
    },
    dog: {
      skeleton: "quadruped",
      fur: "#C99A6B", muzzle: "#FFF8F0", belly: "#FFF3DF", outline: "#34221B",
      ear: "dog", tail: "curl",
      chibi: { bw: 13, bh: 7, lh: 4, headW: 9, headH: 7 },
      rpg:   { bw: 16, bh: 8, lh: 6, headW: 10, headH: 8 }
    },
    cat: {
      skeleton: "quadruped",
      fur: "#F28C38", muzzle: "#FFF8F0", belly: "#FFF3E5", outline: "#34221B",
      ear: "pointed", tail: "longUp", cheekTuft: true,
      chibi: { bw: 12, bh: 7, lh: 4, headW: 9, headH: 7 },
      rpg:   { bw: 15, bh: 8, lh: 6, headW: 10, headH: 8 }
    }
  };

  function getDogBreedMods(breed) {
    if (breed === "corgi") return { bwAdd: 2, bhAdd: 0, lhMul: 0.55, tail: "stub" };
    if (breed === "dachshund") return { bwAdd: 5, bhAdd: -1, lhMul: 0.5, tail: "longFlat" };
    if (breed === "shepherd") return { bwAdd: 2, bhAdd: 1, lhMul: 1.2, tail: "bushy" };
    return { bwAdd: 0, bhAdd: 0, lhMul: 1.0, tail: "curl" };
  }
  

  global.OVERWORLD_SPECIES = OVERWORLD_SPECIES;
  global.getDogBreedMods = getDogBreedMods;
})(window);
