// Living street details for Vũng Tàu — powered by core/vn-life.js.
import { VietnameseStreetLife } from './core/vn-life.js';

const BEACH_STREETS = /Hoàng Hoa Thám|Thùy Vân|Hạ Long|Trần Phú|Lê Hồng Phong/i;
const HOTSPOTS = [
  { n: 'THPT / THCS (tan học)', re: /Lê Lợi|Thống Nhất|Nguyễn An Ninh|Trương Công Định|Ba Cu/i, hrs: [[6.5, 8.0], [11.0, 12.2], [16.0, 17.5]], mult: 1.38, students: true },
  { n: 'Cảng Vietsov / Dầu khí / PTSC', re: /30 Tháng 4|Nguyễn Thái Học|Lê Lợi|Trần Phú|Ba Tháng Hai/i, hrs: [[6.5, 8.2], [11.3, 12.5], [16.5, 18.8]], mult: 1.42, students: false },
];

export class StreetLife extends VietnameseStreetLife {
  constructor(A) {
    super(A, {
      name: 'phovt',
      hotspots: HOTSPOTS,
      peakStreetsRe: BEACH_STREETS,
      peakLabel: 'Cuối tuần đông xe ra biển',
      schoolRe: /Trường|Lê Lợi|Ba Cu|Nguyễn An Ninh/i,
      isDry: (x, z) => (A.G.world?.height?.(x, z) ?? 1) >= .6,
    });
  }
}
