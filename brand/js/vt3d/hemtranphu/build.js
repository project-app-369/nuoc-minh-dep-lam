// 1274199183587099 và 1907448456413842. Ước độ lùi cổng và nếp mái ở khúc cua.
import { drawStrip } from '../tranphufront.js';
import { logoBoard } from '../logo.js';
export const logos=['mobifone-word-w'];
export default kit=>drawStrip(kit,(T,i,r,house)=>{
  if(i===3) return;
  house();
  if(i===0){
    T.panel(-r+.2,r-.2,0,3.35,.06,'#434149');
    for(const y of [4.25,7.8]) T.panel(-r,r,y,y+2.7,.06,'#ffffff',{cell:T.window('#9995a0',{glass:'#35363d',rail:'#464344'}),su:5.5,sv:2.7});
    for(const y of [4,7.5]) T.box(-r,r,y,y+.22,0,1,'#f8f7ee');
  }else if(i===1){
    // Hông quay về phía xe, ảnh 1086191836849727.
    T.at(r,0,-2.3,Math.PI/2,()=>{
      T.panel(-2.3,2.3,0,8,.05,'#74b5aa');
      T.panel(-2,2,0,2.7,.08,'#365550');
      T.panel(-2,2,4.2,7,.08,'#ffffff',{cell:T.window('#70ac9e',{rail:'#385c57'}),su:4});
      T.quad([-2.3,2.5,.88],[2.3,2.5,.88],[2.3,3,.1],[-2.3,3,.1],'#438576');
      T.panel(-2.3,2.3,3,3.9,.11,'#39897a');
      T.panel(-2.3,-.6,3,3.9,.13,'#a73130');
    });
    // 1086191836849727. Tầng lầu xanh ngọc, lan can và mái che sát góc.
    T.panel(-r,r,4,8,.1,'#ffffff',{cell:T.window('#78bdb2',{rail:'#377268'}),su:2.5,sv:4});
    T.box(-r,r,3.88,4.08,0,.72,'#8ebbb3');
    T.quad([-r,2.63,1],[r,2.63,1],[r,3,.1],[-r,3,.1],'#548e81');
    T.panel(-r,r,3,4,.14,'#318b82');
    T.panel(-r,-r+1.5,3,4,.17,'#bd282e');
  }else if(i>=5){
    // 1086191836849727, 3970780336540935. Hiên trước cửa và bảng bên hẻm.
    T.panel(-r+.2,r-.2,0,3,.06,i===5?'#302a27':'#434b48');
    T.quad([-r,2.5,1.35],[r,2.5,1.35],[r,3.1,.1],[-r,3.1,.1],i===5?'#bc9865':'#b9bbb1');
    if(i===5){
      T.at(0,0,-1,Math.PI/2,()=>T.roof(-1.6,1.6,-r,r,8.1,1.4,'#a78a68',{inset:0,under:'#debf9a'}));
      T.box(-r,r,3.7,4,0,.75,'#eedaba');
    }else if(i===6) T.panel(-r,r,3,4,.08,'#756e61');
    else if(i===7) logoBoard(T,kit,logos[0],'mobifone',-2.95,2.95,3.2,1.1,.1,'#225188','#ffffff');
    else {
      // 1086191836849727. Biển xanh không đủ nét để chép chữ.
      T.panel(-r,r,3.15,4,.09,'#345c86');
      T.panel(-r+.2,r-.2,0,2.9,.1,'#ffffff',{cell:T.slats('#626d62','#444b42',5)});
    }
  }else if(i===4){
    for(const y of [3.6,6.8,10]) T.box(-r,r,y,y+.16,0,.42,'#fafafa');
    T.quad([-r,2.65,.58],[r,2.65,.58],[r,3.4,0],[-r,3.4,0],'#719a82');
  }else {
    // 1333664940980982. Ban công tối dưới chóp hồng.
    for(const y of [4,7.4,10.8]){
      T.panel(-2.4,2.4,y,y+2.9,.07,'#533f42');
      T.box(-r,r,y-.2,y,0,.85,'#f4cac1');
      T.panel(-2.4,2.4,y,y+.95,.82,'#ffffff',{cell:T.bars('#373e3d'),kind:'cut'});
    }
    T.at(0,0,-1.1,Math.PI/2,()=>T.roof(-1.6,1.6,-r,r,14,1.85,'#ba665d',{inset:0,under:'#e2a3a0'}));
  }
});
