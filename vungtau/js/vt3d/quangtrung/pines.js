const { sin, cos, PI } = Math;

export function pines(kit, add, rod, crown, trunk, free) {
  const { THREE: T, random, post } = kit;

  // A bough is a tilted spray of needles. Thin tips let the sky and the next
  // whorl show through. The inner cone gives the canopy depth and a shadow.
  const needles = kit.paint(256, 144, (g, w, h) => {
    g.lineCap = 'round';
    const stroke = (x, y, a, b, width, color) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke();
    };
    stroke(1, h/2, w-6, h/2, 6, '#475133');
    for (const side of [-1, 1]) for (let i = 0; i < 34; i++) {
      const x = 3 + i * 6.3, span = (1 - i/36) ** .6;
      const dx = 26 * span + 11, dy = side * span * (32 + 24 * random());
      stroke(x, h/2, x+dx, h/2+dy, 4, '#516d3c');
      for (let j = 0; j < 18; j++) {
        const t = j/18, px = x+dx*t, py = h/2+dy*t;
        const color = ['#335538','#496f3b','#708547','#839552'][Math.floor(random()*3 + t)];
        stroke(px, py, px+6+random()*13, py+side*(random()*16-5), 3+random()*3, color);
      }
    }
  });
  const spray = new T.PlaneGeometry(1, 1).translate(.5, 0, 0).rotateX(-PI/2);
  // Bare dark trunks: the white wraps of older photographs are gone in November 2024.
  const bark = kit.paint(64,256,(g,w,h) => {
    g.fillStyle = '#453b33'; g.fillRect(-3,-3,w+6,h+6);
  });
  function tree(x,y,z,count) {
    const r = .15 + random()*.05, h = 8 + random()*3.2;
    // Bare up to where the braces hold it; the core carries on from the trunk, never wider than it.
    add(trunk,'#ffffff',x,y+2.6,z,r,5.2,r,{cell:bark});
    const base = y + 2.65, height = h + .6;
    add(crown, '#2f2a22', x,base+height*.5+.3,z,r,height-.6,r);
    for (let k = 0; k < 12; k++) {
      const branches = k < 4 ? 6 : k < 8 ? 4 : 3, t = k / 12, span = 2.05 * (1-t) ** .7 + .1;
      for (let j = 0; j < 6; j++) {
        // Keep the random sequence stable for subsequent trees and the park.
        const a = j * 2*PI/branches + k * 2.4 + random()*.3;
        const width = span*(.84+random()*.24), tilt = random()*.7-.35, pitch = .14+t*.62+random()*.27;
        if (j >= branches) continue;
        const branch = add(spray, '#9fb0a4', x,base+height*t,z,
          width,1,span*1.08,{kind:'cut',cell:needles});
        branch.rotation.set(tilt, a, pitch, 'YZX');
      }
    }
    if (count % 4 === 1 && free(x,z,1.1)) {
      for (let i = 0; i < 3; i++) {
        const dx = .94*cos(i*2*PI/3), dz = .94*sin(i*2*PI/3);
        rod(x+dx,y,z+dz,-dx,2.65,-dz,.05,'#32754a');
      }
    }
    post(x,z,r);
  }
  return tree;
}
