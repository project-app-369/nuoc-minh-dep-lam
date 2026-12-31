import { route, inland } from './route.js';

const { min } = Math;

export function median(kit, closest, free) {
  const { THREE: T, land, mesh, site: { at: [X,Z] } } = kit;
  let last = null;

  // The median rises in two steps on both sides (1096518518834501, 1228937438373561,
  // 726759876347089): the road's own painted kerb, a strip of concrete, then this
  // second painted kerb round the grass. `half`: from the middle to the asphalt.
  const ROAD = 5, STEP = .85, LIP = .19;                    // half a carriageway; asphalt to second kerb; top of the road's kerb
  const points = [], colors = [], indices = [];
  function quad(a,b,c,d,color) {
    const rgb = new T.Color(color), i = points.length/3;
    indices.push(i,i+1,i+2,i+2,i+3,i);
    for (const p of [a,b,c,d]) { points.push(...p); colors.push(rgb.r,rgb.g,rgb.b); }
  }
  const RED = '#a5303a', PALE = '#cbc7bd', GRASS = '#81984c', CONCRETE = '#a29c90';
  function section(x,z,nx,nz,half) {
    const r = half-STEP, e = half-LIP;
    return [[-e,.17],[-r,.17],[-r,.36],[-r+.16,.36],[r-.16,.36],[r,.36],[r,.17],[e,.17]]
      .map(([d,h]) => [x+nx*d,land(x+nx*d,z+nz*d)+h,z+nz*d]);
  }

  function extend(s, x, z, dx, dz, len) {
    const [u,v,gap] = closest(x+X,z+Z,inland);
    const mx = (x+u-X)/2, mz = (z+v-Z)/2;
    const half = min(2.8,gap/2-ROAD,closest(mx+X,mz+Z,route)[2]-ROAD);
    // Look ahead and behind: it stops with the road's own kerb at each crossing.
    const open = d => free(mx+dx/len*d,mz+dz/len*d,half-.62);
    if (half > 1.1 && open(0) && open(1.9) && open(-1.9)) {
      const next = section(mx,mz,(u-X-x)/gap,(v-Z-z)/gap,half);
      if (last) {
        const paint = Math.floor(s/1.25)%2 ? PALE : RED;
        const colors = [CONCRETE,paint,paint,GRASS,paint,paint,CONCRETE];
        colors.forEach((c,j) => quad(last[j],last[j+1],next[j+1],next[j],c));
      } else quad(next[1],next[6],next[5],next[2],PALE);
      last = next;
      return [mx, mz];
    }
    if (last) quad(last[6],last[1],last[2],last[5],PALE);
    last = null;
    return null;
  }

  function finish(root) {
    if (points.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices); g.computeVertexNormals();
      root.add(mesh(g));
    }
  }
  return { extend, finish };
}
