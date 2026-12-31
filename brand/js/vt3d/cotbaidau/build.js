// 530427893300345, 1952531431914096. Cột thu phát và mạch gạch ước lượng.
import { along, gate } from '../tpnorthbuild.js';
export default kit => {
  let brick;
  return along(kit,(T,k,l,r)=>{
    if(k==='antenna'){
      T.cyl(0,-.4,14,0,.26,.11,7,'#888d8f');
      for(const s of [-1,1]){
        T.box(.47*s-.14,.47*s+.14,11.4,13.4,-.15,.15,'#afb1af');
        T.box(-.55,.55,12+s*.42,12.14+s*.42,-.06,.06,'#818589',{fine:true});
      }
      T.post(0,0,.26);
    } else if(k==='wood') gate(T,l,r,'#472c28','#1f1716');
    else {
      brick??=kit.paint(128,96,g=>{
        g.fillStyle='#6e6c66'; g.fillRect(-3,-3,134,102);
        // Vôi cũ: mỗi viên một sắc, vệt nước sẫm chảy từ đầu tường, chân ẩm.
        const tones=['#d3d1c8','#bfbdb4','#c9c5b8','#aeaca4','#dad8d0'];
        for(let y=0;y<96;y+=12) for(let i=0;i<5;i++) {
          g.fillStyle=tones[(i%4*3+y/12*2)%5];
          g.fillRect(i*32-32+(y%24?16:0),y,30,10);
        }
        for(const [x,w,h] of [[9,7,50],[18,3,74],[57,11,34],[88,4,62],[104,9,28]]) {
          g.fillStyle='rgba(62,60,48,.22)'; g.fillRect(x,0,w,h);
          g.fillRect(x+1,0,w>>1,h>>1);
        }
        g.fillStyle='rgba(55,62,40,.28)'; g.fillRect(0,84,128,12);
      });
      T.box(l,r,-.6,2.94,-.28,0,'#8f8c83');
      T.panel(l,r,-.4,2.94,.03,'#ffffff',{cell:brick,su:1.65,sv:1.35});
      T.stop(l,-.28,r,-.28,r,0,l,0);
    }
  });
};
