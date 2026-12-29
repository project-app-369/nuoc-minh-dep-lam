// The Vũng Tàu passport: thin locality configuration reusing core/vn-passport.js.
// Stamps are keepsakes of the game, never exchanged for anything outside it.
import { PLACES } from './landmarks.js';
import { INTRO } from './gioithieu.js';
import { signOf } from './dau.js';
import { CorePassport, renderStamp } from './core/vn-passport.js';

const SCENE = new Set(['hai-dang', 'nghinh-phong', 'ho-may']);
const PAGES = [
  ['ditich', 'Di tích lịch sử', '#9c3f1c', 'ditich', p => p.c === 'ditich', 'octagon'],
  ['canh', 'Danh lam thắng cảnh', '#0b6a78', 'bien', p => p.c === 'bien' || SCENE.has(p.id), 'circle'],
  ['chua', 'Chùa, đình, nhà thờ', '#7a2f7a', 'chua', p => p.c === 'chua', 'scallop'],
  ['choi', 'Điểm du lịch', '#c0261e', 'sao', p => p.c === 'choi', 'roundRect'],
];

const PAGE_MAP = new Map();
const BOOK = PLACES.filter(p => {
  if (p.school) return false;
  const g = PAGES.find(q => q[4](p));
  if (g) PAGE_MAP.set(p.id, g);
  return !!g;
});

const TOP = p => /^Di tích quốc gia/.test(INTRO[p.id]?.hang || '');
export const inBook = id => PAGE_MAP.has(id);

export function stamp(p, t) {
  const g = PAGE_MAP.get(p.id);
  return renderStamp(p, t, {
    cityLabel: 'VŨNG TÀU',
    color: g ? g[2] : '#0b6a78',
    shape: g ? g[5] : 'circle',
    iconName: signOf(p),
    topLabel: TOP(p) ? 'DI TÍCH QUỐC GIA' : null,
  });
}

export class Passport extends CorePassport {
  constructor(A) {
    super(A, {
      cityId: 'vungtau',
      cityName: 'Vũng Tàu',
      title: 'Hộ chiếu Vũng Tàu',
      stampLabel: 'VŨNG TÀU',
      pages: PAGES,
      places: PLACES,
      stories: INTRO,
      nationalTest: TOP,
      ranks: [
        [0, 'Khách mới tới'],
        [5, 'Khách quen'],
        [15, 'Thổ địa tập sự'],
        [30, 'Rành Vũng Tàu'],
        [BOOK.length, 'Thuộc lòng Vũng Tàu'],
      ],
    });
  }
}
