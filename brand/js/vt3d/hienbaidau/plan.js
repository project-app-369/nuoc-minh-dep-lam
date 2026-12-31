import { frontage, strip } from "../tranphu.js";

const villa = [-2239.02, -3081.42, -1.87481, 12, 11, 11, "#f3f1e9"];
const plan = strip("Hiên gỗ Bãi Dâu", "nhalamtranphu", [
  [-2223.29, -3259.07, -4.70138, 20, 8, 6.7, "#88462f"],
  [-2202.29, -3259.3, -7.84298, 6, 0.5, 2.4, "#af5239"],
  villa,
  [-2334.67, -2935.74, 1.43371, 10, 6, 4, "#634534"],
], [], [-2211.1, -3242.2]);

const [x,z,turn] = villa;
const villaPlan = frontage('',[x,z],turn,plan.ride,[
  [-5.6,5.45,8.6,12.4,'#f2ecdb',-2.8,'#778085'],
  [-5.8,5.55,13,.8,'#f4f1e6',2.25],
]);
plan.houses[2] = villaPlan.houses[0];
plan.clear[2] = villaPlan.clear[1];

export default plan;
