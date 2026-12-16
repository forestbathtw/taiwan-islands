const COAT_ZONES = {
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

const ANIMAL_ILLUSTRATIONS = {
  blackBear: {
    label: "台灣黑熊",
    note: "台灣黑熊：厚實肩背、圓耳、寬大頭部與粗壯四肢，胸前具有醒目的白色 V 字斑紋，雙眼對稱呈現可愛 2D 造型，可自由換色。",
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
    furStrokes: "M -29 -20 Q -25 -18 -26 -13 M -32 -12 Q -28 -10 -29 -6 M 29 -20 Q 25 -18 26 -13 M 32 -12 Q 28 -10 29 -6",
    toeBackF: "M -25 29 V 34 M -20 29 V 34 M -15 29 V 34",
    toeBackH: "M 15 29 V 34 M 20 29 V 34 M 25 29 V 34",
    toeFrontF: "M -31 20 L -33 25 M -28 21 L -29 26 M -25 21 L -25 26",
    toeFrontH: "M 25 21 L 25 26 M 28 21 L 29 26 M 31 20 L 33 25",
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
    note: "石虎：身體修長、四肢敏捷，具有黃褐色毛皮、深色斑點、額頭條紋與粗短斑紋尾巴，可自由換色。",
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
    spotsPath:
      "M -27 -9 A 2.5 2.5 0 1 1 -22 -9 A 2.5 2.5 0 1 1 -27 -9 " +
      "M -19 -14 A 2.8 2.8 0 1 1 -13.4 -14 A 2.8 2.8 0 1 1 -19 -14 " +
      "M -10 -10 A 2.4 2.4 0 1 1 -5.2 -10 A 2.4 2.4 0 1 1 -10 -10 " +
      "M 0 -15 A 2.8 2.8 0 1 1 5.6 -15 A 2.8 2.8 0 1 1 0 -15 " +
      "M 10 -12 A 2.4 2.4 0 1 1 14.8 -12 A 2.4 2.4 0 1 1 10 -12 " +
      "M 21 -7 A 2.5 2.5 0 1 1 26 -7 A 2.5 2.5 0 1 1 21 -7 " +
      "M -24 0 A 2.2 2.2 0 1 1 -19.6 0 A 2.2 2.2 0 1 1 -24 0 " +
      "M -14 -3 A 2.6 2.6 0 1 1 -8.8 -3 A 2.6 2.6 0 1 1 -14 -3 " +
      "M -3 -5 A 2.2 2.2 0 1 1 1.4 -5 A 2.2 2.2 0 1 1 -3 -5 " +
      "M 7 -3 A 2.6 2.6 0 1 1 12.2 -3 A 2.6 2.6 0 1 1 7 -3 " +
      "M 18 1 A 2.2 2.2 0 1 1 22.4 1 A 2.2 2.2 0 1 1 18 1 " +
      "M -29 7 A 2 2 0 1 1 -25 7 A 2 2 0 1 1 -29 7 " +
      "M -20 7 A 2.2 2.2 0 1 1 -15.6 7 A 2.2 2.2 0 1 1 -20 7 " +
      "M -9 5 A 2 2 0 1 1 -5 5 A 2 2 0 1 1 -9 5 " +
      "M 5 7 A 2.2 2.2 0 1 1 9.4 7 A 2.2 2.2 0 1 1 5 7 " +
      "M 24 8 A 2.2 2.2 0 1 1 28.4 8 A 2.2 2.2 0 1 1 24 8 " +
      "M -24 19 A 1.7 1.7 0 1 1 -20.6 19 A 1.7 1.7 0 1 1 -24 19 " +
      "M -18 25 A 1.6 1.6 0 1 1 -14.8 25 A 1.6 1.6 0 1 1 -18 25 " +
      "M 20 19 A 1.7 1.7 0 1 1 23.4 19 A 1.7 1.7 0 1 1 20 19 " +
      "M 25 26 A 1.6 1.6 0 1 1 28.2 26 A 1.6 1.6 0 1 1 25 26 " +
      "M -53 -24 A 2 2 0 1 1 -49 -24 A 2 2 0 1 1 -53 -24 " +
      "M -51 -16 A 2 2 0 1 1 -47 -16 A 2 2 0 1 1 -51 -16 " +
      "M -45 -10 A 2 2 0 1 1 -41 -10 A 2 2 0 1 1 -45 -10 " +
      "M -38 -5 A 1.8 1.8 0 1 1 -34.4 -5 A 1.8 1.8 0 1 1 -38 -5 " +
      "M 13 -26 A 1.8 1.8 0 1 1 16.6 -26 A 1.8 1.8 0 1 1 13 -26 " +
      "M 30 -23 A 1.7 1.7 0 1 1 33.4 -23 A 1.7 1.7 0 1 1 30 -23",
    bearSmilePath: "",
    furStrokes:
      "M 14 -35 Q 17 -31 16 -26 " +
      "M 21 -36 Q 23 -32 22 -27 " +
      "M 28 -33 Q 29 -29 27 -25 " +
      "M 15 -21 Q 19 -18 21 -19 " +
      "M 30 -19 Q 34 -17 34 -14 " +
      "M -25 -14 Q -21 -11 -23 -7 " +
      "M -5 -17 Q -2 -14 -4 -11 " +
      "M 12 -14 Q 16 -11 14 -7 " +
      "M -27 10 Q -24 12 -22 11",
    toeBackF: "M -24 36 V 40 M -21 36 V 40 M -18 36 V 40",
    toeBackH: "M -29 36 V 40 M -26 36 V 40 M -23 36 V 40",
    toeFrontF: "M 21 36 V 40 M 24 36 V 40 M 27 36 V 40",
    toeFrontH: "M 28 36 V 40 M 31 36 V 40 M 34 36 V 40",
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
    note: "台灣水鹿：高挑修長的身體、優雅長頸、分枝鹿角、靈敏大耳與纖長四肢，可自由換色。",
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
    bodyPath: `
      M -35 5
      C -37 -6 -29 -17 -16 -21
      C -5 -25 7 -23 15 -19
      C 13 -25 11 -32 14 -37
      C 17 -42 23 -40 25 -34
      C 27 -27 29 -20 34 -14
      C 39 -7 38 5 32 13
      C 25 20 11 22 -7 21
      C -23 20 -33 14 -35 5 Z
    `,
    bellyPath: `
      M -17 8
      C -9 13 2 15 14 12
      C 22 10 27 7 31 4
      C 29 14 20 18 8 19
      C -5 20 -15 16 -19 11
      Z
    `,
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: `
      M -25 -13 Q -21 -9 -23 -5
      M -14 -20 Q -10 -16 -12 -12
      M 1 -19 Q 5 -16 3 -12
      M 19 -17 Q 23 -13 21 -9
      M 25 -8 Q 28 -4 25 0
      M -19 14 Q -15 17 -16 19
    `,
    toeBackF: "M -22 40 L -23 44 M -18 40 L -18 44 M -13 40 L -13 44",
    toeBackH: "M -26 42 L -27 46 M -22 42 L -22 46 M -18 42 L -18 46",
    toeFrontF: "M 19 40 L 19 44 M 23 40 L 23 44",
    toeFrontH: "M 28 40 L 28 44 M 32 40 L 32 44",
    backLegF: `
      M -20 11
      C -24 15 -25 23 -22 29
      L -23 39
      Q -25 43 -21 44
      L -16 44
      Q -13 43 -15 39
      L -14 30
      C -11 23 -14 15 -20 11 Z
    `,
    backLegH: `
      M -25 5
      C -32 9 -34 17 -30 23
      C -27 28 -24 30 -24 34
      L -27 41
      Q -29 45 -25 46
      L -19 46
      Q -15 45 -17 41
      L -16 34
      C -14 27 -13 18 -17 11
      C -19 7 -22 5 -25 5 Z
    `,
    frontLegF: `
      M 16 5
      C 13 12 15 21 18 27
      L 17 39
      Q 16 43 20 44
      L 25 44
      Q 28 43 25 39
      L 24 28
      C 24 19 27 11 24 6 Z
    `,
    frontLegH: `
      M 25 5
      C 22 12 23 21 26 28
      L 25 39
      Q 24 43 28 44
      L 33 44
      Q 36 43 33 39
      L 32 27
      C 32 18 35 11 32 6 Z
    `,
    tailPath: `
      M -34 1
      C -42 -1 -46 -7 -43 -12
      C -40 -16 -35 -12 -37 -8
      C -39 -4 -35 -2 -30 0
      Q -30 2 -34 1 Z
    `,
    earBackPath: `
      M 14 -32
      C 8 -40 3 -45 -2 -42
      C -5 -38 2 -30 11 -27
      C 14 -27 16 -30 14 -32 Z
    `,
    earFrontPath: `
      M 18 -31
      C 12 -39 8 -44 3 -41
      C 0 -37 6 -29 15 -26
      C 18 -26 20 -29 18 -31 Z
    `,
    earInnerPath: `
      M 16 -32
      C 11 -38 8 -41 5 -39
      C 3 -36 8 -31 14 -29
      C 16 -29 17 -30 16 -32 Z
    `,
    headPath: `
      M 12 -28
      C 11 -36 17 -42 25 -41
      C 33 -41 40 -35 42 -27
      C 44 -21 42 -15 37 -12
      C 32 -9 25 -11 20 -15
      C 15 -18 12 -22 12 -28 Z
    `,
    antlersPath: `
      M 22 -39
      C 19 -46 18 -54 18 -61
      M 19 -50
      C 14 -51 11 -55 10 -59
      M 18 -56
      C 14 -59 13 -64 14 -68
      M 29 -39
      C 31 -46 32 -54 32 -61
      M 31 -50
      C 36 -51 39 -55 40 -59
      M 32 -56
      C 36 -59 37 -64 36 -68
    `,
    muzzlePos: { x: 37, y: -18 },
    nosePos: { x: 43, y: -20 },
    eyePos: { x: 27, y: -30 }
  },
  rabbit: {
    label: "兔子",
    note: "兔子：圓潤蓬鬆的身體、飽滿後臀、細長雙耳、短小前肢與絨球尾巴，可自由換色。",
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
    bodyPath: `
      M -35 5
      C -39 -4 -34 -16 -25 -22
      C -17 -28 -7 -26 1 -22
      C 10 -25 22 -21 29 -13
      C 35 -6 36 5 32 14
      C 28 22 17 25 5 24
      C -9 25 -23 20 -31 13
      C -35 10 -37 8 -35 5 Z
    `,
    bellyPath: `
      M -17 8
      C -9 14 3 16 14 13
      C 22 11 27 8 30 5
      C 29 15 21 19 9 20
      C -3 21 -14 17 -19 12
      C -21 10 -20 9 -17 8 Z
    `,
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: `
      M -26 -13 Q -22 -9 -24 -5
      M -17 -21 Q -13 -17 -16 -13
      M -3 -21 Q 1 -17 -2 -13
      M 13 -19 Q 17 -15 14 -11
      M 24 -12 Q 27 -8 24 -4
      M -18 14 Q -14 17 -16 19
    `,
    toeBackF: "M -27 35 V 38 M -23 35 V 38 M -18 35 V 38",
    toeBackH: "M -17 35 V 38 M -13 35 V 38 M -9 35 V 38",
    toeFrontF: "M 15 35 V 38 M 19 35 V 38",
    toeFrontH: "M 25 35 V 38 M 29 35 V 38",
    backLegF: `
      M -25 10
      C -31 13 -32 20 -29 27
      L -28 35
      Q -28 39 -24 39
      L -19 39
      Q -16 38 -17 34
      L -17 20
      C -17 15 -21 11 -25 10 Z
    `,
    backLegH: `
      M -16 9
      C -24 11 -28 19 -25 27
      C -24 31 -21 34 -19 37
      Q -17 40 -13 38
      L -8 38
      Q -5 37 -7 33
      L -7 19
      C -7 13 -11 9 -16 9 Z
    `,
    frontLegF: `
      M 13 9
      C 10 13 11 20 13 27
      L 13 35
      Q 13 39 17 39
      L 21 39
      Q 23 38 21 34
      L 21 19
      C 20 13 17 10 13 9 Z
    `,
    frontLegH: `
      M 23 9
      C 20 13 21 20 23 27
      L 23 35
      Q 23 39 27 39
      L 31 39
      Q 33 38 31 34
      L 31 19
      C 30 13 27 10 23 9 Z
    `,
    tailPath: `
      M -32 3
      C -39 -1 -42 3 -41 9
      C -40 16 -32 18 -28 13
      C -25 9 -27 4 -32 3 Z
    `,
    earBackPath: `
      M 17 -28
      C 12 -39 11 -54 15 -63
      C 18 -69 24 -67 25 -61
      C 27 -50 23 -37 21 -27
      Q 19 -25 17 -28 Z
    `,
    earFrontPath: `
      M 8 -28
      C 4 -41 3 -57 8 -65
      C 12 -71 18 -68 19 -62
      C 21 -50 18 -37 16 -27
      Q 12 -25 8 -28 Z
    `,
    earInnerPath: `
      M 11 -31
      C 8 -43 8 -56 12 -61
      C 14 -64 17 -62 17 -57
      C 18 -47 15 -36 14 -30
      Q 12 -29 11 -31 Z
    `,
    headPath: `
      M 8 -21
      C 5 -30 11 -38 20 -39
      C 30 -41 39 -34 41 -26
      C 44 -19 40 -10 33 -7
      C 26 -4 17 -7 12 -12
      C 9 -15 8 -18 8 -21 Z
    `,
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
    bodyPath: `
      M -35 4
      C -38 -7 -30 -19 -19 -22
      C -10 -26 0 -23 9 -20
      C 17 -21 25 -17 31 -10
      C 36 -4 37 6 33 13
      C 29 20 19 23 7 23
      C -6 23 -21 20 -30 15
      C -35 12 -37 8 -35 4 Z
    `,
    bellyPath: `
      M -18 8
      C -9 14 5 16 18 12
      C 23 10 27 8 30 6
      C 28 15 19 19 7 20
      C -5 21 -16 17 -20 12
      C -21 10 -20 9 -18 8 Z
    `,
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: `
      M -25 -13 Q -21 -10 -23 -5
      M -13 -20 Q -9 -16 -12 -12
      M 2 -20 Q 6 -17 4 -13
      M 20 -15 Q 24 -11 21 -7
      M -16 14 Q -12 17 -14 19
    `,
    toeBackF: "M -25 34 V 37 M -21 34 V 37",
    toeBackH: "M -13 34 V 37 M -9 34 V 37",
    toeFrontF: "M 17 34 V 37 M 21 34 V 37",
    toeFrontH: "M 27 34 V 37 M 31 34 V 37",
    backLegF: `
      M -25 10
      C -31 13 -32 21 -29 29
      L -28 35
      Q -28 39 -24 39
      L -19 39
      Q -16 38 -17 34
      L -17 20
      C -17 15 -20 12 -25 10 Z
    `,
    backLegH: `
      M -14 11
      C -20 14 -20 22 -17 29
      L -17 35
      Q -17 39 -13 39
      L -8 39
      Q -5 38 -7 34
      L -7 20
      C -7 15 -10 12 -14 11 Z
    `,
    frontLegF: `
      M 13 8
      C 9 12 10 20 12 27
      L 12 35
      Q 12 39 16 39
      L 21 39
      Q 24 38 22 34
      L 21 18
      C 21 12 18 9 13 8 Z
    `,
    frontLegH: `
      M 23 8
      C 20 12 20 20 22 27
      L 22 35
      Q 22 39 26 39
      L 31 39
      Q 34 38 32 34
      L 31 18
      C 30 12 27 9 23 8 Z
    `,
    tailPath: `
      M -33 4
      C -43 1 -49 -7 -47 -16
      C -46 -23 -38 -25 -35 -19
      C -33 -15 -37 -12 -40 -15
      C -41 -9 -37 -3 -29 -3
      Q -28 1 -33 4 Z
    `,
    earBackPath: `
      M 15 -30
      C 8 -38 1 -33 2 -24
      C 3 -16 8 -10 14 -12
      C 19 -14 20 -23 15 -30 Z
    `,
    earFrontPath: `
      M 34 -30
      C 42 -36 48 -29 46 -20
      C 45 -12 41 -7 36 -10
      C 30 -13 30 -23 34 -30 Z
    `,
    earInnerPath: `
      M 36 -27
      C 41 -31 44 -27 42 -21
      C 41 -16 38 -14 36 -16
      C 34 -19 34 -24 36 -27 Z
    `,
    headPath: `
      M 8 -20
      C 6 -29 12 -38 22 -39
      C 33 -40 43 -32 45 -23
      C 47 -16 44 -8 37 -5
      C 28 -1 16 -5 11 -12
      C 9 -15 8 -18 8 -20 Z
    `,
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
    bodyPath: `
      M -34 5
      C -36 -7 -29 -17 -17 -21
      C -6 -25 8 -22 19 -17
      C 30 -12 35 -3 33 8
      C 32 17 23 21 11 22
      C -3 24 -20 21 -29 14
      C -33 11 -35 8 -34 5 Z
    `,
    bellyPath: `
      M -17 8
      C -10 13 1 15 12 13
      C 21 11 27 8 30 5
      C 29 14 21 18 10 19
      C -2 20 -13 17 -19 12
      C -21 10 -20 9 -17 8 Z
    `,
    chestVPath: "",
    spotsPath: "",
    bearSmilePath: "",
    furStrokes: `
      M -25 -12 Q -21 -8 -23 -4
      M -12 -19 Q -8 -15 -11 -11
      M 2 -20 Q 6 -17 4 -13
      M 19 -15 Q 23 -11 20 -7
      M -17 14 Q -13 17 -15 19
    `,
    toeBackF: "M -23 33 V 36 M -19 33 V 36",
    toeBackH: "M -14 33 V 36 M -10 33 V 36",
    toeFrontF: "M 18 33 V 36 M 22 33 V 36",
    toeFrontH: "M 27 33 V 36 M 31 33 V 36",
    backLegF: `
      M -23 10
      C -27 14 -28 22 -25 29
      L -25 35
      Q -25 38 -21 38
      L -17 38
      Q -15 37 -16 34
      L -15 21
      C -15 15 -18 11 -23 10 Z
    `,
    backLegH: `
      M -13 11
      C -17 14 -18 22 -15 29
      L -15 35
      Q -15 38 -11 38
      L -7 38
      Q -5 37 -7 34
      L -6 20
      C -6 15 -9 12 -13 11 Z
    `,
    frontLegF: `
      M 13 8
      C 10 12 11 20 13 27
      L 13 35
      Q 13 38 17 38
      L 21 38
      Q 23 37 21 34
      L 21 18
      C 20 12 17 9 13 8 Z
    `,
    frontLegH: `
      M 23 8
      C 20 12 21 20 23 27
      L 23 35
      Q 23 38 27 38
      L 31 38
      Q 33 37 31 34
      L 31 18
      C 30 12 27 9 23 8 Z
    `,
    tailPath: `
      M -31 5
      C -42 1 -49 -8 -49 -19
      C -50 -30 -46 -40 -40 -44
      C -35 -47 -30 -42 -34 -37
      C -40 -31 -43 -23 -41 -16
      C -39 -8 -32 -4 -27 0
      C -26 2 -28 5 -31 5 Z
    `,
    earBackPath: `
      M 13 -29
      C 10 -36 11 -44 15 -47
      C 19 -48 22 -39 21 -29
      C 19 -28 16 -28 13 -29 Z
    `,
    earFrontPath: `
      M 18 -29
      C 16 -37 18 -45 22 -48
      C 26 -48 28 -39 26 -29
      C 24 -28 21 -28 18 -29 Z
    `,
    earInnerPath: `
      M 20 -31
      C 19 -37 20 -42 22 -44
      C 24 -43 25 -37 24 -31
      C 22 -30 21 -30 20 -31 Z
    `,
    headPath: `
      M 8 -22
      C 5 -31 11 -38 19 -39
      C 23 -40 26 -36 28 -33
      C 33 -36 38 -32 41 -26
      C 45 -18 40 -9 32 -6
      C 24 -3 14 -8 10 -15
      C 8 -17 8 -20 8 -22 Z
    `,
    antlersPath: "",
    muzzlePos: { x: 32, y: -13 },
    nosePos: { x: 36, y: -15 },
    eyePos: { x: 24, y: -25 }
  }
};

function getAnimalIllustration(speciesKey) {
  return ANIMAL_ILLUSTRATIONS[speciesKey] || ANIMAL_ILLUSTRATIONS.blackBear;
}

const ANIMAL_SIMPLE_POSE_MODS = {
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
    rigTransform: (baseX, baseY, s) => `translate(${baseX}, ${baseY + 8}) scale(${(s * 1.04).toFixed(3)}, ${(s * 0.90).toFixed(3)})`,
    bodyTransform: "translate(0, 6) scale(1.06, 0.84)",
    headTransform: "translate(2, 9)",
    tailTransform: "translate(2, 6) rotate(12)",
    legFTransform: "translate(4, 10) rotate(-32)",
    legHTransform: "translate(6, 10) rotate(-38)",
    closedEyes: true,
    showZzz: true
  },
  jump: {
    rigTransform: (baseX, baseY, s) => `translate(${baseX}, ${baseY - 12}) scale(${s}, ${s})`,
    bodyTransform: "translate(0, -3) rotate(-8)",
    headTransform: "translate(4, -5) rotate(-4)",
    tailTransform: "translate(-2, -6) rotate(-18)",
    legFTransform: "translate(6, -2) rotate(28)",
    legHTransform: "translate(-6, -2) rotate(-32)",
    closedEyes: false,
    showZzz: false
  }
};
