// 1016849763579597, 895802939311194, 909337094508012.
// Hiên gỗ hoa giấy, biệt thự đầu hẻm, mái đỏ. Chiều sâu sân và số nhịp ước lượng.
import { drawStrip } from '../tranphufront.js';
export default kit=>drawStrip(kit,(T,i,r)=>{
  const {box,panel,roof}=T, wood='#70432e';
  if(i===0){
    box(-r,r,-1,6.7,-8,-3,wood);
    T.pane(-r,r,.1,5.9,-2.96);
    for(const y of [3.3,6.4]) box(-r,r,y,y+.32,-3,.4,'#975734');
    for(let x=-r;x<=r;x+=4) box(x-.13,x+.13,-.5,6.7,-.26,0,wood);
    panel(-r,r,3.6,4.6,.06,'#ffffff',{cell:T.slats('#985839','#533c2d'),su:3,sv:1});
    box(-6,-2,-.3,1.35,-.1,.33,'#466337');
    T.sign('SEA & SUN',-6,-2,.35,.87,.36,'#466337','#ffedd1');
    for(let k=0;k<13;k++) T.ball(-2+k,4.65+.25*Math.sin(k*3),.22,.87,.54,.51,
      ['#8f163b','#bd214b','#653642'][k%3],{n:5,m:3,fine:k%2===1});
  }else if(i===1){
    box(-r,r,-.6,2.4,-.5,0,'#b7593a');
    panel(-r,r,0,2.4,.03,'#ffffff',{cell:T.pic.stone([174,78,54],18,'#8e452f'),su:2,sv:2});
  }else if(i===2){
    const cream='#f2ecdb', white='#faf7ed', slate='#778085', iron='#383d3d';
    box(-5.6,5.45,-1,7.1,-11.4,-2.8,cream);
    box(-1.2,5.45,7,11,-10.9,-6.2,cream);
    roof(-5.95,-.4,-11.65,-2.3,7.1,2.9,slate,{inset:1.6});
    roof(-1.6,5.85,-11.3,-5.8,11,2.4,slate,{inset:1.4});
    roof(-.4,5.85,-6.8,-2.3,7.1,2,slate,{inset:1.45});
    for(const y of [4.25]){
      box(-5.65,5.5,y-.24,y,-3.03,-2.12,white);
      for(const x of [-4,-1.5,1.1,3.7]) {
        panel(x-.63,x+.63,y+.23,y+1.89,-2.77,'#66757a');
        box(x-.78,x+.78,y+.16,y+.27,-2.84,-2.66,white);
        box(x-.95,x+.95,y+.79,y+.85,-2.19,-2.12,iron);
        for(const u of [-.83,-.42,0,.42,.83])
          box(x+u-.022,x+u+.022,y,y+.84,-2.18,-2.13,iron);
      }
      for(const z of [-8.8,-6.3,-4.5]) box(5.45,5.49,y+.24,y+1.87,z-.57,z+.57,'#67757a');
    }
    for(const x of [0,2,4]) panel(x-.43,x+.43,9.2,10.6,-6.17,'#67757a');

    // Bờ rào theo mép hẻm, chừa lối cổng giữa hai mảng.
    const gateZ=1.03;
    for(const [l,r,x] of [[-5.6,-1.5,-3.65],[.9,5.35,3.18]]) {
      box(l,r,-.62,.68,.76,gateZ,white);
      box(l,x-.82,.68,2.48,.76,gateZ,white);
      box(x+.82,r,.68,2.48,.76,gateZ,white);
      box(x-.82,x+.82,2.2,2.48,.76,gateZ,white);
      const arch=(a)=>[x+.82*Math.cos(a),1.43+.77*Math.sin(a),gateZ];
      for(let j=0;j<8;j++){
        const [u,y]=arch((j+1)*Math.PI/8), [v,h]=arch(j*Math.PI/8);
        T.quad([u,y,gateZ],[v,h,gateZ],[v,2.2,gateZ],[u,2.2,gateZ],white);
        T.beam([u,y,gateZ-.02],[v,h,gateZ-.02],.045,.045,iron);
      }
      for(let j=-4;j<=4;j++){
        const u=j*.164, y=1.43+.77*Math.sqrt(1-(u/.82)**2);
        box(x+u-.022,x+u+.022,.66,y,.95,gateZ,iron);
      }
      T.stop(l,.76,r,.76,r,gateZ,l,gateZ);
    }
    roof(-5.67,4.85,-2.85,1.16,3.14,.57,'#4a5254',{inset:1.05,under:iron});
    for(const x of [-5.33,-1.49,.92,4.58]) box(x-.065,x+.065,2.45,3.16,.65,.81,iron);
    box(4.9,5.52,-.52,3.5,.55,1.18,'#824948');
    box(4.84,5.57,3.42,3.56,.5,1.23,'#925450');
    box(-4.9,-3.1,-.42,.42,1.1,1.61,'#c4b9a4');
    for(let i=0;i<4;i++) T.ball(-4.64+i*.4,.48,1.35,.24,.34,.22,'#587446',{n:5,m:3});
    const orange='#e99729';
    for(const x of [2.16,3.36]) box(x-.04,x+.04,-.3,2.16,1.63,1.71,orange);
    box(2.03,3.49,1.68,2.41,1.61,1.73,orange);
    T.stop(4.9,.55,5.52,.55,5.52,1.18,4.9,1.18);
    T.stop(-4.9,1.1,-3.1,1.1,-3.1,1.61,-4.9,1.61);
    for(const x of [2.16,3.36]) T.post(x,1.67,.06);
  }else{
    box(-r,r,-1,3,-6,-5,wood);
    for(const x of [-4.7,0,4.7]) box(x-.15,x+.15,-.5,3.25,-.35,0,wood);
    roof(-r,r,-6,.6,3.15,1.55,'#a54136',{inset:0,under:wood});
    // Biển đứng trong vườn trước mái đỏ.
    for(const x of [-10.5,-5.6]) box(x-.05,x+.05,-.5,3.2,-.1,0,'#893b34');
    T.sign('CÂY DỪA',-10.8,-5.3,2.1,1.2,.06,'#ede4cc','#546037');
  }
});
