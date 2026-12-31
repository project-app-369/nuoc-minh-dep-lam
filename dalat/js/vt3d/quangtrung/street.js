// Mapillary, DriveWithHoang pKeys 560794047078555, 1002514291951910,
// 602415348869273: striped curbs, wrapped trunks, tall conifers, clusters
// of white globes and red pennants. Heights and intervals are estimates.
// Daylight photos by lyduchuy, 1498672830792348, 605451111860385 and
// 946731777369809 show the green tree braces and cast lamp standards.
import { route } from './route.js';
import { join } from './street-plan.js';
import { furniture } from './furniture.js';
import { pines } from './pines.js';
import { median } from './median.js';

const { hypot, min, max } = Math;
function closest(x, z, path) {
  let best = Infinity, X, Z;
  for (let i = 1; i < path.length; i++) {
    const [a,b] = path[i-1], dx = path[i][0]-a, dz = path[i][1]-b;
    const t = max(0, min(1, ((x-a)*dx + (z-b)*dz) / (dx*dx+dz*dz || 1)));
    const u = a+t*dx, v = b+t*dz, d = hypot(x-u, z-v);
    if (d < best) { best = d; X = u; Z = v; }
  }
  return [X, Z, best];
}

export function street(kit) {
  const { THREE: T, site: { at: [X,Z] }, land, mesh } = kit;
  const root = new T.Group(), solid = new T.BoxGeometry(), crown = new T.ConeGeometry(1, 1, 7),
    mast = new T.CylinderGeometry(.7,1,1,4,1,true), trunk = new T.CylinderGeometry(.7,1,1,6,1,true),
    bulb = new T.SphereGeometry(1,5,3), up = new T.Vector3(0,1,0);
  function add(g, color, x,y,z, w,h,d, opts) {
    const m = mesh(g, color, opts);
    m.position.set(x,y,z); m.scale.set(w,h,d);
    root.add(m);
    return m;
  }
  function rod(x,y,z,dx,dy,dz,r, color = '#334750') {
    const v = new T.Vector3(dx,dy,dz);
    const m = add(mast,color,x+dx/2,y+dy/2,z+dz/2,r,v.length(),r);
    m.quaternion.setFromUnitVectors(up,v.normalize());
  }
  const roads = kit.roads.filter(([c]) => !['footway','pedestrian','path','steps'].includes(c))
    .map(([,w,p]) => [w/2, Array.from({ length: p.length/2 }, (_,i) => [p[i*2],p[i*2+1]])]);
  const free = (x,z,r) => roads.every(([w,p]) => closest(x,z,p)[2] > w+r);

  const { globes, inlandAdverts, roadside } = furniture(kit, add, rod, mast, bulb, solid, free);
  const tree = pines(kit, add, rod, crown, trunk, free);
  const divider = median(kit, closest, free);
  inlandAdverts();

  let s = 0, planted = -10, count = 0;
  for (let i = 1; i < route.length; i++) {
    const [a,b] = route[i-1], dx = route[i][0]-a, dz = route[i][1]-b;
    const len = hypot(dx,dz), nx = -dz/len, nz = dx/len, split = i <= join;
    const n = Math.ceil(len/1.25);
    for (let k = 0; k < n; k++, s += len/n) {
      const x = a + dx*k/n - X, z = b + dz*k/n - Z;
      if (split && s > 15) {
        const center = divider.extend(s, x, z, dx, dz, len);
        if (center && s-planted >= 6.4) {
          const [mx, mz] = center;
          const place = count++ % 5 === 2 ? globes : tree;
          place(mx, land(mx,mz)+.23, mz, count);
          planted = s;
        }
      }
      roadside(s, x, z, nx, nz, split, dx, dz, len);
    }
  }
  divider.finish(root);
  return root;
}
