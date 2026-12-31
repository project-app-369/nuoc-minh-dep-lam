import { frontage, rect } from '../frontPlan.js';
const plan = frontage('Hội trường Thành phố Vũng Tàu', [-195.11, -1132.74], 204, [-211.5, -1140.1], [
  [rect(-22, 14, -52, -34), 5.6, '#f1f1ee', '#e4e4e0'],
], [rect(-13, 24, -54, .5), rect(0, 12, 0, 12), [[-10, 0], [-33, -11.5], [-24, -22], [-10, -14]]], 4);
export default { ...plan, paved: [], r: 80, garden: [[17, -4, 1.1, null, 'bang'], [23, 0, 1, null, 'bang'], [13, -12, .9, null, 'phuong'], [-18, -8, .9, null, 'phuong'], [-30, -14, 1, null, 'phuong'], [20, -16, 1, null, 'xacu'], [-15, -5, 1.1, null, 'su'], [-26.5, -12.5, 1, null, 'su'], [-17, -13, .9, null, 'bang'], [-25, -17, .8, null, 'xacu']], reach: 200 };
