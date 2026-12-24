const fx = document.getElementById("fx");
const x = fx.getContext("2d");
const lienzo = document.getElementById("letras");
const l = lienzo.getContext("2d");
const colores = ["#8fe9ff", "#e8fbff", "#5ab8ff", "#c3b5ff", "#ffe27a"];
const frases = [["MUEBLERÍA", "ZAPOTITLÁN"], ["LES DESEA", "FELIZ", "NAVIDAD"], ["Y PRÓSPERO", "AÑO NUEVO"]];
let chispas = [];
let puntos = [];
let nieve = [];
let frase = 0;
let cuadro = 0;
let ancho = 0;

function azar(n)
{
  return Math.random() * n;
}

function ajustar()
{
  if (innerWidth === ancho)
  {
    fx.height = innerHeight;
    return;
  }
  ancho = innerWidth;
  fx.width = innerWidth;
  fx.height = innerHeight;
  lienzo.width = lienzo.clientWidth;
  lienzo.height = lienzo.clientHeight;
  nieve = Array.from({ length: 70 }, () => ({ x: azar(fx.width), y: azar(fx.height), r: azar(2) + 1 }));
  formar();
}

function formar()
{
  const w = lienzo.width;
  const h = lienzo.height;
  const lineas = frases[frase];
  const aux = document.createElement("canvas");
  aux.width = w;
  aux.height = h;
  const a = aux.getContext("2d");
  let t = 100;
  a.font = "900 100px Nunito, Arial";
  const largo = Math.max(...lineas.map(s => a.measureText(s).width));
  t = Math.min(100 * w * .92 / largo, h / (lineas.length + 1));
  a.font = "900 " + t + "px Nunito, Arial";
  a.textAlign = "center";
  a.textBaseline = "middle";
  lineas.forEach((s, i) => a.fillText(s, w / 2, h / 2 + (i - (lineas.length - 1) / 2) * t * 1.15));
  const datos = a.getImageData(0, 0, w, h).data;
  const paso = Math.max(3, Math.round(t / 14));
  const color = colores[frase];
  puntos = [];
  for (let py = 0; py < h; py += paso)
  {
    for (let px = 0; px < w; px += paso)
    {
      if (datos[(py * w + px) * 4 + 3] > 128)
      {
        puntos.push({ x: w / 2, y: h / 2, tx: px, ty: py, vx: azar(16) - 8, vy: azar(16) - 8, r: paso * .42, color: Math.random() < .25 ? "#fff" : color });
      }
    }
  }
  cuadro = 0;
}

function estallar(px, py)
{
  const color = colores[Math.floor(azar(colores.length))];
  for (let i = 0; i < 70; i++)
  {
    const a = azar(Math.PI * 2);
    const v = azar(5) + 1;
    chispas.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 60, color: color });
  }
}

let cohetes = [];
let vuelo = 0;
let fugaces = [];

function lanzar()
{
  cohetes.push({ x: azar(fx.width), y: fx.height, v: 9 + azar(5), meta: fx.height * (.08 + azar(.5)) });
}

function volar()
{
  const t = Math.max(24, Math.min(46, fx.width / 11));
  const equipo = ["🦌", "🦌", "🦌", "🦌", "🛷", "🎅"];
  const largo = equipo.length * t * 1.1;
  vuelo = (vuelo + 2.5) % (fx.width + largo + 80);
  const inicio = fx.width - vuelo;
  const base = fx.height * .2;
  x.font = t + "px serif";
  equipo.forEach((e, i) =>
  {
    const px = inicio + i * t * 1.1;
    const py = base + Math.sin((vuelo + i * 40) / 45) * 22;
    x.fillStyle = "#fff";
    x.fillText(e, px, py);
    if (i === 0)
    {
      x.fillStyle = "#ff2020";
      x.beginPath();
      x.arc(px + t * .08, py - t * .35, t * .12, 0, 7);
      x.fill();
    }
  });
  chispas.push({ x: inicio + largo, y: base + Math.sin((vuelo + 240) / 45) * 22 - t * .3, vx: azar(2), vy: azar(2) - 1, vida: 45, color: colores[1] });
}

function dibujar()
{
  x.clearRect(0, 0, fx.width, fx.height);
  x.globalAlpha = .8;
  x.fillStyle = "#fff";
  for (const n of nieve)
  {
    n.y = (n.y + n.r * .4) % fx.height;
    x.font = n.r * 7 + "px serif";
    x.fillText("❄", n.x + Math.sin((n.y + n.r * 90) / 40) * 12, n.y);
  }
  x.fillStyle = "#fff6b0";
  for (let i = 0; i < 30; i++)
  {
    x.globalAlpha = .5 + .5 * Math.sin(Date.now() / 250 + i * 2);
    x.font = 8 + i % 4 * 4 + "px serif";
    x.fillText("✦", i * 137 % fx.width, i * 211 % fx.height);
  }
  chispas = chispas.filter(p => p.vida > 0);
  for (const p of chispas)
  {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += .05;
    p.vida--;
    x.globalAlpha = p.vida / 60;
    x.fillStyle = p.color;
    x.fillRect(p.x, p.y, 3, 3);
  }
  x.globalAlpha = 1;
  if (Math.random() < .02)
  {
    fugaces.push({ x: azar(fx.width), y: azar(fx.height * .4), vida: 40 });
  }
  fugaces = fugaces.filter(f =>
  {
    f.x -= 14;
    f.y += 6;
    f.vida--;
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    x.globalAlpha = f.vida / 40;
    x.beginPath();
    x.moveTo(f.x, f.y);
    x.lineTo(f.x + 60, f.y - 26);
    x.stroke();
    return f.vida > 0;
  });
  x.globalAlpha = 1;
  cohetes = cohetes.filter(k =>
  {
    k.y -= k.v;
    x.fillStyle = "#ffe9a8";
    x.fillRect(k.x, k.y, 3, 14);
    if (k.y > k.meta)
    {
      return true;
    }
    estallar(k.x, k.y);
    return false;
  });

  cuadro++;
  l.clearRect(0, 0, lienzo.width, lienzo.height);
  for (const p of puntos)
  {
    if (cuadro < 25)
    {
      p.x += p.vx;
      p.y += p.vy;
    }
    else if (cuadro < 250)
    {
      p.x += (p.tx - p.x) * .07;
      p.y += (p.ty - p.y) * .07;
    }
    else
    {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += .2;
    }
    l.fillStyle = p.color;
    l.beginPath();
    l.arc(p.x, p.y, p.r, 0, 7);
    l.fill();
  }
  if (cuadro > 300)
  {
    frase = (frase + 1) % frases.length;
    formar();
  }
  requestAnimationFrame(dibujar);
}

function contar()
{
  const ahora = new Date();
  const navidad = new Date(2026, 11, 25);
  const nuevo = new Date(2027, 0, 1);
  const meta = ahora < navidad ? navidad : nuevo;
  const r = Math.max(0, Math.floor((meta - ahora) / 1000));
  document.getElementById("titulo").textContent = r === 0 ? "¡Feliz 2027!" : meta === navidad ? "Faltan para Navidad" : "Faltan para Año Nuevo";
  document.getElementById("d").textContent = Math.floor(r / 86400);
  document.getElementById("h").textContent = Math.floor(r / 3600) % 24;
  document.getElementById("m").textContent = Math.floor(r / 60) % 60;
  document.getElementById("s").textContent = r % 60;
}

// Jingle Bells (dominio público): [frecuencia, tiempos]
const C = 523, D = 587, E = 659, F = 698, G = 784;
const melodia = [
  // Noche de Paz (1818)
  ...[[392,1.5],[440,.5],[392,1],[330,3],[392,1.5],[440,.5],[392,1],[330,3],
  [587,2],[587,1],[494,3],[523,2],[523,1],[392,3],
  [440,2],[440,1],[523,1.5],[494,.5],[440,1],[392,1.5],[440,.5],[392,1],[330,3],
  [440,2],[440,1],[523,1.5],[494,.5],[440,1],[392,1.5],[440,.5],[392,1],[330,3],
  [587,2],[587,1],[698,1.5],[587,.5],[494,1],[523,3],[659,3],
  [523,1],[392,1],[330,1],[392,1.5],[349,.5],[294,1],[262,4]].map(([f, d]) => [f, d * 1.7]),
  // Jingle Bells
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2],
  [E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],
  [F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[G,1],[G,1],[F,1],[D,1],[C,4],
  // We Wish You a Merry Christmas (tradicional)
  [392,1],[C,1],[C,.5],[D,.5],[C,.5],[494,.5],[440,1],[440,1],
  [440,1],[D,1],[D,.5],[E,.5],[D,.5],[C,.5],[494,1],[392,1],
  [392,1],[E,1],[E,.5],[F,.5],[E,.5],[D,.5],[C,1],[440,1],
  [392,.5],[392,.5],[440,1],[D,1],[494,1],[C,3]
];
const Audio_ = window.AudioContext || window.webkitAudioContext;
let audio = null;

function nota(f, t, dur, vol, tipo)
{
  const o = audio.createOscillator();
  const v = audio.createGain();
  o.type = tipo;
  o.frequency.value = f;
  v.gain.setValueAtTime(.001, t);
  v.gain.linearRampToValueAtTime(vol, t + .02);
  v.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(v);
  v.connect(audio.destination);
  o.start(t);
  o.stop(t + dur);
}

function tocar()
{
  let t = audio.currentTime + .1;
  for (const [f, d] of melodia)
  {
    const dur = d * .28;
    nota(f, t, dur * 1.3, .2, "triangle");
    nota(f * 2, t, dur, .05, "sine");
    nota(f / 4, t, dur, .18, "sine");
    nota(f * .75, t, dur, .05, "triangle");
    for (let k = 0; k < d; k++)
    {
      nota(4200, t + k * .28, .07, .015, "square");
      nota(5300, t + k * .28 + .14, .05, .01, "square");
    }
    t += dur;
  }
  setTimeout(tocar, (t - audio.currentTime) * 1000 + 600);
}

function iniciarMusica()
{
  const a = document.getElementById("cancion");
  if (!a.paused)
  {
    return;
  }
  a.play().then(() => document.getElementById("aviso").style.visibility = "hidden").catch(() => {});
}

addEventListener("touchend", iniciarMusica);
addEventListener("click", e =>
{
  iniciarMusica();
  estallar(e.clientX, e.clientY);
});


addEventListener("resize", ajustar);
addEventListener("pointermove", e =>
{
  for (let i = 0; i < 3; i++)
  {
    chispas.push({ x: e.clientX, y: e.clientY, vx: azar(2) - 1, vy: azar(2) - 1, vida: 35, color: colores[Math.floor(azar(colores.length))] });
  }
});
ajustar();
document.fonts.ready.then(formar);
iniciarMusica();
setInterval(lanzar, 450);
setInterval(contar, 1000);
contar();
dibujar();

// ===== Juego: elige tu regalo =====
// Para cambiar los mensajes, edita esta lista: [emoji, frase]
const PREMIOS = [
  ["💚", "Un año lleno de salud y bienestar"],
  ["🏠", "Un hogar lleno de paz y amor"],
  ["💰", "Prosperidad para todo el 2027"],
  ["❤️", "Mucho amor en familia"],
  ["🌟", "Que se cumplan todos tus sueños"],
  ["🛋️", "Un hogar cómodo y feliz"],
  ["🎄", "La magia de la Navidad en tu casa"],
  ["🤝", "Gracias por tu confianza, ¡feliz Navidad!"]
];
const cajas = document.getElementById("cajas");
const marcador = document.getElementById("marcador");
const otra = document.getElementById("otra");
let abiertas = 0;

function nuevaRonda()
{
  const elegidos = PREMIOS.slice().sort(() => Math.random() - .5).slice(0, 6);
  cajas.innerHTML = "";
  abiertas = 0;
  otra.hidden = true;
  marcador.textContent = "Regalos abiertos: 0 de 6";
  for (const [emoji, frase] of elegidos)
  {
    const b = document.createElement("button");
    b.className = "caja";
    b.textContent = "🎁";
    b.setAttribute("aria-label", "Regalo sorpresa");
    b.addEventListener("click", e =>
    {
      if (b.classList.contains("abierta"))
      {
        return;
      }
      b.classList.add("abierta");
      b.innerHTML = emoji + "<small>" + frase + "</small>";
      abiertas++;
      marcador.textContent = "Regalos abiertos: " + abiertas + " de 6";
      estallar(e.clientX, e.clientY);
      if (abiertas === 6)
      {
        marcador.textContent = "🎉 ¡Abriste todos tus regalos! Feliz Navidad y próspero Año Nuevo 🎉";
        otra.hidden = false;
        for (let i = 0; i < 6; i++)
        {
          setTimeout(() => estallar(azar(fx.width), azar(fx.height * .6)), i * 250);
        }
      }
    });
    cajas.appendChild(b);
  }
}
otra.addEventListener("click", nuevaRonda);
document.getElementById("compartir").addEventListener("click", async () =>
{
  const datos = { title: "Feliz Navidad - Mueblería Zapotitlán", text: "🎄 La Mueblería Zapotitlán te desea Feliz Navidad y próspero Año Nuevo", url: location.href };
  try
  {
    if (navigator.share)
    {
      await navigator.share(datos);
    }
    else
    {
      await navigator.clipboard.writeText(datos.url);
      document.getElementById("compartir").textContent = "✅ ¡Enlace copiado!";
    }
  }
  catch (err)
  {
  }
});
nuevaRonda();

// ===== Juego interactivo: decora el árbol =====
const jc = document.getElementById("juego");
const g = jc.getContext("2d");
const W = 400;
const H = 500;
let esc = 1;
let esferas = [];
let parts = [];
let textos = [];
let copos = Array.from({ length: 60 }, () => ({ x: azar(W), y: azar(H), r: azar(2) + 1 }));
const luces = Array.from({ length: 34 }, (_, i) =>
{
  const capa = i % 3;
  const y = [150, 225, 310][capa] - azar(55);
  const mitad = [60, 85, 110][capa] * ((y - [70, 130, 190][capa]) / ([190, 270, 360][capa] - [70, 130, 190][capa]));
  return { x: 200 + (azar(2) - 1) * Math.max(10, mitad * .85), y: y, c: colores[i % colores.length], f: azar(6) };
});
const regalos = [
  { x: 95, y: 408, w: 52, h: 44, c: "#c4101f", abierto: 0 },
  { x: 245, y: 418, w: 44, h: 36, c: "#2b8f4f", abierto: 0 },
  { x: 298, y: 402, w: 56, h: 50, c: "#ffd34d", abierto: 0 }
];
const deseos = ["¡Salud!", "¡Amor!", "¡Paz!", "¡Prosperidad!", "¡Felices fiestas!"];
let trineo = -200;

function ajustarJuego()
{
  const r = devicePixelRatio || 1;
  jc.width = jc.clientWidth * r;
  jc.height = jc.clientHeight * r;
  esc = jc.width / W;
}

function chorro(px, py, n)
{
  for (let i = 0; i < n; i++)
  {
    const a = azar(Math.PI * 2);
    const v = azar(4) + 1;
    parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, l: 50, c: colores[Math.floor(azar(colores.length))] });
  }
}

function tocarJuego(e)
{
  const b = jc.getBoundingClientRect();
  const px = (e.clientX - b.left) / b.width * W;
  const py = (e.clientY - b.top) / b.height * H;
  for (const r of regalos)
  {
    if (px > r.x && px < r.x + r.w && py > r.y - 12 && py < r.y + r.h)
    {
      r.abierto = 40;
      chorro(r.x + r.w / 2, r.y, 40);
      textos.push({ t: deseos[Math.floor(azar(deseos.length))], x: r.x + r.w / 2, y: r.y - 10, l: 80 });
      return;
    }
  }
  if (py > 70 && py < 400)
  {
    esferas.push({ x: px, y: py - 60, ty: py, c: colores[Math.floor(azar(colores.length))], v: 0 });
    if (esferas.length > 45)
    {
      esferas.shift();
    }
    chorro(px, py, 8);
  }
}

function triangulo(cy, base, hw, color)
{
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(200, cy);
  g.lineTo(200 + hw, base);
  g.lineTo(200 - hw, base);
  g.closePath();
  g.fill();
}

function estrella(cx, cy, R, color)
{
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 10; i++)
  {
    const r = i % 2 ? R * .45 : R;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
}

function reno(cx, cy, t)
{
  g.fillStyle = "#b57a46";
  g.beginPath();
  g.ellipse(cx, cy, 22, 11, 0, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(cx - 24, cy - 12, 8, 0, 7);
  g.fill();
  g.strokeStyle = "#6b3b16";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - 26, cy - 18);
  g.lineTo(cx - 30, cy - 30);
  g.moveTo(cx - 22, cy - 18);
  g.lineTo(cx - 20, cy - 30);
  const p = Math.sin(t / 4) * 6;
  g.moveTo(cx - 12, cy + 8);
  g.lineTo(cx - 12 + p, cy + 24);
  g.moveTo(cx + 12, cy + 8);
  g.lineTo(cx + 12 - p, cy + 24);
  g.stroke();
}

function dibujarJuego(t)
{
  g.setTransform(esc, 0, 0, esc, 0, 0);
  const cielo = g.createLinearGradient(0, 0, 0, H);
  cielo.addColorStop(0, "#050b2e");
  cielo.addColorStop(1, "#2a5aa8");
  g.fillStyle = cielo;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#fff6b0";
  for (let i = 0; i < 25; i++)
  {
    g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t / 30 + i));
    g.fillRect(i * 83 % W, i * 47 % 260, 2, 2);
  }
  g.globalAlpha = 1;
  g.fillStyle = "#fffdf0";
  g.beginPath();
  g.arc(330, 60, 26, 0, 7);
  g.fill();

  g.fillStyle = "#fff";
  g.beginPath();
  g.ellipse(200, 480, 300, 80, 0, 0, 7);
  g.fill();
  g.fillStyle = "#6b3b16";
  g.fillRect(185, 360, 30, 50);
  triangulo(70, 190, 70, "#0f7a3d");
  triangulo(130, 270, 95, "#14914a");
  triangulo(190, 360, 120, "#1aa557");
  for (const l of luces)
  {
    g.globalAlpha = .35 + .65 * Math.abs(Math.sin(t / 15 + l.f));
    g.fillStyle = l.c;
    g.beginPath();
    g.arc(l.x, l.y, 4, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  g.save();
  g.shadowColor = "#ffd34d";
  g.shadowBlur = 12 + 10 * Math.sin(t / 10);
  estrella(200, 62, 22, "#ffd34d");
  g.restore();

  for (const e of esferas)
  {
    if (e.y < e.ty)
    {
      e.v += .5;
      e.y = Math.min(e.ty, e.y + e.v);
    }
    g.fillStyle = e.c;
    g.beginPath();
    g.arc(e.x, e.y, 9, 0, 7);
    g.fill();
    g.fillStyle = "#ffffffaa";
    g.beginPath();
    g.arc(e.x - 3, e.y - 3, 3, 0, 7);
    g.fill();
  }

  const bal = Math.sin(t / 12) * 3;
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(55, 392 + bal, 26, 0, 7);
  g.arc(55, 352 + bal, 19, 0, 7);
  g.arc(55, 322 + bal, 14, 0, 7);
  g.fill();
  g.fillStyle = "#222";
  g.fillRect(44, 296 + bal, 22, 14);
  g.fillRect(40, 308 + bal, 30, 4);
  g.fillStyle = "#ff8a00";
  g.beginPath();
  g.moveTo(55, 322 + bal);
  g.lineTo(76, 326 + bal);
  g.lineTo(55, 328 + bal);
  g.fill();
  g.fillStyle = "#d5202c";
  g.fillRect(40, 334 + bal, 30, 7);

  for (const r of regalos)
  {
    const lev = r.abierto > 0 ? r.abierto / 40 * 14 : 0;
    if (r.abierto > 0)
    {
      r.abierto--;
    }
    g.fillStyle = r.c;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillRect(r.x - 3, r.y - 10 - lev, r.w + 6, 10);
    g.fillStyle = "#fff";
    g.fillRect(r.x + r.w / 2 - 3, r.y - 10 - lev, 6, r.h + 10 + lev);
    g.fillRect(r.x, r.y + r.h / 2 - 3, r.w, 6);
  }

  trineo += 2.2;
  if (trineo > W + 260)
  {
    trineo = -200;
  }
  const ty = 40 + Math.sin(t / 25) * 10;
  const sx = W + 60 - (trineo + 200) * (W + 460) / (W + 460);
  const px = W + 60 - trineo;
  reno(px, ty + 22, t);
  reno(px + 55, ty + 22, t + 3);
  g.strokeStyle = "#6b3b16";
  g.beginPath();
  g.moveTo(px + 20, ty + 20);
  g.lineTo(px + 100, ty + 20);
  g.stroke();
  g.fillStyle = "#c4101f";
  g.fillRect(px + 100, ty + 10, 46, 18);
  g.fillStyle = "#d5202c";
  g.beginPath();
  g.arc(px + 124, ty + 2, 11, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(px + 124, ty - 6, 6, 0, 7);
  g.fill();
  g.strokeStyle = "#ffd34d";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px + 96, ty + 34);
  g.lineTo(px + 150, ty + 34);
  g.stroke();
  if (t % 2 === 0)
  {
    parts.push({ x: px + 150, y: ty + 28, vx: azar(2), vy: azar(1), l: 40, c: "#ffd34d" });
  }

  g.fillStyle = "#fff";
  for (const c of copos)
  {
    c.y = (c.y + c.r * .4) % H;
    g.fillRect(c.x + Math.sin(t / 30 + c.y / 40) * 6, c.y, c.r, c.r);
  }
  parts = parts.filter(q => q.l > 0);
  for (const q of parts)
  {
    q.x += q.vx;
    q.y += q.vy;
    q.vy += .08;
    q.l--;
    g.globalAlpha = q.l / 50;
    g.fillStyle = q.c;
    g.fillRect(q.x, q.y, 3, 3);
  }
  g.globalAlpha = 1;
  textos = textos.filter(q => q.l > 0);
  g.font = "900 22px Nunito, sans-serif";
  g.textAlign = "center";
  for (const q of textos)
  {
    q.y -= .8;
    q.l--;
    g.globalAlpha = Math.min(1, q.l / 30);
    g.fillStyle = "#ffd34d";
    g.strokeStyle = "#7a0010";
    g.lineWidth = 4;
    g.strokeText(q.t, q.x, q.y);
    g.fillText(q.t, q.x, q.y);
  }
  g.globalAlpha = 1;
}

let tj = 0;
function bucleJuego()
{
  tj++;
  dibujarJuego(tj);
  requestAnimationFrame(bucleJuego);
}
jc.addEventListener("pointerdown", tocarJuego);
addEventListener("resize", ajustarJuego);
ajustarJuego();
bucleJuego();
