// Core storage: isolates per-locality "travel" saves while keeping traveler identity & preferences global.
// Global keys carry across cities (player enters name once, keeps character look & audio/graphics settings).
// All other keys are scoped to `${prefix}${cityId}.${k}` so each city starts fresh like traveling somewhere new.

export const GLOBAL_KEYS = new Set([
  'name', 'named', 'look', 'made', 'mat', 'boquai', 'city',
  'first_city', 'unlocked_cities',
  'quality', 'sound', 'noflash', 'muot', 'dangmo', 'dev_fps',
  'am_bgm', 'am_voice', 'am_region', 'premium', 'id', 'reports_local',
]);

export const CITY_UNLOCK_PRICE = 500000;
export const isDevMode = store => !!store?.get?.('dev_fps', 0);
export const hasPremium = store => !!(store?.get?.('premium', 0) === 1 || isDevMode(store));

export function isCityUnlocked(store, cityId) {
  if (hasPremium(store)) return true;
  const first = store?.getGlobal?.('first_city', '') || store?.get?.('first_city', '');
  if (!first) return true; // Chưa vào địa phương đầu tiên -> tự do chọn bất kỳ đâu
  if (cityId === first) return true;
  const list = store?.getGlobal?.('unlocked_cities', []) || store?.get?.('unlocked_cities', []) || [];
  return Array.isArray(list) && list.includes(cityId);
}

export function recordFirstCity(store, cityId) {
  if (!store || !cityId) return;
  const first = store.getGlobal?.('first_city', '') || store.get?.('first_city', '');
  if (!first) {
    store.setGlobal?.('first_city', cityId) ?? store.set?.('first_city', cityId);
    const list = store.getGlobal?.('unlocked_cities', []) || [];
    if (!list.includes(cityId)) {
      store.setGlobal?.('unlocked_cities', [...list, cityId]) ?? store.set?.('unlocked_cities', [...list, cityId]);
    }
  }
}

export function unlockCityWithCash(store, cityId, kit) {
  if (isCityUnlocked(store, cityId)) return { ok: true, free: true };
  if (!kit || (kit.money || 0) < CITY_UNLOCK_PRICE) {
    return { ok: false, need: CITY_UNLOCK_PRICE - (kit?.money || 0) };
  }
  kit.pay(-CITY_UNLOCK_PRICE, `Mở khóa ${cityId}`);
  const list = store.getGlobal?.('unlocked_cities', []) || [];
  if (!list.includes(cityId)) {
    store.setGlobal?.('unlocked_cities', [...list, cityId]) ?? store.set?.('unlocked_cities', [...list, cityId]);
  }
  return { ok: true, paid: CITY_UNLOCK_PRICE };
}

export function createStore(prefix, cityId = 'vungtau') {
  let activeCity = cityId || 'vungtau';

  const isGlobal = k => GLOBAL_KEYS.has(k) || !activeCity;
  const keyOf = k => (isGlobal(k) ? `${prefix}${k}` : `${prefix}${activeCity}.${k}`);
  const legacyKeyOf = k => `${prefix}${k}`;

  function readRaw(key) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? undefined : JSON.parse(v);
    } catch {
      return undefined;
    }
  }

  function writeRaw(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch {
      return false;
    }
  }

  function removeRaw(key) {
    try {
      localStorage.removeItem(key);
    } catch { }
  }

  const store = {
    get prefix() { return prefix; },
    get cityId() { return activeCity; },
    setCity(id) { activeCity = id || 'vungtau'; },
    isGlobal,
    keyOf,
    get(k, fallback) {
      const v = readRaw(keyOf(k));
      if (v !== undefined) return v;
      // Backward compatibility for existing Vũng Tàu saves only.
      // New cities (Đà Lạt, Hội An, ...) never inherit legacy unprefixed keys.
      if (!isGlobal(k) && activeCity === 'vungtau') {
        const legacy = readRaw(legacyKeyOf(k));
        if (legacy !== undefined) return legacy;
      }
      return fallback;
    },
    set(k, v) {
      return writeRaw(keyOf(k), v);
    },
    remove(k) {
      removeRaw(keyOf(k));
    },
    getGlobal(k, fallback) {
      const v = readRaw(`${prefix}${k}`);
      return v === undefined ? fallback : v;
    },
    setGlobal(k, v) {
      return writeRaw(`${prefix}${k}`, v);
    },
    exportCityKeys(keys) {
      const out = {};
      for (const k of keys) {
        const v = store.get(k, undefined);
        if (v !== undefined) out[k] = v;
      }
      return out;
    },
    clearCity(keys) {
      if (!activeCity) return;
      for (const k of keys) {
        if (!isGlobal(k)) removeRaw(keyOf(k));
      }
    },
  };

  return store;
}
