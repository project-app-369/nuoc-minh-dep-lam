// 476577811548817, 1103139308102477 và 560539999918827.
// Kính sọc xanh, góc lượn và chóp trắng. Ước bán kính góc, chiều sâu nhà.
import { drawStrip } from '../tranphufront.js';
import { logoBoard } from '../logo.js';
export const logos=['familymart-full-c'];
export default kit=>drawStrip(kit,(T,i,r,house)=>{
  const {box,pane,panel,at,quad}=T, white='#f7f6ef';
  if(i===0){
    box(-r,r,-1,7.6,-6,0,white);
    for(const y of [0,4]) pane(-r,r,y,3,.04);
    for(const y of [.6,3,6.95]){
      box(-r,r,y,y+.28,0,.17,'#179951');
      box(-r,r,y+.36,y+.47,0,.17,'#1c79ad');
    }
    logoBoard(T,kit,logos[0],'FamilyMart',-5,1,3,1,.2,white,'#178bbe');
  }else if(i===1){
    // Bốn mặt ghép thành góc bo.
    box(-r+3,r,-1,18,-8,0,'#ebeae6');
    box(-r,-r+3,-1,18,-8,-3,'#e1dfd7');
    const glass=T.window('#a19e98',{w:.89,h:.68,bars:4});
    const skin=w=>panel(-w,w,1,17,.02,white,{cell:glass,su:6,sv:3.3});
    at(-r,0,-5.5,-Math.PI/2,()=>skin(2.5));
    at(1.5,0,0,0,()=>skin(3.5));
    for(let k=0;k<4;k++){
      const a=-(k+.5)*Math.PI/8;
      at(-2+2.94*Math.sin(a),0,-3+2.94*Math.cos(a),a,()=>{
        panel(-.59,.59,-1,18,0,'#d9d7d1');
        for(const y of [4,7.3,10.6,13.9]) panel(-.59,.59,y,y+2.2,.02,'#637687');
      });
    }
  }else if(i===2){
    // 475320135566915. Nhà thuốc ba tầng, cửa lùi trong khung đá.
    house();
    box(-r,r,0,4.2,0,.12,'#a88c6e');
    panel(-1.76,1.76,0,3.17,.14,'#28292b');
    T.text(['NHÀ THUỐC TÂY','KHỎE ĐẸP'],0,3.3,.16,2*r,1.29,'#217453',{on:'#edf6ed'});
    box(-r,0,7.45,7.67,0,.65,white);
  }else if(i===3){
    // 9096676540344912. Một chóp trắng, hai trụ xanh ở ban công.
    house();
    panel(-r+.23,r-.23,0,3.4,.05,'#93847c');
    for(const y of [3.75,7.5]) box(-r,r,y,y+.2,0,1,white);
    for(const x of [-r+.23,r-.23]) box(x-.1,x+.1,3.9,7.5,.72,.93,'#82bfdb');
    quad([-2,7.68,1],[2,7.68,1],[0,9.5,1],[0,9.5,1],white);
    quad([-1.54,7.8,1.03],[1.54,7.8,1.03],[0,9.16,1.03],[0,9.16,1.03],'#c0ced9');
  }else if(i>=5){
    // 772311328421633, 600353985799866. Hiên trắng và hiên xanh.
    box(-r,r,-.6,i===5?3.9:7,-(i===5?5:8),0,i===5?'#ccc6b8':'#cdd9cb');
    if(i===6) panel(-r,r,4,7,.03,white,{cell:T.window('#cdd9cb',{rail:'#485f55'}),su:3,sv:3});
    const count=i===5?1:2;
    for(let j=0;j<count;j++){
      const l=-r+2*r*j/count,h=l+2*r/count;
      panel(l+.13,h-.13,0,3,.04,'#302f2d');
      quad([l,2.48,1.65],[h,2.48,1.65],[h,3.04,0],[l,3.04,0],i===5?white:'#488d72');
      panel(l,h,2.25,2.49,1.65,white);
      panel(l,h,3.08,3.83,.06,i===5?'#938776':'#36825c');
    }
  }else{
    house();
    panel(0,r,0,3.2,.06,'#292527');
    T.text('CẦM ĐỒ ANH ĐÀO',r/2,3.3,.1,r,1.17,'#b62322',{on:'#e7b93a'});
    for(const [l,h,col] of [[-r,0,'#599e80'],[0,r,'#68798b']])
      quad([l,2.7,1.5],[h,2.7,1.5],[h,3.3,0],[l,3.3,0],col);
    T.text('CẦM ĐỒ ANH ĐÀO',r/2,2.32,1.51,r,.4,'#ab2821',{on:white});
  }
});
