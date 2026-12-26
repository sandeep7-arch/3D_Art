
const BACKGROUND = "#101010";
const FOREGROUND = "#50FF50";

const game = document.getElementById("game");
console.log(game);
game.width = 800;
game.height = 800;
const ctx = game.getContext("2d");
console.log(ctx);

const FPS = 60;
let angle = 0;
const dz = 1;
let vs = [];
let fs = [];

async function loadPenguin() {
    const response = await fetch("./penger.json");

    if (!response.ok) {
        throw new Error("Could not load EARTH mesh");
    }

    const mesh = await response.json();

    vs = mesh.vs;
    fs = mesh.fs;

    console.log("Vertices:", vs.length);
    console.log("Faces:", fs.length);

}

function clear() {
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, game.width, game.height);
}

function line(p1, p2) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = FOREGROUND;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
}

function screen({ x, y }) {
  const s = 10;
  clear();
  ctx.fillStyle = FOREGROUND;
  ctx.fillRect(x - s / 2, y - s / 2, s, s);
}

function Translate({ x, y }) {
  return { x: ((x + 1) / 2) * game.width, y: ((1 - y) / 2) * game.height};
}

function translate_z({ x, y, z }, dz) {
  return { x, y, z: z + dz };
}

function rotate_xz({x , y , z} , theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return {x : x*c-z*s,
          y,
          z : x*s+z*c
  };
}
function rotate({x , y , z} , theta) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return {x : x*c-y*s,
          y : x*s+y*c,
          z 
  };
}
function project({x , y , z}) {
  return {x : x/z , y : y/z};
}

function frame() {
  let dt = 1/FPS; 
  angle += Math.PI*dt;
  clear();
  for(const f of fs) {
    for(let i = 0 ; i < f.length ; i++) {
      const a = vs[f[i]];
      const b = vs[f[(i+1)%f.length]];
      line(
      (Translate(project(translate_z(rotate_xz(a , angle) , dz)))),
      (Translate(project(translate_z(rotate_xz(b , angle) , dz))))
      )
    }
  }


  requestAnimationFrame(frame);
  // setTimeout(frame , 1000/FPS);
}
//loadDNA();
//setTimeout(frame , 1000/FPS);


async function init() {
  await loadPenguin();

  requestAnimationFrame(frame);
}

init();





