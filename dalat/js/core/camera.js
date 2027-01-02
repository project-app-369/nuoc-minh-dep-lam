// The view turns only when the player drags it. On a vehicle it is carried round with the vehicle, as if fixed to it,
// and stays at whatever angle the player last dragged it to: it never swings back by itself. Shared by every locality.
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function carried(cam, v, dt, dragging, speed = v ? v.v : 0) {
  if (!v) { cam.veh = null; return; }
  if (cam.veh !== v) { cam.veh = v; cam.off = 0; } // just got on: from behind
  if (dragging) { const o = wrap(cam.yaw - v.a); cam.off = Math.abs(o) < .1 ? 0 : o; return; }
  if (Math.abs(speed) > .6) cam.yaw = wrap(cam.yaw + wrap(v.a + cam.off - cam.yaw) * (1 - Math.exp(-5 * dt)));
}
