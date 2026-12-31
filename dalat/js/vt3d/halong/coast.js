// Mapillary references (image IDs). lyduchuy 536300385914207, 550004507962548:
// the hotel bands and first stretch of quay. DriveWithHoang 1674154069874118,
// 3084702188358719, 1084434667050682, 487005551105715, 3485596308242563,
// 9736342286401005: three-globe lights, sail-shaped arms, stone benches,
// parapet then metal rail, facades and Ô Cấp sign. 1408910347126518,
// 1008486674735148 and lyduchuy 1278316569861261, 1335972074058713:
// white arcades, palm avenue and lamps on the way to the cape.
// Heights, intervals, finishes, exact wall breaks and night colors are estimates.
import { tools } from '../solids.js';
import { frame } from './route.js';

const { cos, sin, PI, hypot, max, min } = Math;
const iron = '#273d40', gold = '#bb9864', milk = '#fff8d3', light = { glow: 1 }, fine = { fine: true };

export default function coast(kit) {
  const { T, R, grp, box, cyl, face, extrude } = tools(kit);
  const { site, land, mesh, post } = kit, [X,Z] = site.at, root = grp(null);
  for (const [x,z,size,,kind] of site.garden) {
    if (['bang','phuong','philao','su'].includes(kind)) post(x,z,(kind==='philao' ? .2 : .3)*size);
  }
  const rod = new T.CylinderGeometry(1, 1, 1, 6, 1, true), up = new T.Vector3(0,1,0);
  const globe = new T.SphereGeometry(1, 6, 4);
  const local = (s,o) => {
    const [x,z] = frame(s).at(o);
    return [x-X,z-Z];
  };
  function ball(p,x,y,z,r,c,opt) {
    const m = mesh(globe,c,opt); m.scale.setScalar(r); m.position.set(x,y,z); p.add(m);
  }
  function bar(p,a,b,r,c,opt) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const m = mesh(rod,c,opt); m.scale.set(r,v.length(),r);
    m.position.set(...a).addScaledVector(v,.5);
    m.quaternion.setFromUnitVectors(up,v.normalize()); p.add(m);
  }
  // Check side streets as well as the main carriageway before adding obstacles.
  const roads = kit.roads.filter(([type])=>!['footway','path','steps','pedestrian'].includes(type));
  function free(x,z,gap) {
    return roads.every(([,w,p])=>{
      for (let i=2;i<p.length;i+=2) {
        const a=p[i-2], b=p[i-1], dx=p[i]-a, dz=p[i+1]-b;
        const t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
        if (hypot(x-a-t*dx,z-b-t*dz)<w/2+gap) return false;
      }
      return true;
    });
  }
  // The concrete coping rests on a tapered apron. Keep each bay tangent to
  // the bend and follow the actual terrain at its ends.
  const rock = kit.small ? new T.OctahedronGeometry(1) : new T.IcosahedronGeometry(1);
  function bay(s,t,metal) {
    const offset = s<280 ? 9.2 : 10.35;
    const [x,z]=local(s,offset), [a,b]=local(t,offset);
    if (!free(x,z,.6)||!free(a,b,.6)||!free((x+a)/2,(z+b)/2,.65)) return;
    const y=land(x,z)+.18, y2=land(a,b)+.18, len=hypot(a-x,b-z);
    const g=grp(root,x,y,z,Math.atan2(z-b,a-x));
    const dy=y2-y;
    if(metal) {
      for(const h of [.12,.94]) bar(g,[0,h,0],[len,h+dy,0],.044,iron);
      const n=Math.ceil(len/.24);
      for(let j=0;j<n;j++) {
        const u=j/n;
        box(g,j ? .042 : .11,j ? .81 : 1,.055,u*len,u*dy+(j ? .12 : 0),0,iron,j?fine:undefined);
      }
    } else {
      const slab = (w,h,d,base,color) => {
        const item=box(g,w,h,d,len/2,base,0,color);
        const pos=item.geometry.attributes.position;
        for(let i=0;i<pos.count;i++) pos.setY(i,pos.getY(i)+dy*(.5+pos.getX(i)/w));
        item.geometry.computeVertexNormals();
      };
      slab(len+.08,2.15,.55,-1.35,'#b8b8ae');
      slab(len+.095,.12,.68,.80,'#858988');
      if(Math.floor(s/5)%4===0) box(g,.53,1.65,.78,0,-.65,0,'#835948');
      for(let j=1;j<6;j++) face(g,.045,.16,len*j/6,.61+j*dy/6,-.287,PI,'#73766b',fine);
    }
    // Granite below the coping, down the seaward slope only.
    if (s>790 && s<2210) for (let j=0;j<3;j++) {
      const [rx,rz]=local(s+j*1.6,12.4+1.9*R());
      const ry=land(rx,rz);
      if (ry>y-.7) continue;
      const m=mesh(rock,j===0?'#746c62':'#5a5954',fine);
      m.position.set(rx,ry,rz); m.scale.set(.9+R(),.6+R()*.45,1+R());
      m.rotation.set(.23*R(),R()*3,.38*R()); root.add(m);
    }
    const u=(b-z)/len*.28,v=(x-a)/len*.28;
    kit.wall([x+u,z+v,a+u,b+v,a-u,b-v,x-u,z-v]);
  }
  for(const [a,b] of site.walls) {
    const n=Math.ceil((b-a)/5);
    for(let i=0;i<n;i++) bay(a+(b-a)*i/n,a+(b-a)*(i+1)/n,a>=2118);
    for(let s=a+19;s<b-6;s+=46) {
      const [x,z]=local(s,s<280?8:9.27);
      if(!free(x,z,1.1)) continue;
      const g=grp(root,x,land(x,z),z,frame(s).angle);
      box(g,1.9,.105,.52,0,.56,0,'#b59478');
      for(const u of [-.68,.68]) box(g,.18,.68,.44,u,-.12,0,'#8e8175');
      post(x,z,.44);
    }
  }
  // 1208990137496921: rào Léman và biển Tu viện Vạn Liên phía núi.
  if (site.start===2220) {
    for(let s=2260;s<2285;s+=5) bay(s,s+5,true);
    const frontage=(s,end,draw,solid=false)=>{
      const [x,z]=local(s,-9.8), [u,v]=local(end,-9.8);
      if(!free(x,z,1)||!free(u,v,1)) return;
      const len=hypot(u-x,v-z);
      const g=grp(root,(x+u)/2,min(land(x,z),land(u,v)),(z+v)/2,Math.atan2(z-v,u-x));
      draw(g,len);
      if(solid) {
        const d=.24, nx=(v-z)*d/len, nz=(x-u)*d/len;
        kit.wall([x,z,u,v,u+nx,v+nz,x+nx,z+nz]);
      }
    };
    const white='#dedfd9', steel='#625d4f', dark='#302e27', yellow='#d7ad43';
    const leman=kit.sign('Léman',{w:320,h:88,bg:white,fg:'#424745',font:'italic'});
    for(let s=2262;s<2286;s+=3) frontage(s,s+3,(g,len)=>{
      const blue=s>=2280;
      const col=blue?'#546867':white;
      box(g,len+.03,3.1,.24,0,-.6,0,col);
      for(let i=0;i<9;i++) box(g,.045,2.48,.055,len*((i+.5)/9-.5),0,.13,blue?'#788886':'#c9ccc6');
      if(s===2268) face(g,2.25,.63,0,1.23,.167,0,'#ffffff',{cell:leman});
    },true);
    frontage(2266,2275,(g,len)=>{
      const w=len/2-.35, low=2.48, high=5.02;
      for(const x of [-w,0,w]) box(g,.085,high-low+.3,.1,x,low,0,steel);
      for(const y of [low,high]) box(g,2*w,.065,.08,0,y,0,steel);
      for(let i=0;i<12;i++) {
        const x=w*(i/6-1);
        bar(g,[x,low,0],[x+w/6,high,0],.018,steel);
        bar(g,[x+w/6,low,.03],[x,high,.03],.018,steel);
      }
      box(g,2*w+.18,1.22,.12,0,high,0,white);
      face(g,3.5,.96,0,high+.61,.067,0,'#ffffff',{cell:leman});
    });
    frontage(2275,2281,(g,len)=>{
      const w=len-.55;
      for(const x of [-w/2+.1,w/2-.1]) box(g,.12,5.56,.12,x,-.18,-.17,steel);
      box(g,w,1.02,.17,0,4.02,0,dark);
      face(g,w-.16,.57,0,4.44,.091,0,'#ffffff',{
        cell:kit.sign('TU VIỆN VẠN LIÊN',{w:448,h:64,bg:dark,fg:yellow,fit:.92})
      });
      for(let i=-2;i<=2;i++) {
        const x=i*.69;
        box(g,.038,.39,.035,x,3.63,.04,steel);
        cyl(g,.205,.205,.067,x,3.67,.12,yellow,undefined,10).rotation.x=PI/2;
      }
      for(const [x,colors] of [[-.86,['#315498','#efca42','#ba3433','#e9e5d6','#d58b37']],[.65,['#c02e32']]]) {
        box(g,.037,1.53,.037,x,5.04,-.04,steel);
        colors.forEach((c,i)=>box(g,.85/colors.length,.59,.024,x+.85*(i+.5)/colors.length,5.85,-.04,c));
      }
    });
  }
  // Mapillary 674300415220000, 2933043060203494, 638390735865570,
  // 1683863162500640, 640801878922001, 1701237067453349. Breaks leave gates and temple models clear.
  // Điểm 6: tiết diện chung tại đầu mỗi đoạn để các bậc ôm cua và
  // nối kín. Lưng kè hạ vào sườn đất, giữ trống hai lối xe vào.
  function terrace(stone) {
    const stations = Array.from({length: 14}, (_, i) => 1249 + 25*i/13);
    const profiles = stations.map(s => {
      const y = land(...local(s,-9.95));
      const back = -15.5 + 3.4*max(0,(s-1267)/7);
      const ridge = max(-12.77,back+.24);
      const crest = max(y+2.14,land(...local(s,ridge))+.16);
      return [[-9.77,y-1.2],[-9.88,y+.61],[-11.27,y+.73],
        [-11.54,crest],[ridge,crest+.06],[back,land(...local(s,back))-.16]]
        .map(([offset,h]) => {
          const [x,z] = local(s,offset);
          return [x,h,z];
        });
    });
    const colors = ['#9ca49a','#697a54','#90998d','#5b6e4a','#536749'];
    for (let row = 0; row < colors.length; row++) {
      const positions = [], indices = [], uv = [];
      for (let i = 1; i < stations.length; i++) {
        const a = profiles[i-1], b = profiles[i];
        const k = positions.length/3;
        positions.push(...a[row],...b[row],...b[row+1],...a[row+1]);
        indices.push(k,k+1,k+2,k,k+2,k+3);
        uv.push(0,0,1,0,1,1,0,1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      root.add(mesh(geo,colors[row],row===0 || row===2 ? {cell:stone} : undefined));
    }
    for (let i = 1; i < stations.length; i++) {
      const a = stations[i-1], b = stations[i];
      kit.wall([...local(a,-9.77),...local(b,-9.77),...local(b,-12.07),...local(a,-12.07)]);
    }
  }
  const spans = [[1064,1152,2.2],[1249,1274,2.8],[1280.7,1283.8,1.65],[1396,1458,2.7],[1469,1511,.38],
    [1533,1559,1.8],[1916,1974,2.6],[2181,2198,2.3],[2325,2334,2.2]];
  let stone;
  for (const [start,end,h] of spans) {
    const a=max(site.start,start), b=min(site.end,end);
    if (b<=a) continue;
    stone ??= kit.paint(192,144,g=>{
      g.fillStyle='#b5b4a7'; g.fillRect(0,0,192,144);
      for (let j=0;j<12;j++) for(let i=-j%2*10;i<192;) {
        const w=11+Math.floor(R()*16), v=86+Math.floor(R()*45);
        g.fillStyle='rgb('+v+','+(v+1)+','+(v-5)+')';
        g.fillRect(i,12*j,w-1,11); i+=w;
      }
    });
    if (start===1249) {
      terrace(stone);
      continue;
    }
    if (start===1280.7) {
      // 1874627603309764: bồn trắng và bảng nằm trên đảo nhỏ giữa hai lối xe.
      const [x,z]=local(1282.25,-10.75), y=land(...local(1282.25,-9.6));
      if ([-1.4,0,1.4].every(u=>[-9.85,-12.95].every(o=>free(...local(1282.25+u,o),.25)))) {
        const g=grp(root,x,y,z,frame(1282.25).angle);
        box(g,2.8,1.7,1.65,0,-1.06,0,'#eeeade');
        box(g,2.7,.2,1.5,0,.58,0,'#596741');
        for (let i=0;i<6;i++) {
          const u=-1.08+i*.43;
          ball(g,u,.84,.12,.29,'#6c803a');
          ball(g,u,.99,.26,.1,i%2?'#e1b944':'#eace64');
        }
        for (const [u,z] of [[-.85,.8],[.78,.73]]) {
          box(g,.39,.65,.09,u,.64,z,'#c7bca4',undefined,-.27);
          box(g,.052,.94,.075,u,-.3,z,'#595a4b');
        }
        for (let i=0;i<5;i++)
          ball(g,-1.05+i*.52,max(1.68,land(...local(1281.2+i*.52,-12.25))-y+.26),-1.52,.48,'#4c6337');
      }
    }
    const stepped=start===1280.7;
    const n=Math.ceil((b-a)/(stepped ? 3.2 : 4.5));
    for(let j=0;j<n;j++) {
      const [x,z]=local(a+(b-a)*j/n,-9.95), [u,v]=local(a+(b-a)*(j+1)/n,-9.95);
      const len=hypot(u-x,v-z), y=land(x,z), dy=land(u,v)-y;
      const gap=stepped ? .36 : 1.5;
      if(!free(x,z,gap)||!free(u,v,gap)) continue;
      if (stepped && ![-9.75,-12.05].every(o =>
        [j,j+.5,j+1].every(k => free(...local(a+(b-a)*k/n,o),.32)))) continue;
      const g=grp(root,x,y,z,Math.atan2(z-v,u-x));
      const slope=m=>{
        const p=m.geometry.attributes.position;
        for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+dy*(.5+p.getX(i)/len));
      };
      const dx=.18*(v-z)/len,dz=.18*(x-u)/len;
      if (!stepped) kit.wall([x+dx,z+dz,u+dx,v+dz,u-dx,v-dz,x-dx,z-dz]);
      // 1035488402013727: tường sơn phẳng. 649880148049930: bó thấp dưới tán.
      if(start===1064 || start===1469) {
        slope(box(g,len+.03,h+1.3,.34,len/2,-1.3,0,start===1064?'#a9b4b0':'#96978b'));
        continue;
      }
      // 1874627603309764: bậc thấp và kè đá lùi vào núi.
      if(stepped) {
        slope(box(g,len+.04,2.23,.34,len/2,-1.35,0,'#515851'));
        slope(face(g,len+.025,1.65,len/2,.055,.18,0,'#818b82',{cell:stone}));
        slope(box(g,len+.04,.13,1.9,len/2,.75,-.73,'#717767'));
        // Bậc trên sâu tới mái taluy để mép đất không cắt ngang mặt đá.
        slope(box(g,len+.04,h+1.35,1.12,len/2,-1.35,-1.49,'#414942'));
        slope(face(g,len+.025,h+.4,len/2,h/2-.2,-.92,0,'#68746b',{cell:stone}));
        slope(box(g,len+.04,.13,1.26,len/2,h,-1.49,'#565e50'));
        const from = a+(b-a)*j/n, to = a+(b-a)*(j+1)/n;
        kit.wall([...local(from,-9.77),...local(to,-9.77),...local(to,-12.07),...local(from,-12.07)]);
        continue;
      }
      slope(box(g,len+.03,h+1.3,.34,len/2,-1.3,0,'#767570'));
      slope(face(g,len,h+.6,len/2,h/2-.3,.18,0,'#ffffff',{cell:stone}));
      for(const top of [h,h+.76]) slope(box(g,len+.03,.14,.39,len/2,top,0,'#d3cfc0'));
      for(let i=0;i<11;i++) {
        const x=len*i/11, base=h+dy*i/11;
        if(i && kit.small) face(g,.13,.8,x,base+.4,.08,0,'#bab9b0');
        else box(g,i ? .105 : .27,.8,i ? .15 : .29,x,base,0,'#bab9b0');
      }
    }
  }
  // Đáy cột nằm dưới nền, đáy đế bị che. Giữ nắp trên.
  function pole(g,r0,r1,h,y,c,n) {
    const geo=new T.CylinderGeometry(r1,r0,h,kit.small?5:n);
    geo.setIndex(Array.from(geo.index.array.subarray(0,geo.groups[2].start)));
    geo.clearGroups();
    const m=mesh(geo,c);
    m.position.y=y+h/2;
    g.add(m);
  }
  function lamp(s,o,vintage,cast=false) {
    const [x,z]=local(s,o);
    if(!free(x,z,.56)) return;
    const y=land(x,z), g=grp(root,x,y,z,frame(s).angle);
    const c = cast ? '#344b43' : vintage ? iron : s<2800 ? '#44535a' : '#909897';
    const height=vintage?4.6:8.7;
    pole(g,.115,.069,height+.32,-.2,c,7);
    if (cast) {
      box(g,.52,.76,.52,0,0,0,c);
      box(g,.62,.13,.62,0,0,0,c);
      box(g,.63,.18,.63,0,.76,0,c);
      pole(g,.23,.12,1.04,.94,c,8);
      pole(g,.158,.158,.12,1.81,c,8);
    } else pole(g,.26,.14,.93,.05,c,8);
    post(x,z,cast ? .32 : .21);
    if(vintage) {
      // The two side globes must read separately along the road.
      g.rotation.y += PI/2;
      if(!kit.small) for(const h of [.28,.87,3.68]) cyl(g,.17,.17,.06,0,h,0,gold,fine,8);
      for(const side of [-1,1]) {
        bar(g,[0,3.65,0],[side*.58,4.06,0],.047,c);
        bar(g,[side*.58,4.06,0],[side*.58,4.36,0],.055,c);
        ball(g,side*.58,4.49,0,.24,milk,light);
      }
      ball(g,0,4.88,0,.24,milk,light);
      kit.lamp?.(x,y+4.6,z,5.8,true);
    } else {
      const side=-Math.sign(o), span=(cast ? 1.14 : 2.2)*side;
      if (cast) {
        bar(g,[0,7.86,0],[0,8.47,span*.46],.052,c);
        bar(g,[0,8.47,span*.46],[0,8.6,span],.043,c);
      } else {
        bar(g,[0,8,0],[0,8.6,span],.051,c);
        bar(g,[0,8.62,0],[0,8.6,span],.03,c);
      }
      box(g,.29,.11,cast ? .58 : 1.12,0,8.43,span*.79,'#ffe3a6',light);
      if(s<2800) {
        bar(g,[0,8,0],[0,8.38,-side],.044,c);
        for(let i=1;i<5;i++) bar(g,[0,8+.12*i,i*span/5],[0,8.6,i*span/5],.02,c,fine);
      }
      if(!cast && Math.floor(s/36)%3===0) {
        box(g,.04,1.96,.68,0,3.6,side*.5,'#bd3730');
        bar(g,[0,5.6,0],[0,5.6,side*.88],.022,iron);
      }
      const throwOffset = (cast ? .94 : 1.8)*side;
      kit.lamp?.(x+throwOffset*sin(frame(s).angle),y+8.4,z+throwOffset*cos(frame(s).angle),8,true);
    }
  }
  for(let s=18;s<3710;s+=36) {
    if(s<site.start||s>=site.end) continue;
    if(site.walls.some(([a,b])=>s>=a&&s<b)) lamp(s,s<280?7:8.34,true);
    if(s>=530 && (s<1691||s>1780&&s<2201||s>2230&&s<2781||s>2820&&s<3641)) {
      if (s===3078) lamp(3068,-8.15,false,true); // 929342719116075
      else lamp(s+9,-8.15,false);
    }
    if(s>=2800) lamp(s,8.2,false);
  }
  // Avenue of date palms outside the resort. One alpha-cut frond is used
  // with many different inclinations, so the fan has depth from the road.
  if(site.start===2220) {
    const frond=kit.paint(256,112,(g,w,h)=>{
      g.lineCap='round';
      g.strokeStyle='#a69d54'; g.lineWidth=3; g.beginPath(); g.moveTo(2,h/2); g.lineTo(w-3,h/2); g.stroke();
      for(const side of [-1,1]) for(let i=0;i<60;i++) {
        const t=i/60,x=17+t*220,y=side*(.5+.5*sin(t*PI))*(38+12*R());
        g.strokeStyle=['#546826','#779043','#72833c','#364d2b'][Math.floor(R()*4)];
        g.lineWidth=4; g.beginPath();g.moveTo(x,h/2);
        g.quadraticCurveTo(x+12,h/2+y*.83,min(w-2,x+40-26*t),h/2+y);
        g.stroke();
      }
    });
    const leaf=new T.PlaneGeometry(1,1,kit.small?2:3,1).translate(.5,0,0).rotateX(-PI/2);
    const pos=leaf.attributes.position;
    for(let j=0;j<pos.count;j++) pos.setY(j,.29*sin(PI*pos.getX(j)));
    leaf.computeVertexNormals();
    const leaves=kit.small?18:24;
    for(const side of [1,-1]) for(let s=side>0?2390:2444;s<(side>0?2570:2532);s+=7.5) {
      const [x,z]=local(s,side*9.2);
      if(!free(x,z,1)) continue;
      const y=land(x,z), h=3.8+1.1*R(), g=grp(root,x,y,z,R()*PI);
      pole(g,.31,.24,h,0,'#796750',8); post(x,z,.31);
      const ring=new T.CylinderGeometry(.25,.32,.27,kit.small?5:7,1,true);
      for(let j=0;j<9;j++) {
        const m=mesh(ring,'#76563a',fine);
        m.position.y=h-.3*j+.135; g.add(m);
      }
      for(let j=0;j<leaves;j++) {
        const m=mesh(leaf,'#ffffff',{kind:'cut',cell:frond});
        m.scale.set(2.8+R(),3,1.32); m.rotation.set(0,j*2.4,-.88+1.84*j/(leaves-1),'YZX');
        m.position.set(0,h+j*.025,0); g.add(m);
      }
    }
  }
  const board=(p,text,w,h,y,z,bg,fg)=>face(p,w,h,0,y,z,0,'#ffffff',{
    cell:kit.sign(text,{w:512,h:96,bg,fg}),glow:.62
  });
  // 1701237067453349, 1208990137496921: biển xanh hai dòng ở cổng, dưới chữ trên mái.
  if(site.start===2220) {
    // 1701237067453349. Hai góc mặt tiền nhà 24 theo footprint, giữ biển mái
    // của fronts_hand. Cửa lưới sẫm hai bên ô ban công lùi.
    const left=-208.9-X, near=1056.6-Z, right=-199.2-X, far=1072.6-Z;
    const facade=grp(root,(left+right)/2,min(land(left,near),land(right,far)),
      (near+far)/2,Math.atan2(near-far,right-left));
    const width=hypot(right-left,far-near);
    box(facade,width,9.55,.24,0,3.35,.66,'#f6f6ef');
    for(const y of [4.85,8,11.15]) {
      for(const u of [-5.85,5.85]) {
        face(facade,4.45,1.9,u,y,.8,0,'#29353a');
        for(let i=-2;i<=2;i++) face(facade,.055,1.9,u+i*.74,y,.81,0,'#8e9692');
        face(facade,4.45,.055,u,y,.81,0,'#8e9692');
      }
      face(facade,4.9,2.45,0,y,.8,0,'#495051');
      box(facade,5.15,.88,.42,0,y-1.23,.97,'#e5e3d9');
    }
    const [x,z]=local(2314,-9.6), g=grp(root,x,land(x,z),z,frame(2314).angle-1.34);
    const blue='#497da6', red='#792d35';
    box(g,.09,3.3,.09,0,0,0,iron);
    post(x,z,.1);
    box(g,2.28,1.08,.1,0,2.35,0,blue);
    for(const [text,w,y] of [['NHÀ KHÁCH',1.7,3.14],['HƯƠNG PHONG',2.16,2.65]])
      face(g,w,.43,0,y,.06,0,'#ffffff',{cell:kit.sign(text,{w:320,h:68,bg:blue,fg:red})});
  }
  if(site.start===690) {
    const [x,z]=local(1248,-9.9), g=grp(root,x,land(x,z),z,frame(1248).angle+.6);
    for(const dx of [-1.45,1.45]) cyl(g,.058,.058,2.6,dx,0,0,iron);
    box(g,3.6,1.32,.12,0,1.3,0,'#9f3328');
    board(g,'Ô CẤP',3.56,.97,1.79,.07,'#a52322','#ffde5b');
    board(g,'NHÀ HÀNG',2.3,.32,2.42,.07,'#a52322','#fffef4');
  }
  for(const {s,w,h,d,title,wall,edge,trim} of site.houses) {
    const [x,z]=local(s,edge), f=frame(s);
    const levels=[-w/2,0,w/2].map(u=>{const [a,b]=f.at(edge,u);return land(a-X,b-Z);});
    const g=grp(root,x,max(...levels),z,f.angle);
    const ivory='#fff9ec', glass={kind:'gloss',glow:.07};
    if(s===751) {
      // Chữ trên đầu hồi nam của khối cao sau Trạm Mực Nướng (633280073048569).
      box(g,w,h+4,d,0,-4,-d/2,wall);
      const end=grp(g,w/2,h,-d/2,PI/2);
      for(const [side,span] of [[g,w],[end,d]]) {
        const top=side===end ? 0 : h;
        box(side,span+.12,.2,.18,0,top-.2,0,ivory);
        for(let y=top-2.5;y>top-22;y-=3.05) {
          const count=Math.floor(span/2.25);
          for(let j=0;j<count;j++)
            face(side,.65,1.25,span*((j+.5)/count-.5),y,.035,0,'#627075');
        }
      }
      box(end,11,.87,.14,0,0,0,wall);
      board(end,title,10.8,.82,.45,.075,wall,'#333e43');
      continue;
    }
    if(s===834) {
      // H056 cạnh David, đối chiếu 643282288673948 và 1433208481372988.
      const dark='#282d31', pale='#cdd2d3', r=w/2;
      const shell=[[-r,-d], [r,-d], [r,-1.45], [r-1.9,0], [-r,0]];
      const upper=extrude(g,shell, h-4.2,dark);
      upper.rotation.x=PI/2;
      upper.position.y=h;
      box(g,w-.8,9.2,d-.5,0,-5,-d/2,'#3a3e41');
      face(g,w-1.3,3.1,-.12,1.78,-.19,0,'#232b2d');
      const facet=(points,color)=>{
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
        geo.computeVertexNormals();
        g.add(mesh(geo,color));
      };
      // Mặt đường, từ xa tới gần: vát xám nhạt, mảng đen, tam giác trắng. Phía David để đen.
      facet([[-r,5.2,.02],[-r+3.6,h,.02],[-r,h,.02]],'#b9c0c2');
      facet([[-r+.3,4.6,.02],[r-1.9,4.6,.02],[r-1.9,h-2.4,.02]],pale);
      continue;
    }
    if(s>=2069.5 && s<=2128) {
      box(g,w,h+3,d,0,-3,-d/2,wall);
      const bays=Math.round(w/2.7);
      for(let j=0;j<bays;j++) {
        const u=(j+.5)*w/bays-w/2;
        face(g,w/bays-.25,2.7,u,1.5,.02,0,['#46555b','#7d8a8d','#303c41'][(j+Math.round(s))%3]);
        for(let y=4.7;y<h-.9;y+=3.05) {
          face(g,1.65,1.86,u,y,.025,0,'#58707a');
          box(g,1.95,.16,.55,u,y-1.04,.23,ivory);
        }
      }
      const r=w/2, front=2;
      // Một tấm bạt mỗi căn, cùng độ vươn và cùng cao mép ngoài.
      const awning=box(g,w,.09,hypot(front,.48),0,3.08,front/2,trim);
      awning.rotation.x=Math.atan2(.48,front);
      box(g,w,.15,.06,0,3,front,trim);
      box(g,.075,3.06,.075,-r+.09,0,front,ivory);
      bar(g,[-r,2.95,front],[0,2.76,front],.014,iron);
      bar(g,[0,2.76,front],[r,2.95,front],.014,iron);
      for(let j=1;j<7;j++) {
        const u=w*(j/7-.5);
        ball(g,u,2.7+Math.abs(u/r)*.19,front,.055,milk);
      }
      continue;
    }
    if(s===1643) {
      box(g,w,h+3,d,0,-3,-d/2,wall);
      box(g,w+.4,.19,d+1,0,h,-d/2+.3,trim);
      for(const u of [-4,-1,3]) {
        const door=u===-1;
        box(g,door?1.6:1.2,door?2.6:1.65,.12,u,door?0:.85,.06,ivory);
        face(g,door?1.42:1,door?2.5:1.45,u,door?1.25:1.68,.13,0,'#354448');
      }
      continue;
    }
    const tower=s===99, arcade=s===2402;
    const base=4.3, n=max(1,Math.round((h-base)/3.25)), step=(h-base)/n;
    const columns=Math.round(w/(tower?2.5:3.6)), span=w/columns;
    box(g,w,h+7,d,0,-7,-d/2,wall);
    box(g,w+.4,.26,d+.42,0,h,-d/2,ivory);
    for(let k=0;k<n;k++) {
      const y=base+k*step;
      box(g,w+.24,.18,d+.82,0,y,-d/2+.32,ivory);
      if(tower) {
        for(const side of [-1,1]) box(g,.08,step*.68,d,side*(w/2+.028),y+.48,-d/2,trim,glass);
      }
      for(let j=0;j<columns;j++) {
        const u=(j+.5)*span-w/2;
        const lit=R()<.24;
        face(g,span*(tower ? .992 : .78),step*.67,u,y+step*.5,.04,0,lit?'#998572':trim,
          lit?{kind:'gloss',glow:.69}:glass);
        box(g,.066,step*.67,.06,u,y+step*.165,.069,ivory,fine);
        if(!tower) {
          box(g,span,.78,.07,u,y+.18,.6,'#697979',glass);
          box(g,span,.065,.11,u,y+.95,.6,ivory);
        }
      }
    }
    if(s===1904) {
      // Cổng thép tối giữa hai mảng tường có khe trắng, khung đứng trên ban công.
      box(g,4.2,h-base,.85,0,base,.86,'#484e50');
      box(g,6,.38,2,0,h-.38,1,'#777c7c');
      box(g,w,4.2,.32,0,-.8,3.3,'#a19f95');
      box(g,5.4,3.2,.1,0,0,3.51,trim);
      for(const side of [-1,1]) for(let i=0;i<4;i++)
        box(g,.4,2.3,.08,side*(3.7+i*1.55),.8,3.5,ivory);
      kit.wall([[3.12,-w/2],[3.12,w/2],[3.58,w/2],[3.58,-w/2]]
        .flatMap(([depth,u])=>f.at(edge+depth,u).map((v,i)=>v-site.at[i])));
      continue;
    }
    for(let j=0;j<columns;j++) {
      const u=(j+.5)*span-w/2;
      face(g,span-.1,3,u,1.81,.03,0,j%2?'#28515d':'#254254',glass);
      box(g,.18,base,.45,u-span/2,0,.18,ivory);
      if(arcade) {
        for(let k=0;k<10;k++) {
          const a=k*PI/10,b=(k+1)*PI/10, p=t=>[u+span*.5*cos(t),2.1+1.42*sin(t),.41];
          bar(g,p(a),p(b),.17,ivory);
        }
      }
    }
    box(g,w,.21,1.75,0,3.52,.83,trim);
    if(title) {
      box(g,w,1.24,.2,0,3.18,1.6,trim);
      board(g,title,min(w-.3,13),1.2,3.8,1.715,trim,ivory);
    }
    if(tower) {
      box(g,11,2.24,.24,0,h+.08,-.2,trim);
      board(g,title,10.9,2.13,h+1.2,-.058,trim,ivory);
    }
    for(let j=0;j<columns;j++) box(g,.65,.04,.18,(j+.5)*span-w/2,3.43,1,milk,light);
  }
  return root;
}
