import { Pen, bodyFront, AMIT, PRINCIPAL, RIYA, RIYA_GHOST, STUDENT, Outfit, FrontOpts } from "../../src/videos/bandkamra/toon";
type Cell = { o: Outfit; f: FrontOpts; label: string; ghost?: boolean };
const L = -2.1; // light from the upper left
const cells: Cell[] = [
  { o: AMIT, f: { mode: "stand", expr: "neutral" }, label: "Amit – new teacher" },
  { o: AMIT, f: { mode: "stand", expr: "worried", prop: ["torch", 0] }, label: "Amit – torch, night" },
  { o: AMIT, f: { mode: "stand", expr: "scared", prop: ["torch", 0.4] }, label: "Amit – scared" },
  { o: AMIT, f: { mode: "stand", expr: "terror", prop: ["diary", 0] }, label: "Amit – terror (diary)" },
  { o: AMIT, f: { mode: "stand", expr: "tearful" }, label: "Amit – tearful" },
  { o: AMIT, f: { mode: "sit", expr: "smile", prop: ["copies", 0] }, label: "Amit – checking copies" },
  { o: PRINCIPAL, f: { mode: "stand", expr: "stern" }, label: "Principal – stern" },
  { o: PRINCIPAL, f: { mode: "stand", expr: "sad" }, label: "Principal – sad (the story)" },
  { o: PRINCIPAL, f: { mode: "stand", expr: "shock", prop: ["key", 0] }, label: "Principal – shock (the key)" },
  { o: RIYA, f: { mode: "stand", expr: "smile_closed", prop: ["diary", 0] }, label: "Riya – flashback, 15 yrs ago" },
  { o: RIYA, f: { mode: "sit", expr: "smile" }, label: "Riya – in class" },
  { o: RIYA, f: { mode: "stand", expr: "nervous" }, label: "Riya – locked in, afraid" },
  { o: RIYA_GHOST, f: { mode: "stand", expr: "hollow", back: true }, label: "Ghost Riya – back turned", ghost: true },
  { o: RIYA_GHOST, f: { mode: "stand", expr: "hollow_sad" }, label: "Ghost Riya – empty eyes", ghost: true },
  { o: RIYA_GHOST, f: { mode: "stand", expr: "hollow" }, label: "Ghost Riya – 'sab chale gaye'", ghost: true },
  { o: RIYA_GHOST, f: { mode: "stand", expr: "hollow_smile" }, label: "Ghost Riya – 'dhanyavaad sir'", ghost: true },
  { o: STUDENT(0), f: { mode: "stand", expr: "smile" }, label: "Students (day)" },
  { o: STUDENT(1), f: { mode: "stand", expr: "grin" }, label: "" },
];
const W = 300, H = 500, COLS = 6, PADT = 70, ROWH = H + 40;
const cv = document.createElement("canvas");
cv.width = COLS * W; cv.height = PADT + Math.ceil(cells.length / COLS) * ROWH;
const g = cv.getContext("2d")!;
const bg = g.createLinearGradient(0, 0, 0, cv.height); bg.addColorStop(0, "#1a1e30"); bg.addColorStop(1, "#0d0f1a");
g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
g.fillStyle = "#e8e4f0"; g.font = "bold 34px sans-serif"; g.fillText("स्कूल का बंद कमरा — characters for approval", 24, 46);
cells.forEach((c, i) => {
  const x = (i % COLS) * W, y = PADT + Math.floor(i / COLS) * ROWH;
  if (c.ghost) { const gl = g.createRadialGradient(x + W / 2, y + H / 2, 20, x + W / 2, y + H / 2, 240); gl.addColorStop(0, "rgba(150,190,230,0.28)"); gl.addColorStop(1, "rgba(150,190,230,0)"); g.fillStyle = gl; g.fillRect(x, y, W, H); }
  else { g.fillStyle = "rgba(255,240,200,0.06)"; g.beginPath(); g.ellipse(x + W / 2, y + H / 2, 140, 230, 0, 0, 7); g.fill(); }
  g.save(); g.translate(x, y); g.scale(0.5, 0.5);
  if (c.ghost) g.globalAlpha = 0.92;
  bodyFront(new Pen(g), c.o, { light: L, seed: 3 + (i % 5), ...c.f });
  g.restore();
  g.fillStyle = c.ghost ? "#a9c8ec" : "#d9d4e4"; g.font = "18px sans-serif"; g.fillText(c.label, x + 12, y + H + 24);
});
(window as any).DONE = cv.toDataURL("image/png");
