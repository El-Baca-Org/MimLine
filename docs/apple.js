// The illustration uses the same logical coordinates as the callouts in index.html.
(() => {
  const ctx = document.querySelector('.figure canvas').getContext('2d');
  const { PI, sin, cos, exp } = Math;
  const tau = 2 * PI;
  ctx.scale(2, 2);
  ctx.translate(320, 268);

  function line(points, color, width = 1) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function dot(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Reference circles and the tilted equatorial plane.
  ctx.strokeStyle = '#8de6df30';
  ctx.lineWidth = .8;
  for (const radius of [211, 228]) {
    ctx.setLineDash(radius === 211 ? [] : [2, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, tau);
    ctx.stroke();
  }
  ctx.setLineDash([4, 7]);
  line([[-296, 0], [296, 0]], '#8de6df4a');
  line([[0, -237], [0, 225]], '#8de6df4a');
  ctx.setLineDash([]);
  for (let n = 0; n < 120; n++) {
    const a = n * tau / 120;
    const r = n % 10 ? 215 : 222;
    line([[211*cos(a), 211*sin(a)], [r*cos(a), r*sin(a)]], '#acebe357');
  }
  function orbit(from) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 270, 64, -.22, from, from + PI);
    ctx.strokeStyle = '#70d9c782';
    ctx.lineWidth = .9;
    ctx.stroke();
  }
  orbit(PI);

  // A dimpled surface of revolution, gently ribbed and tilted towards the viewer.
  function surface(t, a) {
    const rib = cos(5*a + .6);
    const r = 169 * sin(t) ** .84 * (1 + .16*cos(t)) * (1 + .022*rib);
    const x = r*sin(a);
    const y = -154*cos(t) + 61*exp(-7*t*t) - 27*exp(-8*(PI-t)**2) - 5*rib*sin(2*t);
    const z = r*cos(a);
    return [x + y*.077, y*.984 + z*.18 - x*.077 + 8];
  }

  const glow = ctx.createRadialGradient(-38,-80,24,0,0,196);
  glow.addColorStop(0, '#58edc060');
  glow.addColorStop(.6, '#20a58c20');
  glow.addColorStop(1, '#53ffe000');
  ctx.fillStyle = glow;
  ctx.fillRect(-200,-200,400,400);

  // Draw the two halves separately so the far side is visible through the mesh.
  for (const back of [true, false]) {
    const ink = back ? '#47dcb448' : '#63fbdcac';
    const offset = back ? PI / 2 : -PI / 2;
    const parallels = 42, meridians = 44;
    for (let i = 1; i < parallels; i++) {
      const t = i * PI / parallels;
      const row = [];
      for (let j = 0; j <= meridians * 4; j++) {
        const a = offset + j * PI / (meridians * 4);
        const [x,y] = surface(t,a);
        row.push([x,y]);
        if (!back && j % 4 === 0) dot(x, y, .92, '#abffe6c2');
      }
      line(row, ink, back ? .54 : .74);
    }
    for (let j = 0; j <= meridians; j++) {
      const a = offset + j * PI / meridians;
      const curve = [];
      for (let i = 0; i <= 120; i++) curve.push(surface(i * PI / 120, a));
      line(curve, ink, back ? .48 : .78);
    }
  }

  // Stem and leaf with curved veins.
  for (let n = -3; n <= 3; n++) {
    ctx.beginPath();
    ctx.moveTo(-8 + n, -85);
    ctx.bezierCurveTo(-12 + n, -142, -12 + n, -174, -45 + n*1.5, -213);
    ctx.lineWidth = 1;
    ctx.strokeStyle = n % 3 ? '#4bd9af99' : '#b3ffe4';
    ctx.stroke();
  }
  function leaf(t, side) {
    const bend = sin(t * PI);
    return [-16 + 131*t + side*14*bend, -154 - 65*t - bend*(16 + side*30)];
  }
  for (let i = -7; i <= 7; i++) {
    const curve = [];
    for (let j = 0; j <= 50; j++) curve.push(leaf(j / 50, i / 7));
    line(curve, i % 7 ? '#63fbdc96' : '#abffe6', i % 7 ? .8 : 1.3);
  }
  for (let i = 1; i < 19; i++) {
    const t = i/20;
    const edge = t + .09*sin(t*PI);
    line([leaf(edge,-1),leaf(t,0),leaf(edge,1)], '#8fffd99e', .9);
  }
  orbit(0);
  for (const [x,y] of [[-206,-46],[-186,133],[217,-69],[206,47],[-266,50]]) {
    dot(x,y,5,'#7efad338');
    dot(x,y,2.2,'#9cfae6');
  }
})();
