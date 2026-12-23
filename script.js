const $ = id => document.getElementById(id);
document.querySelector("[data-name]").textContent = CONFIG.name;
$("from").textContent = CONFIG.from;
$("msg").textContent = CONFIG.message;
const days = Math.ceil((new Date(CONFIG.visit) - new Date()) / 864e5);
$("count").textContent = days > 1 ? days + " sleeps to go!" : days === 1 ? "1 sleep to go!" : days === 0 ? "It’s today!" : "What a ride that was!";

const ride = p => $("cart").setAttribute("startOffset", p + "%");
ride(0);
const show = id => ["s1", "s2", "s3"].forEach(s => $(s).hidden = s !== id);

$("bar").oninput = e => {
  const v = +e.target.value;
  $("barText").textContent = v < 50 ? "Bar is up" : v < 100 ? "Keep pulling…" : "Click!";
  if (v === 100) setTimeout(() => show("s2"), 600);
};

let power = 0, done = false;
setInterval(() => { if (!done && power > 0) set(power - 2); }, 250);
function set(v) {
  power = Math.max(0, Math.min(100, v));
  $("hill").value = power;
  ride(power * .28);
}
$("climb").onclick = () => {
  if (done) return;
  set(power + 9);
  if (power === 100) {
    done = true;
    let p = 28;
    const drop = setInterval(() => {
      ride(p += 3);
      if (p >= 90) { clearInterval(drop); show("s3"); paint(); }
    }, 30);
  }
};

const c = $("foil"), g = c.getContext("2d");
let revealed = false, down = false, last;
function paint() {
  c.width = c.clientWidth; c.height = c.clientHeight;
  g.fillStyle = "#b9bfd6"; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#1b1464"; g.font = "800 22px Nunito, sans-serif"; g.textAlign = "center";
  g.fillText("Scratch here!", c.width / 2, c.height / 2);
  g.globalCompositeOperation = "destination-out";
  g.lineWidth = 44; g.lineCap = "round";
}
function scratch(e) {
  if (!down || revealed) return;
  const r = c.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + .1, y); g.stroke();
  last = [x, y];
}
c.onpointerdown = e => { down = true; last = null; c.setPointerCapture(e.pointerId); scratch(e); };
c.onpointermove = scratch;
c.onpointerup = c.onpointercancel = () => {
  down = false;
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < d.length; i += 64) { total++; if (!d[i]) clear++; }
  if (clear / total > .45) reveal();
};
function reveal() {
  if (revealed) return;
  revealed = true;
  c.hidden = true; $("skip").hidden = true; $("after").hidden = false;
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = ["#ffd23f", "#ff3b5c", "#2ee6c5", "#fff"][i % 4];
    bit.style.animationDelay = Math.random() + "s";
    document.body.append(bit);
    setTimeout(() => bit.remove(), 4500);
  }
}
$("skip").onclick = reveal;
$("again").onclick = () => location.reload();
document.querySelectorAll(".pick").forEach(b => b.onclick = () => {
  document.querySelectorAll(".pick").forEach(o => o.setAttribute("aria-pressed", o === b));
  $("picked").textContent = "Great choice. Tell us when you see us!";
});

const song = $("song"), sound = $("sound");
const label = () => sound.textContent = song.paused ? "Play music" : "Pause music";
song.onplay = song.onpause = label;
const stopWaiting = () => ["pointerup", "click", "keydown"].forEach(t => document.removeEventListener(t, start));
function start(e) {
  if (e && e.target === sound) return;
  song.play().then(stopWaiting).catch(() => {});
}
["pointerup", "click", "keydown"].forEach(t => document.addEventListener(t, start));
sound.onclick = () => {
  stopWaiting();
  song.paused ? song.play() : song.pause();
};
start();
