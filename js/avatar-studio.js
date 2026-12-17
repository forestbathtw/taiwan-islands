const domCache = Object.create(null);

function getEl(id) {
  if (Object.prototype.hasOwnProperty.call(domCache, id) && domCache[id] && domCache[id].isConnected) {
    return domCache[id];
  }
  const el = document.getElementById(id);
  if (el) domCache[id] = el;
  return el;
}

function toFiniteNumber(val, fallback) {
  if (val === null || val === undefined || val === "") return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

const STUDIO_COAT_ZONES = (typeof COAT_ZONES !== "undefined" && COAT_ZONES) ? COAT_ZONES : {
  saddle: {
    twoD: "M -28 2 C -22 -8 -6 -10 8 -4 C 18 1 26 8 30 13 C 20 20 -8 21 -24 14 Z",
    threeD: "M -26 -12 C -20 -18 -10 -18 -5 -13 C -9 -7 -19 -6 -26 -12 M 6 -12 C 12 -17 20 -15 24 -9 C 19 -4 11 -5 6 -12",
    sockF: "",
    sockH: ""
  },
  chestBelly: {
    twoD: "M -14 7 C -4 16 14 16 26 6 C 22 15 10 20 -6 19 C -12 18 -16 13 -14 7 Z",
    threeD: "M 18 -10 C 24 -12 31 -8 32 -2 C 26 2 20 0 18 -10 M -28 4 C -23 0 -18 4 -20 10 C -25 12 -30 8 -28 4",
    sockF: "M 12 27 L 22 27 L 22 38 L 13 38 Z M 22 27 L 32 27 L 32 38 L 23 38 Z",
    sockH: "M -29 28 L -17 28 L -17 39 L -28 39 Z M -17 28 L -7 28 L -7 39 L -16 39 Z"
  },
  maskPatch: {
    twoD: "M -24 -13 C -16 -18 -4 -16 4 -10 C -2 -4 -16 -4 -24 -13 Z",
    threeD: "M -14 3 C -8 -1 2 1 8 7 C 2 13 -9 12 -14 3 M 14 4 C 20 2 26 6 28 11 C 22 15 16 12 14 4",
    sockF: "",
    sockH: ""
  }
};

const STUDIO_ANIMALS = (typeof ANIMAL_ILLUSTRATIONS !== "undefined" && ANIMAL_ILLUSTRATIONS) ? ANIMAL_ILLUSTRATIONS : {
  blackBear: {
    label: "台灣黑熊",
    note: "台灣黑熊：厚實肩背、圓耳、寬大頭部與粗壯四肢，胸前具有醒目的白色 V 字斑紋。",
    fur: "#2B2827",
    belly: "#363230",
    muzzle: "#C69C72",
    earInner: "#C69C72",
    hasChestV: true,
    hasSpots: false,
    hasAntlers: false,
    hasBearSmile: true,
    hasTwoEyes: true,
    hasWhiskers: false,
    bodyPath: "M -34 5 C -36 -12 -25 -24 -12 -26 C -5 -29 7 -29 14 -26 C 29 -23 36 -11 34 6 C 34 19 23 27 7 28 C -10 29 -26 23 -32 15 C -34 12 -35 9 -34 5 Z",
    bellyPath: "M -18 7 C -14 17 -8 22 0 22 C 9 22 16 16 19 7 C 12 12 -11 13 -18 7 Z",
    chestVPath: "M -19 -12 L -13 -15 L 0 -1 L 13 -15 L 19 -12 L 2 8 L 0 10 L -2 8 Z",
    spotsPath: "",
    bearSmilePath: "M -7 -12 Q -4 -7 0 -10 Q 4 -7 7 -12",
    furStrokes: "M -29 -20 Q -25 -18 -26 -13 M 29 -20 Q 25 -18 26 -13",
    toeBackF: "M -25 29 V 34 M -20 29 V 34 M -15 29 V 34",
    toeBackH: "M 15 29 V 34 M 20 29 V 34 M 25 29 V 34",
    toeFrontF: "M -31 20 L -33 25 M -28 21 L -29 26",
    toeFrontH: "M 28 21 L 29 26 M 31 20 L 33 25",
    backLegF: "M -25 12 C -29 19 -28 28 -25 35 Q -18 38 -10 34 C -9 26 -11 17 -13 11 Z",
    backLegH: "M 13 11 C 11 17 9 26 10 34 Q 18 38 25 35 C 28 28 29 19 25 12 Z",
    frontLegF: "M -30 -5 C -37 3 -38 15 -33 25 Q -28 30 -20 25 C -18 17 -20 5 -19 -5 Z",
    frontLegH: "M 19 -5 C 20 5 18 17 20 25 Q 28 30 33 25 C 38 15 37 3 30 -5 Z",
    tailPath: "M -5 23 C -8 26 -7 31 0 32 C 7 31 8 26 5 23 Z",
    earBackPath: "M 11 -34 C 10 -44 23 -47 28 -38 C 31 -31 25 -27 18 -28 Z",
    earFrontPath: "M -28 -38 C -23 -47 -10 -44 -11 -34 L -18 -28 C -25 -27 -31 -31 -28 -38 Z",
    earInnerPath: "M -25 -37 Q -20 -42 -15 -36 M 15 -36 Q 20 -42 25 -37",
    headPath: "M -25 -23 C -29 -37 -17 -45 -6 -44 C 0 -47 6 -44 6 -44 C 17 -45 29 -37 25 -23 C 27 -12 17 -5 0 -5 C -17 -5 -27 -12 -25 -23 Z",
    antlersPath: "",
    muzzlePos: { x: 0, y: -16 },
    nosePos: { x: 0, y: -20 },
    eyePos: { x: -9, y: -27 },
    eyeRightPos: { x: 9, y: -27 }
  },
  leopardCat: {
    label: "石虎",
    note: "石虎：身體修長、四肢敏捷，具有黃褐色毛皮、深色斑點、額頭條紋與粗短斑紋尾巴。",
    fur: "#D99B52",
    belly: "#FFF8F0",
    muzzle: "#FFF8F0",
    earInner: "#F4B8B8",
    hasChestV: false,
    hasSpots: true,
    hasAntlers: false,
    hasBearSmile: false,
    hasTwoEyes: false,
    hasWhiskers: false,
    bodyPath: "M -35 4 C -37 -7 -29 -16 -15 -19 C 0 -23 18 -17 29 -9 C 36 -4 36 6 29 13 C 19 20 -10 21 -26 15 C -33 12 -36 8 -35 4 Z",
    bellyPath: "M -19 8 C -10 12 8 14 24 7 C 20 15 11 19 -3 19 C -12 18 -18 14 -19 8 Z",
    chestVPath: "",
    spotsPath: "M -27 -9 A 2.5 2.5 0 1 1 -22 -9 A 2.5 2.5 0 1 1 -27 -9 M -14 -3 A 2.6 2.6 0 1 1 -8.8 -3 A 2.6 2.6 0 1 1 -14 -3 M 7 -3 A 2.6 2.6 0 1 1 12.2 -3 A 2.6 2.6 0 1 1 7 -3 M -51 -16 A 2 2 0 1 1 -47 -16 A 2 2 0 1 1 -51 -16",
    bearSmilePath: "",
    furStrokes: "M 14 -35 Q 17 -31 16 -26 M 21 -36 Q 23 -32 22 -27",
    toeBackF: "M -24 36 V 40 M -21 36 V 40",
    toeBackH: "M -29 36 V 40 M -26 36 V 40",
    toeFrontF: "M 21 36 V 40 M 24 36 V 40",
    toeFrontH: "M 28 36 V 40 M 31 36 V 40",
    backLegF: "M -23 9 C -22 15 -20 20 -21 26 L -24 35 Q -24 38 -20 38 L -16 38 Q -14 37 -16 33 L -14 23 C -13 17 -12 13 -10 10 Z",
    backLegH: "M -31 9 C -29 15 -28 20 -29 26 L -30 35 Q -30 38 -26 38 L -22 38 Q -20 37 -22 33 L -22 23 C -21 17 -21 13 -20 10 Z",
    frontLegF: "M 15 10 C 17 16 18 21 18 26 L 19 35 Q 19 38 23 38 L 26 38 Q 28 37 26 33 L 24 23 C 23 17 22 13 21 10 Z",
    frontLegH: "M 23 8 C 24 15 25 20 26 25 L 27 35 Q 27 38 31 38 L 35 38 Q 37 37 35 33 L 33 23 C 31 17 30 12 29 9 Z",
    tailPath: "M -33 4 C -43 0 -53 -6 -56 -14 C -59 -22 -55 -30 -49 -30 C -43 -30 -42 -24 -46 -19 C -50 -13 -43 -6 -34 -2 C -30 0 -28 1 -27 3 Z",
    earBackPath: "M 16 -28 C 13 -33 14 -40 18 -43 C 22 -45 27 -38 27 -30 C 24 -28 20 -27 16 -28 Z",
    earFrontPath: "M 9 -28 C 7 -34 8 -41 12 -43 C 16 -44 21 -37 21 -29 C 17 -28 13 -27 9 -28 Z",
    earInnerPath: "M 12 -30 C 10 -35 12 -40 14 -40 C 17 -39 19 -34 18 -30 Z",
    headPath: "M 8 -23 C 7 -31 12 -37 21 -37 C 30 -37 38 -31 39 -23 C 40 -16 35 -10 27 -9 C 19 -8 11 -13 8 -23 Z",
    antlersPath: "",
    muzzlePos: { x: 33, y: -15 },
    nosePos: { x: 38, y: -17 },
    eyePos: { x: 27, y: -26 }
  },
  sambarDeer: {
    label: "台灣水鹿",
    note: "台灣水鹿：高挑修長的身體、優雅長頸、分枝鹿角、靈敏大耳與纖長四肢。",
    fur: "#8C5A32",
    belly: "#F5E6D3",
    muzzle: "#EBD4B8",
    earInner: "#D99A8F",
    hasChestV: false,
    hasSpots: false,
    hasAntlers: true,
    hasBearSmile: false,
    hasTwoEyes: false,
    hasWhiskers: false,
    bodyPath: "M -35 5 C -37 -6 -29 -17 -16 -21 C -5 -25 7 -23 15 -19 C 13 -25 11 -32 14 -37 C 17 -42 23 -40 25 -34 C 27 -27 29 -20 34 -14 C 39 -7 38 5 32 13 C 25 20 11 22 -7 21 C -23 20 -33 14 -35 5 Z",
    bellyPath: "M -17 8 C -9 13 2 15 14 12 C 22 10 27 7 31 4 C 29 14 20 18 8 19 C -5 20 -15 16 -19 11 Z",
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: "M -25 -13 Q -21 -9 -23 -5 M 19 -17 Q 23 -13 21 -9",
    toeBackF: "M -22 40 L -23 44 M -18 40 L -18 44",
    toeBackH: "M -26 42 L -27 46 M -22 42 L -22 46",
    toeFrontF: "M 19 40 L 19 44 M 23 40 L 23 44",
    toeFrontH: "M 28 40 L 28 44 M 32 40 L 32 44",
    backLegF: "M -20 11 C -24 15 -25 23 -22 29 L -23 39 Q -25 43 -21 44 L -16 44 Q -13 43 -15 39 L -14 30 C -11 23 -14 15 -20 11 Z",
    backLegH: "M -25 5 C -32 9 -34 17 -30 23 C -27 28 -24 30 -24 34 L -27 41 Q -29 45 -25 46 L -19 46 Q -15 45 -17 41 L -16 34 C -14 27 -13 18 -17 11 C -19 7 -22 5 -25 5 Z",
    frontLegF: "M 16 5 C 13 12 15 21 18 27 L 17 39 Q 16 43 20 44 L 25 44 Q 28 43 25 39 L 24 28 C 24 19 27 11 24 6 Z",
    frontLegH: "M 25 5 C 22 12 23 21 26 28 L 25 39 Q 24 43 28 44 L 33 44 Q 36 43 33 39 L 32 27 C 32 18 35 11 32 6 Z",
    tailPath: "M -34 1 C -42 -1 -46 -7 -43 -12 C -40 -16 -35 -12 -37 -8 C -39 -4 -35 -2 -30 0 Q -30 2 -34 1 Z",
    earBackPath: "M 14 -32 C 8 -40 3 -45 -2 -42 C -5 -38 2 -30 11 -27 C 14 -27 16 -30 14 -32 Z",
    earFrontPath: "M 18 -31 C 12 -39 8 -44 3 -41 C 0 -37 6 -29 15 -26 C 18 -26 20 -29 18 -31 Z",
    earInnerPath: "M 16 -32 C 11 -38 8 -41 5 -39 C 3 -36 8 -31 14 -29 C 16 -29 17 -30 16 -32 Z",
    headPath: "M 12 -28 C 11 -36 17 -42 25 -41 C 33 -41 40 -35 42 -27 C 44 -21 42 -15 37 -12 C 32 -9 25 -11 20 -15 C 15 -18 12 -22 12 -28 Z",
    antlersPath: "M 22 -39 C 19 -46 18 -54 18 -61 M 19 -50 C 14 -51 11 -55 10 -59 M 29 -39 C 31 -46 32 -54 32 -61 M 31 -50 C 36 -51 39 -55 40 -59",
    muzzlePos: { x: 37, y: -18 },
    nosePos: { x: 43, y: -20 },
    eyePos: { x: 27, y: -30 }
  },
  rabbit: {
    label: "兔子",
    note: "兔子：圓潤蓬鬆的身體、飽滿後臀、細長雙耳、短小前肢與絨球尾巴。",
    fur: "#C99A6B",
    belly: "#FFF3E5",
    muzzle: "#FFF8F0",
    earInner: "#F5B8B8",
    hasChestV: false,
    hasSpots: false,
    hasAntlers: false,
    hasBearSmile: false,
    hasTwoEyes: false,
    hasWhiskers: false,
    bodyPath: "M -35 5 C -39 -4 -34 -16 -25 -22 C -17 -28 -7 -26 1 -22 C 10 -25 22 -21 29 -13 C 35 -6 36 5 32 14 C 28 22 17 25 5 24 C -9 25 -23 20 -31 13 C -35 10 -37 8 -35 5 Z",
    bellyPath: "M -17 8 C -9 14 3 16 14 13 C 22 11 27 8 30 5 C 29 15 21 19 9 20 C -3 21 -14 17 -19 12 C -21 10 -20 9 -17 8 Z",
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: "M -26 -13 Q -22 -9 -24 -5 M 13 -19 Q 17 -15 14 -11",
    toeBackF: "M -27 35 V 38 M -23 35 V 38",
    toeBackH: "M -17 35 V 38 M -13 35 V 38",
    toeFrontF: "M 15 35 V 38 M 19 35 V 38",
    toeFrontH: "M 25 35 V 38 M 29 35 V 38",
    backLegF: "M -25 10 C -31 13 -32 20 -29 27 L -28 35 Q -28 39 -24 39 L -19 39 Q -16 38 -17 34 L -17 20 C -17 15 -21 11 -25 10 Z",
    backLegH: "M -16 9 C -24 11 -28 19 -25 27 C -24 31 -21 34 -19 37 Q -17 40 -13 38 L -8 38 Q -5 37 -7 33 L -7 19 C -7 13 -11 9 -16 9 Z",
    frontLegF: "M 13 9 C 10 13 11 20 13 27 L 13 35 Q 13 39 17 39 L 21 39 Q 23 38 21 34 L 21 19 C 20 13 17 10 13 9 Z",
    frontLegH: "M 23 9 C 20 13 21 20 23 27 L 23 35 Q 23 39 27 39 L 31 39 Q 33 38 31 34 L 31 19 C 30 13 27 10 23 9 Z",
    tailPath: "M -32 3 C -39 -1 -42 3 -41 9 C -40 16 -32 18 -28 13 C -25 9 -27 4 -32 3 Z",
    earBackPath: "M 17 -28 C 12 -39 11 -54 15 -63 C 18 -69 24 -67 25 -61 C 27 -50 23 -37 21 -27 Q 19 -25 17 -28 Z",
    earFrontPath: "M 8 -28 C 4 -41 3 -57 8 -65 C 12 -71 18 -68 19 -62 C 21 -50 18 -37 16 -27 Q 12 -25 8 -28 Z",
    earInnerPath: "M 11 -31 C 8 -43 8 -56 12 -61 C 14 -64 17 -62 17 -57 C 18 -47 15 -36 14 -30 Q 12 -29 11 -31 Z",
    headPath: "M 8 -21 C 5 -30 11 -38 20 -39 C 30 -41 39 -34 41 -26 C 44 -19 40 -10 33 -7 C 26 -4 17 -7 12 -12 C 9 -15 8 -18 8 -21 Z",
    antlersPath: "",
    muzzlePos: { x: 36, y: -13 },
    nosePos: { x: 40, y: -15 },
    eyePos: { x: 25, y: -26 }
  },
  dog: {
    label: "狗狗",
    note: "狗狗：圓潤身體、自然垂耳、親切表情與上翹尾巴，支援單色、雙色、三色與分佈區域。",
    fur: "#C99A6B",
    belly: "#FFF3DF",
    muzzle: "#FFF8F0",
    earInner: "#E5A99C",
    hasChestV: false,
    hasSpots: false,
    hasAntlers: false,
    hasBearSmile: false,
    hasTwoEyes: false,
    hasWhiskers: false,
    bodyPath: "M -35 4 C -38 -7 -30 -19 -19 -22 C -10 -26 0 -23 9 -20 C 17 -21 25 -17 31 -10 C 36 -4 37 6 33 13 C 29 20 19 23 7 23 C -6 23 -21 20 -30 15 C -35 12 -37 8 -35 4 Z",
    bellyPath: "M -18 8 C -9 14 5 16 18 12 C 23 10 27 8 30 6 C 28 15 19 19 7 20 C -5 21 -16 17 -20 12 C -21 10 -20 9 -18 8 Z",
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: "M -25 -13 Q -21 -10 -23 -5 M 20 -15 Q 24 -11 21 -7",
    toeBackF: "M -25 34 V 37 M -21 34 V 37",
    toeBackH: "M -13 34 V 37 M -9 34 V 37",
    toeFrontF: "M 17 34 V 37 M 21 34 V 37",
    toeFrontH: "M 27 34 V 37 M 31 34 V 37",
    backLegF: "M -25 10 C -31 13 -32 21 -29 29 L -28 35 Q -28 39 -24 39 L -19 39 Q -16 38 -17 34 L -17 20 C -17 15 -20 12 -25 10 Z",
    backLegH: "M -14 11 C -20 14 -20 22 -17 29 L -17 35 Q -17 39 -13 39 L -8 39 Q -5 38 -7 34 L -7 20 C -7 15 -10 12 -14 11 Z",
    frontLegF: "M 13 8 C 9 12 10 20 12 27 L 12 35 Q 12 39 16 39 L 21 39 Q 24 38 22 34 L 21 18 C 21 12 18 9 13 8 Z",
    frontLegH: "M 23 8 C 20 12 20 20 22 27 L 22 35 Q 22 39 26 39 L 31 39 Q 34 38 32 34 L 31 18 C 30 12 27 9 23 8 Z",
    tailPath: "M -33 4 C -43 1 -49 -7 -47 -16 C -46 -23 -38 -25 -35 -19 C -33 -15 -37 -12 -40 -15 C -41 -9 -37 -3 -29 -3 Q -28 1 -33 4 Z",
    earBackPath: "M 15 -30 C 8 -38 1 -33 2 -24 C 3 -16 8 -10 14 -12 C 19 -14 20 -23 15 -30 Z",
    earFrontPath: "M 34 -30 C 42 -36 48 -29 46 -20 C 45 -12 41 -7 36 -10 C 30 -13 30 -23 34 -30 Z",
    earInnerPath: "M 36 -27 C 41 -31 44 -27 42 -21 C 41 -16 38 -14 36 -16 C 34 -19 34 -24 36 -27 Z",
    headPath: "M 8 -20 C 6 -29 12 -38 22 -39 C 33 -40 43 -32 45 -23 C 47 -16 44 -8 37 -5 C 28 -1 16 -5 11 -12 C 9 -15 8 -18 8 -20 Z",
    antlersPath: "",
    muzzlePos: { x: 39, y: -13 },
    nosePos: { x: 44, y: -16 },
    eyePos: { x: 29, y: -26 }
  },
  cat: {
    label: "貓咪",
    note: "貓咪：修長優雅的身體、靈敏立耳、圓亮雙眼、側面鬍鬚與高翹長尾巴，支援單色、雙色、三色與分佈區域。",
    fur: "#F28C38",
    belly: "#FFF3E5",
    muzzle: "#FFF8F0",
    earInner: "#F6B8C4",
    hasChestV: false,
    hasSpots: false,
    hasAntlers: false,
    hasBearSmile: false,
    hasTwoEyes: false,
    hasWhiskers: true,
    bodyPath: "M -34 5 C -36 -7 -29 -17 -17 -21 C -6 -25 8 -22 19 -17 C 30 -12 35 -3 33 8 C 32 17 23 21 11 22 C -3 24 -20 21 -29 14 C -33 11 -35 8 -34 5 Z",
    bellyPath: "M -17 8 C -10 13 1 15 12 13 C 21 11 27 8 30 5 C 29 14 21 18 10 19 C -2 20 -13 17 -19 12 C -21 10 -20 9 -17 8 Z",
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: "M -25 -12 Q -21 -8 -23 -4 M 19 -15 Q 23 -11 20 -7",
    toeBackF: "M -23 33 V 36 M -19 33 V 36",
    toeBackH: "M -14 33 V 36 M -10 33 V 36",
    toeFrontF: "M 18 33 V 36 M 22 33 V 36",
    toeFrontH: "M 27 33 V 36 M 31 33 V 36",
    backLegF: "M -23 10 C -27 14 -28 22 -25 29 L -25 35 Q -25 38 -21 38 L -17 38 Q -15 37 -16 34 L -15 21 C -15 15 -18 11 -23 10 Z",
    backLegH: "M -13 11 C -17 14 -18 22 -15 29 L -15 35 Q -15 38 -11 38 L -7 38 Q -5 37 -7 34 L -6 20 C -6 15 -9 12 -13 11 Z",
    frontLegF: "M 13 8 C 10 12 11 20 13 27 L 13 35 Q 13 38 17 38 L 21 38 Q 23 37 21 34 L 21 18 C 20 12 17 9 13 8 Z",
    frontLegH: "M 23 8 C 20 12 21 20 23 27 L 23 35 Q 23 38 27 38 L 31 38 Q 33 37 31 34 L 31 18 C 30 12 27 9 23 8 Z",
    tailPath: "M -31 5 C -42 1 -49 -8 -49 -19 C -50 -30 -46 -40 -40 -44 C -35 -47 -30 -42 -34 -37 C -40 -31 -43 -23 -41 -16 C -39 -8 -32 -4 -27 0 C -26 2 -28 5 -31 5 Z",
    earBackPath: "M 13 -29 C 10 -36 11 -44 15 -47 C 19 -48 22 -39 21 -29 C 19 -28 16 -28 13 -29 Z",
    earFrontPath: "M 18 -29 C 16 -37 18 -45 22 -48 C 26 -48 28 -39 26 -29 C 24 -28 21 -28 18 -29 Z",
    earInnerPath: "M 20 -31 C 19 -37 20 -42 22 -44 C 24 -43 25 -37 24 -31 C 22 -30 21 -30 20 -31 Z",
    headPath: "M 8 -22 C 5 -31 11 -38 19 -39 C 23 -40 26 -36 28 -33 C 33 -36 38 -32 41 -26 C 45 -18 40 -9 32 -6 C 24 -3 14 -8 10 -15 C 8 -17 8 -20 8 -22 Z",
    antlersPath: "",
    muzzlePos: { x: 32, y: -13 },
    nosePos: { x: 36, y: -15 },
    eyePos: { x: 24, y: -25 }
  }
};

function getAnimalIllustration(speciesKey) {
  return STUDIO_ANIMALS[speciesKey] || STUDIO_ANIMALS.blackBear;
}

const STUDIO_POSE_MODS = (typeof ANIMAL_SIMPLE_POSE_MODS !== "undefined" && ANIMAL_SIMPLE_POSE_MODS) ? ANIMAL_SIMPLE_POSE_MODS : {
  stand: {
    rigTransform: (baseX, baseY, s) => `translate(${baseX}, ${baseY}) scale(${s}, ${s})`,
    bodyTransform: "",
    headTransform: "",
    tailTransform: "",
    legFTransform: "",
    legHTransform: "",
    closedEyes: false,
    showZzz: false
  },
  crouch: {
    rigTransform: (baseX, baseY, s) => `translate(${baseX}, ${baseY + 13}) scale(${(s * 1.12).toFixed(3)}, ${(s * 0.72).toFixed(3)})`,
    bodyTransform: "translate(0, 8) scale(1.12, 0.74)",
    headTransform: "translate(4, 14) rotate(8)",
    tailTransform: "translate(3, 9) rotate(22)",
    legFTransform: "translate(6, 12) rotate(-52)",
    legHTransform: "translate(8, 12) rotate(-58)",
    closedEyes: true,
    showZzz: true
  },
  jump: {
    rigTransform: (baseX, baseY, s) => `translate(${baseX}, ${baseY - 22}) scale(${s}, ${s})`,
    bodyTransform: "translate(0, -4) rotate(-14)",
    headTransform: "translate(6, -8) rotate(-8)",
    tailTransform: "translate(-4, -9) rotate(-28)",
    legFTransform: "translate(10, -4) rotate(44)",
    legHTransform: "translate(-10, -3) rotate(-46)",
    closedEyes: false,
    showZzz: false
  }
};

const MODE_LABELS = {
  male: "♂ 男生探索者",
  female: "♀ 女生探索者",
  animalize: "🐾 動物化探索者",
  animal: "🦁 動物探索者"
};

const CAMERA_VIEWS = {
  bust: { viewBox: "35 22 170 165", btnLabel: "🧍 切換全身檢視" },
  full: { viewBox: "0 0 240 340",   btnLabel: "🔍 切換半身特寫" }
};

const DEFAULT_CHARACTER_V3 = {
  version: 3,
  identity: {
    characterName: "",
    species: "blackBear",
    characterType: "male",
    gender: "male"
  },
  appearance: {
    face: { shape: "oval" },
    eyes: { shape: "round", color: "#2C3E50" },
    eyebrows: { shape: "natural" },
    nose: { shape: "small" },
    mouth: { shape: "smile" },
    hair: { style: "shortCrop", color: "#3A322C" },
    skin: { color: "#F3D2B3" },
    fur: { color: "#2B2827", traitOverride: "auto", coatPattern: "single", coatZone: "saddle" },
    markings: { specialMark: "none" },
    colors: {},
    materials: { surfaceType: "fur" },
    specialEffects: { runeStyle: "mountain", spiritGlow: "#5EEAD4" }
  },
  body: {
    skeletonType: "humanoid",
    humanoid: {
      height: 1.0,
      shoulderWidth: 1.0,
      armLength: 1.0,
      legLength: 1.0,
      muscleLevel: 20
    },
    animal: {
      scale: 1.0,
      surfaceType: "fur"
    },
    proportions: {
      headScale: 1.0,
      bodyThickness: 1.0
    }
  },
  expression: {
    current: "neutral",
    eyes: {},
    eyebrows: {},
    mouth: {},
    customSettings: {}
  },
  animation: {
    current: "stand",
    pose: {},
    movement: {},
    customSettings: {}
  },
  equipment: {
    slots: [],
    appearanceOverrides: {}
  },
  camera: {
    view: "front",
    zoom: "bust"
  },
  metadata: {
    createdAt: null,
    updatedAt: null
  }
};

function resolveSkeletonType(characterType, species) {
  if (characterType === "animal") {
    if (species === "sambarDeer") return "deer";
    if (species === "rabbit") return "rabbit";
    if (species === "dog") return "dog";
    if (species === "cat") return "cat";
    return "quadruped";
  }
  return "humanoid";
}

function migrateCharacterData(oldData) {
  const base = JSON.parse(JSON.stringify(DEFAULT_CHARACTER_V3));
  if (!oldData || typeof oldData !== "object") {
    return base;
  }

  const preservedLegacyFields = {};
  const knownTopKeys = new Set([
    "version", "identity", "appearance", "body",
    "expression", "animation", "equipment", "camera", "metadata"
  ]);
  Object.keys(oldData).forEach(k => {
    if (!knownTopKeys.has(k)) {
      preservedLegacyFields[k] = oldData[k];
    }
  });

  const srcApp = oldData.appearance && typeof oldData.appearance === "object" ? oldData.appearance : oldData;
  const srcBody = oldData.body && typeof oldData.body === "object" ? oldData.body : oldData;
  const srcIdentity = oldData.identity && typeof oldData.identity === "object" ? oldData.identity : {};
  const srcExpr = oldData.expression && typeof oldData.expression === "object" ? oldData.expression : {};
  const srcAnim = oldData.animation && typeof oldData.animation === "object" ? oldData.animation : {};
  const srcEquip = oldData.equipment && typeof oldData.equipment === "object" ? oldData.equipment : {};
  const srcCam = oldData.camera && typeof oldData.camera === "object" ? oldData.camera : {};
  const srcMeta = oldData.metadata && typeof oldData.metadata === "object" ? oldData.metadata : {};

  const inferredMode = srcIdentity.characterType
    || srcApp.characterMode
    || oldData.characterMode
    || (srcIdentity.gender === "female" || srcApp.gender === "female" || oldData.gender === "female" ? "female" : "male");
  const rawSpecies = srcIdentity.species || srcApp.species || oldData.species || "blackBear";
  const species = STUDIO_ANIMALS[rawSpecies] ? rawSpecies : "blackBear";
  const gender = srcIdentity.gender || srcApp.gender || oldData.gender || (inferredMode === "female" ? "female" : "male");

  const validCoats = new Set(["single", "bicolor", "tricolor"]);
  const rawCoat = srcApp.fur?.coatPattern ?? srcApp.coatPattern ?? oldData.coatPattern ?? "single";
  const coatPattern = validCoats.has(rawCoat) ? rawCoat : "single";
  const coatZone = STUDIO_COAT_ZONES[srcApp.fur?.coatZone] ? srcApp.fur.coatZone : "saddle";

  base.identity = {
    ...base.identity,
    ...srcIdentity,
    characterName: srcIdentity.characterName ?? oldData.characterName ?? "",
    species,
    characterType: inferredMode,
    gender
  };

  base.appearance = {
    ...base.appearance,
    face: { ...base.appearance.face, ...(srcApp.face || {}), shape: srcApp.face?.shape ?? srcApp.faceShape ?? oldData.faceShape ?? base.appearance.face.shape },
    eyes: {
      ...base.appearance.eyes,
      ...(srcApp.eyes || {}),
      shape: srcApp.eyes?.shape ?? srcApp.eyeShape ?? oldData.eyeShape ?? base.appearance.eyes.shape,
      color: srcApp.eyes?.color ?? srcApp.eyeColor ?? oldData.eyeColor ?? base.appearance.eyes.color
    },
    eyebrows: { ...base.appearance.eyebrows, ...(srcApp.eyebrows || {}), shape: srcApp.eyebrows?.shape ?? srcApp.browShape ?? oldData.browShape ?? base.appearance.eyebrows.shape },
    nose: { ...base.appearance.nose, ...(srcApp.nose || {}), shape: srcApp.nose?.shape ?? srcApp.noseShape ?? oldData.noseShape ?? base.appearance.nose.shape },
    mouth: { ...base.appearance.mouth, ...(srcApp.mouth || {}), shape: srcApp.mouth?.shape ?? srcApp.mouthShape ?? oldData.mouthShape ?? base.appearance.mouth.shape },
    hair: {
      ...base.appearance.hair,
      ...(srcApp.hair || {}),
      style: srcApp.hair?.style ?? srcApp.hairStyle ?? oldData.hairStyle ?? base.appearance.hair.style,
      color: srcApp.hair?.color ?? srcApp.hairColor ?? oldData.hairColor ?? base.appearance.hair.color
    },
    skin: { ...base.appearance.skin, ...(srcApp.skin || {}), color: srcApp.skin?.color ?? srcApp.skinColor ?? oldData.skinColor ?? base.appearance.skin.color },
    fur: {
      ...base.appearance.fur,
      ...(srcApp.fur || {}),
      color: srcApp.fur?.color ?? srcApp.furColor ?? oldData.furColor ?? getAnimalIllustration(species).fur,
      traitOverride: srcApp.fur?.traitOverride ?? srcApp.traitOverride ?? oldData.traitOverride ?? base.appearance.fur.traitOverride,
      coatPattern,
      coatZone
    },
    markings: { ...base.appearance.markings, ...(srcApp.markings || {}), specialMark: srcApp.markings?.specialMark ?? srcApp.specialMark ?? oldData.specialMark ?? base.appearance.markings.specialMark },
    colors: { ...(srcApp.colors || {}) },
    materials: { ...base.appearance.materials, ...(srcApp.materials || {}) },
    specialEffects: { ...base.appearance.specialEffects, ...(srcApp.specialEffects || {}) }
  };

  const height = toFiniteNumber(srcBody.humanoid?.height ?? srcBody.height ?? oldData.height, 1.0);
  const shoulderWidth = toFiniteNumber(srcBody.humanoid?.shoulderWidth ?? srcBody.shoulderWidth ?? oldData.shoulderWidth, 1.0);
  const armLength = toFiniteNumber(srcBody.humanoid?.armLength ?? srcBody.armLength ?? oldData.armLength, 1.0);
  const legLength = toFiniteNumber(srcBody.humanoid?.legLength ?? srcBody.legLength ?? oldData.legLength, 1.0);
  const muscleLevel = toFiniteNumber(srcBody.humanoid?.muscleLevel ?? srcBody.muscleLevel ?? oldData.muscleLevel, 20);
  const animalScale = toFiniteNumber(srcBody.animal?.scale ?? srcBody.proportions?.headScale, 1.0);

  base.body = {
    skeletonType: resolveSkeletonType(inferredMode, species),
    humanoid: {
      ...base.body.humanoid,
      ...(srcBody.humanoid || {}),
      height,
      shoulderWidth,
      armLength,
      legLength,
      muscleLevel
    },
    animal: {
      ...base.body.animal,
      ...(srcBody.animal || {}),
      scale: animalScale
    },
    proportions: {
      headScale: animalScale,
      bodyThickness: animalScale
    }
  };

  base.expression = {
    ...base.expression,
    ...srcExpr,
    eyes: { ...(srcExpr.eyes || {}) },
    eyebrows: { ...(srcExpr.eyebrows || {}) },
    mouth: { ...(srcExpr.mouth || {}) },
    customSettings: { ...(srcExpr.customSettings || {}) },
    current: srcExpr.current || base.expression.current
  };

  const rawPose = srcAnim.current ?? srcBody.pose ?? oldData.pose ?? "stand";
  const validAnimalPoses = new Set(["stand", "crouch", "jump"]);
  const poseVal = inferredMode === "animal" && !validAnimalPoses.has(rawPose) ? "stand" : rawPose;

  base.animation = {
    ...base.animation,
    ...srcAnim,
    pose: { ...(srcAnim.pose || {}) },
    movement: { ...(srcAnim.movement || {}) },
    customSettings: { ...(srcAnim.customSettings || {}) },
    current: poseVal
  };

  base.equipment = {
    ...base.equipment,
    ...srcEquip,
    slots: Array.isArray(srcEquip.slots) ? srcEquip.slots : [],
    appearanceOverrides: { ...(srcEquip.appearanceOverrides || {}) }
  };

  const viewVal = inferredMode === "animal" ? "front" : (srcCam.view ?? srcApp.viewAngle ?? oldData.viewAngle ?? "front");
  base.camera = {
    ...base.camera,
    ...srcCam,
    view: viewVal,
    zoom: srcCam.zoom || (inferredMode === "animal" ? "full" : "bust")
  };

  const nowIso = new Date().toISOString();
  base.metadata = {
    ...base.metadata,
    ...srcMeta,
    createdAt: srcMeta.createdAt || nowIso,
    updatedAt: srcMeta.updatedAt || nowIso
  };

  base._legacyExtras = preservedLegacyFields;
  return base;
}

function serializeCharacterV3(state, fullState) {
  const nowIso = new Date().toISOString();
  const hasLiveSlots = Array.isArray(fullState?.equipmentSlots);
  const activeSlots = hasLiveSlots
    ? fullState.equipmentSlots
        .filter(s => s && s.items)
        .map(s => ({ slot: s.slot_type, itemId: s.items.id, name: s.items.name }))
    : (Array.isArray(state.equipment?.slots) ? state.equipment.slots : []);

  const charType = state.identity.characterType;
  const sp = state.identity.species;
  const extras = state._legacyExtras && typeof state._legacyExtras === "object" ? state._legacyExtras : {};

  return {
    ...extras,
    version: 3,
    identity: {
      ...state.identity,
      gender: charType === "female" ? "female" : "male"
    },
    appearance: {
      ...state.appearance,
      face: { ...state.appearance.face },
      eyes: { ...state.appearance.eyes },
      eyebrows: { ...state.appearance.eyebrows },
      nose: { ...state.appearance.nose },
      mouth: { ...state.appearance.mouth },
      hair: { ...state.appearance.hair },
      skin: { ...state.appearance.skin },
      fur: { ...state.appearance.fur },
      markings: { ...state.appearance.markings },
      colors: { ...state.appearance.colors },
      materials: { ...state.appearance.materials },
      specialEffects: { ...state.appearance.specialEffects }
    },
    body: {
      ...state.body,
      skeletonType: resolveSkeletonType(charType, sp),
      humanoid: { ...state.body.humanoid },
      animal: { ...state.body.animal },
      proportions: {
        headScale: state.body.animal.scale,
        bodyThickness: state.body.animal.scale
      }
    },
    expression: {
      ...state.expression,
      eyes: { ...state.expression.eyes },
      eyebrows: { ...state.expression.eyebrows },
      mouth: { ...state.expression.mouth },
      customSettings: { ...state.expression.customSettings }
    },
    animation: {
      ...state.animation,
      pose: { ...state.animation.pose },
      movement: { ...state.animation.movement },
      customSettings: { ...state.animation.customSettings }
    },
    equipment: {
      ...state.equipment,
      slots: activeSlots,
      appearanceOverrides: { ...state.equipment.appearanceOverrides }
    },
    camera: { ...state.camera },
    metadata: {
      ...state.metadata,
      createdAt: state.metadata.createdAt || nowIso,
      updatedAt: nowIso
    }
  };
}

const EYE_CONFIGS = {
  round:  { rx: 7.5, ry: 6.4, irisR: 4.8, lidL: "M -8 -1 Q 0 -7.5 8 -1", lidR: "M -8 -1 Q 0 -7.5 8 -1" },
  almond: { rx: 8.2, ry: 5.0, irisR: 4.2, lidL: "M -8.5 0 Q 0 -6 8.5 0.5", lidR: "M -8.5 0.5 Q 0 -6 8.5 0" },
  sharp:  { rx: 8.4, ry: 4.4, irisR: 3.9, lidL: "M -8.5 -2 Q 0 -5 8.5 1.5", lidR: "M -8.5 1.5 Q 0 -5 8.5 -2" },
  droopy: { rx: 7.8, ry: 5.6, irisR: 4.4, lidL: "M -8 1 Q 0 -6 8 -2", lidR: "M -8 -2 Q 0 -6 8 1" },
  narrow: { rx: 8.0, ry: 3.6, irisR: 3.4, lidL: "M -8.5 0 Q 0 -3.5 8.5 0", lidR: "M -8.5 0 Q 0 -3.5 8.5 0" }
};

const BROW_CONFIGS = {
  natural:  { l: "M 95 79 Q 103 76 111 79", r: "M 129 79 Q 137 76 145 79", w: 2.3 },
  straight: { l: "M 95 78 L 111 78",       r: "M 129 78 L 145 78",       w: 2.5 },
  arched:   { l: "M 95 80 Q 103 74 111 76", r: "M 129 76 Q 137 74 145 80", w: 2.3 },
  gentle:   { l: "M 95 76 Q 103 77 111 80", r: "M 129 80 Q 137 77 145 76", w: 2.2 },
  thick:    { l: "M 94 79 Q 103 76 112 79", r: "M 128 79 Q 137 76 146 79", w: 3.6 }
};

const NOSE_PATHS = {
  small:    "M 120 92 L 118 101 L 122 101",
  straight: "M 120 88 L 119 102 L 123 102",
  button:   "M 117 100 Q 120 103 123 100",
  minimal:  "M 119 100 L 121 100"
};

const MOUTH_CONFIGS = {
  smile: { d: "M 112 112 Q 120 117 128 112", fill: "none" },
  grin:  { d: "M 111 111 Q 120 120 129 111 Z", fill: "#FFFFFF" },
  calm:  { d: "M 113 114 L 127 114", fill: "none" },
  cat:   { d: "M 111 113 Q 115.5 117 120 112 Q 124.5 117 129 113", fill: "none" },
  pout:  { d: "M 115 114 Q 120 112 125 114 Q 120 117 115 114", fill: "#D47A6A" }
};

const HAIR_MAP = {
  shortCrop:    { front: "hf_shortCrop",    back: null },
  sidePart:     { front: "hf_sidePart",     back: null },
  spiky:        { front: "hf_spiky",        back: null },
  commaBangs:   { front: "hf_commaBangs",   back: null },
  centerPart:   { front: "hf_centerPart",   back: null },
  curlyFluff:   { front: "hf_curlyFluff",   back: null },
  bowlCut:      { front: "hf_bowlCut",      back: null },
  buzzCut:      { front: "hf_buzzCut",      back: null },
  wolfCut:      { front: "hf_wolfCut",      back: "hb_wolfCut" },
  bobCut:       { front: "hf_bobCut",       back: "hb_bobCut" },
  himeCut:      { front: "hf_himeCut",      back: "hb_himeCut" },
  longStraight: { front: "hf_longStraight", back: "hb_longStraight" },
  longWavy:     { front: "hf_longWavy",     back: "hb_longWavy" },
  highPonytail: { front: "hf_highPonytail", back: "hb_highPonytail" },
  lowPonytail:  { front: "hf_softBangs",    back: "hb_lowPonytail" },
  twintails:    { front: "hf_airyBangs",    back: "hb_twintails" },
  stubbleBald:  { front: "hf_stubbleBald",  back: null },
  fullBald:     { front: "hf_fullBald",     back: null }
};

const POSE_CONFIGS = {
  stand:  { label: "自然站立", bodyY: 0,   spine: 0,  headTilt: 0,  shL: 4,   elL: -6,  shR: -4,   elR: 6,   hipL: 0,   kneeL: 0,  hipR: 0,   kneeR: 0,  handType: "normal", shadowRx: 58, shadowOp: 1.0 },
  stride: { label: "邁步走動", bodyY: -2,  spine: 3,  headTilt: 0,  shL: -22, elL: -18, shR: 24,   elR: -24, hipL: 18,  kneeL: -16,hipR: -20, kneeR: 22, handType: "normal", shadowRx: 62, shadowOp: 0.95 },
  crouch: { label: "蹲下觀察", bodyY: 12,  spine: 4,  headTilt: -2, shL: 20,  elL: -32, shR: -20,  elR: 32,  hipL: -20, kneeL: 38, hipR: -20, kneeR: 38, handType: "normal", shadowRx: 62, shadowOp: 1.08 },
  jump:   { label: "輕快跳躍", bodyY: -14, spine: 0,  headTilt: -2, shL: 148, elL: 16,  shR: -148, elR: -16, hipL: -12, kneeL: 22, hipR: 12,  kneeR: -22,handType: "normal", shadowRx: 42, shadowOp: 0.7 },
  wave:   { label: "親切揮手", bodyY: 0,   spine: -2, headTilt: -5, shL: 8,   elL: -10, shR: -115, elR: -32, hipL: 0,   kneeL: 0,  hipR: 0,   kneeR: 0,  handType: "normal", shadowRx: 56, shadowOp: 1.0 }
};

let currentUser = null;
let currentTraveler = null;
let currentFullState = null;
let currentCam = "bust";
let svgRafId = null;
let currentAnimalMotion = "idle";
let studioState = migrateCharacterData(null);

let currentAnimalMotion = "idle";
let isAnimalMotionPaused = false;

function setAnimalMotion(mode) {
  const rig = getEl("pureAnimalRigGroup");
  const controls = getEl("animalMotionControls");

  if (mode === "paused") {
    // 只加上暫停狀態，保留原本的 idle / walk / run class，畫面才會定格在當下姿勢
    isAnimalMotionPaused = true;
    if (rig) rig.classList.add("animal-motion-paused");
  } else {
    // 切換到 idle / walk / run 時，更新動作 class 並解除暫停
    const allowed = ["idle", "walk", "run"];
    currentAnimalMotion = allowed.includes(mode) ? mode : "idle";
    isAnimalMotionPaused = false;
    if (rig) {
      rig.classList.remove("animal-motion-idle", "animal-motion-walk", "animal-motion-run", "animal-motion-paused");
      rig.classList.add(`animal-motion-${currentAnimalMotion}`);
    }
  }

  if (controls) {
    controls.querySelectorAll("[data-animal-motion]").forEach(btn => {
      const m = btn.dataset.animalMotion;
      const active = isAnimalMotionPaused ? m === "paused" : m === currentAnimalMotion;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
}

function showStatus(text, type) {
  const el = getEl("statusMsg");
  if (!el) return;
  el.textContent = text;
  el.className = `status-msg show ${type}`;
  clearTimeout(showStatus._timer);
  showStatus._timer = setTimeout(() => {
    el.classList.remove("show");
  }, 3500);
}

function setCameraMode(mode) {
  currentCam = mode === "full" ? "full" : "bust";
  studioState.camera.zoom = currentCam;
  const cfg = CAMERA_VIEWS[currentCam];
  const svgEl = getEl("avatarSvg");
  const btnEl = getEl("camToggleBtn");
  if (svgEl) svgEl.setAttribute("viewBox", cfg.viewBox);
  if (btnEl) btnEl.textContent = cfg.btnLabel;
}

function activateStudioPane(paneId, camMode) {
  if (!paneId) return;
  const targetPane = getEl(paneId);
  if (!targetPane) return;

  const isAnimalMode = studioState.identity.characterType === "animal";
  const tabGroup = isAnimalMode ? getEl("animalStudioTabs") : getEl("humanStudioTabs");
  if (tabGroup) {
    tabGroup.querySelectorAll(".studio-tab-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.pane === paneId);
    });
  }

  document.querySelectorAll(".studio-pane").forEach(p => {
    p.classList.toggle("active", p.id === paneId);
  });

  if (camMode) {
    setCameraMode(camMode);
  }
}

function updateStudioInterface(characterType) {
  const mode = characterType || "male";
  const isFullAnimal = mode === "animal";
  const isAnimalize = mode === "animalize";

  const humanTabs = getEl("humanStudioTabs");
  const animalTabs = getEl("animalStudioTabs");
  const turnBar = getEl("turnaroundBar");

  if (humanTabs) humanTabs.style.display = isFullAnimal ? "none" : "flex";
  if (animalTabs) animalTabs.style.display = isFullAnimal ? "flex" : "none";
  if (turnBar) turnBar.style.display = isFullAnimal ? "none" : "inline-flex";

  const animizeBlock = getEl("animalizeSpeciesBlock");
  if (animizeBlock) animizeBlock.style.display = isAnimalize ? "flex" : "none";

  const catDogBlock = getEl("catDogColorPatternBlock");
  const sp = studioState.identity.species;
  if (catDogBlock) {
    catDogBlock.style.display = (isFullAnimal && (sp === "cat" || sp === "dog")) ? "flex" : "none";
  }

  if (isFullAnimal) {
    studioState.camera.view = "front";
    activateStudioPane("paneAnimalCard", "full");
  } else {
    const activeBtn = humanTabs ? humanTabs.querySelector(".studio-tab-btn.active") : null;
    const targetId = activeBtn ? activeBtn.dataset.pane : "paneFace";
    activateStudioPane(targetId, currentCam === "full" && targetId !== "paneBody" ? "bust" : null);
  }

  const ill = getAnimalIllustration(studioState.identity.species);
  const noteEl = getEl("animalCardNote");
  if (noteEl) noteEl.textContent = `目前顯示：${ill.label} — ${ill.note}`;
}

function buildDynamicFacePath(faceType, chubbyBonus, angle) {
  const sideShift = (angle === "threeQuarter" || angle === "side") ? 4 : 0;
  const cheekW = chubbyBonus * 7;

  if (faceType === "round") {
    return `M ${79 - cheekW * 0.5} 86 C ${79 - cheekW * 0.5} 54 98 48 ${120 + sideShift * 0.5} 48 C 142 48 ${161 + cheekW} 54 ${161 + cheekW} 86 C ${161 + cheekW} 114 144 127 ${120 + sideShift} 127 C 96 127 ${79 - cheekW * 0.5} 114 ${79 - cheekW * 0.5} 86 Z`;
  }
  if (faceType === "pointed") {
    return `M ${83 - cheekW * 0.4} 82 C ${83 - cheekW * 0.4} 54 100 48 ${120 + sideShift * 0.5} 48 C 140 48 ${157 + cheekW * 0.8} 54 ${157 + cheekW * 0.8} 82 C ${157 + cheekW * 0.8} 108 136 131 ${120 + sideShift} 132 C 104 131 ${83 - cheekW * 0.4} 108 ${83 - cheekW * 0.4} 82 Z`;
  }
  if (faceType === "square") {
    return `M ${82 - cheekW * 0.4} 82 C ${82 - cheekW * 0.4} 54 98 48 ${120 + sideShift * 0.5} 48 C 142 48 ${158 + cheekW * 0.8} 54 ${158 + cheekW * 0.8} 82 L ${155 + cheekW * 0.8} 114 C 153 124 140 128 ${120 + sideShift} 128 C 100 128 87 124 ${85 - cheekW * 0.4} 114 Z`;
  }
  if (faceType === "heart") {
    return `M ${80 - cheekW * 0.4} 80 C ${80 - cheekW * 0.4} 52 100 48 120 52 C 140 48 ${160 + cheekW * 0.8} 52 ${160 + cheekW * 0.8} 80 C ${160 + cheekW * 0.8} 108 136 129 ${120 + sideShift} 131 C 104 129 ${80 - cheekW * 0.4} 108 ${80 - cheekW * 0.4} 80 Z`;
  }
  return `M ${82 - cheekW * 0.5} 84 C ${82 - cheekW * 0.5} 54 100 48 ${120 + sideShift * 0.5} 48 C 140 48 ${158 + cheekW} 54 ${158 + cheekW} 84 C ${158 + cheekW} 112 142 128 ${120 + sideShift} 128 C 98 128 ${82 - cheekW * 0.5} 112 ${82 - cheekW * 0.5} 84 Z`;
}

function syncControlsUI() {
  const id = studioState.identity;
  const app = studioState.appearance;
  const hum = studioState.body.humanoid;

  const setChips = (selector, attr, val) => {
    document.querySelectorAll(selector).forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute(attr) === String(val));
    });
  };

  setChips("#modeChips .chip-btn", "data-mode", id.characterType);
  setChips("#animalToHumanModeChips .chip-btn", "data-mode", id.characterType);
  setChips("#speciesChips .chip-btn", "data-species", id.species);
  setChips("#animalizeSpeciesChips .chip-btn", "data-species", id.species);
  setChips("#coatPatternChips .chip-btn", "data-coat", app.fur.coatPattern || "single");
  setChips("#coatZoneChips .chip-btn", "data-zone", app.fur.coatZone || "saddle");
  setChips("#furSwatches .swatch-btn", "data-fur", app.fur.color);
  setChips("#turnaroundBar .turn-btn", "data-angle", studioState.camera.view);
  setChips("#faceShapeChips .chip-btn", "data-face", app.face.shape);
  setChips("#skinSwatches .swatch-btn", "data-skin", app.skin.color);
  setChips("#eyeShapeChips .chip-btn", "data-eyeshape", app.eyes.shape);
  setChips("#eyeColorSwatches .swatch-btn", "data-ecolor", app.eyes.color);
  setChips("#browShapeChips .chip-btn", "data-brow", app.eyebrows.shape);
  setChips("#noseShapeChips .chip-btn", "data-nose", app.nose.shape);
  setChips("#mouthShapeChips .chip-btn", "data-mouth", app.mouth.shape);
  setChips("#specialMarkChips .chip-btn", "data-mark", app.markings.specialMark);
  setChips("#hairStyleChips .chip-btn", "data-hair", app.hair.style);
  setChips("#hairSwatches .swatch-btn", "data-hcolor", app.hair.color);
  setChips("#humanPoseChips .chip-btn", "data-pose", studioState.animation.current);
  setChips("#animalPoseChips .chip-btn", "data-pose", studioState.animation.current);

  const bindRatio = (rngId, valId, rawVal) => {
    const safeVal = toFiniteNumber(rawVal, 1);
    const el = getEl(rngId);
    const valEl = getEl(valId);
    if (el) el.value = safeVal;
    if (valEl) valEl.textContent = `${Math.round(safeVal * 100)}%`;
  };

  bindRatio("rngHeight", "valHeight", hum.height);
  bindRatio("rngShoulder", "valShoulder", hum.shoulderWidth);
  bindRatio("rngArmLength", "valArmLength", hum.armLength);
  bindRatio("rngLegLength", "valLegLength", hum.legLength);

  const safeMuscle = toFiniteNumber(hum.muscleLevel, 20);
  const rngMuscle = getEl("rngMuscle");
  const valMuscle = getEl("valMuscle");
  if (rngMuscle) rngMuscle.value = safeMuscle;
  if (valMuscle) valMuscle.textContent = `${safeMuscle}%`;

  bindRatio("rngAnimalScale", "valAnimalScale", studioState.body.animal.scale);

  updateStudioInterface(id.characterType);
}

function renderAvatarSvg() {
  const id = studioState.identity;
  const app = studioState.appearance;
  const hum = studioState.body.humanoid;

  const mode = id.characterType || "male";
  const isFemale = mode === "female";
  const isAnimalize = mode === "animalize";
  const isFullAnimal = mode === "animal";

  const ill = getAnimalIllustration(id.species);
  const angle = isFullAnimal ? "front" : (studioState.camera.view || "front");
  const isBack = angle === "back";
  const is3Q = angle === "threeQuarter" || angle === "side";
  const poseKey = studioState.animation.current || "stand";
  const poseCfg = POSE_CONFIGS[poseKey] || POSE_CONFIGS.stand;

  const modeBadge = getEl("stageModeLabel");
  const poseBadge = getEl("stagePoseLabel");
  if (modeBadge) {
    modeBadge.textContent = (isAnimalize || isFullAnimal)
      ? `${MODE_LABELS[mode]} · ${ill.label}`
      : MODE_LABELS[mode];
  }
  if (poseBadge) {
    poseBadge.textContent = `動作：${poseCfg.label}`;
  }

  const humanoidGroup = getEl("humanoidRigGroup");
  const pureAnimalGroup = getEl("pureAnimalRigGroup");
  if (humanoidGroup) humanoidGroup.style.display = isFullAnimal ? "none" : "block";
  if (pureAnimalGroup) pureAnimalGroup.style.display = isFullAnimal ? "block" : "none";

  const hScale = toFiniteNumber(hum.height, 1);
  const fullBodyRig = getEl("fullBodyRig");
  const bodyPoseVerticalRig = getEl("bodyPoseVerticalRig");
  if (fullBodyRig) {
    fullBodyRig.setAttribute("transform", `translate(120, 310) scale(1, ${hScale}) translate(-120, -310)`);
  }
  if (bodyPoseVerticalRig) {
    bodyPoseVerticalRig.setAttribute("transform", `translate(0, ${poseCfg.bodyY})`);
  }

  const groundShadow = getEl("groundShadow");
  if (groundShadow) {
    groundShadow.setAttribute("rx", poseCfg.shadowRx);
    groundShadow.setAttribute("opacity", poseCfg.shadowOp);
  }

  if (isFullAnimal) {
    const aScale = toFiniteNumber(studioState.body.animal.scale, 1.0);
    const poseMod = STUDIO_POSE_MODS[poseKey] || STUDIO_POSE_MODS.stand;

    if (pureAnimalGroup) {
      pureAnimalGroup.setAttribute("transform", poseMod.rigTransform(120, 226, (aScale * 1.28).toFixed(3)));
    }

    const setGroupTransform = (elId, tf) => {
      const el = getEl(elId);
      if (!el) return;
      if (tf) el.setAttribute("transform", tf);
      else el.removeAttribute("transform");
    };

    setGroupTransform("animalBodyLayer", poseMod.bodyTransform);
    setGroupTransform("animalHeadLayer", poseMod.headTransform);
    setGroupTransform("animTailPath", poseMod.tailTransform);
    setGroupTransform("animFrontLegRigF", poseMod.legFTransform);
    setGroupTransform("animFrontLegRigH", poseMod.legFTransform);
    setGroupTransform("animBackLegRigF", poseMod.legHTransform);
    setGroupTransform("animBackLegRigH", poseMod.legHTransform);

    const furCol = app.fur.color || ill.fur;
    const setD = (idName, dVal) => {
      const el = getEl(idName);
      if (el) el.setAttribute("d", dVal || "");
    };
    const setFill = (idName, colVal) => {
      const el = getEl(idName);
      if (el) el.setAttribute("fill", colVal);
    };

    setD("animBackLegF", ill.backLegF);
    setFill("animBackLegF", furCol);
    setD("animBackLegFShade", ill.backLegF);
    setD("animToeBackF", ill.toeBackF);

    setD("animBackLegH", ill.backLegH);
    setFill("animBackLegH", furCol);
    setD("animBackLegHGrad", ill.backLegH);
    setD("animToeBackH", ill.toeBackH);

    setD("animFrontLegF", ill.frontLegF);
    setFill("animFrontLegF", furCol);
    setD("animFrontLegFShade", ill.frontLegF);
    setD("animToeFrontF", ill.toeFrontF);

    setD("animFrontLegH", ill.frontLegH);
    setFill("animFrontLegH", furCol);
    setD("animFrontLegHGrad", ill.frontLegH);
    setD("animToeFrontH", ill.toeFrontH);

    setD("animTailPath", ill.tailPath);
    setFill("animTailPath", furCol);
    setD("animTailGrad", ill.tailPath);

    const antlersEl = getEl("animAntlersPath");
    if (antlersEl) {
      antlersEl.style.display = ill.hasAntlers ? "block" : "none";
      antlersEl.setAttribute("d", ill.antlersPath || "");
    }

    setD("animBodyPath", ill.bodyPath);
    setFill("animBodyPath", furCol);
    setD("animBodyGrad", ill.bodyPath);
    setD("animBellyPatch", ill.bellyPath);
    setFill("animBellyPatch", ill.belly);
    setD("animFurStrokes", ill.furStrokes);

    const coatMode = (id.species === "cat" || id.species === "dog") ? (app.fur.coatPattern || "single") : "single";
    const zoneCfg = STUDIO_COAT_ZONES[app.fur.coatZone] || STUDIO_COAT_ZONES.saddle;
    const twoToneEl = getEl("animTwoToneOverlay");
    const threeToneEl = getEl("animThreeToneOverlay");
    const sockBackF = getEl("animSockBackF");
    const sockBackH = getEl("animSockBackH");
    const sockFrontF = getEl("animSockFrontF");
    const sockFrontH = getEl("animSockFrontH");

    const showSocks = (coatMode === "bicolor" || coatMode === "tricolor") && app.fur.coatZone === "chestBelly";
    [sockBackF, sockBackH, sockFrontF, sockFrontH].forEach(sEl => {
      if (sEl) sEl.style.display = showSocks ? "block" : "none";
    });
    if (showSocks) {
      setD("animSockBackF", zoneCfg.sockH);
      setD("animSockBackH", zoneCfg.sockH);
      setD("animSockFrontF", zoneCfg.sockF);
      setD("animSockFrontH", zoneCfg.sockF);
    }

    if (twoToneEl) {
      const showTwo = coatMode === "bicolor" || coatMode === "tricolor";
      twoToneEl.style.display = showTwo ? "block" : "none";
      twoToneEl.setAttribute("d", zoneCfg.twoD);
      twoToneEl.setAttribute("fill", "#FFF8F0");
    }
    if (threeToneEl) {
      const showThree = coatMode === "tricolor";
      threeToneEl.style.display = showThree ? "block" : "none";
      threeToneEl.setAttribute("d", zoneCfg.threeD);
      threeToneEl.setAttribute("fill", "#2B2827");
    }

    const chestVEl = getEl("animChestVBadge");
    if (chestVEl) {
      chestVEl.style.display = ill.hasChestV ? "block" : "none";
      chestVEl.setAttribute("d", ill.chestVPath || "");
    }

    const spotsEl = getEl("animSpotsOverlay");
    if (spotsEl) {
      spotsEl.style.display = ill.hasSpots ? "block" : "none";
      spotsEl.setAttribute("d", ill.spotsPath || "");
    }

    setD("animEarBackPath", ill.earBackPath);
    setD("animEarFrontPath", ill.earFrontPath);
    setFill("animEarFrontPath", furCol);
    setD("animEarInnerPath", ill.earInnerPath);
    const earInnerEl = getEl("animEarInnerPath");
    if (earInnerEl && ill.earInner) {
      earInnerEl.setAttribute("fill", ill.earInner);
    }

    setD("animHeadPath", ill.headPath);
    setFill("animHeadPath", furCol);
    setD("animHeadGrad", ill.headPath);

    const whiskersEl = getEl("animCatWhiskers");
    if (whiskersEl) {
      whiskersEl.style.display = ill.hasWhiskers ? "block" : "none";
    }

    const muzzleEl = getEl("animMuzzleOval");
    const bearSmileEl = getEl("animBearSmile");
    const noseEl = getEl("animNoseDot");
    const noseShineEl = getEl("animNoseShine");
    const eyeUnit = getEl("animEyeUnit");
    const eyeUnitRight = getEl("animEyeUnitRight");
    const zzzEl = getEl("animRestZzzGroup");

    if (muzzleEl) {
      muzzleEl.style.display = "block";
      muzzleEl.setAttribute("cx", ill.muzzlePos.x);
      muzzleEl.setAttribute("cy", ill.muzzlePos.y);
      muzzleEl.setAttribute("fill", ill.muzzle);
    }
    if (bearSmileEl) {
      bearSmileEl.style.display = ill.hasBearSmile ? "block" : "none";
      bearSmileEl.setAttribute("d", ill.bearSmilePath || "");
    }
    if (noseEl) {
      noseEl.style.display = "block";
      noseEl.setAttribute("cx", ill.nosePos.x);
      noseEl.setAttribute("cy", ill.nosePos.y);
    }
    if (noseShineEl) {
      noseShineEl.style.display = "block";
      noseShineEl.setAttribute("cx", ill.nosePos.x - 0.8);
      noseShineEl.setAttribute("cy", ill.nosePos.y - 0.8);
    }
    if (eyeUnit) {
      eyeUnit.style.display = "block";
      eyeUnit.setAttribute("transform", `translate(${ill.eyePos.x}, ${ill.eyePos.y})`);
    }
    if (eyeUnitRight) {
      const showRight = Boolean(ill.hasTwoEyes && ill.eyeRightPos);
      eyeUnitRight.style.display = showRight ? "block" : "none";
      if (showRight) {
        eyeUnitRight.setAttribute("transform", `translate(${ill.eyeRightPos.x}, ${ill.eyeRightPos.y})`);
      }
    }

    document.querySelectorAll("#pureAnimalRigGroup .eye-open-part").forEach(el => {
      el.style.display = poseMod.closedEyes ? "none" : "inline";
    });
    document.querySelectorAll("#pureAnimalRigGroup .eye-closed-part").forEach(el => {
      el.style.display = poseMod.closedEyes ? "inline" : "none";
    });
    if (zzzEl) {
      zzzEl.style.display = poseMod.showZzz ? "block" : "none";
      zzzEl.setAttribute("transform", `translate(${ill.eyePos.x + 14}, ${ill.eyePos.y - 16})`);
    }
  } else {
    const bellyFactor = 0;
    const slimFactor = 0;

    const outfitMale = getEl("outfitMale");
    const outfitFemale = getEl("outfitFemale");
    const maleCollar = getEl("maleCollar");
    const femaleCollar = getEl("femaleCollar");
    if (outfitMale) outfitMale.style.display = !isFemale ? "block" : "none";
    if (outfitFemale) outfitFemale.style.display = isFemale ? "block" : "none";
    if (maleCollar) maleCollar.style.display = isBack ? "none" : "block";
    if (femaleCollar) femaleCollar.style.display = isBack ? "none" : "block";

    const animFaceOverlay = getEl("animalizeFaceOverlay");
    const animFaceTex = getEl("animalizeFaceTexLayer");
    if (animFaceOverlay) {
      animFaceOverlay.style.display = isAnimalize ? "block" : "none";
      animFaceOverlay.setAttribute("fill", app.fur.color);
    }
    if (animFaceTex) {
      animFaceTex.style.display = isAnimalize ? "block" : "none";
    }

    const animEarRig = getEl("animalizeEarRig");
    const animMuzzle = getEl("animalizeMuzzleGroup");
    const animTailLayer = getEl("animalizeTailLayer");
    const nosePath = getEl("nosePath");
    if (animEarRig) animEarRig.style.display = isAnimalize ? "block" : "none";
    if (animMuzzle) animMuzzle.style.display = isAnimalize ? "block" : "none";
    if (animTailLayer) animTailLayer.style.display = isAnimalize ? "block" : "none";
    if (nosePath) nosePath.style.display = isAnimalize ? "none" : "block";

    if (isAnimalize) {
      const earCircleL = getEl("animEarCircleL");
      const earCircleR = getEl("animEarCircleR");
      const muzzlePatch = getEl("muzzlePatch");
      if (earCircleL) earCircleL.setAttribute("fill", app.fur.color);
      if (earCircleR) earCircleR.setAttribute("fill", app.fur.color);
      if (muzzlePatch) muzzlePatch.setAttribute("fill", ill.muzzle);

      document.querySelectorAll("#animalizeTailLayer > *").forEach(el => { el.style.display = "none"; });
      const tailStub = getEl("tailStub");
      if (tailStub) {
        tailStub.style.display = "block";
        tailStub.setAttribute("fill", app.fur.color);
      }
      const tailFlipX = isBack ? -1 : 1;
      const tailOffsetX = isBack ? 120 : (is3Q ? 106 : 120);
      if (animTailLayer) {
        animTailLayer.setAttribute("transform", `translate(${tailOffsetX}, 224) scale(${tailFlipX}, 1)`);
      }
    }

    const legScaleY = toFiniteNumber(hum.legLength, 1);
    const legsRig = getEl("legsRig");
    if (legsRig) {
      legsRig.setAttribute("transform", `translate(120, 240) scale(1, ${legScaleY}) translate(-120, -240)`);
    }

    const legLeftHip = getEl("legLeftHip");
    const legRightHip = getEl("legRightHip");
    const legLeftKnee = getEl("legLeftKnee");
    const legRightKnee = getEl("legRightKnee");
    const leftDepthShade = getEl("legLeftDepthShade");
    const rightDepthShade = getEl("legRightDepthShade");

    const leftX = is3Q ? 109 : 105;
    const rightX = is3Q ? 132 : 135;
    const hipLRot = is3Q && poseKey === "stand" ? 6 : poseCfg.hipL;
    const kneeLRot = is3Q && poseKey === "stand" ? -6 : poseCfg.kneeL;
    const hipRRot = is3Q && poseKey === "stand" ? -5 : poseCfg.hipR;
    const kneeRRot = is3Q && poseKey === "stand" ? 5 : poseCfg.kneeR;

    if (legLeftHip) legLeftHip.setAttribute("transform", `translate(${leftX}, 238) rotate(${hipLRot})`);
    if (legLeftKnee) legLeftKnee.setAttribute("transform", `translate(0, 32) rotate(${kneeLRot})`);
    if (legRightHip) legRightHip.setAttribute("transform", `translate(${rightX}, 238) rotate(${hipRRot})`);
    if (legRightKnee) legRightKnee.setAttribute("transform", `translate(0, 32) rotate(${kneeRRot})`);

    if (leftDepthShade) leftDepthShade.style.display = (poseKey === "stride" || poseKey === "crouch") ? "block" : "none";
    if (rightDepthShade) rightDepthShade.style.display = is3Q ? "block" : "none";

    const spineRot = isBack ? -poseCfg.spine : poseCfg.spine;
    const upperBodySpineRig = getEl("upperBodySpineRig");
    if (upperBodySpineRig) {
      upperBodySpineRig.setAttribute("transform", `translate(120, 240) rotate(${spineRot}) translate(-120, -240)`);
    }

    const shoulderW = toFiniteNumber(hum.shoulderWidth, 1);
    const muscle = toFiniteNumber(hum.muscleLevel, 20);
    const muscleRatio = muscle / 100;

    const angleWidthScale = is3Q ? 0.88 : 1.0;
    const chestHalfW = (32 + muscleRatio * 4) * shoulderW * angleWidthScale;
    const waistHalfW = (33 - slimFactor * 4 + bellyFactor * 10) * angleWidthScale;
    const frontBulgeRight = is3Q ? bellyFactor * 18 : bellyFactor * 9;
    const backBulgeLeft = is3Q ? bellyFactor * 4 : bellyFactor * 9;

    const cLeft = (120 - chestHalfW).toFixed(1);
    const cRight = (120 + chestHalfW).toFixed(1);
    const bLeft = (120 - waistHalfW - backBulgeLeft).toFixed(1);
    const bRight = (120 + waistHalfW + frontBulgeRight).toFixed(1);
    const bellyPeakY = 206;
    const beltCurveY = 232 + bellyFactor * 7;

    const maleTorsoD = `M ${cLeft} 156 C ${cLeft} 146 ${120 - chestHalfW * 0.65} 142 120 142 C ${120 + chestHalfW * 0.65} 142 ${cRight} 146 ${cRight} 156 C ${Number(cRight) + 2} 178 ${bRight} ${bellyPeakY - 12} ${bRight} ${bellyPeakY} C ${bRight} ${bellyPeakY + 16} ${120 + waistHalfW + frontBulgeRight * 0.6} 234 ${120 + waistHalfW + frontBulgeRight * 0.5} 242 H ${120 - waistHalfW - backBulgeLeft * 0.5} C ${120 - waistHalfW - backBulgeLeft * 0.6} 234 ${bLeft} ${bellyPeakY + 16} ${bLeft} ${bellyPeakY} C ${bLeft} ${bellyPeakY - 12} ${Number(cLeft) - 2} 178 ${cLeft} 156 Z`;
    const maleTorsoPath = getEl("maleTorsoPath");
    const maleLightOverlay = getEl("maleLightOverlay");
    const armpitAoLeftMale = getEl("armpitAoLeftMale");
    const armpitAoRightMale = getEl("armpitAoRightMale");
    const maleBeltPath = getEl("maleBeltPath");
    if (maleTorsoPath) maleTorsoPath.setAttribute("d", maleTorsoD);
    if (maleLightOverlay) maleLightOverlay.setAttribute("d", maleTorsoD);
    if (armpitAoLeftMale) armpitAoLeftMale.setAttribute("cx", (Number(cLeft) + 2).toFixed(1));
    if (armpitAoRightMale) armpitAoRightMale.setAttribute("cx", (Number(cRight) - 2).toFixed(1));
    if (maleBeltPath) {
      maleBeltPath.setAttribute(
        "d",
        `M ${120 - waistHalfW - backBulgeLeft * 0.55} 231 Q ${120 + (frontBulgeRight - backBulgeLeft) * 0.5} ${beltCurveY} ${120 + waistHalfW + frontBulgeRight * 0.55} 231 L ${120 + waistHalfW + frontBulgeRight * 0.5} 240 Q ${120 + (frontBulgeRight - backBulgeLeft) * 0.5} ${beltCurveY + 9} ${120 - waistHalfW - backBulgeLeft * 0.5} 240 Z`
      );
    }

    const fChestW = chestHalfW * 0.92;
    const fLeft = (120 - fChestW).toFixed(1);
    const fRight = (120 + fChestW).toFixed(1);
    const fBellyRight = (120 + fChestW + frontBulgeRight * 0.95).toFixed(1);
    const fBellyLeft = (120 - fChestW - backBulgeLeft * 0.95).toFixed(1);

    const femaleTopD = `M ${fLeft} 156 C ${fLeft} 146 ${120 - fChestW * 0.65} 142 120 142 C ${120 + fChestW * 0.65} 142 ${fRight} 146 ${fRight} 156 C ${Number(fRight) + 2} 176 ${fBellyRight} 194 ${fBellyRight} 214 H ${fBellyLeft} C ${fBellyLeft} 194 ${Number(fLeft) - 2} 176 ${fLeft} 156 Z`;
    const femaleTopPath = getEl("femaleTopPath");
    const femaleLightOverlay = getEl("femaleLightOverlay");
    const armpitAoLeftFemale = getEl("armpitAoLeftFemale");
    const armpitAoRightFemale = getEl("armpitAoRightFemale");
    const femaleSkirtPath = getEl("femaleSkirtPath");
    if (femaleTopPath) femaleTopPath.setAttribute("d", femaleTopD);
    if (femaleLightOverlay) femaleLightOverlay.setAttribute("d", femaleTopD);
    if (armpitAoLeftFemale) armpitAoLeftFemale.setAttribute("cx", (Number(fLeft) + 2).toFixed(1));
    if (armpitAoRightFemale) armpitAoRightFemale.setAttribute("cx", (Number(fRight) - 2).toFixed(1));
    if (femaleSkirtPath) {
      femaleSkirtPath.setAttribute(
        "d",
        `M ${fBellyLeft} 212 Q ${120 + (frontBulgeRight - backBulgeLeft) * 0.5} ${214 + bellyFactor * 6} ${fBellyRight} 212 L ${Number(fBellyRight) + 9} 246 Q 120 250 ${Number(fBellyLeft) - 9} 246 Z`
      );
    }

    const muscleLinesMale = getEl("muscleLinesMale");
    const muscleLinesFemale = getEl("muscleLinesFemale");
    const bicepLeft = getEl("bicepLeft");
    const bicepRight = getEl("bicepRight");
    if (muscleLinesMale) muscleLinesMale.setAttribute("opacity", isBack ? "0" : (0.12 + muscleRatio * 0.65).toFixed(2));
    if (muscleLinesFemale) muscleLinesFemale.setAttribute("opacity", isBack ? "0" : (0.06 + muscleRatio * 0.45).toFixed(2));
    if (bicepLeft) bicepLeft.setAttribute("opacity", muscleRatio > 0.35 ? (muscleRatio * 0.9).toFixed(2) : "0");
    if (bicepRight) bicepRight.setAttribute("opacity", muscleRatio > 0.35 ? (muscleRatio * 0.9).toFixed(2) : "0");

    const armLen = toFiniteNumber(hum.armLength, 1);
    const armThick = (0.92 + bellyFactor * 0.14 + muscleRatio * 0.25).toFixed(3);
    const leftShoulderX = is3Q ? 120 - chestHalfW * 0.72 : 120 - chestHalfW - 8;
    const rightShoulderX = is3Q ? 120 + chestHalfW * 0.88 : 120 + chestHalfW + 8;

    const armLeftEl = getEl("armLeftRig");
    const armRightEl = getEl("armRightRig");
    const armLeftElbow = getEl("armLeftElbow");
    const armRightElbow = getEl("armRightElbow");
    const armLeftScale = getEl("armLeftScale");
    const armRightScale = getEl("armRightScale");
    if (armLeftEl) armLeftEl.setAttribute("transform", `translate(${leftShoulderX.toFixed(1)}, 156) rotate(${poseCfg.shL})`);
    if (armRightEl) armRightEl.setAttribute("transform", `translate(${rightShoulderX.toFixed(1)}, 156) rotate(${poseCfg.shR})`);
    if (armLeftElbow) armLeftElbow.setAttribute("transform", `translate(0, 30) rotate(${poseCfg.elL})`);
    if (armRightElbow) armRightElbow.setAttribute("transform", `translate(0, 30) rotate(${poseCfg.elR})`);
    if (armLeftScale) armLeftScale.setAttribute("transform", `scale(${armThick}, ${armLen})`);
    if (armRightScale) armRightScale.setAttribute("transform", `scale(${armThick}, ${armLen})`);

    const farArmBox = getEl("farLimbContainer");
    const nearArmBox = getEl("nearArmContainer");
    if (armLeftEl && armRightEl && farArmBox && nearArmBox) {
      if (is3Q) {
        if (armRightEl.parentElement !== farArmBox) farArmBox.appendChild(armRightEl);
        if (armLeftEl.parentElement !== nearArmBox) nearArmBox.appendChild(armLeftEl);
      } else {
        if (armLeftEl.parentElement !== nearArmBox) nearArmBox.appendChild(armLeftEl);
        if (armRightEl.parentElement !== nearArmBox) nearArmBox.appendChild(armRightEl);
      }
    }

    const headRig = getEl("headRig");
    if (headRig) {
      headRig.setAttribute("transform", `translate(120, 142) rotate(${poseCfg.headTilt}) scale(1, 1) translate(-120, -142)`);
    }
    const faceD = buildDynamicFacePath(app.face.shape, bellyFactor, angle);
    const faceShapePath = getEl("faceShapePath");
    const faceKeyLightPath = getEl("faceKeyLightPath");
    if (faceShapePath) faceShapePath.setAttribute("d", faceD);
    if (faceKeyLightPath) faceKeyLightPath.setAttribute("d", faceD);
    if (!isAnimalize) {
      if (animFaceOverlay) animFaceOverlay.setAttribute("d", faceD);
      if (animFaceTex) animFaceTex.setAttribute("d", faceD);
    }

    document.querySelectorAll("#avatarSvg .skin-fill").forEach(el => el.setAttribute("fill", app.skin.color));
    document.querySelectorAll("#avatarSvg .hair-fill").forEach(el => el.setAttribute("fill", app.hair.color));
    document.querySelectorAll("#avatarSvg .hair-stroke").forEach(el => el.setAttribute("stroke", app.hair.color));
    document.querySelectorAll("#avatarSvg .eye-iris").forEach(el => el.setAttribute("fill", app.eyes.color));

    const faceShadingEl = getEl("faceShadingLayer");
    const faceFrontGroup = getEl("faceFrontGroup");
    const backHeadCover = getEl("backHeadHairCover");
    const backHairBehind = getEl("backHairBehindTorso");
    const frontHairGroup = getEl("frontHairLayers");
    const earLeft = getEl("earLeft");
    const earRight = getEl("earRight");

    document.querySelectorAll("#backHairBehindTorso > *").forEach(el => {
      el.style.display = "none";
    });
    document.querySelectorAll("#frontHairLayers > *").forEach(el => {
      el.style.display = "none";
    });

    const hairTarget = HAIR_MAP[app.hair.style] || HAIR_MAP.shortCrop;

    if (isBack) {
      if (faceShapePath) faceShapePath.style.display = "none";
      if (animFaceOverlay) animFaceOverlay.style.display = "none";
      if (animFaceTex) animFaceTex.style.display = "none";
      if (faceShadingEl) faceShadingEl.style.display = "none";
      if (faceFrontGroup) faceFrontGroup.style.display = "none";
      if (frontHairGroup) frontHairGroup.style.display = "none";
      if (backHeadCover) backHeadCover.style.display = "block";
      if (backHairBehind) backHairBehind.style.display = "block";
      if (hairTarget.back) {
        const bHair = getEl(hairTarget.back);
        if (bHair) bHair.style.display = "block";
      }
      if (earLeft) earLeft.style.display = "block";
      if (earRight) earRight.style.display = "block";
    } else {
      if (faceShapePath) faceShapePath.style.display = "block";
      if (animFaceOverlay) animFaceOverlay.style.display = isAnimalize ? "block" : "none";
      if (animFaceTex) animFaceTex.style.display = isAnimalize ? "block" : "none";
      if (faceShadingEl) faceShadingEl.style.display = "block";
      if (faceFrontGroup) {
        faceFrontGroup.style.display = "block";
        faceFrontGroup.setAttribute("transform", `translate(${is3Q ? 11 : 0}, 0)`);
      }
      if (frontHairGroup) {
        frontHairGroup.style.display = "block";
        frontHairGroup.setAttribute("transform", `translate(${is3Q ? 4 : 0}, 0)`);
      }
      if (backHeadCover) backHeadCover.style.display = "none";
      if (backHairBehind) backHairBehind.style.display = "block";
      if (hairTarget.front) {
        const fHair = getEl(hairTarget.front);
        if (fHair) fHair.style.display = "block";
      }
      if (hairTarget.back) {
        const bHair = getEl(hairTarget.back);
        if (bHair) bHair.style.display = "block";
      }
      if (earLeft) earLeft.style.display = "block";
      if (earRight) earRight.style.display = is3Q ? "none" : "block";
    }

    const eyeCfg = EYE_CONFIGS[app.eyes.shape] || EYE_CONFIGS.round;
    ["leftEye", "rightEye"].forEach((side, idx) => {
      const wEl = getEl(`${side}White`);
      const iEl = getEl(`${side}Iris`);
      const lEl = getEl(`${side}Lid`);
      if (wEl) {
        wEl.setAttribute("rx", eyeCfg.rx);
        wEl.setAttribute("ry", eyeCfg.ry);
      }
      if (iEl) iEl.setAttribute("r", eyeCfg.irisR);
      if (lEl) lEl.setAttribute("d", idx === 0 ? eyeCfg.lidL : eyeCfg.lidR);
    });

    const browCfg = BROW_CONFIGS[app.eyebrows.shape] || BROW_CONFIGS.natural;
    const browL = getEl("browLeft");
    const browR = getEl("browRight");
    if (browL) {
      browL.setAttribute("d", browCfg.l);
      browL.setAttribute("stroke-width", browCfg.w);
    }
    if (browR) {
      browR.setAttribute("d", browCfg.r);
      browR.setAttribute("stroke-width", browCfg.w);
    }

    const noseEl = getEl("nosePath");
    if (noseEl) noseEl.setAttribute("d", NOSE_PATHS[app.nose.shape] || NOSE_PATHS.small);

    const mouthCfg = MOUTH_CONFIGS[app.mouth.shape] || MOUTH_CONFIGS.smile;
    const mouthEl = getEl("mouthPath");
    if (mouthEl) {
      mouthEl.setAttribute("d", mouthCfg.d);
      mouthEl.setAttribute("fill", mouthCfg.fill);
    }

    const markIds = {
      tearMole: "markTearMole",
      mouthMole: "markMouthMole",
      freckles: "markFreckles",
      bandage: "markBandage",
      cheekScar: "markCheekScar",
      browScar: "markBrowScar"
    };
    Object.entries(markIds).forEach(([key, elId]) => {
      const mEl = getEl(elId);
      if (mEl) mEl.style.display = app.markings.specialMark === key ? "block" : "none";
    });

    const activeSlots = (currentFullState?.equipmentSlots || []).filter(s => s.items);
    const slotTypes = new Set(activeSlots.map(s => String(s.slot_type).toLowerCase()));
    const hasBackEquip = slotTypes.has("back");

    const headEquip = getEl("layerHeadEquip");
    const handEquip = getEl("layerHandEquip");
    const backEquipBehind = getEl("layerBackEquipBehind");
    const backEquipFront = getEl("layerBackEquipFront");
    const backPackRectBehind = getEl("backPackRectBehind");
    if (headEquip) headEquip.style.display = slotTypes.has("head") ? "block" : "none";
    if (handEquip) handEquip.style.display = (slotTypes.has("hand") || slotTypes.has("accessory")) ? "block" : "none";
    if (backEquipBehind) backEquipBehind.style.display = (hasBackEquip && !isBack) ? "block" : "none";
    if (backEquipFront) backEquipFront.style.display = (hasBackEquip && isBack) ? "block" : "none";
    if (backPackRectBehind) backPackRectBehind.setAttribute("x", is3Q ? "66" : "78");
  }

  const activeSlots = (currentFullState?.equipmentSlots || []).filter(s => s.items);
  const tagsBox = getEl("equippedTagsBox");
  if (tagsBox) {
    tagsBox.innerHTML = activeSlots
      .map(s => `<span class="equipped-tag-pill">✨ ${s.items.name}</span>`)
      .join("");
  }
}

function scheduleAvatarRender(immediate = false) {
  if (immediate) {
    if (svgRafId !== null) {
      cancelAnimationFrame(svgRafId);
      svgRafId = null;
    }
    renderAvatarSvg();
    return;
  }
  if (svgRafId !== null) return;
  svgRafId = requestAnimationFrame(() => {
    svgRafId = null;
    renderAvatarSvg();
  });
}

function handleCharacterModeChange(m) {
  studioState.identity.characterType = m;
  studioState.identity.gender = m === "female" ? "female" : "male";
  studioState.body.skeletonType = resolveSkeletonType(m, studioState.identity.species);
  if (m === "animal") {
    studioState.camera.view = "front";
    const ill = getAnimalIllustration(studioState.identity.species);
    studioState.appearance.fur.color = ill.fur;
    if (!["stand", "crouch", "jump"].includes(studioState.animation.current)) {
      studioState.animation.current = "stand";
    }
    setCameraMode("full");
  } else if (m === "female" && studioState.appearance.hair.style === "shortCrop") {
    studioState.appearance.hair.style = "longStraight";
  } else if (m === "male" && studioState.appearance.hair.style === "longStraight") {
    studioState.appearance.hair.style = "shortCrop";
  }
  syncControlsUI();
  scheduleAvatarRender();
}

function handleSpeciesSelect(sp) {
  const ill = getAnimalIllustration(sp);
  studioState.identity.species = sp;
  studioState.body.skeletonType = resolveSkeletonType(studioState.identity.characterType, sp);
  studioState.appearance.fur.color = ill.fur;
  if (sp !== "cat" && sp !== "dog") {
    studioState.appearance.fur.coatPattern = "single";
  }
  syncControlsUI();
  scheduleAvatarRender();
}

function bindSimpleChip(elId, attr, onSelect) {
  const container = getEl(elId);
  if (!container) return;
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(`[${attr}]`);
    if (!btn) return;
    onSelect(btn.getAttribute(attr));
    syncControlsUI();
    scheduleAvatarRender();
  });
}

function bindPoseGroup(containerId) {
  const container = getEl(containerId);
  if (!container) return;
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pose]");
    if (!btn) return;
    studioState.animation.current = btn.getAttribute("data-pose");
    syncControlsUI();
    scheduleAvatarRender();
  });
}

function bindSliderFast(rngId, valId, setter, fallback = 1, formatFn = null) {
  const rngEl = getEl(rngId);
  const valEl = getEl(valId);
  if (!rngEl) return;
  rngEl.addEventListener("input", (e) => {
    const parsed = toFiniteNumber(e.target.value, fallback);
    setter(parsed);
    if (valEl) {
      valEl.textContent = formatFn ? formatFn(parsed) : `${Math.round(parsed * 100)}%`;
    }
    scheduleAvatarRender();
  });
}

function initAvatarStudioEvents() {
  const helperBar = getEl("stageHelperBar");
  if (helperBar) {
    helperBar.addEventListener("click", (e) => {
      const bgBtn = e.target.closest("[data-bg]");
      if (!bgBtn) return;
      const bg = bgBtn.dataset.bg;
      const stageEl = getEl("avatarStage");
      if (stageEl) {
        stageEl.classList.remove("bg-white", "bg-gray", "bg-transparent");
        if (bg !== "default") stageEl.classList.add(`bg-${bg}`);
      }
      document.querySelectorAll("#stageHelperBar [data-bg]").forEach(b => {
        b.classList.toggle("active", b === bgBtn);
      });
    });
  }

  const toggleGridBtn = getEl("toggleGridBtn");
  if (toggleGridBtn) {
    toggleGridBtn.addEventListener("click", (e) => {
      const el = getEl("guideGridRect");
      if (!el) return;
      const next = el.style.display === "none";
      el.style.display = next ? "block" : "none";
      e.currentTarget.classList.toggle("active", next);
    });
  }

  const toggleCenterBtn = getEl("toggleCenterBtn");
  if (toggleCenterBtn) {
    toggleCenterBtn.addEventListener("click", (e) => {
      const el = getEl("guideCenterLine");
      if (!el) return;
      const next = el.style.display === "none";
      el.style.display = next ? "block" : "none";
      e.currentTarget.classList.toggle("active", next);
    });
  }

  const toggleRatioGuideBtn = getEl("toggleRatioGuideBtn");
  if (toggleRatioGuideBtn) {
    toggleRatioGuideBtn.addEventListener("click", (e) => {
      const el = getEl("guideRatioLines");
      if (!el) return;
      const next = el.style.display === "none";
      el.style.display = next ? "block" : "none";
      e.currentTarget.classList.toggle("active", next);
    });
  }

  const turnaroundBar = getEl("turnaroundBar");
  if (turnaroundBar) {
    turnaroundBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-angle]");
      if (!btn) return;
      studioState.camera.view = btn.dataset.angle;
      syncControlsUI();
      scheduleAvatarRender();
    });
  }

  const camToggleBtn = getEl("camToggleBtn");
  if (camToggleBtn) {
    camToggleBtn.addEventListener("click", () => {
      setCameraMode(currentCam === "bust" ? "full" : "bust");
    });
  }

  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest(".studio-tab-btn");
    if (!tabBtn) return;
    activateStudioPane(tabBtn.dataset.pane, tabBtn.dataset.cam);
  });

  const modeChips = getEl("modeChips");
  if (modeChips) {
    modeChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      handleCharacterModeChange(btn.getAttribute("data-mode"));
    });
  }

  const animalToHumanModeChips = getEl("animalToHumanModeChips");
  if (animalToHumanModeChips) {
    animalToHumanModeChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      handleCharacterModeChange(btn.getAttribute("data-mode"));
    });
  }

  const speciesChips = getEl("speciesChips");
  if (speciesChips) {
    speciesChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-species]");
      if (!btn) return;
      handleSpeciesSelect(btn.getAttribute("data-species"));
    });
  }

  const animalizeSpeciesChips = getEl("animalizeSpeciesChips");
  if (animalizeSpeciesChips) {
    animalizeSpeciesChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-species]");
      if (!btn) return;
      handleSpeciesSelect(btn.getAttribute("data-species"));
    });
  }

  bindSimpleChip("coatPatternChips", "data-coat", coat => { studioState.appearance.fur.coatPattern = coat; });
  bindSimpleChip("coatZoneChips", "data-zone", zone => { studioState.appearance.fur.coatZone = zone; });
  bindSimpleChip("furSwatches", "data-fur", fur => { studioState.appearance.fur.color = fur; });
  bindSimpleChip("faceShapeChips", "data-face", face => { studioState.appearance.face.shape = face; });
  bindSimpleChip("skinSwatches", "data-skin", skin => { studioState.appearance.skin.color = skin; });
  bindSimpleChip("eyeShapeChips", "data-eyeshape", es => { studioState.appearance.eyes.shape = es; });
  bindSimpleChip("eyeColorSwatches", "data-ecolor", ec => { studioState.appearance.eyes.color = ec; });
  bindSimpleChip("browShapeChips", "data-brow", br => { studioState.appearance.eyebrows.shape = br; });
  bindSimpleChip("noseShapeChips", "data-nose", ns => { studioState.appearance.nose.shape = ns; });
  bindSimpleChip("mouthShapeChips", "data-mouth", mt => { studioState.appearance.mouth.shape = mt; });
  bindSimpleChip("specialMarkChips", "data-mark", mk => { studioState.appearance.markings.specialMark = mk; });
  bindSimpleChip("hairStyleChips", "data-hair", hr => { studioState.appearance.hair.style = hr; });
  bindSimpleChip("hairSwatches", "data-hcolor", hc => { studioState.appearance.hair.color = hc; });

  bindPoseGroup("humanPoseChips");
  bindPoseGroup("animalPoseChips");

  const animalMotionControls = getEl("animalMotionControls");
  if (animalMotionControls) {
    animalMotionControls.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-animal-motion]");
      if (!btn) return;
      setAnimalMotion(btn.dataset.animalMotion);
    });
  }

  bindSliderFast("rngHeight", "valHeight", v => { studioState.body.humanoid.height = v; });
  bindSliderFast("rngShoulder", "valShoulder", v => { studioState.body.humanoid.shoulderWidth = v; });
  bindSliderFast("rngArmLength", "valArmLength", v => { studioState.body.humanoid.armLength = v; });
  bindSliderFast("rngLegLength", "valLegLength", v => { studioState.body.humanoid.legLength = v; });
  bindSliderFast("rngMuscle", "valMuscle", v => { studioState.body.humanoid.muscleLevel = v; }, 20, v => `${v}%`);
  bindSliderFast("rngAnimalScale", "valAnimalScale", v => {
    studioState.body.animal.scale = v;
    studioState.body.proportions.headScale = v;
    studioState.body.proportions.bodyThickness = v;
  });

  const randomLookBtn = getEl("randomLookBtn");
  if (randomLookBtn) {
    randomLookBtn.addEventListener("click", () => {
      const pick = arr => arr[Math.floor(Math.random() * arr.length)];
      const currentMode = studioState.identity.characterType || "male";

      if (currentMode === "animal") {
        const sp = pick(Object.keys(STUDIO_ANIMALS));
        const ill = getAnimalIllustration(sp);
        studioState.identity.species = sp;
        studioState.body.skeletonType = resolveSkeletonType("animal", sp);
        studioState.appearance.fur.color = ill.fur;
        if (sp === "cat" || sp === "dog") {
          studioState.appearance.fur.coatPattern = pick(["single", "bicolor", "tricolor"]);
          studioState.appearance.fur.coatZone = pick(["saddle", "chestBelly", "maskPatch"]);
        } else {
          studioState.appearance.fur.coatPattern = "single";
        }
        studioState.animation.current = pick(["stand", "crouch", "jump"]);
      } else {
        const nextMode = pick(["male", "female", "animalize"]);
        studioState.identity.characterType = nextMode;
        studioState.identity.gender = nextMode === "female" ? "female" : "male";
        studioState.body.skeletonType = "humanoid";
        studioState.appearance.face.shape = pick(["oval", "round", "pointed", "square", "heart"]);
        studioState.appearance.eyes.shape = pick(Object.keys(EYE_CONFIGS));
        studioState.appearance.eyes.color = pick(["#2C3E50", "#6E472B", "#2F6F5E", "#2B6CB0", "#B7791F", "#6B46C1", "#9B2C2C"]);
        studioState.appearance.eyebrows.shape = pick(Object.keys(BROW_CONFIGS));
        studioState.appearance.nose.shape = pick(Object.keys(NOSE_PATHS));
        studioState.appearance.mouth.shape = pick(Object.keys(MOUTH_CONFIGS));
        studioState.appearance.skin.color = pick(["#FCE6D4", "#F3D2B3", "#E5BA93", "#D19C6E", "#B57B50"]);
        studioState.appearance.hair.style = pick(Object.keys(HAIR_MAP));
        studioState.appearance.hair.color = pick(["#3A322C", "#6B4423", "#9E6B3B", "#D6C7B2", "#8C3B3B", "#4B5D67", "#5D736F", "#E2E8F0"]);
        studioState.appearance.markings.specialMark = pick(["none", "none", "tearMole", "mouthMole", "freckles", "bandage", "cheekScar", "browScar"]);
        if (nextMode === "animalize") {
          const sp = pick(Object.keys(STUDIO_ANIMALS));
          const ill = getAnimalIllustration(sp);
          studioState.identity.species = sp;
          studioState.appearance.fur.color = ill.fur;
        }
        studioState.animation.current = pick(Object.keys(POSE_CONFIGS));
      }

      syncControlsUI();
      scheduleAvatarRender();
    });
  }

  const resetAskBtn = getEl("resetAskBtn");
  const resetConfirmBox = getEl("resetConfirmBox");
  const resetConfirmNoBtn = getEl("resetConfirmNoBtn");
  const resetConfirmYesBtn = getEl("resetConfirmYesBtn");

  if (resetAskBtn && resetConfirmBox) {
    resetAskBtn.addEventListener("click", () => {
      resetConfirmBox.classList.add("show");
    });
  }
  if (resetConfirmNoBtn && resetConfirmBox) {
    resetConfirmNoBtn.addEventListener("click", () => {
      resetConfirmBox.classList.remove("show");
    });
  }
  if (resetConfirmYesBtn && resetConfirmBox) {
    resetConfirmYesBtn.addEventListener("click", () => {
      const preservedCreatedAt = studioState.metadata.createdAt;
      const preservedExtras = studioState._legacyExtras ? { ...studioState._legacyExtras } : {};
      studioState = migrateCharacterData(null);
      if (preservedCreatedAt) studioState.metadata.createdAt = preservedCreatedAt;
      studioState._legacyExtras = preservedExtras;
      resetConfirmBox.classList.remove("show");
      syncControlsUI();
      scheduleAvatarRender(true);
      showStatus("已確認重置為預設造型，記得點擊上方「儲存造型設定」。", "success");
    });
  }

  const saveLookBtn = getEl("saveLookBtn");
  if (saveLookBtn) {
    saveLookBtn.addEventListener("click", async () => {
      if (!currentTraveler) return;
      saveLookBtn.disabled = true;
      try {
        const payload = serializeCharacterV3(studioState, currentFullState);
        currentTraveler = await updateTravelerAppearance(currentTraveler.id, payload);
        studioState = migrateCharacterData(currentTraveler.appearance || payload);
        showStatus("探索者造型設定已儲存！", "success");
      } catch (err) {
        showStatus(`儲存失敗：${err.message}`, "error");
      } finally {
        saveLookBtn.disabled = false;
      }
    });
  }
}

async function initAvatarStudioPage() {
  initAvatarStudioEvents();
  syncControlsUI();
  setAnimalMotion("idle");
  scheduleAvatarRender(true);

  if (typeof requireAuthenticatedUser !== "function") return;
  currentUser = await requireAuthenticatedUser();
  if (!currentUser) return;

  currentTraveler = await getMyTraveler(currentUser.id);
  if (!currentTraveler) {
    window.location.href = "./create-traveler.html";
    return;
  }

  studioState = migrateCharacterData(currentTraveler.appearance);
  currentFullState = await fetchTravelerFullState(currentTraveler.id);
  setCameraMode(studioState.camera.zoom || (studioState.identity.characterType === "animal" ? "full" : "bust"));
  syncControlsUI();
  setAnimalMotion("idle");
  scheduleAvatarRender(true);
}
