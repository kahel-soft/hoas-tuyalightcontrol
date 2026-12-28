export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed?: string;
  last_updated?: string;
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  area_id?: string | null;
  platform?: string;
  translation_key?: string | null;
  original_name?: string | null;
  name?: string | null;
  options?: Record<string, any>;
}

export interface HassDeviceEntry {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  area_id?: string | null;
  manufacturer?: string | null;
  model?: string | null;
}

export interface HassAreaEntry {
  area_id: string;
  name: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities?: Record<string, HassEntityRegistryEntry>;
  devices?: Record<string, HassDeviceEntry>;
  areas?: Record<string, HassAreaEntry>;
  user?: {
    id: string;
    name: string;
    is_admin: boolean;
  };
  themes?: {
    darkMode?: boolean;
    theme?: string;
  };
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, any>,
    target?: Record<string, any>,
    notifyOnError?: boolean,
    returnResponse?: boolean
  ): Promise<any>;
  callWS<T = any>(msg: Record<string, any>): Promise<T>;
  callApi<T = any>(method: string, path: string, parameters?: Record<string, any>): Promise<T>;
}

export type PreviewMode = "auto" | "strip" | "bar" | "floor_lamp" | "bulb" | "none";
export type PaintTool = "fill" | "brush" | "eraser";
export type LightSubTab = "colour" | "white" | "color_card" | "combination";
export type BottomPage = "light" | "scene" | "music" | "more";
export type SceneCategory = "diy" | "scenery" | "life" | "festival" | "mood" | "ha";

/** Compact segment entry: [hue 0..360, saturation 0..100, brightness_pct 1..100] or null if erased */
export type SegmentColor = [number, number, number] | null;

export interface RgbicCapabilities {
  paint_dp?: string | null;
  scene_dp?: string | null;
  music_dp?: string | null;
  segment_count?: number;
  pixel_count?: number | null;
  color_order?: string | null;
  paint_version?: number;
}

export interface RgbicState {
  mode?: "solid" | "paint" | "dreamlight_scene" | "music";
  gradient?: boolean;
  active_scene_id?: string | null;
  active_scene_colors?: Array<[number, number]>;
  segments?: SegmentColor[];
}

export interface DreamlightScene {
  id: string;
  name: string;
  category: "diy" | "scenery" | "life" | "festival" | "mood";
  scene_type?: "dreamlight" | "segments";
  scene_id?: number;
  animation?: string;
  speed?: number;
  flags?: number;
  expand?: boolean;
  segmented?: boolean;
  direction_reverse?: boolean;
  brightness?: number;
  colors: Array<[number, number]>;
  segments?: SegmentColor[];
  gradient?: boolean;
  device_id?: string | null;
}

export interface CombinationPalette {
  id: string;
  name: string;
  colors: Array<[number, number]>;
}

export interface FavoriteColor {
  hs_color?: [number, number];
  rgb_color?: [number, number, number];
  color_temp_kelvin?: number;
}

export interface TuyaLightControlCardConfig {
  type: string;
  entity: string;
  name?: string;
  preview_mode?: PreviewMode;
  strip_segments?: number;
  timer_entity?: string;
  aux_entity?: string;
  favorites_helper?: string;
  show_brightness_bar?: boolean;
  interactive_tile_slider?: boolean;
}

export interface RelatedDeviceEntities {
  deviceId: string | null;
  areaName: string | null;
  countdownEntity: string | null;
  countdownEntities: string[];
  pixelCountEntity: string | null;
  colorOrderEntity: string | null;
  doNotDisturbEntity: string | null;
  powerMemoryEntity: string | null;
  auxLightEntity: string | null;
}
