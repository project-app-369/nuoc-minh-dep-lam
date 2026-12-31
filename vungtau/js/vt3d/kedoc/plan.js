import { verge } from '../ketp.js';
import { strip } from '../tranphu.js';
const plan = verge('Kè đường dốc Trần Phú',[-2467,-2583],[-2457,-2592],[
  [-2464,-2596,-2467,-2579,1],[-2467,-2579,-2466,-2567,1]
],[[-2446,-2590],[-2491,-2600],[-2493,-2576],[-2488,-2560]]);
const gates = strip(plan.name,null,[
  [-2373.75,-2735.96,-4.69421,12,.6,5,'#895032'],
  [-2469.3,-2597.42,1.12935,9,.5,2,'#eee9dc'],
],[],plan.ride);
// 1346940586688996. Hoa giấy bám trụ cuối cổng xanh, lối xe ở phía trước.
plan.garden=plan.garden.filter(([,z])=>z>1);
plan.garden.push([-3.8,-10.6,1.13,null,'giay',2.28],[-4.7,-9,.96,null,'gian',2.15]);
plan.fronts = gates.fronts;
plan.houses = gates.houses;
plan.clear.push(...gates.clear);
plan.r = 188;
export default plan;
