// Đà Lạt everyday street life configured onto core/vn-life.js + Đà Lạt-unique experiences
// (swan boats, acoustic buskers, pinecones, horse carriage, vintage train, 05:00 3D cloud hunt).
import { createDaLatSliceOfLife } from '../../dalat-doithuong.js';
import { createDaLatExperiences } from '../../dalat-trai-nghiem.js';

export function buildDaLatLife(W) {
  const snapRoad = (x, z, side = 1, extra = 0.85) => {
    const r = W.nearestRoad(x, z);
    const nx = -Math.cos(r.a), nz = Math.sin(r.a);
    const off = (r.r?.w || 6) * 0.5 + extra;
    const px = r.x + nx * side * off;
    const pz = r.z + nz * side * off;
    if (W.inWater(px, pz) || W.inBuilding(px, pz, 0.5)) return { x: r.x, z: r.z, a: r.a };
    return { x: px, z: pz, a: r.a + (side > 0 ? Math.PI / 2 : -Math.PI / 2) };
  };

  const spots = [
    // Bán vé số dạo (em bé, cụ già, bác xe lăn)
    { id: 'dl-veso-lv', kind: 'veso', who: 'be', n: 'Em bé bán vé số Lâm Viên', x: -65, z: 331, a: -1.2 },
    { id: 'dl-veso-cho', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Chợ Đà Lạt', x: -914, z: -108, a: 0.4 },
    { id: 'dl-veso-hb', kind: 'veso', who: 'xe', n: 'Bác bán vé số Khu Hòa Bình', x: -773, z: -119, a: 0.8 },
    { id: 'dl-veso-ga', kind: 'veso', who: 'gia', n: 'Cụ già bán vé số Ga Đà Lạt', x: 952, z: 30, a: -1.4 },
    // Gánh hàng rong sữa đậu nành, bánh tráng nướng, khoai nướng, dâu tây
    {
      id: 'dl-rong-sua', kind: 'rong', n: 'Gánh sữa đậu nành nóng Lâm Viên', x: -93, z: 321, a: 0.5,
      item: 'suadaunanh', price: 15000, vendorName: 'Cô bán sữa đậu nành',
      act: 'Uống sữa đậu nành nóng (15.000đ)', warm: 'Ấm bụng giữa sương lạnh Đà Lạt (+18% SK)',
      thanks: 'Uống liền cho nóng nha con, thêm đường không nè!',
      vendorLook: { m: 'nu6', age: 'gia', f: 1, build: 'map', ao: 'aolen', topC: '#7b4350', botC: '#23262d', hat: 'nonla', scale: .94 },
    },
    {
      id: 'dl-rong-btn', kind: 'rong', n: 'Bánh tráng nướng Chợ Đêm', x: -946, z: -107, a: 0.2,
      item: 'banhtrangnuong', price: 25000, vendorName: 'Cô bán bánh tráng nướng',
      act: 'Mua bánh tráng nướng (25.000đ)', warm: 'Giòn thơm nóng hổi (+18% SK)',
      thanks: 'Chút mỡ hành trứng cút béo thơm liền nè con!',
      vendorLook: { m: 'nu4', age: 'lon', f: 1, build: 'vua', ao: 'phao', topC: '#2e6150', botC: '#252b34', hat: 'nonla', scale: .94 },
    },
    {
      id: 'dl-rong-khoai', kind: 'rong', n: 'Khoai lang nướng bờ hồ', x: -98, z: 263, a: -0.9,
      item: 'khoainuong', price: 20000, vendorName: 'Bác bán khoai nướng',
      act: 'Mua khoai lang nướng (20.000đ)', warm: 'Ngọt bùi nóng hổi ven hồ (+18% SK)',
    },
    {
      id: 'dl-rong-dau', kind: 'rong', n: 'Gánh dâu tây lắc Lâm Viên', x: -55, z: 341, a: -0.4,
      item: 'dautay', price: 35000, vendorName: 'Chị bán dâu tây',
      act: 'Mua dâu tây tươi (35.000đ)', warm: 'Chua ngọt thơm ngon (+18% SK)',
    },
    // Đàn cún Alaska & Samoyed chụp hình ở Quảng trường Lâm Viên + bờ hồ
    {
      id: 'dl-cho-lv', kind: 'cho', n: 'Alaska & Samoyed Lâm Viên', x: -81, z: 371, a: 0,
      act: 'Vuốt ve & chụp ảnh với Alaska/Samoyed',
      dogs: [['#f2f2f2', '#d9d9d9', 1.18], ['#3e4652', '#f2f2f2', 1.22], ['#c88e5a', '#7c4c28', 0.98]],
    },
    { id: 'dl-cho-hxh', kind: 'cho', n: 'Cún dạo Hồ Xuân Hương', x: -117, z: 260, a: 0.7 },
    // Cưới, cầu hôn, giận dỗi
    { id: 'dl-cuoi-vh', kind: 'cuoi', n: 'Chụp ảnh cưới Vườn hoa TP', x: 425, z: -850, a: 0.2 },
    { id: 'dl-cauhon-hxh', kind: 'cauhon', n: 'Cầu hôn ven Hồ Xuân Hương', x: -361, z: 235, a: -1.1 },
    { id: 'dl-doi-lv', kind: 'giandoi', n: 'Cặp đôi giận dỗi bờ hồ', x: -113, z: 329, a: 1.5 },
  ];

  // 12 vendor carts aligned cleanly along real Đà Lạt road kerbs
  const cartSeeds = [
    [-911, -130, 'caphe', 'CÀ PHÊ ĐÀ LẠT', 'cafe', 25000],
    [-947, -112, 'bap', 'KHOAI · BẮP NƯỚNG', 'khoainuong', 20000],
    [-74, 319, 'banhmi', 'BÁNH MÌ XÍU MẠI', 'banhmi', 25000],
    [-37, 324, 'traicay', 'DÂU TÂY · TRÁI CÂY', 'dautay', 45000],
    [-368, 240, 'caphe', 'SỮA ĐẬU NÀNH', 'suadaunanh', 15000],
    [430, -825, 'traicay', 'HOA & DÂU TÂY', 'hoa', 40000],
    [940, 35, 'banhmi', 'BÁNH MÌ NÓNG', 'banhmi', 25000],
    [-819, 604, 'bunthit', 'BÁNH TRÁNG NƯỚNG', 'banhtrangnuong', 25000],
    [-110, -490, 'caphe', 'CÀ PHÊ ĐỒI CÙ', 'cafe', 25000],
    [764, -317, 'raucu', 'RAU CỦ ĐÀ LẠT', 'atiso', 25000],
    [-1562, 786, 'bap', 'KHOAI LANG NƯỚNG', 'khoainuong', 20000],
    [-1633, -831, 'traicay', 'HỒNG · DÂU ĐÀ LẠT', 'dautay', 40000],
  ];
  const cartSpots = cartSeeds.map(([x, z, type, label, item, price], i) => {
    const p = snapRoad(x, z, i % 2 ? 1 : -1, 0.9);
    return { id: `dl-cart-${i}`, ...p, type, label, item, price };
  });

  // 14 Vietnamese traffic signs along key Đà Lạt roads
  const signKinds = ['toc40', 'toc50', 'cam_do', 're_phai', 'truong', 'stop', 'cam_di'];
  const signSeeds = [
    [-920, -70], [-880, 10], [-690, 120], [-480, 120], [-260, 220], [-60, 280], [80, 285],
    [240, 200], [520, 60], [930, 70], [760, -340], [430, -840], [-820, 560], [-1450, 720],
  ];
  const signSpots = signSeeds.map(([x, z], i) => {
    const p = snapRoad(x, z, i % 2 ? 1 : -1, 0.45);
    return { id: `dl-sign-${i}`, ...p, kind: signKinds[i % signKinds.length] };
  });

  const hotspots = [
    { n: 'Khu Hòa Bình / Chợ Đà Lạt', re: /Nguyễn Thị Minh Khai|Phan Bội Châu|Lê Đại Hành|Khu Hòa Bình/i, hrs: [[7.0, 9.0], [17.0, 21.0]], mult: 1.45, students: false },
    { n: 'Ngã 5 Đại học Đà Lạt', re: /Phù Đổng Thiên Vương|Đinh Tiên Hoàng|Trần Nhân Tông/i, hrs: [[6.8, 8.2], [11.0, 12.2], [16.5, 18.0]], mult: 1.4, students: true },
  ];

  const lines = {
    rong: [
      ['Cho con ly sữa đậu nành nóng ít đường nha cô!', 'Có liền con ơi, trời lạnh uống ấm bụng lắm!'],
      ['Bánh tráng nướng thêm trứng cút với phô mai nha!', 'Chờ cô một phút trên bếp than hồng nhé!'],
    ],
    veso: [
      ['Trời Đà Lạt lạnh, cô chú mua giùm tờ vé số lấy hên nha!', 'Số đẹp chiều xổ, chúc phát tài ạ!'],
    ],
  };

  return {
    spots,
    cartSpots,
    signSpots,
    hotspots,
    peakStreetsRe: /Trần Quốc Toản|Nguyễn Thị Minh Khai|Trần Phú|Hùng Vương/i,
    peakLabel: 'Cuối tuần đông khách du lịch Đà Lạt',
    peddlerItem: 'suadaunanh',
    peddlerLabel: 'Ủng hộ hàng rong Đà Lạt (15.000đ)',
    peddlerWarm: 'Thưởng thức món nóng phố núi (+18% SK)',
    lines,
  };
}

export function createDaLatSpecials(A, W, scene, { profile, dlAudio, quests }) {
  const realMapAdapter = {
    heightAt: (x, z) => W.height(x, z),
    inLake: (x, z) => W.inWater(x, z),
    nearRoad: (x, z, pad) => W.nearRoad(x, z, pad),
    roadNameAt: (x, z, d) => W.roadNameAt(x, z, d),
    inBuilding: (x, z, pad) => W.inBuilding(x, z, pad),
    resolveBuildings: (p, r) => W.resolve(p, r),
    meta: W.meta,
    data: W.data,
  };
  const money = () => A.kit?.()?.money ?? A.store.get('tien', 0);
  const addMoney = (amt, why) => A.kit?.()?.pay?.(amt, why);
  const addHealth = (amt, why) => A.health?.()?.restore?.(amt, why);

  let slice = null, exp = null;
  try {
    slice = createDaLatSliceOfLife({
      root: scene, heightAt: (x, z) => W.height(x, z), realMap: realMapAdapter,
      store: A.store, sound: A.sound, toast: A.toast, addMoney, money, addHealth,
      me: A.me, cam: A.cam, coarse: false,
      onEvent: (ev, payload) => quests?.notify?.(ev, payload),
    });
  } catch (e) { console.warn('dalat-doithuong', e); }

  try {
    exp = createDaLatExperiences({
      root: scene, heightAt: (x, z) => W.height(x, z), realMap: realMapAdapter,
      setHour: h => { const Y = A.sky; if (!Y) return; if (h === null) Y.back(); else { Y.h = h; Y.stay = true; Y.set = 'nang'; } }, // a private sunrise, only on this screen
      profile, store: A.store, sound: A.sound, dlAudio, toast: A.toast, addMoney, money,
      me: A.me, cam: A.cam,
      onEvent: (ev, payload) => quests?.notify?.(ev, payload),
    });
  } catch (e) { console.warn('dalat-trai-nghiem', e); }

  return {
    slice,
    exp,
    openCloudHunt: () => exp?.openCloudHunt?.(),
    // Sitting in a carriage, a swan boat, the old train or above the clouds: the runtime leaves walking and the camera to us.
    get busy() { return !!(exp?.isBusy || slice?.isBoating); },
    leave() { exp?.exitCarriage?.(); exp?.exitTrain?.(); exp?.exitCloudHunt?.(); slice?.exitBoat?.(); },
    drive(dt, input) { slice?.stepBoat?.(dt, input); },
    camera: c => !!exp?.applyCamera?.(c),
    offer() {
      if (exp?.isCloudMode) return { n: 'Về phố', go: () => exp.exitCloudHunt() };
      if (exp?.isRidingCarriage) return { n: 'Xuống xe ngựa', go: () => exp.exitCarriage() };
      if (exp?.isOnTrain) return { n: 'Xuống toa tàu', go: () => exp.exitTrain() };
      if (slice?.isBoating) return { n: 'Trả thuyền, lên bờ', go: () => slice.exitBoat() };
      if (A.G.ride) return null;
      let best = null, bd = 1e9;
      for (const it of [...(slice?.getInteractables?.() || []), ...(exp?.getInteractables?.() || [])]) {
        const d = Math.hypot((it.x ?? 1e9) - A.me.x, (it.z ?? 1e9) - A.me.z);
        if (d < (it.r || 7) && d < bd) { bd = d; best = it; }
      }
      return best && { n: best.label || best.n || 'Trải nghiệm Đà Lạt', go: () => (best.action || best.act || best.go)?.() };
    },
    tick(dt, t) {
      const ctx = {
        hour: A.sky?.h ?? 12,
        temp: A.sky?.degrees ?? 16,
        rain: A.sky?.rain ?? 0,
        night: A.sky?.dark ?? 0,
      };
      try { slice?.update?.(dt, ctx); } catch {}
      try { exp?.update?.(dt, t); } catch {}
    },
  };
}
