const BACKGROUND = "#101010"
const FOREGROUND = "#50FF50"
console.log(game)
game.width = 800
game.height = 800
const ctx = game.getContext("2d")
console.log(ctx)

function clear() {
  ctx.fillStyle=BACKGROUND
  ctx.fillRect(0 , 0 , game.width , game.height)
} 
function project(x , y , z) {
  clear()
  ctx.fillStyle = FOREGROUND
  ctx.fillRect(0 , 0 , 10 , 10)
}

project()


