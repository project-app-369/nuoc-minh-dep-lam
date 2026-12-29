// Đà Lạt entrypoint — thin locality plugin plugged into core/locality-runtime.js!
// Replaces the old 1,560-line monolithic dalat.js so Đà Lạt inherits 100% of the Vietnamese Core
// (Kit phone/wallet/bag/lottery, Shop, Dealership, Health, Civic, Feed, Home, Drone, AudioPlus,
// Smooth, Weather/#air/coldwear, walk-in Chợ/Cafe/Quán Ăn/Cửa hàng, vé số dạo, hàng rong, xe đẩy, biển báo VN).
import { runLocality } from './core/locality-runtime.js';
import { DALAT_PROFILE, DALAT_CLEAR_ZONES, DALAT_FLORA_ZONES, DALAT_FLOWER_BEDS } from './cities/dalat/config.js';
import { buildDaLatLandmarks } from './cities/dalat/landmarks.js';
import { buildDaLatVenues } from './cities/dalat/venues.js';
import { buildDaLatLife, createDaLatSpecials } from './cities/dalat/life.js';
import { buildLocalityBrands } from './core/vn-brands.js';
import { DALAT_BRAND_SPOTS } from './cities/dalat/brands.js';
import { createDaLatPassport } from './dalat-passport.js';
import { createDaLatStars } from './dalat-sao.js';
import { createDaLatQuests } from './dalat-nhiemvu.js';
import { createDaLatAudio } from './dalat-audio.js';

export async function startDaLat(env) {
  let dlAudio = null;
  let questsRef = null;
  let specialsRef = null;

  const plugin = {
    profile: DALAT_PROFILE,
    clearZones: DALAT_CLEAR_ZONES,
    mainWaterName: 'Hồ Xuân Hương',
    waterColor: '#2d7b94',
    floraZones: DALAT_FLORA_ZONES,
    flowerBeds: DALAT_FLOWER_BEDS,
    parkedCount: 28,
    extIndexUrl: null,

    emoteLabels: {
      checkin: 'Check-in phố núi',
      chill: 'Chill sương sớm',
      chao_vt: 'Chào Đà Lạt',
    },

    buildLandmarks: (W, scene) => buildDaLatLandmarks(W, scene, DALAT_PROFILE.landmarks || []),
    buildBrands: (W, scene) => buildLocalityBrands(W, scene, DALAT_BRAND_SPOTS, { name: 'dalat-brands' }),
    buildVenues: W => buildDaLatVenues(W),
    buildLife: W => buildDaLatLife(W),

    createPassport: (A, places) => createDaLatPassport(A, places, {
      isPremium: () => !!A.store.get('premium', 0),
      onStamp: p => questsRef?.notify?.('landmark_visit', { id: p.id }),
    }),

    createQuests: A => {
      questsRef = createDaLatQuests({
        store: A.store,
        sound: A.sound,
        toast: A.toast,
        addMoney: (amt, why) => A.kit?.()?.pay?.(amt, why),
        onGuide: g => g && A.setRoute(g),
      });
      return questsRef;
    },

    createStars: (A, W) => createDaLatStars({
      root: A.scene,
      heightAt: (x, z) => W.height(x, z),
      store: A.store,
      sound: A.sound,
      toast: A.toast,
      addMoney: (amt, why) => A.kit?.()?.pay?.(amt, why),
      gameTime: () => ({ h: A.sky.h }),
      coarse: env.coarse,
      onMeet: (star, won) => questsRef?.notify?.('star_meet', { id: star.id, won }),
    }),

    createAudio: () => {
      dlAudio = createDaLatAudio();
      return {
        tick(dt, sky) {
          try { dlAudio.update?.(dt, { rain: sky.rain || 0, wind: sky.wind || 0.4 }); } catch {}
        },
      };
    },

    createSpecials: (A, W, scene) => {
      specialsRef = createDaLatSpecials(A, W, scene, { profile: DALAT_PROFILE, dlAudio, quests: questsRef });
      return specialsRef;
    },

    extraDrawerButtons: [
      ['dl_cloud', 'M4 17h16a4 4 0 0 0 .5-7.9A5.5 5.5 0 0 0 10 7a4 4 0 0 0-6 10', 'Săn mây 05:00', () => specialsRef?.openCloudHunt?.()],
      ['dl_quest', 'M9 5h11M9 12h11M9 19h11M4 5l1 1 2-2M4 12l1 1 2-2', 'Nhiệm vụ', () => questsRef?.open?.()],
      ['dl_star', 'M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9z', '20 Sao Đà Lạt', A => A.sao?.()?.open?.()],
    ],
  };

  return runLocality(env, plugin);
}
