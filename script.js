const grid = [
  ["1.jpg","2.jpg","3.jpg","4.jpg","5.jpg","6.jpg"],
  ["7.jpg","8.jpg","9.jpg","10.jpg","11.jpg","12.jpg"],
  ["13.jpg","14.jpg","15.jpg","16.jpg","17.jpg","18.jpg"],
  ["19.jpg","20.jpg","21.jpg","22.jpg","23.jpg","24.jpg"],
];

let x = 2;
let y = 1;

const viewer = document.getElementById("viewer");

function render() {
  viewer.innerHTML = "";

  const cells = [
    { cls: "center", src: grid[y][x] },
    { cls: "top", src: grid[y - 1]?.[x] },
    { cls: "bottom", src: grid[y + 1]?.[x] },
    { cls: "left", src: grid[y]?.[x - 1] },
    { cls: "right", src: grid[y]?.[x + 1] }
  ];

  cells.forEach(c => {
    if (!c.src) return;
    const div = document.createElement("div");
    div.className = `cell ${c.cls}`;
    div.innerHTML = `<img src="${c.src}">`;
    viewer.appendChild(div);
  });
}

/* перемещение как на кубике */
function move(dir) {
  if (dir === "up" && grid[y - 1]) y--;
  if (dir === "down" && grid[y + 1]) y++;
  if (dir === "left" && grid[y][x - 1]) x--;
  if (dir === "right" && grid[y][x + 1]) x++;
  render();
}

/* свайпы */
let sx = 0, sy = 0;

viewer.addEventListener("touchstart", e => {
  sx = e.touches[0].clientX;
  sy = e.touches[0].clientY;
});

viewer.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - sx;
  const dy = e.changedTouches[0].clientY - sy;

  if (Math.abs(dx) > Math.abs(dy)) {
    dx > 0 ? move("left") : move("right");
  } else {
    dy > 0 ? move("up") : move("down");
  }
});

render();

let mouseDown = false;
let mx = 0;
let my = 0;

viewer.addEventListener("mousedown", e => {
  mouseDown = true;
  mx = e.clientX;
  my = e.clientY;
});

document.addEventListener("mouseup", () => {
  mouseDown = false;
});

document.addEventListener("mousemove", e => {
  if (!mouseDown) return;

  const dx = e.clientX - mx;
  const dy = e.clientY - my;

  if (Math.abs(dx) > Math.abs(dy)) {
    dx > 40 ? move("left") : dx < -40 ? move("right") : null;
  } else {
    dy > 40 ? move("up") : dy < -40 ? move("down") : null;
  }

  mouseDown = false;
});

document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") move("up");
  if (e.key === "ArrowDown") move("down");
  if (e.key === "ArrowLeft") move("left");
  if (e.key === "ArrowRight") move("right");
});

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");

let scale = 1;
let startDist = 0;

/* открыть */
viewer.addEventListener("click", e => {

  const cell = e.target.closest(".cell");

  // если клик не по ячейке — выходим
  if (!cell) return;

  // если это НЕ центральная — ничего не делаем
  if (!cell.classList.contains("center")) return;

  const img = cell.querySelector("img");
  if (!img) return;

  lightbox.style.display = "flex";
  lightboxImg.src = img.src;

  scale = 1;
  lightboxImg.style.transform = "scale(1)";
});

/* закрыть */
lightbox.addEventListener("click", () => {
  lightbox.style.display = "none";
});

/* zoom колесом (ПК) */
lightbox.addEventListener("wheel", e => {
  e.preventDefault();
  scale += e.deltaY * -0.001;
  scale = Math.min(Math.max(1, scale), 4);
  lightboxImg.style.transform = `scale(${scale})`;
});

/* pinch zoom (телефон) */
lightbox.addEventListener("touchmove", e => {
  if (e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (!startDist) startDist = dist;
    scale = dist / startDist;
    scale = Math.min(Math.max(1, scale), 4);

    lightboxImg.style.transform = `scale(${scale})`;
  }
});

lightbox.addEventListener("touchend", () => {
  startDist = 0;
});
