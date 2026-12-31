// 542887315186492 và 1346940586688996. Cổng gỗ hai mái và cổng song xanh có bảng đá.
// Ước bề ngang từ xe bên lề. Giữ tường kè cũ dọc đoạn cong.
import { coast } from '../ketpbuild.js';
import { drawStrip } from '../tranphufront.js';
export default kit=>{
  const root=coast(kit).root;
  root.add(drawStrip(kit,({box,roof,panel,bars,stop,post},i,r)=>{
    if(!i){
      box(-r,r,-.6,3.5,-.6,0,'#9e6241');
      for(const x of [-5.8,-3,3,5.8]) box(x-.2,x+.2,-.5,3.65,-.6,.24,'#70412f');
      roof(-6.25,6.25,-1.2,.9,3.55,.85,'#724235',{under:'#613e2d'});
      box(-3,3,4,4.8,-.6,0,'#915537');
      roof(-3.6,3.6,-1.2,.92,4.8,.96,'#804632',{inset:0,under:'#603627'});
    }else{
      const green='#8daaa0', wall='#d2ccc0', edge=1.72;
      for(const x of [-r+.29,r-.29]){
        box(x-.29,x+.29,-.5,2.28,-.52,.12,'#e1dfd4');
        box(x-.38,x+.38,2.28,2.45,-.61,.2,'#eeede3');
        box(x-.32,x+.32,2.45,2.54,-.54,.15,'#dedfd7');
        post(x,-.19,.35);
      }
      const left=-r+.58;
      const mid=(left+edge)/2;
      const slats={cell:bars(green,7),kind:'cut',su:1.1,sv:2};
      for(const [a,b] of [[left,mid-.035],[mid+.035,edge]]) {
        box(a,b,.12,.48,-.10,0,green);
        panel(a,b,.48,2.03,.002,'#ffffff',slats);
      }
      box(edge,r-.58,-.5,2.22,-.5,.065,wall);
      box(edge,r-.58,2.22,2.31,-.54,.12,'#dfdbd1');
      box(edge+.24,r-.81,.6,1.72,.065,.103,'#9d7b72');
      stop(left,-.12,edge,-.12,edge,0,left,0);
      stop(edge,-.5,r-.58,-.5,r-.58,.12,edge,.12);
    }
  }));
  return root;
};
