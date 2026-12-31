import { spot } from './fronts-plan.js';

const { sin, cos, PI } = Math;

export function furniture(kit, add, rod, mast, bulb, solid, free) {
  const { THREE: T, land, post, site: { at: [X,Z] } } = kit;

  function globes(x,y,z) {
    rod(x,y,z,0,5.05,0,.098);
    rod(x,y,z,0,.7,0,.19);
    add(mast,'#384747',x,y+.68,z,.16,.1,.16,{fine:true});
    add(mast,'#384747',x,y+3.98,z,.14,.11,.14,{fine:true});
    for (let i = 0; i < 4; i++) {
      const dx = .52*cos(i*PI/2), dz = .52*sin(i*PI/2);
      rod(x,y+4,z,dx,.6,dz,.041);
      add(bulb,'#f5ffff',x+dx,y+4.75,z+dz,.21,.21,.21,{ glow: 1 });
    }
    add(bulb,'#f5ffff',x,y+5.21,z,.24,.24,.24,{ glow: 1 });
    kit.lamp?.(x,y+5.21,z,5,false);
    post(x,z,.13);
  }
  // Black advert pillar with two bins at its foot and a small shingled roof (s 170 and 321 inland, beside every second lamp on the sea side).
  const poster = kit.paint(64,128,(g,w,h) => {
    g.fillStyle = '#c24a86'; g.fillRect(-3,-3,w+6,h+6); g.fillStyle = '#e9b7cf'; g.beginPath(); g.arc(w/2,h*.45,w*.27,0,7); g.fill();
    g.fillStyle = '#4fb0bd'; g.fillRect(-3,h*.78,w+6,h*.3); g.fillStyle = '#f3f1ee'; g.fillRect(10,12,w-20,6); g.fillRect(14,24,w-28,4);
  });
  const sheet = new T.PlaneGeometry(1,1);
  function advert(x,z,ux,uz) {
    const y = land(x,z), a = -Math.atan2(uz,ux) + PI/2;
    for (const [h,w,d,c,o] of [[.92,.95,.6,'#232425',0],[1.75,.85,.3,'#2a2b2c',.9],[.16,1.05,.62,'#8d8578',2.65]]) add(solid,c,x,y+o+h/2,z,w,h,d).rotation.y = a;
    for (const k of [0,PI]) { const m = add(sheet,'#ffffff',x+sin(a+k)*.17,y+1.8,z+cos(a+k)*.17,.66,1.4,1,{cell:poster,glow:.5}); m.rotation.y = a+k; }
    post(x,z,.5);
  }

  function inlandAdverts() {
    for (const at of [168,321]) {
      const [x,z] = spot(at,7.2), [u,v] = spot(at+1,7.2);
      advert(x-X,z-Z,u-x,v-z);
    }
  }

  let lamp = 12, globe = 530;
  function roadside(s, x, z, nx, nz, split, dx, dz, len) {
    // Turn the warm lamps towards traffic. The lower white clusters
    // continue on the promenade where the median ends.
    const edge = split ? 5.25 : 7, lx = x - nx*(edge+.95), lz = z - nz*(edge+.95);
    if (s < 685 && s >= lamp && free(lx,lz,.68)) {
      const y = land(lx,lz);
      rod(lx,y,lz,0,9.3,0,.115);
      rod(lx,y+8.4,lz,nx*2,.54,nz*2,.06);
      rod(lx,y+8.4,lz,-nx*.85,.25,-nz*.85,.046);
      rod(lx-nx*.85,y+8.65,lz-nz*.85,-nx*.35,.35,-nz*.35,.038);
      kit.lamp?.(lx+nx*2,y+8.86,lz+nz*2,9);
      add(bulb,'#ffe7b0',lx+nx*2,y+8.86,lz+nz*2,.4,.105,.18,{glow:1}).rotation.y = -Math.atan2(nz,nx);
      if (split) {
        add(solid,'#c62b20',lx+nx*.39,y+4.6,lz+nz*.39,.61,1.95,.035).rotation.y = -Math.atan2(nz,nx);
        rod(lx,y+5.57,lz,nx*.78,0,nz*.78,.027);
      }
      post(lx,lz,.15);
      lamp = s+34;
    }
    if (!split && s >= globe && (s >= 691 || lamp-s > 5 && lamp-s < 29)) {
      // OSM draws the northern road wider than the two lanes painted here, so step back until the kerb is clear.
      const out = [1,1.5,2,2.5].find(d => free(lx-nx*d,lz-nz*d,.75));
      if (out) {
        const gx = lx-nx*out, gz = lz-nz*out; globes(gx,land(gx,gz),gz); globe = s+35;
        if (s >= 691) advert(gx-dx/len*3.4,gz-dz/len*3.4,dx/len,dz/len);
      }
    }
  }
  return { globes, inlandAdverts, roadside };
}
