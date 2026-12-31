// Hạ Long, OSM ways 200554629, 1423071603 and 200554632 as packed in world.json.
// Stations increase from Bãi Trước. Positive lateral offsets point to the sea.
const path = [
  -902.9, -535.1, -912.4, -527.0, -919.0, -521.8, -941.1, -509.8, -969.2, -496.7, -998.9, -481.1,
  -1023.3, -468.5, -1032.0, -462.8, -1047.9, -453.2, -1063.6, -442.5, -1104.9, -406.4, -1115.5, -397.2,
  -1125.1, -385.3, -1130.2, -379.6, -1133.8, -374.5, -1135.6, -367.4, -1144.3, -357.1, -1156.1, -343.7,
  -1173.2, -320.0, -1184.5, -304.5, -1192.7, -294.6, -1205.9, -276.4, -1214.6, -262.5, -1221.1, -248.5,
  -1229.6, -213.5, -1252.2, -120.1, -1256.3, -104.9, -1259.3, -91.5, -1260.6, -79.9, -1260.6, -55.1,
  -1257.8, 74.7, -1256.8, 94.5, -1240.5, 206.1, -1237.2, 226.9, -1234.8, 234.5, -1230.5, 245.8,
  -1210.5, 288.4, -1197.1, 319.4, -1176.6, 366.4, -1168.7, 383.1, -1159.3, 406.6, -1151.6, 421.0,
  -1144.3, 429.9, -1137.7, 437.7, -1106.4, 467.2, -1096.4, 476.4, -1089.6, 483.7, -1077.8, 499.1,
  -1068.0, 514.2, -1057.3, 532.9, -1056.5, 534.3, -1054.9, 537.4, -1053.4, 540.6, -1019.6, 609.3,
  -1013.7, 619.2, -1007.5, 627.8, -1002.0, 635.0, -1001.4, 635.7, -990.2, 649.0, -983.3, 658.8,
  -963.6, 673.2, -942.8, 683.0, -936.8, 685.0, -920.9, 691.2, -878.5, 703.6, -840.5, 711.3,
  -781.1, 721.8, -761.7, 725.4, -737.0, 733.1, -719.0, 743.6, -703.3, 755.3, -686.5, 773.7,
  -663.7, 800.7, -654.3, 808.4, -648.6, 813.0, -630.8, 822.0, -574.2, 842.5, -561.8, 849.3,
  -549.2, 858.9, -523.6, 883.1, -507.6, 894.7, -496.3, 900.8, -383.1, 962.0, -324.5, 991.3,
  -273.7, 1022.8, -237.4, 1050.5, -235.0, 1053.6, -212.9, 1079.1, -193.3, 1105.2, -173.4, 1136.3,
  -140.0, 1187.0, -94.8, 1260.9, -76.9, 1285.4, -59.3, 1304.7, 21.7, 1391.3, 91.6, 1464.5,
  118.8, 1489.3, 130.6, 1497.0, 147.7, 1503.0, 165.4, 1506.2, 190.6, 1506.1, 201.5, 1506.0,
  242.7, 1500.7, 270.4, 1493.4, 293.5, 1482.5, 312.6, 1470.5, 326.1, 1457.5, 341.0, 1436.5,
  346.6, 1422.4, 369.7, 1347.3, 378.0, 1311.2, 411.2, 1203.7, 419.2, 1184.7, 428.1, 1167.7,
  441.0, 1138.9, 453.2, 1112.0, 466.5, 1080.2, 469.8, 1072.2, 474.2, 1061.5, 480.6, 1044.2,
  488.0, 1022.1, 493.5, 1003.1, 506.6, 953.0, 511.0, 941.7, 516.5, 927.8, 528.8, 895.2,
  538.4, 868.6, 543.4, 854.7,
];
const lengths = [0];
for (let i = 2; i < path.length; i += 2) {
  lengths.push(lengths.at(-1) + Math.hypot(path[i] - path[i-2], path[i+1] - path[i-1]));
}
function point(s) {
  s = Math.min(Math.max(0,s), lengths.at(-1));
  let i = 1;
  while (lengths[i] < s && i < lengths.length-1) i++;
  const t = (s-lengths[i-1])/(lengths[i]-lengths[i-1]), j = i*2-2;
  return [path[j]+(path[j+2]-path[j])*t, path[j+1]+(path[j+3]-path[j+1])*t];
}
export function frame(s) {
  const [x,z] = point(s), [a,b] = point(s-6), [c,d] = point(s+6), l = Math.hypot(c-a,d-b);
  const u = (c-a)/l, v = (d-b)/l;
  return { angle: Math.atan2(-v,u), at: (offset, along=0) => [x-v*offset+u*along,z+u*offset+v*along] };
}
function strip(start, end, a, b) {
  const n = Math.ceil((end-start)/10), points = Array.from({length:n+1}, (_,i)=>frame(start+(end-start)*i/n));
  return [...points.flatMap(p=>p.at(a)),...points.reverse().flatMap(p=>p.at(b))];
}
// Vị trí theo mép hè và đường nhánh, dùng chung cho nền và lớp cây thấp.
const groveSand = strip(2850,2990,15,33);
const capeLawn = strip(3051,3094,-12.8,-28);
const openCoast = strip(3453,3546,9.5,36);
export const openVerge = [groveSand, capeLawn, openCoast];
export const halongCover = { sand: [groveSand], grass: [capeLawn] };

export function coverHalong(cover) {
  for (const [kind, rings] of Object.entries(halongCover)) cover[kind].push(...rings);
}

// Frontage stations from local place data. Building corners, storeys and depths estimated from the street.
// P&T Hotel has a landmark of its own: src/sites/pthotel.
const lots = [
  [751, 21.3, 17.3, 26.4, 'HA LONG HOTEL', '#e7decd', '#8b918e', -41.2],
  [834, 17.8, 13.6, 15.4, '', '#44484b', '#282c30', -15.2],
  [854, 21, 14, 7, 'DAVID PIZZERIA', '#eee6d4', '#243c31'],
  // 989510903349125, 1381157316551312: nhà tôn xanh một tầng.
  [1643, 12, 5, 3.45, '', '#778b82', '#485f5d', -11],
  // 1863152891204379, 3485596308242563, 1757773741752449:
  // cổng ở sát hè, khối ba tầng trên lùi sau sân. Kích thước ước theo cửa.
  [1904, 19, 15, 13.6, '', '#626567', '#333b41', -14],
  // H123–H125 theo mặt tiền đo, H126 chia nhịp theo ảnh 1894586231292468.
  [2069.5, 9.2, 6.8, 3.8, '', '#deddd7', '#386694', -11.4],
  [2077.1, 6, 7.5, 10.7, '', '#e9e9e4', '#386694', -11.4],
  [2084.7, 9.2, 8, 7.4, '', '#d1d3d2', '#386694', -11.4],
  [2093.6, 8.6, 13.5, 10.8, '', '#dedfdb', '#386694', -11.4],
  [2102.2, 8.6, 13.5, 13.3, '', '#e8e8e3', '#386694', -11.4],
  [2110.8, 8.6, 13.5, 11.5, '', '#d8dad8', '#386694', -11.4],
  [2119.4, 8.6, 13.5, 13.4, '', '#ecebe5', '#386694', -11.4],
  [2128, 8.6, 13.5, 11.1, '', '#d7d9d8', '#386694', -11.4],
  [2402, 23, 18, 13, '', '#fffaf0', '#ac9470'],
];
export function section(name, start, end, focus, ride, off) {
  const at = frame(focus).at(0);
  const clear = [], houses = [], verge = [];
  // Exclude the ferry terminal, the round cafe, driveways and the resort from the parapet.
  const walls = [[110,254],[506,687],[792,1617],[1630,1737],[1750,1940],[1950,2118],[2118,2215]]
    .map(([a,b])=>[Math.max(start,a), Math.min(end,b)]).filter(([a,b])=>b>a);
  for (const [a,b] of walls) clear.push(strip(a-1,b+1,a<280?4.9:6.1,12));
  for (const [a,b] of [[530,1700],[1780,2210],[2230,2790],[2820,3650]]) {
    const l=Math.max(start,a), r=Math.min(end,b);
    if (r>l) verge.push(strip(l-1,r+1,-6.1,-9.5));
    // Keep just the mast bases clear so trees can line the uphill kerb.
    for (let s=18;s<3710;s+=36) if (s>=l && s<r) {
      clear.push(s===3078 ? strip(3067,3069,-7.45,-8.85) : strip(s+8,s+10,-7.35,-9));
    }
  }
  if (start>=2220) clear.push(strip(start-1,end+1,6.1,9.8));
  for(const [s,w,d,h,title,wall,trim,edge=-10.5] of lots) {
    if (s < start || s >= end) continue;
    const f=frame(s);
    const ring = [f.at(edge,-w/2),f.at(edge,w/2),f.at(edge-d,w/2),f.at(edge-d,-w/2)].flat();
    houses.push({s,w,d,h,edge,title,wall,trim,ring,roof:'#a7a7a2'});
    clear.push([f.at(edge+2,-w/2),f.at(edge+2,w/2),f.at(edge-d,w/2),f.at(edge-d,-w/2)].flat());
  }
  // Bougainvillea spilling down the crest, Mapillary 1591661704890364.
  const garden = [];
  // Đổi loài tại gốc đã đo, không trồng chồng lên cây tự sinh.
  const replaceTree = (x,z,size,name) => {
    clear.push([x-.5,z-.5,x+.5,z-.5,x+.5,z+.5,x-.5,z+.5]);
    garden.push([x-at[0],z-at[1],size,null,name]);
  };
  // 1035488402013727, 1874627603309764: không có hàng thân cao
  // giữa tường và bó vỉa. Giữ trống các nhánh đường ở cuối kè đá.
  if (start === 690) {
    clear.push(strip(825,870,-7.3,-15.2));
    clear.push(strip(1064,1152,-7.3,-9.3),strip(1257,1290,-7.3,-9.3));
    for (let s=1066;s<1152;s+=4.4) {
      const [x,z]=frame(s).at(-10.5);
      garden.push([x-at[0],z-at[1],1.37+.12*Math.sin(s),null,'bui',1.82,.37]);
    }
    // Điểm 6: bụi nối nhau trên bậc và tán phủ đỉnh kè.
    for (let s = 1249; s <= 1273; s += 6) {
      const [x,z] = frame(s).at(-10.65);
      garden.push([x-at[0],z-at[1],1.05+.13*Math.sin(s),null,'bui',.63,.53,1.9]);
    }
    for (const [s,offset,size] of [[1251,-14.8,.95],[1260,-15,1.02],[1269,-14.2,.88]]) {
      const [x,z] = frame(s).at(offset);
      garden.push([x-at[0],z-at[1],size,null,'rungA',.28,.69,1.16]);
    }
    // 649880148049930: nhà tự dựng mang nhãn Vũng Tàu City không thấy trên dốc.
    clear.push([-892,671,-890,671,-890,673,-892,673]);
    for (const s of [1477,1481,1485,1489,1493,1496,1507,1511]) {
      const [x,z]=frame(s).at(-12.2);
      garden.push([x-at[0],z-at[1],1.22+.14*Math.sin(s),null,'bui',0,.42]);
    }
  }
  // Tán trước quán, ngoài cổng nhà xám và trước dãy phố Bãi Dứa.
  // Thay cả đoạn ngắn để tránh chồng lên gốc do street_trees.py chọn.
  if (start === 1550) {
    for (const [a,b,offset,stations] of [
      [1630,1658,-9.5,[1633,1643,1652]], // 706633561729273
      [1860,1900,-9.25,[1866,1877,1887]], // 1219346826447012
    ]) {
      clear.push(strip(a,b,-7.4,-9));
      for (const s of stations) {
        const [x,z]=frame(s).at(offset);
        garden.push([x-at[0],z-at[1],.94+.06*Math.sin(s),null,'bang',0,.52]);
      }
    }
  }
  if (start === 1550) {
    // Bàng trước hiên, thân cao và tán bẹt. Dọn cả tán tự sinh lẫn gốc trên hè.
    clear.push(strip(2064.9,2132.3,-7.5,-24));
    for (const s of [2071,2087,2103,2120]) {
      const [x,z]=frame(s).at(-8.35);
      garden.push([x-at[0],z-at[1],1.3,null,'bang',0,.54,.72]);
    }
  }
  if (start === 0) {
    replaceTree(-983.8,-482.3,1.22,'tung');
    replaceTree(-994.6,-476.8,.94,'tung');
    replaceTree(-1230.4,-265.9,.59,'cau');
  }
  if (start === 2220) {
    // 1701237067453349: tán xòe sau đầu lan can, trước lối xuống.
    const [x,z]=frame(2286).at(11.2);
    garden.push([x-at[0],z-at[1],1.06,null,'bang',0,.38,1.34]);
    clear.push(strip(2440,2532,-7,-9.7));
    // 1208990137496921: tán sứ trắng nối nhau sau rào và biển tu viện.
    for (const [s,offset,size,width] of [[2272,-15.5,1.3,1.2],[2284,-15.5,1.4,1.25]]) {
      const [x,z] = frame(s).at(offset);
      garden.push([x-at[0],z-at[1],size,null,'su',0,.45,width]);
    }
  }
  if (start === 2800) for (const [x,z] of [[141.8,1520.3],[159.2,1520.3],[221,1522.1],[241.4,1518.5]])
    replaceTree(x,z,.86,'philao');
  // 697265319373365, 1221731125631580: hoa giấy phía biển sau hàng chà là.
  if (start === 2220) for (const [s,size,lift] of [[2663,1.52,1.65],[2670,1.28,.85],[2684,1.64,1.2],[2691,1.32,.45]]) {
    const [x,z] = frame(s).at(12.8);
    garden.push([x-at[0],z-at[1],size,null,'giay',lift,.46]);
    garden.push([x-at[0],z-at[1],.82+.09*Math.sin(s),null,'philao',0,.72]);
  }
  if (start === 2800) for (const s of [3216,3219,3221,3224,3228,3230,3233]) {
    const [x,z] = frame(s).at(-10.8);
    garden.push([x-at[0],z-at[1],.82+.17*Math.sin(s),null,'giay']);
  }
  if (start === 2800) {
    const plant = (s,o,size,name,tone=null,width=1) => {
      const [x,z] = frame(s).at(o);
      garden.push([x-at[0],z-at[1],size,null,name,0,tone,width]);
    };
    // Điểm 14: dải phi lao hai hàng so le, chừa lối xuống mũi.
    clear.push(strip(2848,2866,14.6,34), strip(2875,2990,14.6,34));
    for (const [start,end] of [[2849,2865],[2875,2989]]) {
      for (let s = start; s <= end; s += 5.8) {
        plant(s,16.7+.85*Math.sin(s),.69+.15*Math.sin(s*.97),'philao',-.92,
          1.08+.18*Math.cos(s*.81));
      }
      for (let s = start+2.6; s <= end; s += 12.7) {
        plant(s,21.2+2.2*Math.cos(s*.73),.81+.17*Math.sin(s*.62),'philao',-.96,1.08);
      }
    }
    plant(2991,16,.7,'philao',-.87,1.08);
    plant(2998,16,.78,'philao',-.87,1.09);
    // Điểm 15: tán sứ thấp, tròn ngay sau hè và ở hàng trong.
    clear.push(capeLawn,strip(3055,3105,12,29));
    plant(3071,-14.2,.76,'su',.84,1.23);
    plant(3077,-19.5,.62,'su',.8,1.18);
    plant(3091,-18,.55,'su',.77,1.12);
    for (const [s,o,size] of [[3070,25,.51],[3089,19,.49],[3101,21,.53]])
      plant(s,o,size,'philao',-.86,1.13);

    // 415538164960279: hoa giấy còn tiếp sau chỗ gãy của vỉa hè.
    for (const s of [3278,3283,3289]) plant(s,-11,1.14,'giay');
    // 2225985401117490, 1295754251582807: bụi sát chân vách, tán thưa phía biển.
    clear.push(openCoast);
    for (const [s,o,size] of [[3463,-12.6,1.39],[3467,-12.1,1.25],[3471,-13.7,1.64],
        [3477,-12.7,1.51],[3482,-14.8,1.72],[3486,-12,1.29],[3492,-14,1.54],
        [3499,-12.1,1.24],[3506,-13.6,1.24],[3513,-12.5,1.03]])
      plant(s,o,size,'bui',.51);
    for (const [s,o,size] of [[3468,-16.5,1.14],[3481,-17.4,1.03],[3497,-16.1,.92]])
      plant(s,o,size,'su',.58);
    for (const [s,o,size] of [[3471,16.8,.63],[3483,21,.54],[3496,17,.69],
        [3511,19,.66],[3524,18,.58],[3540,17,.71]])
      plant(s,o,size,'philao',-.94,1.11);
  }
  // Bare rock below the quay. Never clear a house for this planting mask.
  const rocks = walls.filter(([a])=>a>=792).map(([a,b])=>strip(a,b,10,37));
  const r = Math.ceil(Math.max(...[start,end].map(s=>{const [x,z]=point(s);return Math.hypot(x-at[0],z-at[1]);})))+45;
  return {name, at, r, up:15, look:3, off, ride:frame(ride).at(0), clear, houses, walls, garden, verge, rocks, start, end, chunk: start===0 ? 320 : start>=2220 ? 260 : 180};
}
