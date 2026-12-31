import { strip } from "../tranphu.js";

const plan = strip("Chòi ngói Trần Phú", "oasissea", [
  [-2352.35, -2128.67, -1.58746, 17, 8, 4, "#a64b31"],
  [-2356.38, -2144.73, -1.32746, 10, 8, 0, "#a49e92"],
  [-2177.53, -1859.41, -6.87474, 16, 0.15, 3.2, "#87bab0", 15],
], [
  [-2354.6,-2125.2,'bang',1.04], [-2355.6,-2135.2,'bang',1.13],
], [-2360.5, -2119.8]);

// Chòi mở, lối đi nằm giữa các trụ. Tôn xanh chỉ chặn xe tại mép tôn.
plan.houses[0].open = true;
// 1544931639722862. Tâm hai nhà thường lệch ra ngoài mép chòi và sân.
plan.clear.push([-2356,-2119,-2356,-2133,-2352,-2133,-2352,-2119],
  [-2359,-2139,-2361,-2149,-2355,-2151,-2352,-2141]);
export default plan;
