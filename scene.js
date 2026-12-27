// Landscapes drawn in code: the home screen, the picture cards, and the screen headers.
// Colors come from the variables at the top of style.css.

// Each tree is [x, y of the base, size].
function drawTrees(trees) {
  return trees.map(([x, y, s]) => {
    const half = [[0, 34], [7, 21], [4, 21], [10, 10], [6, 10], [12, 0]]; // right edge, top to bottom
    const left = half.map(([dx, up]) => `${x - dx * s},${y - up * s}`).reverse();
    const right = half.map(([dx, up]) => `${x + dx * s},${y - up * s}`);
    return `<polygon points="${[...right, ...left].join(" ")}"/>`;
  }).join("");
}

let sceneCount = 0;

// sun is [x, y, radius]. peaks swaps the round hills for mountains. fade blends the bottom
// into the page. cat adds the cat in front of the sun.
function drawLandscape({ sun, trees = [], peaks = false, fade = false, cat = false }) {
  const id = `scene${sceneCount++}`;
  const everywhere = `x="-1440" width="3240"`;
  const land = `
    ${peaks
      ? `<path class="hillFar" d="M0 170L70 92l42 46 62-86 74 92 44-48 68 74v70H0z"/>
         <path class="hillMid" d="M0 196l84-60 70 46 66-52 140 74v36H0z"/>`
      : `<path class="hillFar" d="M0 150q60-34 130-8t120-10 110 4v104H0z"/>
         <path class="hillMid" d="M0 172q80-26 170 0t190-14v82H0z"/>`}
    <g class="trees">${drawTrees(trees)}</g>
    <path class="${fade ? "ground" : "hillNear"}" d="M0 196q90-22 190-4t170-8v56H0z"/>`;
  // Flipped copies on each side join up at the edges, so the land fills any screen width.
  const copies = ["translate(-720 0)", "scale(-1 1)", "", "translate(720 0) scale(-1 1)", "translate(720 0)"];
  return `<svg class="landscape" viewBox="0 0 360 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="${id}sky" x2="0" y2="1"><stop class="skyTop"/><stop class="skyLow" offset=".75"/></linearGradient>
      <linearGradient id="${id}fade" x2="0" y2="1"><stop class="page" stop-opacity="0"/><stop class="page" offset="1"/></linearGradient>
    </defs>
    <rect class="skyAbove" ${everywhere} y="-900" height="901"/>
    <rect ${everywhere} height="240" fill="url(#${id}sky)"/>
    <circle class="sun" cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}"/>
    ${copies.map(move => `<g transform="${move}">${land}</g>`).join("")}
    ${fade ? `<rect ${everywhere} y="190" height="51" fill="url(#${id}fade)"/>` : ""}
    ${cat ? `<image href="icons/cat.svg" x="105" y="104" width="150" height="124"/>` : ""}
  </svg>`;
}

// The sun is higher on the cards for longer workouts.
const LANDSCAPES = {
  home: { sun: [180, 104, 66], fade: true, cat: true,
    trees: [[14, 188, 1.25], [38, 187, .95], [58, 184, 1.1], [82, 183, .7], [288, 186, .75], [308, 187, 1.05], [330, 188, .9], [350, 189, 1.35]] },
  short: { sun: [90, 146, 38], trees: [[290, 196, 1.6], [322, 198, 1.2]] },
  medium: { sun: [180, 96, 38], trees: [[40, 198, 1.3], [70, 196, 1.7], [310, 196, 1.2]] },
  full: { sun: [262, 58, 38], trees: [[24, 198, 1.7], [56, 197, 1.3], [84, 194, 1.6], [250, 194, 1.2], [282, 196, 1.7], [330, 198, 1.4]] },
  build: { sun: [80, 62, 30], peaks: true },
  header: { sun: [322, 84, 36], trees: [[300, 188, 1.1], [274, 186, .8]], fade: true },
};

for (const spot of document.querySelectorAll("[data-landscape]")) {
  spot.insertAdjacentHTML("afterbegin", drawLandscape(LANDSCAPES[spot.dataset.landscape]));
}
