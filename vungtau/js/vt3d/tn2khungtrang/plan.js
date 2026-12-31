import { frontage, rect } from '../frontPlan.js';
// x = metres west along the south side of Thống Nhất, 0 at the middle of the front; +z is the street. Takes the two narrow mapped houses there.
export default { ...frontage('Nhà bốn tầng khung trắng Thống Nhất', [-296.3, -1115.1], 250, [-290, -1129], [
  [rect(-5.2, 5.2, -10.2, 0), 15, '#e9eae6', '#8d9294'],
], [rect(-5.5, 5.5, -10.5, 1.4)], 6), reach: 200 };
