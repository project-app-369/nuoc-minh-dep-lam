// 564587449595634, 1467412460592256, 551481337659579. Cao độ tường và tầng trên ước lượng.
import { along, gate } from '../tpnorthbuild.js';
export default kit => {
  let stone;
  const white='#eeeae2';
  return along(kit,(T,k,l,r)=>{
    const {box,panel,cyl}=T;
    if(k==='rail'){
      box(l,r,-.25,.35,-.16,0,'#d2caba');
      const grille=kit.paint(96,72,g=>{
        g.strokeStyle='#218268'; g.lineWidth=5;
        for(const y of [5,67]) g.strokeRect(0,y,96,1);
        for(const x of [24,72]) for(const y of [23,49]){
          g.beginPath(); g.arc(x,y,15,0,Math.PI*2); g.stroke();
        }
      });
      panel(l,r,.35,1.26,.04,white,{cell:grille,kind:'cut',su:1.3,sv:1});
      for(const x of [l,0,r]) box(x-.06,x+.06,.3,1.33,-.09,.08,'#237457');
    } else if(k==='back'){
      panel(l,r,-1,15,0,'#d9d7cd');
    } else if(k==='lamp'){
      cyl(0,-.4,8,0,.13,.07,6,'#939799');
      T.beam([0,8,0],[0,8.7,1.6],.08,.08,'#838987',{fine:true});
      box(-.14,.14,8.57,8.74,1.45,2.25,'#adb1ad',{fine:true});
      T.post(0,0,.14);
    } else if(k==='tower'||k==='side'){
      panel(l,r,-1,15,0,'#d9d7cd');
      if(k==='tower') panel(l,r,3.6,15,.03,white,{cell:T.window('#e8e6db',{rail:'#515656'}),sv:3.8,su:r-l});
      for(const y of [3.6,7.4,11.2,15]) box(l,r,y-.18,y,-.1,.27,white);
      panel(l,r,0,3.2,.04,'#555253',{cell:T.slats('#aaa8a2','#555555')});
    } else if(k==='wood') gate(T,l,r);
    else if(k==='school'){
      // Gốc cây phía vỉa hè, ngoài lối vào.
      kit.post(-1634.6-kit.site.at[0],-4514.6-kit.site.at[1],.22);
      panel(l,r,-.6,4.6,0,'#e4e2dc');
      const fins=kit.paint(64,64,g=>{
        // 2254818558209298. Khe tối sau lam, đai ngang ở mỗi sàn.
        g.fillStyle='#a0a29c'; g.fillRect(-3,-3,70,70);
        g.fillStyle=white;
        for(let i=0;i<64;i+=16) g.fillRect(i,0,10,64);
        for(const y of [0,21,42,63]) g.fillRect(0,y,64,2);
      });
      panel(l,r,4,14,.04,white,{cell:fins,su:1.7,sv:10});
      const checks=kit.paint(64,64,g=>{
        for(let i=0;i<4;i++) for(let j=0;j<4;j++){
          g.fillStyle=[white,'#adb1b4','#dbdbd8','#85888c'][(i*3+j*j+j)%4];
          g.fillRect(16*i,16*j,16,16);
        }
      });
      panel(l,l+3.2,4,14,.08,white,{cell:checks,su:3.2,sv:3.2});
      box(l,l+9,-.4,5,0,.24,'#d7d6d2');
      panel(l+.7,l+8.3,0,3.4,.26,'#a0917e');
      T.text('TRƯỜNG TIỂU HỌC HÒA BÌNH - CƠ SỞ 2',l+4.5,3.7,.28,8.7,.66,white,{on:'#939596'});
    } else if(k==='mint'){
      box(l,r,-1,3.5,-.25,0,'#bedbd0');
      for(let x=l+1;x<r-2;x+=4) panel(x,x+2,1.6,2.45,.04,white,{cell:T.slats('#804137','#502f29',8)});
      T.roof(l+8,r,-2.8,-.35,3.55,1,'#b55338');
    } else {
      stone??=T.pic.stone([145,139,127],54,'#776f65');
      box(l,r,-1,2.2,-.33,0,'#9c968a');
      panel(l,r,-.8,2.2,.02,'#ffffff',{cell:stone,su:2.1,sv:1.55});
      if(k==='grey') box(l,r,2.2,3.5,-.28,0,'#b7b5ad');
      else panel(l,r,2.2,3.5,0,white,{cell:T.bars('#56665a'),kind:'cut',su:2});
      for(let x=l;x<r;x+=4) box(x-.12,x+.12,k==='grey' ? .35 : 2.2,3.68,-.3,.1,'#aaa99f',{fine:k!=='grey'});
      T.stop(l,-.3,r,-.3,r,0,l,0);
    }
  });
};
