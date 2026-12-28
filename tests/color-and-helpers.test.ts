import { describe, expect, it } from "vitest";
import {
  COLOR_CARD_GRID,
  COMBINATION_PALETTES,
  FALLBACK_DREAMLIGHT_PRESETS,
  distributePaletteToSegments,
  hsToRgb,
  interpolateWaveDots,
  paletteConicGradient,
  rgbToHs,
  withAlpha,
} from "../src/color-utils";
import {
  buildWhiteTurnOnPayload,
  discoverHaScenesForEntity,
  discoverRelatedEntities,
  formatCountdownSeconds,
  getDeviceEffects,
  getEffectiveRgbicCapabilities,
  getEffectiveRgbicState,
  getGroupMemberEntityIds,
  getRgbicTargetEntityIds,
  resolvePreviewMode,
  supportsDreamlightScenes,
  supportsSegmentPaint,
} from "../src/ha-helpers";
import type { HassEntity, HomeAssistant } from "../src/types";

describe("color-utils", () => {
  it("builds exact 12x5 Smart Life color card grid", () => {
    expect(COLOR_CARD_GRID).toHaveLength(5);
    for (const row of COLOR_CARD_GRID) {
      expect(row).toHaveLength(12);
    }
    expect(COLOR_CARD_GRID[4][0]).toEqual([0, 100]);
  });

  it("includes 22 Smart Life combination palettes", () => {
    expect(COMBINATION_PALETTES).toHaveLength(22);
    for (const p of COMBINATION_PALETTES) {
      expect(p.colors.length).toBeGreaterThanOrEqual(2);
      expect(paletteConicGradient(p.colors)).toContain("conic-gradient");
    }
  });

  it("converts HS <-> RGB accurately", () => {
    expect(hsToRgb(0, 100, 100)).toEqual([255, 0, 0]);
    expect(hsToRgb(120, 100, 100)).toEqual([0, 255, 0]);
    expect(hsToRgb(240, 100, 100)).toEqual([0, 0, 255]);
    expect(rgbToHs(255, 0, 0)).toEqual([0, 100]);
    expect(rgbToHs(0, 0, 255)).toEqual([240, 100]);
  });

  it("interpolates 20 wave dots and distributes palettes across 20 segments", () => {
    const iceland = FALLBACK_DREAMLIGHT_PRESETS.find((p) => p.id === "iceland_blue")!;
    const dots = interpolateWaveDots(iceland.colors, 20);
    expect(dots).toHaveLength(20);
    expect(dots[0]).toMatch(/^rgb\(/);

    const segs = distributePaletteToSegments(
      [
        [0, 100],
        [120, 100],
        [240, 100],
        [60, 100],
      ],
      85,
      20
    );
    expect(segs).toHaveLength(20);
    expect(segs[0]).toEqual([0, 100, 85]);
    expect(segs[5]).toEqual([120, 100, 85]);
    expect(segs[19]).toEqual([60, 100, 85]);
  });
});

describe("ha-helpers", () => {
  it("builds non-conflicting white turn_on payloads for dedicated white, CCT, and RGB-only strips", () => {
    const dedicatedWhite: HassEntity = {
      entity_id: "light.gaming_led_couch",
      state: "on",
      attributes: { supported_color_modes: ["hs", "white"] },
    };
    expect(buildWhiteTurnOnPayload(dedicatedWhite, 50)).toEqual({ white: 128 });

    const rgbOnly: HassEntity = {
      entity_id: "light.wohnzimmer_led_couch",
      state: "on",
      attributes: { supported_color_modes: ["hs"] },
    };
    expect(buildWhiteTurnOnPayload(rgbOnly, 50)).toEqual({
      hs_color: [0, 0],
      brightness: 128,
    });

    const cctLight: HassEntity = {
      entity_id: "light.gaming_ambilight",
      state: "on",
      attributes: { supported_color_modes: ["hs", "color_temp"], color_temp_kelvin: 4000 },
    };
    expect(buildWhiteTurnOnPayload(cctLight, 80, 3200)).toEqual({
      brightness: 204,
      color_temp_kelvin: 3200,
    });
  });

  it("filters off and Music from device effect cards", () => {
    const st: HassEntity = {
      entity_id: "light.gaming_led_couch",
      state: "on",
      attributes: { effect_list: ["off", "Night", "Rainbow", "Music"] },
    };
    expect(getDeviceEffects(st)).toEqual(["Night", "Rainbow"]);
  });

  it("auto-discovers related device entities and HA scenes", () => {
    const hass = {
      states: {
        "light.gaming_led_couch": {
          entity_id: "light.gaming_led_couch",
          state: "on",
          attributes: {
            friendly_name: "LED Gästebett",
            icon: "mdi:led-strip-variant",
            rgbic_capabilities: { paint_dp: "61", scene_dp: "51", segment_count: 20 },
          },
        },
        "scene.gaming_zone_gaming": {
          entity_id: "scene.gaming_zone_gaming",
          state: "2026-12-06",
          attributes: {
            friendly_name: "PC Gaming",
            icon: "mdi:youtube-gaming",
            entity_id: ["light.gaming_led_couch", "light.gaming_ambilight"],
          },
        },
      },
      entities: {
        "light.gaming_led_couch": {
          entity_id: "light.gaming_led_couch",
          device_id: "dev1",
          area_id: "buro",
        },
        "number.buro_kai_led_gastebett_countdown_timer": {
          entity_id: "number.buro_kai_led_gastebett_countdown_timer",
          device_id: "dev1",
          translation_key: "countdown",
        },
        "number.buro_kai_led_gastebett_pixel_count": {
          entity_id: "number.buro_kai_led_gastebett_pixel_count",
          device_id: "dev1",
          translation_key: "pixel_count",
        },
        "select.buro_kai_led_gastebett_color_order": {
          entity_id: "select.buro_kai_led_gastebett_color_order",
          device_id: "dev1",
          translation_key: "color_order",
        },
        "select.buro_kai_led_gastebett_power_memory": {
          entity_id: "select.buro_kai_led_gastebett_power_memory",
          device_id: "dev1",
          translation_key: "power_memory",
        },
      },
      devices: { dev1: { id: "dev1", area_id: "buro" } },
      areas: { buro: { area_id: "buro", name: "Büro Kai" } },
    } as unknown as HomeAssistant;

    const cfg = { type: "custom:tuya-light-control-card", entity: "light.gaming_led_couch" };
    const related = discoverRelatedEntities(hass, cfg);
    expect(related.areaName).toBe("Büro Kai");
    expect(related.countdownEntity).toBe("number.buro_kai_led_gastebett_countdown_timer");
    expect(related.countdownEntities).toEqual(["number.buro_kai_led_gastebett_countdown_timer"]);
    expect(related.pixelCountEntity).toBe("number.buro_kai_led_gastebett_pixel_count");
    expect(related.colorOrderEntity).toBe("select.buro_kai_led_gastebett_color_order");
    expect(related.powerMemoryEntity).toBe("select.buro_kai_led_gastebett_power_memory");
    expect(resolvePreviewMode(cfg, hass, "light.gaming_led_couch", related)).toBe("strip");

    const scenes = discoverHaScenesForEntity(hass, "light.gaming_led_couch");
    expect(scenes).toHaveLength(1);
    expect(scenes[0].name).toBe("PC Gaming");
    expect(scenes[0].entityCount).toBe(2);
  });

  it("resolves HA Light Groups for RGBIC capabilities, live state, fan-out targets, and timers", () => {
    const hass = {
      states: {
        "light.gamingzone_lightbars_gruppe": {
          entity_id: "light.gamingzone_lightbars_gruppe",
          state: "on",
          attributes: {
            friendly_name: "Gamingzone Lightbars Gruppe",
            supported_color_modes: ["hs", "white"],
            entity_id: ["light.gaming_light_bar_1", "light.gaming_light_bar_2"],
          },
        },
        "light.gaming_light_bar_1": {
          entity_id: "light.gaming_light_bar_1",
          state: "off",
          attributes: {
            friendly_name: "Light Bar 1",
            rgbic_capabilities: { paint_dp: "61", scene_dp: "51", segment_count: 20, pixel_count: 33 },
            rgbic_state: { mode: "solid", gradient: false, segments: [[200, 50, 100]] },
          },
        },
        "light.gaming_light_bar_2": {
          entity_id: "light.gaming_light_bar_2",
          state: "on",
          attributes: {
            friendly_name: "Light Bar 2",
            rgbic_capabilities: { paint_dp: "61", scene_dp: "51", segment_count: 20, pixel_count: 33 },
            rgbic_state: {
              mode: "dreamlight_scene",
              gradient: true,
              active_scene_id: "iceland_blue",
              active_scene_colors: [[193, 97], [180, 48]],
              segments: [[193, 97, 100]],
            },
          },
        },
        "scene.gaming_zone_gaming": {
          entity_id: "scene.gaming_zone_gaming",
          state: "2026-12-07",
          attributes: {
            friendly_name: "PC Gaming",
            entity_id: ["light.gaming_light_bar_1", "light.gaming_light_bar_2"],
          },
        },
      },
      entities: {
        "light.gaming_light_bar_1": { entity_id: "light.gaming_light_bar_1", device_id: "dev_lb1", area_id: "buro" },
        "light.gaming_light_bar_2": { entity_id: "light.gaming_light_bar_2", device_id: "dev_lb2", area_id: "buro" },
        "number.lb1_countdown": { entity_id: "number.lb1_countdown", device_id: "dev_lb1", translation_key: "countdown" },
        "number.lb2_countdown": { entity_id: "number.lb2_countdown", device_id: "dev_lb2", translation_key: "countdown" },
      },
      devices: {
        dev_lb1: { id: "dev_lb1", area_id: "buro" },
        dev_lb2: { id: "dev_lb2", area_id: "buro" },
      },
      areas: { buro: { area_id: "buro", name: "Büro Kai" } },
    } as unknown as HomeAssistant;

    const groupId = "light.gamingzone_lightbars_gruppe";
    expect(getGroupMemberEntityIds(hass, groupId)).toEqual([
      "light.gaming_light_bar_1",
      "light.gaming_light_bar_2",
    ]);

    const caps = getEffectiveRgbicCapabilities(hass, groupId);
    expect(caps?.paint_dp).toBe("61");
    expect(caps?.scene_dp).toBe("51");
    expect(caps?.segment_count).toBe(20);
    expect(supportsSegmentPaint(hass, groupId)).toBe(true);
    expect(supportsDreamlightScenes(hass, groupId)).toBe(true);

    // Prefers the ON member's RGBIC state
    const effState = getEffectiveRgbicState(hass, groupId);
    expect(effState?.active_scene_id).toBe("iceland_blue");
    expect(effState?.gradient).toBe(true);

    // Fan-out targets both bars when online, and skips unavailable members automatically
    expect(getRgbicTargetEntityIds(hass, groupId, "paint")).toEqual([
      "light.gaming_light_bar_1",
      "light.gaming_light_bar_2",
    ]);
    hass.states["light.gaming_light_bar_1"].state = "unavailable";
    expect(getRgbicTargetEntityIds(hass, groupId, "paint")).toEqual([
      "light.gaming_light_bar_2",
    ]);
    hass.states["light.gaming_light_bar_1"].state = "off";

    // Discovers common area and both countdown timers
    const cfg = { type: "custom:tuya-light-control-card", entity: groupId };
    const related = discoverRelatedEntities(hass, cfg);
    expect(related.areaName).toBe("Büro Kai");
    expect(related.countdownEntities).toEqual(["number.lb1_countdown", "number.lb2_countdown"]);
    expect(resolvePreviewMode(cfg, hass, groupId, related)).toBe("bar");

    // Discovers HA scenes referencing member lights
    const scenes = discoverHaScenesForEntity(hass, groupId);
    expect(scenes).toHaveLength(1);
    expect(scenes[0].name).toBe("PC Gaming");
  });

  it("applies valid CSS alpha to rgb(), rgba(), and hex colors", () => {
    expect(withAlpha("rgb(255, 153, 64)", 0.55)).toBe("rgba(255, 153, 64, 0.550)");
    expect(withAlpha("rgba(10, 20, 30, 0.9)", 0.25)).toBe("rgba(10, 20, 30, 0.250)");
    expect(withAlpha("#1e88ff", 0.5)).toBe("rgba(30, 136, 255, 0.500)");
  });

  it("formats German countdown strings cleanly", () => {
    expect(formatCountdownSeconds(0)).toBe("Aus");
    expect(formatCountdownSeconds(45)).toBe("45 Sek");
    expect(formatCountdownSeconds(900)).toBe("15 Min");
    expect(formatCountdownSeconds(4500)).toBe("1 Std 15 Min");
  });
});
