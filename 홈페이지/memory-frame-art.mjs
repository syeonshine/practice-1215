// Draw only in the outer margins: uploaded faces and photo cropping stay untouched.
export function drawFrameDecoration(c, frame, theme) {
  c.save();
  if (frame === 'picnic') {
    for (let y = 0; y < 1350; y += 28) for (let x = 0; x < 1080; x += 28) {
      if (x > 28 && x < 1030 && y > 28 && y < 1310) continue;
      c.fillStyle = ((x + y) / 28) % 2 ? '#e2b3a0' : '#fff5e9';
      c.fillRect(x, y, 28, 28);
    }
  }
  if (frame === 'garden') {
    for (const x of [19, 1061]) for (let y = 140; y < 1230; y += 84) {
      c.strokeStyle = '#65874b'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, y + 38); c.lineTo(x, y - 18); c.stroke();
      for (const side of [-1, 1]) {c.beginPath();c.ellipse(x + side * 7, y, 5, 15, side * .6, 0, Math.PI * 2);c.fillStyle = '#7e9b5b';c.fill();}
    }
  }
  if (frame === 'retro') {
    c.strokeStyle = '#d5b88d'; c.lineWidth = 3; c.setLineDash([8, 9]);
    c.strokeRect(12, 12, 1056, 1326); c.setLineDash([]);
    // Repeated scallops evoke an old postage stamp around the photograph.
    c.fillStyle = theme.background;
    for (let y = 128; y < 1230; y += 30) for (const x of [40, 1040]) {c.beginPath();c.arc(x, y, 5, 0, Math.PI * 2);c.fill();}
  }
  c.restore();
}
