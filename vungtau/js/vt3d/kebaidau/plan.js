import { verge } from '../ketp.js';
const plan=verge('Kè Bãi Dâu',[-2990,-4680],[-2991,-4520],[
  [-2999,-4505,-3000,-4565,-1],[-2985,-4689,-2992,-4639,1],
  [-2951,-4855,-2959,-4812,1]
],[
  [-3029,-4540],[-3036,-4546],[-3022,-4577],[-2972,-4500],
  [-3006,-4688],[-3009,-4652],[-2972,-4643],[-3016,-4690],[-3020,-4661],
  [-2994,-4831],[-3005,-4829],[-2984,-4872]
]);
// 1789654015159282. Kè thấp phía biển, dải lá liền từ chân dốc phía đối diện.
plan.garden = plan.garden.filter(([,z]) => z < -20 || z > 60);
for (let i=0;i<13;i++) {
  const z=-13+5.2*i;
  const back=i%3===1;
  plan.garden.push([21.6-.123*z+(back ? 3 : 0),z,back ? 2.2 : 1.38+.18*Math.cos(i),null,'bui',0,.49]);
}
// Dải bụi thấp liền nhau sau kè phía biển, cao hơn mắt người đi xe một chút.
for (let i=0;i<15;i++) {
  const z=-13+5*i;
  plan.garden.push([4.6-.14*(z+9)-(i%2)*1.1,z,1.35+.2*Math.sin(i*2),null,'bui',0,.5]);
}
export default plan;
