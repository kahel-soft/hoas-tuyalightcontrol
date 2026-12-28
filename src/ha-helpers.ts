import { hsToCss, kelvinToCss, rgbToHs } from "./color-utils";
import type {
  FavoriteColor,
  HassEntity,
  HomeAssistant,
  PreviewMode,
  RelatedDeviceEntities,
  RgbicCapabilities,
  RgbicState,
  SegmentColor,
  TuyaLightControlCardConfig,
} from "./types";

/** Return leaf light.* member entity IDs if entityId is an HA Light Group, otherwise []. */
export function getGroupMemberEntityIds(
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
  visited = new Set<string>()
): string[] {
  if (!hass?.states || !entityId || visited.has(entityId)) return [];
  visited.add(entityId);
  const st = hass.states[entityId];
  const rawMembers = st?.attributes?.entity_id;
  if (!Array.isArray(rawMembers) || rawMembers.length === 0) return [];

  const result: string[] = [];
  for (const m of rawMembers) {
    if (typeof m !== "string" || !m.startsWith("light.")) continue;
    const nested = getGroupMemberEntityIds(hass, m, visited);
    if (nested.length > 0) {
      for (const n of nested) {
        if (!result.includes(n)) result.push(n);
      }
    } else if (!result.includes(m)) {
      result.push(m);
    }
  }
  return result;
}

/** Return true if entityId is an HA Light Group containing >= 1 light members. */
export function isLightGroup(
  hass: HomeAssistant | undefined,
  entityId: string | undefined
): boolean {
  return getGroupMemberEntityIds(hass, entityId).length > 0;
}

/** Resolve target entity IDs: leaf group members for groups, or [entityId] for single lights. */
export function resolveEffectiveTargets(
  hass: HomeAssistant | undefined,
  entityId: string | undefined
): string[] {
  if (!entityId) return [];
  const members = getGroupMemberEntityIds(hass, entityId);
  return members.length > 0 ? members : [entityId];
}

/** Extract typed RGBIC capabilities exposed by tuya_lamp_local v2.2+ on a single entity. */
export function getRgbicCapabilities(stateObj: HassEntity | undefined): RgbicCapabilities | null {
  const raw = stateObj?.attributes?.rgbic_capabilities;
  if (!raw || typeof raw !== "object") return null;
  return raw as RgbicCapabilities;
}

/** Extract effective RGBIC capabilities for either a single light or an HA Light Group. */
export function getEffectiveRgbicCapabilities(
  hass: HomeAssistant | undefined,
  entityId: string | undefined
): RgbicCapabilities | null {
  if (!hass?.states || !entityId) return null;
  const direct = getRgbicCapabilities(hass.states[entityId]);
  if (direct) return direct;

  const members = getGroupMemberEntityIds(hass, entityId);
  if (!members.length) return null;

  const memberCaps = members
    .map((m) => getRgbicCapabilities(hass.states[m]))
    .filter((c): c is RgbicCapabilities => c !== null);
  if (!memberCaps.length) return null;

  const paintable = memberCaps.filter((c) => c.paint_dp && (c.segment_count ?? 20) > 1);
  const scenable = memberCaps.filter((c) => c.scene_dp);
  const musicable = memberCaps.filter((c) => c.music_dp);

  return {
    paint_dp: paintable.length > 0 ? paintable[0].paint_dp : null,
    scene_dp: scenable.length > 0 ? scenable[0].scene_dp : null,
    music_dp: musicable.length > 0 ? musicable[0].music_dp : null,
    segment_count:
      paintable.length > 0
        ? Math.min(...paintable.map((c) => c.segment_count ?? 20))
        : memberCaps[0].segment_count ?? 20,
    pixel_count: memberCaps.find((c) => c.pixel_count != null)?.pixel_count ?? null,
    color_order: memberCaps.find((c) => c.color_order != null)?.color_order ?? null,
    paint_version: paintable[0]?.paint_version ?? memberCaps[0].paint_version ?? 0,
  };
}

/** Return true if the entity is missing, unavailable, or unknown. */
export function isEntityUnavailable(stateObj: HassEntity | undefined): boolean {
  return !stateObj || stateObj.state === "unavailable" || stateObj.state === "unknown";
}

/** Return the target entity IDs (single or group members) that support the given RGBIC feature. */
export function getRgbicTargetEntityIds(
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
  feature: "paint" | "scene" | "music" | "any" = "any"
): string[] {
  if (!hass?.states || !entityId) return [];
  const targets = resolveEffectiveTargets(hass, entityId);
  const capable = targets.filter((eid) => {
    const caps = getRgbicCapabilities(hass.states[eid]);
    if (!caps) return false;
    if (feature === "paint") return Boolean(caps.paint_dp && (caps.segment_count ?? 20) > 1);
    if (feature === "scene") return Boolean(caps.scene_dp);
    if (feature === "music") return Boolean(caps.music_dp);
    return Boolean(caps.paint_dp || caps.scene_dp || caps.music_dp);
  });
  // For multi-target groups, skip offline members so one unavailable light never breaks the group
  if (capable.length > 1) {
    const online = capable.filter((eid) => !isEntityUnavailable(hass.states[eid]));
    if (online.length > 0) return online;
  }
  return capable;
}

/** Extract typed RGBIC live state exposed by tuya_lamp_local v2.2+ on a single entity. */
export function getRgbicState(stateObj: HassEntity | undefined): RgbicState | null {
  const raw = stateObj?.attributes?.rgbic_state;
  if (!raw || typeof raw !== "object") return null;
  return raw as RgbicState;
}

/** Extract effective RGBIC live state for a single light or group (prefers first active member). */
export function getEffectiveRgbicState(
  hass: HomeAssistant | undefined,
  entityId: string | undefined
): RgbicState | null {
  if (!hass?.states || !entityId) return null;
  const direct = getRgbicState(hass.states[entityId]);
  if (direct) return direct;

  const members = getGroupMemberEntityIds(hass, entityId);
  if (!members.length) return null;

  // Prefer first member that is currently ON and has RGBIC state
  for (const m of members) {
    const st = hass.states[m];
    if (st?.state === "on") {
      const r = getRgbicState(st);
      if (r) return r;
    }
  }
  for (const m of members) {
    const r = getRgbicState(hass.states[m]);
    if (r) return r;
  }
  return null;
}

/** Return true if the light (or light group) supports DP 61 segment painting. */
export function supportsSegmentPaint(
  hassOrState: HomeAssistant | HassEntity | undefined,
  entityId?: string
): boolean {
  const caps =
    entityId && hassOrState && "states" in hassOrState
      ? getEffectiveRgbicCapabilities(hassOrState as HomeAssistant, entityId)
      : getRgbicCapabilities(hassOrState as HassEntity | undefined);
  return Boolean(caps?.paint_dp && (caps.segment_count ?? 20) > 1);
}

/** Return true if the light (or light group) supports DP 51 Dreamlight scenes. */
export function supportsDreamlightScenes(
  hassOrState: HomeAssistant | HassEntity | undefined,
  entityId?: string
): boolean {
  const caps =
    entityId && hassOrState && "states" in hassOrState
      ? getEffectiveRgbicCapabilities(hassOrState as HomeAssistant, entityId)
      : getRgbicCapabilities(hassOrState as HassEntity | undefined);
  return Boolean(caps?.scene_dp);
}

/** Return true if the light supports color (HS / RGB / XY). */
export function supportsColor(stateObj: HassEntity | undefined): boolean {
  const modes: string[] = stateObj?.attributes?.supported_color_modes || [];
  return modes.some((m) => m === "hs" || m === "rgb" || m === "rgbw" || m === "rgbww" || m === "xy");
}

/** Return true if the light supports Kelvin color temperature. */
export function supportsColorTemp(stateObj: HassEntity | undefined): boolean {
  const modes: string[] = stateObj?.attributes?.supported_color_modes || [];
  return modes.includes("color_temp");
}

/** Return true if the light has a dedicated HA white color mode. */
export function supportsDedicatedWhite(stateObj: HassEntity | undefined): boolean {
  const modes: string[] = stateObj?.attributes?.supported_color_modes || [];
  return modes.includes("white");
}

/** Return true if the light (or group) supports Music mode (either DP 52 or "Music" in effect_list). */
export function supportsMusicMode(
  hass: HomeAssistant | undefined,
  entityId: string | undefined
): boolean {
  if (!hass?.states || !entityId) return false;
  if (getEffectiveRgbicCapabilities(hass, entityId)?.music_dp) return true;
  const st = hass.states[entityId];
  const effects: string[] = st?.attributes?.effect_list || [];
  return effects.some((e) => e.toLowerCase() === "music");
}

/** Return non-off built-in device effects from effect_list. */
export function getDeviceEffects(stateObj: HassEntity | undefined): string[] {
  const effects: string[] = stateObj?.attributes?.effect_list || [];
  return effects.filter((e) => e.toLowerCase() !== "off" && e.toLowerCase() !== "music");
}

/**
 * Build the correct HA light.turn_on payload for the White tab.
 * Verified in Phase 0:
 * - Dedicated `white` mode MUST send `white: 1..255` WITHOUT `brightness`/`brightness_pct`!
 * - `color_temp` sends `color_temp_kelvin` + `brightness`.
 * - RGB-only strips (`wohnzimmer_led_couch`, `wandlicht`) emulate white via `hs_color: [0, 0]` + `brightness`.
 */
export function buildWhiteTurnOnPayload(
  stateObj: HassEntity | undefined,
  brightnessPct: number,
  kelvin?: number
): Record<string, any> {
  const clampedPct = Math.max(1, Math.min(100, Math.round(brightnessPct)));
  const brightnessHa = Math.max(1, Math.min(255, Math.round((clampedPct / 100) * 255)));

  if (supportsColorTemp(stateObj)) {
    const payload: Record<string, any> = { brightness: brightnessHa };
    if (kelvin !== undefined) {
      payload.color_temp_kelvin = Math.round(kelvin);
    } else if (stateObj?.attributes?.color_temp_kelvin) {
      payload.color_temp_kelvin = Math.round(stateObj.attributes.color_temp_kelvin);
    }
    return payload;
  }

  if (supportsDedicatedWhite(stateObj)) {
    return { white: brightnessHa };
  }

  if (supportsColor(stateObj)) {
    return { hs_color: [0, 0], brightness: brightnessHa };
  }

  return { brightness: brightnessHa };
}

/** Read current brightness percentage (1..100, 0 if off). */
export function getBrightnessPct(stateObj: HassEntity | undefined): number {
  if (!stateObj || stateObj.state !== "on") return 0;
  const b = stateObj.attributes?.brightness;
  if (typeof b === "number") {
    return Math.max(1, Math.min(100, Math.round((b / 255) * 100)));
  }
  return 100;
}

/** Read current HS color from entity state (or fallback blue). */
export function getCurrentHs(stateObj: HassEntity | undefined): [number, number] {
  const hs = stateObj?.attributes?.hs_color;
  if (Array.isArray(hs) && hs.length >= 2) {
    return [Math.round(Number(hs[0])) % 360, Math.round(Number(hs[1]))];
  }
  const rgb = stateObj?.attributes?.rgb_color;
  if (Array.isArray(rgb) && rgb.length >= 3) {
    return rgbToHs(Number(rgb[0]), Number(rgb[1]), Number(rgb[2]));
  }
  return [225, 80];
}

/** Return the primary accent CSS color representing the light's current glow. */
export function getLightAccentCss(stateObj: HassEntity | undefined): string {
  if (!stateObj || stateObj.state !== "on") {
    return "rgba(180, 195, 220, 0.35)";
  }
  const mode = stateObj.attributes?.color_mode;
  if (mode === "color_temp" && stateObj.attributes?.color_temp_kelvin) {
    return kelvinToCss(Number(stateObj.attributes.color_temp_kelvin));
  }
  if (mode === "white") {
    return "rgb(255, 246, 232)";
  }
  const rgb = stateObj.attributes?.rgb_color;
  if (Array.isArray(rgb) && rgb.length >= 3) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }
  const hs = stateObj.attributes?.hs_color;
  if (Array.isArray(hs) && hs.length >= 2) {
    return hsToCss(Number(hs[0]), Number(hs[1]), 100);
  }
  return "rgb(255, 244, 224)";
}

/** Derive the display segments array (length segmentCount) from single or group RGBIC state. */
export function getDisplaySegments(
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
  segmentCount = 20
): SegmentColor[] {
  const stateObj = entityId ? hass?.states?.[entityId] : undefined;
  const isOn = stateObj?.state === "on";
  if (!isOn) {
    return Array.from({ length: segmentCount }, () => null);
  }
  const rgbic = getEffectiveRgbicState(hass, entityId);
  if (
    rgbic?.mode === "paint" &&
    Array.isArray(rgbic.segments) &&
    rgbic.segments.length > 0
  ) {
    return Array.from({ length: segmentCount }, (_, idx) => {
      const seg = rgbic.segments![idx % rgbic.segments!.length];
      return seg ? ([seg[0], seg[1], seg[2]] as [number, number, number]) : null;
    });
  }
  if (
    rgbic?.mode === "dreamlight_scene" &&
    Array.isArray(rgbic.active_scene_colors) &&
    rgbic.active_scene_colors.length > 0
  ) {
    const colors = rgbic.active_scene_colors;
    const bPct = getBrightnessPct(stateObj) || 100;
    return Array.from({ length: segmentCount }, (_, idx) => {
      const cIdx = Math.min(colors.length - 1, Math.floor((idx * colors.length) / segmentCount));
      return [colors[cIdx][0], colors[cIdx][1], bPct];
    });
  }
  const colorMode = stateObj?.attributes?.color_mode;
  const bPct = getBrightnessPct(stateObj) || 100;
  if (colorMode === "white") {
    return Array.from({ length: segmentCount }, () => [36, 12, bPct]);
  }
  const [h, s] = getCurrentHs(stateObj);
  return Array.from({ length: segmentCount }, () => [h, s, bPct]);
}

/** Resolve automatic preview mode based on device/group capabilities, icon, and name. */
export function resolvePreviewMode(
  config: TuyaLightControlCardConfig,
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
  related: RelatedDeviceEntities
): Exclude<PreviewMode, "auto"> {
  if (config.preview_mode && config.preview_mode !== "auto") {
    return config.preview_mode;
  }
  const stateObj = entityId ? hass?.states?.[entityId] : undefined;
  if (related.auxLightEntity) return "floor_lamp";
  const caps = getEffectiveRgbicCapabilities(hass, entityId);
  const name = `${stateObj?.entity_id || ""} ${stateObj?.attributes?.friendly_name || ""}`.toLowerCase();
  const icon = String(stateObj?.attributes?.icon || "").toLowerCase();
  if (name.includes("bar") || name.includes("wandlicht")) return "bar";
  if (
    (caps?.segment_count ?? 0) > 1 ||
    icon.includes("led-strip") ||
    name.includes("strip") ||
    name.includes("led")
  ) {
    return "strip";
  }
  return "bulb";
}

/** Auto-discover related entities on a single device or across all members of an HA Light Group. */
export function discoverRelatedEntities(
  hass: HomeAssistant | undefined,
  config: TuyaLightControlCardConfig,
  overrideEntityId?: string
): RelatedDeviceEntities {
  const targetEntity = overrideEntityId || config.entity;
  const result: RelatedDeviceEntities = {
    deviceId: null,
    areaName: null,
    countdownEntity: config.timer_entity || null,
    countdownEntities: config.timer_entity ? [config.timer_entity] : [],
    pixelCountEntity: null,
    colorOrderEntity: null,
    doNotDisturbEntity: null,
    powerMemoryEntity: null,
    auxLightEntity: config.aux_entity || null,
  };
  if (!hass || !targetEntity) return result;

  const entitiesMap = hass.entities || {};
  const members = getGroupMemberEntityIds(hass, targetEntity);

  // Light Group discovery: aggregate countdown timers across members & resolve common area
  if (members.length > 0) {
    const groupEntry = entitiesMap[targetEntity];
    const areaIds = new Set<string>();
    if (groupEntry?.area_id) areaIds.add(groupEntry.area_id);

    const memberDeviceIds = new Set<string>();
    for (const m of members) {
      const mEntry = entitiesMap[m];
      if (mEntry?.device_id) memberDeviceIds.add(mEntry.device_id);
      const mArea =
        mEntry?.area_id ||
        (mEntry?.device_id ? hass.devices?.[mEntry.device_id]?.area_id : null);
      if (mArea) areaIds.add(mArea);
    }

    if (areaIds.size === 1) {
      const onlyArea = Array.from(areaIds)[0];
      if (hass.areas?.[onlyArea]) {
        result.areaName = hass.areas[onlyArea].name;
      }
    }

    for (const [eid, entry] of Object.entries(entitiesMap)) {
      if (!entry.device_id || !memberDeviceIds.has(entry.device_id)) continue;
      const tkey = (entry.translation_key || "").toLowerCase();
      if (
        eid.startsWith("number.") &&
        (tkey.includes("countdown") || eid.includes("countdown_timer"))
      ) {
        if (!result.countdownEntities.includes(eid)) {
          result.countdownEntities.push(eid);
        }
      }
    }
    if (!result.countdownEntity && result.countdownEntities.length > 0) {
      result.countdownEntity = result.countdownEntities[0];
    }
    return result;
  }

  // Single-entity device discovery
  const mainEntry = entitiesMap[targetEntity];
  const deviceId = mainEntry?.device_id || null;
  result.deviceId = deviceId;

  const areaId =
    mainEntry?.area_id ||
    (deviceId ? hass.devices?.[deviceId]?.area_id : null) ||
    null;
  if (areaId && hass.areas?.[areaId]) {
    result.areaName = hass.areas[areaId].name;
  }

  if (deviceId) {
    for (const [eid, entry] of Object.entries(entitiesMap)) {
      if (entry.device_id !== deviceId || eid === targetEntity) continue;
      const tkey = (entry.translation_key || "").toLowerCase();
      if (
        eid.startsWith("number.") &&
        (tkey.includes("countdown") || eid.includes("countdown_timer"))
      ) {
        if (!result.countdownEntity) result.countdownEntity = eid;
        if (!result.countdownEntities.includes(eid)) result.countdownEntities.push(eid);
      } else if (
        !result.pixelCountEntity &&
        eid.startsWith("number.") &&
        (tkey === "pixel_count" || eid.includes("pixel_count") || eid.includes("pixelanzahl"))
      ) {
        result.pixelCountEntity = eid;
      } else if (
        !result.colorOrderEntity &&
        eid.startsWith("select.") &&
        (tkey === "color_order" || eid.includes("color_order") || eid.includes("farbreihenfolge"))
      ) {
        result.colorOrderEntity = eid;
      } else if (
        !result.powerMemoryEntity &&
        eid.startsWith("select.") &&
        (tkey === "power_memory" || eid.includes("power_memory") || eid.includes("einschaltverhalten"))
      ) {
        result.powerMemoryEntity = eid;
      } else if (
        !result.doNotDisturbEntity &&
        eid.startsWith("switch.") &&
        (tkey === "do_not_disturb" || eid.includes("do_not_disturb") || eid.includes("nicht_storen"))
      ) {
        result.doNotDisturbEntity = eid;
      } else if (
        !result.auxLightEntity &&
        eid.startsWith("light.") &&
        (tkey === "aux_light" || eid.includes("sockel"))
      ) {
        result.auxLightEntity = eid;
      }
    }
  }

  return result;
}

/** Find all Home Assistant scene.* entities referencing this light or any member of this group. */
export function discoverHaScenesForEntity(
  hass: HomeAssistant | undefined,
  entityId: string
): Array<{ entity_id: string; name: string; icon: string; entityCount: number }> {
  if (!hass?.states || !entityId) return [];
  const targets = new Set<string>([entityId, ...getGroupMemberEntityIds(hass, entityId)]);
  const matches: Array<{ entity_id: string; name: string; icon: string; entityCount: number }> = [];
  for (const [eid, st] of Object.entries(hass.states)) {
    if (!eid.startsWith("scene.")) continue;
    const members: string[] = Array.isArray(st.attributes?.entity_id)
      ? st.attributes.entity_id
      : [];
    if (members.some((m) => targets.has(m))) {
      matches.push({
        entity_id: eid,
        name: String(st.attributes?.friendly_name || eid.replace(/^scene\./, "")),
        icon: String(st.attributes?.icon || "mdi:palette"),
        entityCount: members.length,
      });
    }
  }
  matches.sort((a, b) => a.name.localeCompare(b.name, "de"));
  return matches;
}

/** Convert a FavoriteColor entry to [h, s] tuple. */
export function favoriteToHs(fav: FavoriteColor): [number, number] | null {
  if (Array.isArray(fav.hs_color) && fav.hs_color.length >= 2) {
    return [Math.round(fav.hs_color[0]) % 360, Math.round(fav.hs_color[1])];
  }
  if (Array.isArray(fav.rgb_color) && fav.rgb_color.length >= 3) {
    return rgbToHs(fav.rgb_color[0], fav.rgb_color[1], fav.rgb_color[2]);
  }
  return null;
}

/** Read favorites from HA Entity Registry (options.light.favorite_colors) or optional input_text helper. */
export async function loadFavorites(
  hass: HomeAssistant,
  entityId: string,
  helperEntity?: string
): Promise<Array<[number, number]>> {
  if (helperEntity && hass.states[helperEntity]) {
    try {
      const parsed = JSON.parse(hass.states[helperEntity].state);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x) => Array.isArray(x) && x.length >= 2)
          .map((x) => [Math.round(Number(x[0])) % 360, Math.round(Number(x[1]))]);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  try {
    const regEntry = await hass.callWS<any>({
      type: "config/entity_registry/get",
      entity_id: entityId,
    });
    const favs: FavoriteColor[] = regEntry?.options?.light?.favorite_colors || [];
    const result: Array<[number, number]> = [];
    for (const f of favs) {
      const hs = favoriteToHs(f);
      if (hs) result.push(hs);
    }
    if (result.length > 0) return result;
  } catch {
    // Non-admin or unavailable
  }

  return [
    [28, 85],
    [210, 90],
    [272, 92],
    [338, 88],
    [165, 85],
  ];
}

/** Persist a new [h, s] favorite to optional input_text helper or HA-native favorite_colors. */
export async function saveFavorites(
  hass: HomeAssistant,
  entityId: string,
  favorites: Array<[number, number]>,
  helperEntity?: string
): Promise<boolean> {
  if (helperEntity && hass.states[helperEntity]) {
    const serialized = JSON.stringify(favorites).slice(0, 255);
    await hass.callService("input_text", "set_value", {
      entity_id: helperEntity,
      value: serialized,
    });
    return true;
  }
  try {
    await hass.callWS({
      type: "config/entity_registry/update",
      entity_id: entityId,
      options_domain: "light",
      options: {
        favorite_colors: favorites.map(([h, s]) => ({ hs_color: [h, s] })),
      },
    });
    return true;
  } catch {
    return false;
  }
}

/** Format remaining countdown seconds into a clean German string (e.g. "1 Std 15 Min", "45 Sek"). */
export function formatCountdownSeconds(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s === 0) return "Aus";
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0 && mins > 0) return `${hrs} Std ${mins} Min`;
  if (hrs > 0) return `${hrs} Std`;
  if (mins > 0) return `${mins} Min`;
  return `${secs} Sek`;
}
