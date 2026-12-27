// Pose library. Each pose is a person drawn from joint positions on a 200 x 130 canvas.
//
// far / near: limbs behind and in front of the body, as lists of [x, y] points
// work:       the limb being worked, drawn in orange
// torso:      hip, bend point, shoulder
// base:       which side the drawing shows. The other side is a mirror image.
// face:       which way the face points. 1 is clockwise from the top of the head, -1 is the other
//             way, and "front" or "back" is what we see of the head. A frame can have its own.
// chestFront: the chest or back faces us, so the arms start at the edges of the shoulders
// workBehind: the orange limb is on the far side of the body
// tall:       a standing pose, which needs a taller canvas
// mat:        draw a mat on the floor in place of the shadow
// worksOther: the orange limb is on the opposite side to the one named in the title
// cue:        spoken and shown. {side} and {other} become "left" or "right".
// frames:     the pose. Poses that move have a second drawing to move to and from.

// Standing upright, seen from the front
const STAND = [[100, 41], [100, 18], [100, -4]];
const TWO_LEGS = [[[100, 41], [94, 76], [93, 109], [86, 113]], [[100, 41], [106, 76], [107, 109], [114, 113]]];

const POSES = {
  kneeHug: {
    name: "Knees to chest",
    face: -1,
    cue: "Lie on your back and hug both knees in.",
    frames: [{
      head: [148, 107], torso: [[80, 107], [104, 113], [129, 109]],
      far: [[[80, 107], [109, 81], [78, 68], [71, 61]]],
      near: [[[80, 107], [104, 84], [72, 74], [64, 68]], [[129, 109], [122, 90], [105, 82]]],
    }],
  },
  figureFourPull: {
    name: "Figure four, pulled in",
    face: -1,
    base: "left",
    cue: "{Side} ankle over your {other} thigh. Pull the {other} leg toward you.",
    frames: [{
      head: [156, 107], torso: [[84, 107], [110, 113], [137, 109]],
      far: [[[84, 107], [108, 80], [76, 66], [67, 60]]],
      work: [[[84, 107], [118, 88], [92, 74], [88, 64]]],
      near: [[[137, 109], [122, 100], [100, 92]]],
    }],
  },
  figureFour: {
    name: "Figure four, foot down",
    face: -1,
    base: "left",
    cue: "{Side} ankle over your {other} thigh. Keep your {other} foot on the floor.",
    frames: [{
      head: [160, 107], torso: [[90, 107], [114, 112], [141, 109]],
      far: [[[90, 107], [70, 76], [54, 109], [43, 113]]],
      work: [[[90, 107], [104, 74], [76, 83], [70, 74]]],
      near: [[[141, 109], [124, 98], [106, 82]]],
    }],
  },
  crossedLegRaise: {
    name: "Figure four, leg straight up",
    face: -1, workBehind: true,
    base: "right",
    cue: "Keep the legs crossed and straighten your {side} leg toward the ceiling.",
    frames: [{
      head: [156, 107], torso: [[84, 107], [110, 113], [137, 109]],
      work: [[[84, 107], [99, 75], [112, 42], [122, 43]]],
      near: [[[84, 107], [118, 92], [96, 80], [89, 74]], [[137, 109], [122, 96], [103, 70]]],
    }],
  },
  lowLunge: {
    name: "Low lunge",
    face: 1,
    base: "right",
    cue: "{Side} foot forward, {other} knee down. Sink your hips.",
    frames: [{
      head: [119, 23], torso: [[112, 88], [116, 66], [115, 43]],
      far: [[[112, 88], [84, 110], [52, 112], [43, 113]]],
      work: [[[112, 88], [146, 80], [146, 111], [157, 113]]],
      near: [[[115, 43], [120, 66], [140, 77]]],
    }],
  },
  sideLunge: {
    name: "Side lunge",
    face: "front", chestFront: true, worksOther: true,
    base: "right",
    cue: "Bend your {side} knee and keep your {other} leg straight out to the side.",
    frames: [{
      head: [86, 27], torso: [[82, 90], [84, 68], [85, 48]],
      far: [[[85, 48], [66, 62], [80, 68]], [[85, 48], [106, 62], [90, 68]]],
      near: [[[82, 90], [54, 76], [62, 110], [51, 113]]],
      work: [[[82, 90], [118, 102], [152, 111], [155, 101]]],
    }],
  },
  lizard: {
    name: "Lizard pose",
    face: 1,
    base: "right",
    cue: "{Side} foot forward, both forearms down inside your foot.",
    frames: [{
      head: [157, 77], torso: [[92, 90], [112, 76], [138, 84]],
      far: [[[92, 90], [66, 108], [34, 112], [25, 113]]],
      near: [[[138, 84], [146, 110], [168, 113]]],
      work: [[[92, 90], [120, 68], [122, 110], [133, 113]]],
    }],
  },
  lizardQuad: {
    name: "Lizard with quad stretch",
    face: 1, workBehind: true, worksOther: true,
    base: "right",
    cue: "{Side} foot forward. Reach back and hold your {other} foot.",
    frames: [{
      head: [150, 53], torso: [[92, 90], [108, 72], [131, 62]],
      work: [[[92, 90], [64, 110], [66, 74], [66, 64]]],
      far: [[[131, 62], [100, 58], [68, 66]]],
      near: [[[92, 90], [124, 82], [122, 110], [133, 113]], [[131, 62], [146, 88], [156, 113]]],
    }],
  },
  camel: {
    name: "Camel, hands on back",
    face: -1,
    cue: "Kneel tall, hands on your lower back. Lift your chest and only go as far as feels easy.",
    frames: [{
      head: [120, 22], torso: [[84, 76], [82, 54], [102, 38]],
      far: [[[84, 76], [86, 111], [122, 112], [130, 113]]],
      near: [[[84, 76], [82, 111], [116, 112], [124, 113]], [[102, 38], [118, 58], [94, 68]]],
    }],
  },
  catCow: {
    name: "Cat and cow",
    face: 1,
    cue: "On hands and knees. Breathe in and arch gently, breathe out and round.",
    frames: [
      {
        head: [154, 82], torso: [[86, 76], [112, 59], [136, 74]],
        near: [[[86, 76], [86, 111], [54, 112], [45, 113]], [[136, 74], [137, 93], [138, 113]]],
      },
      {
        head: [153, 58], torso: [[86, 72], [112, 83], [136, 72]],
        near: [[[86, 72], [86, 111], [54, 112], [45, 113]], [[136, 72], [137, 93], [138, 113]]],
      },
    ],
  },
  downDog: {
    name: "Downward dog",
    face: 1,
    cue: "Hips up and back, arms long. Bend your knees if you need to.",
    frames: [{
      head: [135, 98], torso: [[94, 42], [110, 58], [125, 77]],
      near: [[[94, 42], [77, 76], [60, 109], [71, 113]], [[125, 77], [142, 95], [160, 113]]],
    }],
  },
  childsPose: {
    name: "Child's pose",
    face: 1,
    cue: "Sit back on your heels, arms long, forehead down.",
    frames: [{
      head: [134, 106], torso: [[66, 92], [90, 76], [114, 100]],
      near: [[[66, 92], [98, 110], [60, 112], [51, 113]], [[114, 100], [142, 111], [168, 113]]],
    }],
  },
  oneLegFold: {
    name: "One-legged forward bend",
    face: 1, workBehind: true,
    base: "left",
    cue: "{Side} leg straight, {other} foot tucked in. Fold over the straight leg.",
    frames: [{
      head: [126, 91], torso: [[68, 105], [78, 68], [109, 82]],
      work: [[[68, 105], [104, 109], [142, 110], [145, 99]]],
      near: [[[68, 105], [100, 100], [80, 112]], [[109, 82], [118, 104], [141, 103]]],
    }],
  },
  shoulderStretch: {
    name: "Floor shoulder stretch",
    face: "back", chestFront: true, mat: true,
    base: "right",
    cue: "Lie face down, {side} arm out to the side. Roll onto your {side} side and keep that leg straight. Bend your {other} knee and set that foot on the floor behind you.",
    frames: [{
      head: [156, 98], torso: [[89, 92], [112, 89], [135, 91]],
      far: [[[89, 94], [55, 97], [22, 98], [17, 88]], [[135, 91], [119, 77], [106, 88]]],
      near: [[[89, 92], [61, 62], [62, 97], [50, 103]]],
      work: [[[135, 91], [139, 107], [149, 120]]],
    }],
  },
  threadNeedle: {
    name: "Thread the needle",
    face: "front",
    base: "right",
    cue: "On hands and knees, slide your {side} arm under your chest, palm up. Rest that shoulder and your head down, and reach your {other} arm forward.",
    frames: [{
      head: [66, 108], torso: [[126, 76], [106, 83], [85, 97]],
      near: [[[126, 76], [121, 110], [154, 111], [163, 113]], [[85, 97], [61, 90], [34, 108]]],
      work: [[[85, 97], [90, 111], [100, 122]]],
    }],
  },
  walkTheDog: {
    name: "Walk the dog",
    face: 1,
    cue: "In downward dog, bend one knee and then the other.",
    frames: [
      {
        head: [135, 98], torso: [[94, 42], [110, 58], [125, 77]],
        far: [[[94, 42], [74, 74], [54, 109], [65, 113]]],
        near: [[[94, 42], [102, 80], [74, 100], [78, 113]], [[125, 77], [142, 95], [160, 113]]],
      },
      {
        head: [135, 98], torso: [[94, 42], [110, 58], [125, 77]],
        far: [[[94, 42], [102, 80], [74, 100], [78, 113]]],
        near: [[[94, 42], [74, 74], [54, 109], [65, 113]], [[125, 77], [142, 95], [160, 113]]],
      },
    ],
  },
  hamstring: {
    name: "Lying hamstring stretch",
    face: -1,
    base: "left",
    cue: "On your back, lift your {side} leg and hold behind the thigh. A soft knee is fine.",
    frames: [{
      head: [160, 107], torso: [[92, 107], [116, 112], [141, 109]],
      far: [[[92, 107], [58, 110], [24, 111], [20, 102]]],
      work: [[[92, 107], [102, 73], [106, 38], [116, 36]]],
      near: [[[141, 109], [126, 94], [104, 84]]],
    }],
  },
  kneelingHamstring: {
    name: "Kneeling hamstring stretch",
    face: 1,
    base: "right",
    cue: "Kneel on your {other} knee, {side} leg straight in front, toes up. Fold forward with a long back and reach both arms up behind you.",
    frames: [{
      head: [138, 77], torso: [[74, 72], [96, 66], [117, 68]],
      far: [[[74, 72], [79, 108], [47, 104], [41, 113]], [[117, 68], [102, 48], [87, 30]]],
      work: [[[74, 72], [108, 92], [140, 110], [147, 100]]],
      near: [[[117, 68], [98, 50], [80, 27]]],
    }],
  },
  pigeon: {
    name: "Pigeon pose",
    face: 1,
    base: "right",
    cue: "{Side} knee forward, {other} leg long behind you. Fold down slowly with a long back, arms reaching forward.",
    frames: [{
      head: [147, 98], torso: [[78, 91], [101, 87], [125, 88]],
      far: [[[78, 91], [48, 107], [20, 109], [11, 112]], [[125, 88], [148, 107], [177, 110]]],
      work: [[[78, 91], [112, 107], [84, 113]]],
      near: [[[125, 88], [137, 111], [167, 115]]],
    }],
  },
  butterfly: {
    name: "Butterfly forward fold",
    face: 1,
    cue: "Soles of your feet together, knees wide. Fold forward and relax your neck.",
    frames: [{
      head: [130, 87], torso: [[70, 105], [80, 66], [112, 78]],
      near: [[[70, 105], [104, 94], [116, 111], [126, 112]], [[112, 78], [126, 107], [152, 111]]],
    }],
  },
  reachBacks: {
    name: "Seated reach backs",
    chestFront: true, workBehind: true,
    cue: "Sit cross-legged. Reach one arm behind you, then the other.",
    frames: [
      {
        face: -1, worked: "right",
        head: [100, 33], torso: [[100, 102], [100, 78], [100, 54]],
        far: [[[100, 102], [134, 100], [92, 112]]],
        near: [[[100, 102], [66, 100], [108, 112]], [[100, 54], [120, 74], [132, 94]]],
        work: [[[100, 54], [76, 60], [52, 58]]],
      },
      {
        face: 1, worked: "left",
        head: [100, 33], torso: [[100, 102], [100, 78], [100, 54]],
        far: [[[100, 102], [134, 100], [92, 112]]],
        near: [[[100, 102], [66, 100], [108, 112]], [[100, 54], [80, 74], [68, 94]]],
        work: [[[100, 54], [124, 60], [148, 58]]],
      },
    ],
  },
  bridge: {
    name: "Shoulder bridge",
    face: 1,
    cue: "Feet flat, lift your hips. Press down through your feet.",
    frames: [{
      head: [42, 107], torso: [[106, 72], [80, 84], [62, 106]],
      far: [[[106, 72], [142, 74], [142, 109], [153, 113]]],
      near: [[[106, 72], [138, 76], [138, 110], [149, 113]], [[62, 106], [84, 112], [108, 112]]],
    }],
  },
  lyingTwist: {
    name: "Lying twist",
    face: "front", chestFront: true,
    base: "right",
    seenFromAbove: true,
    cue: "On your back, arms wide. Let both knees drop to the {side}.",
    frames: [{
      head: [40, 58], torso: [[108, 62], [84, 58], [62, 58]],
      far: [[[62, 58], [62, 36], [60, 14]], [[62, 58], [62, 80], [60, 102]]],
      near: [[[108, 62], [122, 90], [154, 78], [163, 80]]],
      work: [[[108, 62], [128, 98], [160, 88], [169, 91]]],
    }],
  },
  relaxation: {
    name: "Deep relaxation",
    face: -1,
    cue: "Lie back, arms by your sides. Close your eyes and breathe slowly.",
    frames: [{
      head: [160, 107], torso: [[92, 109], [116, 108], [141, 108]],
      near: [[[92, 109], [58, 110], [24, 111], [20, 102]], [[141, 108], [122, 112], [100, 113]]],
    }],
  },
  mountain: { name: "Mountain pose", tall: true, face: "front", chestFront: true,
    cue: "Stand tall, feet under your hips, palms together.",
    frames: [{ head: [100, -25], torso: STAND, near: [...TWO_LEGS, [[100, -4], [80, 13], [98, 8]], [[100, -4], [120, 13], [102, 8]]] }] },
  raisedArms: { name: "Raised arms", tall: true, face: "front", chestFront: true,
    cue: "Reach both arms up. Keep your ribs down and your neck long.",
    frames: [{ head: [100, -25], torso: STAND, near: [...TWO_LEGS, [[100, -4], [83, -25], [96, -46]], [[100, -4], [117, -25], [104, -46]]] }] },
  forwardFold: { name: "Standing forward fold", tall: true, face: 1,
    cue: "Hinge at your hips and hang down. Bend your knees as much as you like.",
    frames: [{ head: [119, 91], torso: [[90, 42], [111, 47], [118, 70]], near: [[[90, 42], [95, 76], [90, 109], [101, 113]], [[118, 70], [128, 90], [122, 110]]] }] },
  chair: { name: "Chair pose", tall: true, face: 1,
    cue: "Sit back as if into a chair, arms reaching up.",
    frames: [{ head: [113, 13], torso: [[78, 74], [88, 53], [102, 33]], far: [[[102, 33], [116, 14], [130, -6]]], near: [[[78, 74], [112, 82], [97, 110], [108, 113]], [[102, 33], [120, 18], [138, 2]]] }] },
  plank: { name: "Plank", face: 1,
    cue: "Hands under your shoulders, body in one long line. Lower your knees if you need to.",
    frames: [{ head: [160, 59], torso: [[96, 79], [118, 73], [140, 67]], near: [[[96, 79], [63, 91], [31, 104], [34, 114]], [[140, 67], [141, 90], [140, 112]]] }] },
  cobra: { name: "Cobra", face: 1,
    cue: "Lie face down, hands by your ribs. Lift your chest only as far as feels easy.",
    frames: [{ head: [139, 57], torso: [[88, 106], [112, 101], [129, 78]], near: [[[88, 106], [52, 109], [18, 111], [8, 113]], [[129, 78], [122, 98], [138, 112]]] }] },
  sphinx: { name: "Sphinx", face: 1,
    cue: "Lie face down, forearms flat, elbows under your shoulders. Let your belly rest.",
    frames: [{ head: [138, 66], torso: [[84, 107], [108, 104], [126, 86]], near: [[[84, 107], [48, 109], [14, 111], [5, 113]], [[126, 86], [126, 110], [150, 112]]] }] },
  threeLegDog: { name: "Three-legged dog", tall: true, face: 1, base: "right",
    cue: "From downward dog, lift your {side} leg behind you.",
    frames: [{ head: [135, 98], torso: [[94, 42], [110, 58], [125, 77]], far: [[[94, 42], [77, 76], [60, 109], [71, 113]]], near: [[[125, 77], [142, 95], [160, 113]]], work: [[[94, 42], [66, 20], [39, -1], [30, -7]]] }] },
  highLunge: { name: "High lunge", tall: true, face: 1, base: "right",
    cue: "{Side} foot forward, {other} heel lifted. Reach up.",
    frames: [{ head: [103, 8], torso: [[98, 73], [98, 51], [101, 29]], far: [[[98, 73], [68, 91], [38, 107], [43, 114]], [[101, 29], [110, 6], [116, -17]]], near: [[[101, 29], [103, 5], [104, -19]]], work: [[[98, 73], [133, 78], [133, 110], [144, 113]]] }] },
  warrior2: { name: "Warrior two", tall: true, face: 1, chestFront: true, base: "left",
    cue: "Bend your {side} knee over the ankle. Arms wide, look past your {side} hand.",
    frames: [{ head: [98, 6], torso: [[98, 71], [98, 49], [98, 27]], near: [[[98, 71], [66, 90], [35, 108], [27, 113]], [[98, 27], [70, 26], [46, 26]], [[98, 27], [126, 26], [150, 26]]], work: [[[98, 71], [133, 77], [133, 109], [145, 113]]] }] },
  reverseWarrior: { name: "Reverse warrior", tall: true, face: 1, chestFront: true, base: "left",
    cue: "From warrior two, reach your {side} arm up and back. Rest the other hand lightly on your back leg.",
    frames: [{ head: [75, 11], torso: [[98, 71], [94, 49], [84, 30]], near: [[[98, 71], [66, 90], [35, 108], [27, 113]], [[84, 30], [66, 52], [58, 76]], [[84, 30], [92, 4], [86, -20]]], work: [[[98, 71], [133, 77], [133, 109], [145, 113]]] }] },
  triangle: { name: "Triangle", tall: true, face: -1, chestFront: true, base: "left",
    cue: "Legs wide and straight. Tip over your {side} leg and rest that hand on your shin.",
    frames: [{ head: [158, 56], torso: [[94, 47], [116, 47], [138, 52]], near: [[[94, 47], [72, 78], [50, 109], [42, 113]], [[138, 52], [140, 70], [133, 90]], [[138, 52], [139, 28], [140, 4]]], work: [[[94, 47], [115, 78], [134, 109], [146, 113]]] }] },
  tree: { name: "Tree pose", tall: true, face: "front", chestFront: true, base: "left",
    cue: "Stand on your {other} leg. Rest your {side} foot on your calf or inner thigh, never on the knee.",
    frames: [{ head: [100, -25], torso: STAND, near: [[[100, 41], [97, 76], [97, 109], [90, 113]], [[100, -4], [83, -25], [96, -46]], [[100, -4], [117, -25], [104, -46]]], work: [[[100, 41], [131, 59], [106, 76], [100, 86]]] }] },
  kneeLift: { name: "Standing knee hug", tall: true, face: 1, base: "right",
    cue: "Stand on your {other} leg and hug your {side} knee in.",
    frames: [{ head: [97, -25], torso: [[94, 41], [94, 18], [96, -4]], far: [[[94, 41], [94, 76], [94, 109], [105, 113]]], near: [[[96, -4], [104, 18], [124, 30]]], work: [[[94, 41], [127, 27], [120, 60], [131, 64]]] }] },
  warrior3: { name: "Warrior three", tall: true, face: 1, base: "right",
    cue: "Stand on your {other} leg, {side} leg long behind you. Hold a chair if you like.",
    frames: [{ head: [158, 31], torso: [[92, 42], [114, 38], [137, 37]], far: [[[92, 42], [94, 76], [92, 109], [103, 113]]], near: [[[137, 37], [160, 44], [183, 46]]], work: [[[92, 42], [56, 40], [22, 38], [18, 48]]] }] },
  dancer: { name: "Dancer", tall: true, face: 1, base: "right",
    cue: "Stand on your {other} leg. Hold your {side} foot behind you and lean forward a little.",
    frames: [{ head: [138, -9], torso: [[92, 43], [108, 28], [122, 11]], far: [[[92, 43], [93, 76], [92, 109], [103, 113]], [[122, 11], [146, 6], [170, 0]]], near: [[[122, 11], [98, 8], [74, 1]]], work: [[[92, 43], [58, 34], [66, 1], [76, -3]]] }] },
  seatedFold: { name: "Seated forward fold", face: 1,
    cue: "Legs straight, soft knees. Fold forward and let your back round.",
    frames: [{ head: [126, 91], torso: [[68, 105], [78, 68], [109, 82]], far: [[[68, 105], [104, 107], [141, 108], [143, 97]]], near: [[[68, 105], [104, 109], [142, 110], [145, 99]], [[109, 82], [118, 104], [141, 103]]] }] },
  easySeat: { name: "Easy seat", face: "front", chestFront: true,
    cue: "Sit cross-legged, hands on your knees. Breathe slowly.",
    frames: [{ head: [100, 33], torso: [[100, 102], [100, 78], [100, 54]], far: [[[100, 102], [134, 100], [92, 112]]], near: [[[100, 102], [66, 100], [108, 112]], [[100, 54], [79, 74], [69, 95]], [[100, 54], [121, 74], [131, 95]]] }] },
};

// Groups shown on the "Add poses" screen. Every pose belongs to one group.
const CATEGORIES = [
  { name: "Lower back", poses: ["kneeHug", "childsPose", "catCow"] },
  { name: "Hips", poses: ["figureFourPull", "figureFour", "lowLunge", "sideLunge", "lizard", "lizardQuad", "pigeon", "butterfly"] },
  { name: "Hamstrings and legs", poses: ["hamstring", "kneelingHamstring", "crossedLegRaise", "oneLegFold", "downDog", "walkTheDog", "seatedFold"] },
  { name: "Twists and shoulders", poses: ["lyingTwist", "reachBacks", "shoulderStretch", "threadNeedle"] },
  { name: "Backbends", poses: ["camel", "bridge", "cobra", "sphinx"] },
  { name: "Standing", poses: ["mountain", "raisedArms", "forwardFold", "chair", "highLunge", "warrior2", "reverseWarrior", "triangle"] },
  { name: "Balance", poses: ["kneeLift", "tree", "warrior3", "dancer"] },
  { name: "Strength", poses: ["plank", "threeLegDog"] },
  { name: "Rest", poses: ["relaxation", "easySeat"] },
];

// Gives each pose its letter in a "Copy my sets" code. Only ever add to the end. Moving or
// deleting one would change what old codes mean.
const POSE_ORDER = [
  "kneeHug", "figureFourPull", "figureFour", "crossedLegRaise", "lowLunge", "sideLunge",
  "lizard", "lizardQuad", "camel", "catCow", "downDog", "childsPose", "oneLegFold",
  "shoulderStretch", "threadNeedle", "walkTheDog", "hamstring", "kneelingHamstring", "pigeon",
  "butterfly", "reachBacks", "bridge", "lyingTwist", "relaxation", "mountain", "raisedArms",
  "forwardFold", "chair", "plank", "cobra", "sphinx", "threeLegDog", "highLunge", "warrior2",
  "reverseWarrior", "triangle", "tree", "kneeLift", "warrior3", "dancer", "seatedFold",
  "easySeat",
];

// The starting routine, in the order the poses were requested. [pose, seconds]
const DEFAULT_ROUTINE = [
  ["kneeHug", 30], ["figureFourPull", 30], ["figureFour", 30], ["crossedLegRaise", 30],
  ["lowLunge", 30], ["sideLunge", 30], ["lizard", 30], ["lizardQuad", 30],
  ["camel", 30], ["catCow", 30], ["downDog", 30], ["childsPose", 30],
  ["oneLegFold", 30], ["shoulderStretch", 30], ["walkTheDog", 30], ["hamstring", 30],
  ["pigeon", 30], ["butterfly", 30], ["reachBacks", 30], ["kneeHug", 30],
  ["bridge", 30], ["lyingTwist", 30], ["relaxation", 120],
];

// Ready-made yoga routines, shown under your own sets on Pick a Set.
// [pose, seconds, side]. No side means both sides, one after the other.
const STYLES = [
  { name: "Classic flow", cover: "raisedArms", colors: ["#cfe0ee", "#7fa5c4"], about: "One slow round of a sun salutation.",
    poses: [["mountain", 20], ["raisedArms", 15], ["forwardFold", 20], ["lowLunge", 20, "right"], ["plank", 15], ["cobra", 15], ["downDog", 30], ["lowLunge", 20, "left"], ["forwardFold", 20], ["raisedArms", 15], ["mountain", 20]] },
  { name: "Balance", cover: "dancer", colors: ["#f6d5c4", "#d98f74"], about: "Standing on one leg. Keep a wall or chair close.",
    poses: [["mountain", 30], ["kneeLift", 20], ["tree", 30], ["warrior3", 20], ["dancer", 20], ["forwardFold", 30], ["childsPose", 45]] },
  { name: "Vinyasa", cover: "warrior2", colors: ["#f3e6bb", "#cfae58"], about: "Stronger and quicker, with short holds.",
    poses: [["downDog", 30], ["plank", 20], ["cobra", 15], ["threeLegDog", 20], ["highLunge", 25], ["warrior2", 25], ["reverseWarrior", 20], ["chair", 20], ["forwardFold", 30], ["childsPose", 45]] },
  { name: "Yin", cover: "butterfly", colors: ["#d5d3e8", "#8b88b5"], about: "Slow floor poses held for a long time. Stay relaxed.",
    poses: [["butterfly", 120], ["seatedFold", 120], ["sphinx", 90], ["childsPose", 120], ["pigeon", 90], ["lyingTwist", 90], ["relaxation", 180]] },
  { name: "Hatha", cover: "triangle", colors: ["#cfe5d6", "#78ab8d"], about: "Basic poses at a steady pace, with a rest at the end.",
    poses: [["easySeat", 45], ["catCow", 45], ["mountain", 30], ["tree", 30], ["warrior2", 30], ["triangle", 30], ["seatedFold", 45], ["bridge", 30], ["relaxation", 120]] },
];
// Where the body is just before each pose. The play button moves between this and the pose.
// Same joints, in the same order, as the pose's drawing above.
const STARTS = {
  kneeHug: {
    head: [148, 107], torso: [[80, 107], [104, 113], [129, 109]],
    far: [[[80, 107], [60, 76], [42, 109], [32, 113]]],
    near: [[[80, 107], [64, 73], [48, 109], [38, 113]], [[129, 109], [112, 113], [94, 113]]],
  },
  figureFourPull: {
    head: [156, 107], torso: [[84, 107], [110, 113], [137, 109]],
    far: [[[84, 107], [64, 76], [48, 109], [37, 113]]],
    work: [[[84, 107], [98, 74], [70, 83], [64, 74]]],
    near: [[[137, 109], [120, 113], [100, 113]]],
  },
  figureFour: {
    head: [160, 107], torso: [[90, 107], [114, 112], [141, 109]],
    far: [[[90, 107], [70, 76], [54, 109], [43, 113]]],
    work: [[[90, 107], [76, 74], [62, 109], [51, 113]]],
    near: [[[141, 109], [124, 113], [104, 113]]],
  },
  crossedLegRaise: {
    head: [156, 107], torso: [[84, 107], [110, 113], [137, 109]],
    work: [[[84, 107], [94, 73], [62, 66], [55, 59]]],
    near: [[[84, 107], [118, 90], [94, 76], [88, 68]], [[137, 109], [122, 97], [104, 82]]],
  },
  lowLunge: {
    head: [102, 15], torso: [[98, 80], [100, 58], [99, 35]],
    far: [[[98, 80], [84, 110], [52, 112], [43, 113]]],
    work: [[[98, 80], [132, 80], [146, 111], [157, 113]]],
    near: [[[99, 35], [103, 58], [122, 70]]],
  },
  sideLunge: {
    head: [101, 11], torso: [[98, 72], [99, 50], [100, 31]],
    far: [[[100, 31], [81, 45], [95, 51]], [[100, 31], [121, 45], [105, 51]]],
    near: [[[98, 72], [70, 80], [62, 110], [51, 113]]],
    work: [[[98, 72], [126, 91], [152, 111], [155, 101]]],
  },
  lizard: {
    head: [154, 53], torso: [[92, 86], [112, 70], [136, 62]],
    far: [[[92, 86], [66, 108], [34, 112], [25, 113]]],
    near: [[[136, 62], [140, 88], [144, 112]]],
    work: [[[92, 86], [120, 66], [122, 110], [133, 113]]],
  },
  lizardQuad: {
    head: [150, 53], torso: [[92, 90], [108, 72], [131, 62]],
    work: [[[92, 90], [64, 110], [30, 112], [21, 113]]],
    far: [[[131, 62], [136, 92], [142, 113]]],
    near: [[[92, 90], [124, 82], [122, 110], [133, 113]], [[131, 62], [146, 88], [156, 113]]],
  },
  camel: {
    head: [86, 11], torso: [[86, 76], [86, 54], [87, 32]],
    far: [[[86, 76], [86, 111], [122, 112], [130, 113]]],
    near: [[[86, 76], [82, 111], [116, 112], [124, 113]], [[87, 32], [106, 50], [90, 64]]],
  },
  downDog: {
    head: [154, 74], torso: [[86, 76], [110, 75], [134, 76]],
    near: [[[86, 76], [86, 111], [54, 110], [60, 113]], [[134, 76], [146, 94], [160, 113]]],
  },
  childsPose: {
    head: [166, 78], torso: [[96, 76], [122, 70], [146, 76]],
    near: [[[96, 76], [98, 111], [62, 112], [53, 113]], [[146, 76], [156, 94], [168, 113]]],
  },
  oneLegFold: {
    head: [73, 17], torso: [[68, 105], [69, 70], [71, 38]],
    work: [[[68, 105], [104, 109], [142, 110], [145, 99]]],
    near: [[[68, 105], [100, 100], [80, 112]], [[71, 38], [80, 60], [98, 70]]],
  },
  shoulderStretch: {
    head: [156, 97], torso: [[89, 94], [112, 93], [135, 93]],
    far: [[[89, 94], [55, 94], [22, 94], [13, 95]], [[135, 93], [121, 82], [108, 90]]],
    near: [[[89, 94], [55, 97], [22, 98], [13, 100]]],
    work: [[[135, 93], [139, 108], [149, 120]]],
  },
  threadNeedle: {
    face: -1,
    head: [57, 70], torso: [[126, 76], [102, 72], [78, 76]],
    near: [[[126, 76], [124, 110], [156, 111], [165, 113]], [[78, 76], [77, 94], [75, 112]]],
    work: [[[78, 76], [82, 94], [84, 112]]],
  },
  hamstring: {
    head: [160, 107], torso: [[92, 107], [116, 112], [141, 109]],
    far: [[[92, 107], [58, 110], [24, 111], [20, 102]]],
    work: [[[92, 107], [72, 76], [56, 109], [45, 110]]],
    near: [[[141, 109], [124, 113], [102, 113]]],
  },
  kneelingHamstring: {
    head: [90, 8], torso: [[80, 72], [82, 50], [84, 28]],
    far: [[[80, 72], [79, 108], [47, 104], [41, 113]], [[84, 28], [84, 51], [82, 73]]],
    work: [[[80, 72], [112, 91], [140, 110], [147, 100]]],
    near: [[[84, 28], [78, 51], [74, 73]]],
  },
  pigeon: {
    head: [113, 27], torso: [[80, 94], [93, 70], [104, 46]],
    far: [[[80, 94], [48, 107], [20, 109], [11, 112]], [[104, 46], [122, 72], [136, 104]]],
    near: [[[104, 46], [116, 78], [126, 111]]],
    work: [[[80, 94], [112, 107], [84, 113]]],
  },
  butterfly: {
    head: [76, 17], torso: [[70, 105], [71, 70], [74, 38]],
    near: [[[70, 105], [104, 94], [116, 111], [126, 112]], [[74, 38], [90, 68], [112, 84]]],
  },
  bridge: {
    head: [44, 107], torso: [[112, 107], [88, 111], [64, 107]],
    far: [[[112, 107], [132, 78], [142, 109], [153, 113]]],
    near: [[[112, 107], [128, 78], [138, 110], [149, 113]], [[64, 107], [84, 112], [108, 112]]],
  },
  lyingTwist: {
    head: [40, 58], torso: [[108, 58], [84, 58], [62, 58]],
    far: [[[62, 58], [62, 36], [60, 14]], [[62, 58], [62, 80], [60, 102]]],
    near: [[[108, 58], [136, 52], [164, 52], [173, 52]]],
    work: [[[108, 58], [136, 64], [164, 64], [173, 64]]],
  },
  relaxation: {
    head: [160, 107], torso: [[92, 109], [116, 108], [141, 108]],
    near: [[[92, 109], [76, 78], [58, 110], [47, 113]], [[141, 108], [128, 92], [112, 98]]],
  },
  mountain: {
    head: [100, -25], torso: STAND,
    near: [...TWO_LEGS, [[100, -4], [87, 18], [84, 41]], [[100, -4], [113, 18], [116, 41]]],
  },
  raisedArms: {
    head: [100, -25], torso: STAND,
    near: [...TWO_LEGS, [[100, -4], [80, 13], [98, 8]], [[100, -4], [120, 13], [102, 8]]],
  },
  forwardFold: {
    head: [93, -24], torso: [[90, 42], [90, 19], [92, -3]],
    near: [[[90, 42], [90, 76], [90, 109], [101, 113]], [[92, -3], [98, 20], [101, 42]]],
  },
  chair: {
    head: [97, -25], torso: [[94, 41], [95, 18], [96, -4]],
    far: [[[96, -4], [100, 19], [103, 42]]],
    near: [[[94, 41], [96, 76], [97, 110], [108, 113]], [[96, -4], [102, 18], [107, 41]]],
  },
  plank: {
    head: [158, 62], torso: [[98, 76], [118, 74], [138, 69]],
    near: [[[98, 76], [98, 111], [66, 111], [57, 113]], [[138, 69], [140, 91], [140, 112]]],
  },
  cobra: {
    head: [155, 104], torso: [[88, 106], [112, 105], [134, 106]],
    near: [[[88, 106], [52, 109], [18, 111], [8, 113]], [[134, 106], [118, 98], [138, 112]]],
  },
  sphinx: {
    head: [151, 104], torso: [[84, 107], [108, 106], [130, 106]],
    near: [[[84, 107], [48, 109], [14, 111], [5, 113]], [[130, 106], [134, 111], [158, 112]]],
  },
  threeLegDog: {
    head: [135, 98], torso: [[94, 42], [110, 58], [125, 77]],
    far: [[[94, 42], [77, 76], [60, 109], [71, 113]]],
    near: [[[125, 77], [142, 95], [160, 113]]],
    work: [[[94, 42], [80, 76], [64, 109], [75, 113]]],
  },
  highLunge: {
    head: [99, 17], torso: [[94, 82], [94, 60], [97, 38]],
    far: [[[94, 82], [72, 109], [38, 111], [43, 114]], [[97, 38], [106, 60], [122, 74]]],
    near: [[[97, 38], [103, 61], [120, 76]]],
    work: [[[94, 82], [130, 84], [133, 110], [144, 113]]],
  },
  warrior2: {
    head: [90, -15], torso: [[90, 50], [90, 28], [90, 6]],
    near: [[[90, 50], [62, 80], [35, 108], [27, 113]], [[90, 6], [78, 28], [72, 50]], [[90, 6], [102, 28], [108, 50]]],
    work: [[[90, 50], [112, 80], [133, 109], [145, 113]]],
  },
  reverseWarrior: {
    head: [98, 6], torso: [[98, 71], [98, 49], [98, 27]],
    near: [[[98, 71], [66, 90], [35, 108], [27, 113]], [[98, 27], [70, 26], [46, 26]], [[98, 27], [126, 26], [150, 26]]],
    work: [[[98, 71], [133, 77], [133, 109], [145, 113]]],
  },
  triangle: {
    face: "front",
    head: [94, -18], torso: [[94, 47], [94, 25], [94, 3]],
    near: [[[94, 47], [72, 78], [50, 109], [42, 113]], [[94, 3], [118, 3], [142, 3]], [[94, 3], [70, 3], [46, 3]]],
    work: [[[94, 47], [115, 78], [134, 109], [146, 113]]],
  },
  tree: {
    head: [100, -25], torso: STAND,
    near: [[[100, 41], [97, 76], [97, 109], [90, 113]], [[100, -4], [80, 13], [98, 8]], [[100, -4], [120, 13], [102, 8]]],
    work: [[[100, 41], [106, 76], [107, 109], [114, 113]]],
  },
  kneeLift: {
    head: [97, -25], torso: [[94, 41], [94, 18], [96, -4]],
    far: [[[94, 41], [94, 76], [94, 109], [105, 113]]],
    near: [[[96, -4], [102, 18], [106, 41]]],
    work: [[[94, 41], [97, 76], [97, 109], [108, 113]]],
  },
  warrior3: {
    head: [95, -25], torso: [[92, 42], [92, 18], [94, -4]],
    far: [[[92, 42], [94, 76], [92, 109], [103, 113]]],
    near: [[[94, -4], [100, 18], [106, 40]]],
    work: [[[92, 42], [87, 76], [78, 108], [88, 113]]],
  },
  dancer: {
    head: [95, -25], torso: [[92, 43], [92, 20], [94, -3]],
    far: [[[92, 43], [93, 76], [92, 109], [103, 113]], [[94, -3], [102, 19], [107, 42]]],
    near: [[[94, -3], [88, 20], [80, 42]]],
    work: [[[92, 43], [88, 77], [62, 98], [54, 105]]],
  },
  seatedFold: {
    head: [73, 17], torso: [[68, 105], [69, 70], [71, 38]],
    far: [[[68, 105], [104, 107], [141, 108], [143, 97]]],
    near: [[[68, 105], [104, 109], [142, 110], [145, 99]], [[71, 38], [80, 60], [98, 70]]],
  },
  easySeat: {
    head: [100, 33], torso: [[100, 102], [100, 78], [100, 54]],
    far: [[[100, 102], [134, 100], [92, 112]]],
    near: [[[100, 102], [66, 100], [108, 112]], [[100, 54], [86, 76], [96, 95]], [[100, 54], [114, 76], [104, 95]]],
  },
};

// ---------- Drawing the person ----------

const num = n => n.toFixed(1);
const toward = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// A rounded shape that gets thinner from a to b
function limbPart(a, b, ra, rb, cls) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, ny] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const p = (c, r) => `${num(c[0] + nx * r)} ${num(c[1] + ny * r)}`;
  return `<path class="${cls}" d="M${p(a, ra)}L${p(b, rb)}A${rb} ${rb} 0 0 0 ${p(b, -rb)}L${p(a, -ra)}A${ra} ${ra} 0 0 0 ${p(a, ra)}z"/>`;
}

function drawLeg([hip, knee, ankle, toe], shade) {
  const cuff = toward(knee, ankle, 0.72);
  // Seated poses have no toe point, so carry on a little past the ankle.
  const length = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]);
  const foot = toe ?? toward(knee, ankle, 1 + 7 / length);
  return limbPart(ankle, foot, 3.6, 2.4, `skin ${shade}`) + limbPart(knee, ankle, 5.6, 3.3, `skin ${shade}`)
    + limbPart(knee, cuff, 6, 4.4, `pants ${shade}`) + limbPart(hip, knee, 8.6, 6, `pants ${shade}`);
}

function drawArm([shoulder, elbow, hand], shade) {
  const active = shade === "active";
  const wrist = toward(elbow, hand, 0.8);
  return limbPart(elbow, hand, 3.6, 2.6, `skin ${shade}`) + `<circle class="skin ${shade}" cx="${num(hand[0])}" cy="${num(hand[1])}" r="3.7"/>`
    + limbPart(shoulder, elbow, 4.8, 3.7, `${active ? "sleeve" : "skin"} ${shade}`) + (active ? limbPart(elbow, wrist, 3.9, 3.4, `sleeve ${shade}`) : "");
}

function drawTorso([hip, bend, shoulder], front) {
  const control = [0, 1].map(i => 2 * bend[i] - (hip[i] + shoulder[i]) / 2);
  const at = t => [0, 1].map(i => (1 - t) ** 2 * hip[i] + 2 * t * (1 - t) * control[i] + t * t * shoulder[i]);
  const [hipWide, waist, chest] = front ? [10.5, 8.5, 11.5] : [9.2, 7, 8.4];
  const width = t => t < .4 ? hipWide + (waist - hipWide) * t / .4 : waist + (chest - waist) * Math.sin((t - .4) / .6 * Math.PI / 2);
  const band = (from, to, cls) => {
    const sides = [[], []];
    for (let i = 0; i <= 8; i++) {
      const t = from + (to - from) * i / 8;
      const [p, q] = [at(Math.max(0, t - .02)), at(Math.min(1, t + .02))];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [nx, ny] = [-(q[1] - p[1]) / length * width(t), (q[0] - p[0]) / length * width(t)];
      const [x, y] = at(t);
      sides[0].push(`${num(x + nx)},${num(y + ny)}`);
      sides[1].unshift(`${num(x - nx)},${num(y - ny)}`);
    }
    return `<polygon class="${cls}" points="${sides.flat().join(" ")}"/>`;
  };
  const cap = (c, r, cls) => `<circle class="${cls}" cx="${num(c[0])}" cy="${num(c[1])}" r="${r}"/>`;
  return cap(hip, hipWide, "pants") + cap(shoulder, front ? 8 : 7.6, "shirt") + band(.2, .5, "skin") + band(0, .27, "pants") + band(.44, 1, "shirt");
}

function drawHead(head, shoulder, face) {
  const length = Math.hypot(head[0] - shoulder[0], head[1] - shoulder[1]) || 1;
  const up = [(head[0] - shoulder[0]) / length, (head[1] - shoulder[1]) / length];
  const flip = face === -1 ? -1 : 1;
  // Local drawing has the top of the head at -y and a profile looking toward +x.
  const matrix = [-up[1] * flip, up[0] * flip, -up[0], -up[1], head[0], head[1]].map(num).join(" ");
  const art = {
    front: `<circle class="hair" cy="-12" r="4.6"/><circle class="hair" cy="-1" r="10.4"/><path class="skin" d="M-7.6 -1C-4 -3 1 -4.5 3-6.5 4-4 6-2.5 7.6-1 7.8 5 4.5 10 0 10S-7.8 5-7.6-1z"/>
      <circle class="eye" cx="-3.2" cy="2" r="1.1"/><circle class="eye" cx="3.2" cy="2" r="1.1"/><path class="line" d="M-2 6Q0 7.4 2 6"/>`,
    back: `<circle class="hair" cy="-1" r="10.4"/><circle class="hair bun" cy="-4" r="4.8"/>`,
  }[face] ?? `<circle class="hair" cx="-9.5" cy="-6.5" r="4.8"/>
      <path class="skin" d="M2-9C7-8.5 8.8-5 8.8-2L11.6 2 9.2 3.2 9.4 5.6 8 6.4C7.8 9 5.5 10 2.5 9.4L-3 7-4-2z"/>
      <path class="hair" d="M7.6-6.4C5-12.5-3-13.2-7.6-9-12-4.5-10.8 4-5.4 8.2-3.4 6.5-3 3-2.2.6 1-.8 3-3.4 3.6-6.2 5-5.6 6.4-5.8 7.6-6.4z"/>
      <circle class="skin" cx="-1.6" cy="2" r="2.1"/><circle class="eye" cx="6.2" cy="-.6" r="1.15"/><path class="line" d="M6 5.6L8.4 5.2"/>`;
  return `<g transform="matrix(${matrix})">${art}</g>`;
}

function drawFrame(frame, pose) {
  const [hip, , shoulder] = frame.torso;
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;
  const across = toward([0, 0], [hip[1] - shoulder[1], shoulder[0] - hip[0]], 1 / Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1]));
  const arms = { far: "", near: "", active: "" };
  const legs = { far: "", near: "", active: "" };
  for (const [key, shade] of [["far", "far"], ["near", "near"], ["work", "active"]]) {
    for (const limb of frame[key] ?? []) {
      if (!same(limb[0], shoulder)) {
        legs[shade] += drawLeg(limb, shade);
        continue;
      }
      if (!pose.chestFront) {
        arms[shade] += drawArm(limb, shade);
        continue;
      }
      const side = Math.sign((limb[1][0] - shoulder[0]) * across[0] + (limb[1][1] - shoulder[1]) * across[1]);
      const root = [0, 1].map(i => shoulder[i] + across[i] * side * 8);
      arms[shade] += drawArm([root, ...limb.slice(1)], shade === "far" ? "near" : shade);
    }
  }
  // From behind, an arm in front of the chest is mostly hidden by the body.
  const farArmsHidden = !pose.chestFront || pose.face === "back";
  const active = legs.active + arms.active;
  const neck = limbPart(shoulder, toward(shoulder, frame.head, 0.75), 4.4, 3.8, "skin");
  return (farArmsHidden ? arms.far : "") + legs.far + (pose.workBehind ? active : "")
    + neck + drawTorso(frame.torso, pose.chestFront) + drawHead(frame.head, shoulder, frame.face ?? pose.face)
    + legs.near + (pose.workBehind ? "" : legs.active) + (farArmsHidden ? "" : arms.far) + arms.near + (pose.workBehind ? "" : arms.active);
}

// The small L or R beside the orange hand or foot. It is the person's own left or right.
function drawTag(frame, pose, side, mirrored) {
  const limb = frame.work?.[0];
  const opposite = { left: "right", right: "left" };
  const worked = frame.worked ?? (pose.worksOther ? opposite[side] : side);
  if (!limb || !worked) return "";
  const [before, end] = limb.slice(-2);
  const [x, y] = toward(before, end, 1 + 12 / (Math.hypot(end[0] - before[0], end[1] - before[1]) || 1));
  const tagX = Math.min(190, Math.max(10, mirrored ? 200 - x : x));
  const tagY = Math.min(118, Math.max(pose.tall ? -44 : 10, y));
  const size = pose.tall ? 1.3 : 1; // tall drawings are shown smaller, so the letter is made bigger
  return `<g class="tag" transform="translate(${num(tagX)} ${num(tagY)}) scale(${size})"><circle r="8"/><text y="3.9">${worked[0].toUpperCase()}</text></g>`;
}

function drawFigure(frame, poseId, side) {
  const pose = POSES[poseId];
  const mirrored = pose.base && side && side !== pose.base;
  return `<g ${mirrored ? 'transform="translate(200 0) scale(-1 1)"' : ""}>${drawFrame(frame, pose)}</g>${drawTag(frame, pose, side, mirrored)}`;
}

function drawPose(poseId, side) {
  const pose = POSES[poseId];
  const shadow = pose.mat ? `<path class="mat" d="M30 86H170L194 112H6z"/>` : pose.seenFromAbove ? "" : `<ellipse class="shadow" cx="100" cy="118" rx="88" ry="4"/>`;
  return `<svg class="pose" viewBox="${pose.tall ? "0 -56 200 182" : "0 -8 200 138"}" aria-hidden="true">
    ${shadow}<g class="figure">${drawFigure(pose.frames[0], poseId, side)}</g></svg>`;
}

// ---------- Pose animation ----------

const mix = (a, b, t) => a + (b - a) * t;

// Move a chain of joints part of the way from one position to another. Each piece turns
// at its joint, so arms and legs keep their length instead of shrinking on the way.
function mixChain(from, to, t, root) {
  const points = [root ?? [mix(from[0][0], to[0][0], t), mix(from[0][1], to[0][1], t)]];
  for (let i = 1; i < from.length; i++) {
    const [a, b] = [from, to].map(chain => [chain[i][0] - chain[i - 1][0], chain[i][1] - chain[i - 1][1]]);
    const start = Math.atan2(a[1], a[0]);
    let turn = Math.atan2(b[1], b[0]) - start;
    if (turn > Math.PI) turn -= 2 * Math.PI;
    if (turn < -Math.PI) turn += 2 * Math.PI;
    const length = mix(Math.hypot(...a), Math.hypot(...b), t);
    const [x, y] = points[i - 1];
    points.push([x + length * Math.cos(start + turn * t), y + length * Math.sin(start + turn * t)]);
  }
  return points;
}

function mixFrames(from, to, t) {
  const [hip, bend, shoulder, head] = mixChain([...from.torso, from.head], [...to.torso, to.head], t);
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const limbs = key => from[key]?.map((limb, i) => {
    // Keep arms on the shoulder and legs on the hip.
    const root = same(limb[0], from.torso[2]) ? shoulder : same(limb[0], from.torso[0]) ? hip : undefined;
    return mixChain(limb, to[key][i], t, root);
  });
  return { head, torso: [hip, bend, shoulder], far: limbs("far"), near: limbs("near"), work: limbs("work"),
    face: (t < 0.5 ? from : to).face, worked: (t < 0.5 ? from : to).worked };
}

// Play a pose drawing: back to the start position, hold, into the pose, hold.
// Returns a function that stops it and puts the drawing back in the pose.
function animatePose(svg, poseId, side, { rounds = 2, onEnd = () => {} } = {}) {
  const pose = POSES[poseId].frames[0];
  const other = POSES[poseId].frames[1] ?? STARTS[poseId];
  const figure = svg.querySelector(".figure");
  const [out, wait, into, hold] = [900, 400, 1300, 900];
  const ease = t => t * t * (3 - 2 * t);
  const began = performance.now();
  let request;

  function stop() {
    cancelAnimationFrame(request);
    figure.innerHTML = drawFigure(pose, poseId, side);
    onEnd();
  }
  function step(now) {
    if (!svg.isConnected) return; // the screen has moved on to another drawing
    const elapsed = Math.max(0, now - began);
    const round = out + wait + into + hold;
    if (elapsed >= round * rounds) return stop();
    const time = elapsed % round;
    const away = time < out ? time / out : time < out + wait ? 1 : Math.max(0, 1 - (time - out - wait) / into);
    figure.innerHTML = drawFigure(mixFrames(pose, other, ease(away)), poseId, side);
    request = requestAnimationFrame(step);
  }
  request = requestAnimationFrame(step);
  return stop;
}

function poseCue(poseId, side) {
  const other = side === "left" ? "right" : "left";
  const capital = side ? side[0].toUpperCase() + side.slice(1) : "";
  return POSES[poseId].cue
    .replaceAll("{Side}", capital).replaceAll("{side}", side).replaceAll("{other}", other);
}
