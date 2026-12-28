import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  FALLBACK_DREAMLIGHT_PRESETS,
  distributePaletteToSegments,
  withAlpha,
} from "./color-utils";
import {
  buildWhiteTurnOnPayload,
  discoverHaScenesForEntity,
  discoverRelatedEntities,
  getBrightnessPct,
  getCurrentHs,
  getDeviceEffects,
  getDisplaySegments,
  getEffectiveRgbicCapabilities,
  getEffectiveRgbicState,
  getGroupMemberEntityIds,
  getLightAccentCss,
  getRgbicTargetEntityIds,
  loadFavorites,
  resolvePreviewMode,
  saveFavorites,
  supportsColor,
  supportsColorTemp,
  supportsDreamlightScenes,
  supportsMusicMode,
  supportsSegmentPaint,
} from "./ha-helpers";
import "./light-tabs";
import "./music-more-panels";
import "./scene-panel";
import "./strip-preview";
import type {
  BottomPage,
  CombinationPalette,
  DreamlightScene,
  HomeAssistant,
  LightSubTab,
  PaintTool,
  SegmentColor,
  TuyaLightControlCardConfig,
} from "./types";

@customElement("tuya-light-popup")
export class TuyaLightPopup extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) config?: TuyaLightControlCardConfig;
  @property({ type: Boolean }) open = false;

  @state() private _page: BottomPage = "light";
  @state() private _lightTab: LightSubTab = "colour";
  @state() private _tool: PaintTool = "fill";
  @state() private _gradient = false;
  @state() private _activeChannel: "main" | "aux" = "main";
  /** When controlling an HA Light Group: null = whole group ("Alle"), or a single member entity_id */
  @state() private _selectedMember: string | null = null;
  @state() private _activeCombinationId: string | null = null;
  @state() private _presets: DreamlightScene[] = [...FALLBACK_DREAMLIGHT_PRESETS];
  @state() private _diyScenes: DreamlightScene[] = [];
  @state() private _favorites: Array<[number, number]> = [];

  // Optimistic local state during pointer drag / stroke (prevents slider rubberbanding)
  @state() private _optHs: [number, number] | null = null;
  @state() private _brushHs: [number, number] | null = null;
  @state() private _optBright: number | null = null;
  @state() private _optSegments: SegmentColor[] | null = null;

  // Header swipe-down tracking
  @state() private _swipeOffsetY = 0;
  private _swipeStartY: number | null = null;
  private _settleTimer: number | null = null;
  private _paintThrottleTimer: number | null = null;
  private _pendingStrokeIndices = new Set<number>();
  private _loadedForEntity: string | null = null;

  private _onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.open) {
      this._close();
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKeyDown);
  }

  disconnectedCallback(): void {
    window.removeEventListener("keydown", this._onKeyDown);
    if (this._settleTimer) window.clearTimeout(this._settleTimer);
    if (this._paintThrottleTimer) window.clearTimeout(this._paintThrottleTimer);
    super.disconnectedCallback();
  }

  private _lastConfigEntity: string | null = null;

  updated(changed: Map<string, unknown>): void {
    if (changed.has("config") && this.config?.entity !== this._lastConfigEntity) {
      this._lastConfigEntity = this.config?.entity || null;
      this._selectedMember = null;
      this._loadedForEntity = null;
    }
    if (changed.has("open") && this.open) {
      this._syncInitialState();
      this._loadRemoteData();
    }
  }

  private get _groupMembers(): string[] {
    if (!this.config?.entity) return [];
    return getGroupMemberEntityIds(this.hass, this.config.entity);
  }

  private get _activeEntityId(): string {
    if (!this.config) return "";
    if (this._selectedMember && this._groupMembers.includes(this._selectedMember)) {
      return this._selectedMember;
    }
    if (this._activeChannel === "aux" && this._groupMembers.length === 0) {
      const rel = discoverRelatedEntities(this.hass, this.config);
      if (rel.auxLightEntity) return rel.auxLightEntity;
    }
    return this.config.entity;
  }

  private _syncInitialState(): void {
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    if (!st) return;
    const rgbic = getEffectiveRgbicState(this.hass, eid);
    if (rgbic?.gradient !== undefined) {
      this._gradient = Boolean(rgbic.gradient);
    }
    if (!supportsColor(st)) {
      this._lightTab = "white";
    } else if (st.attributes?.color_mode === "white" || st.attributes?.color_mode === "color_temp") {
      this._lightTab = "white";
    }
  }

  private async _loadRemoteData(): Promise<void> {
    if (!this.hass || !this.config?.entity) return;
    const eid = this._activeEntityId;
    if (this._loadedForEntity === eid) return;
    this._loadedForEntity = eid;

    // 1. Load favorites (HA native or optional input_text)
    this._favorites = await loadFavorites(this.hass, eid, this.config.favorites_helper);

    // 2. Load Dreamlight presets + persistent DIY scenes via tuya_lamp_local.get_scenes
    const rgbicTargets = getRgbicTargetEntityIds(this.hass, eid, "any");
    const queryEntity = rgbicTargets[0] || eid;
    try {
      const resp = await this.hass.callWS<any>({
        type: "call_service",
        domain: "tuya_lamp_local",
        service: "get_scenes",
        service_data: { entity_id: queryEntity },
        return_response: true,
      });
      const data = resp?.response || resp;
      if (Array.isArray(data?.presets) && data.presets.length > 0) {
        this._presets = data.presets;
      }
      if (Array.isArray(data?.diy_scenes)) {
        this._diyScenes = data.diy_scenes;
      }
    } catch {
      // Fallback presets already loaded
    }
  }

  private _armSettleClear(ms = 480): void {
    if (this._settleTimer) window.clearTimeout(this._settleTimer);
    this._settleTimer = window.setTimeout(() => {
      this._optHs = null;
      this._optBright = null;
      this._optSegments = null;
      this._settleTimer = null;
    }, ms);
  }

  private _close(): void {
    this._swipeOffsetY = 0;
    this._swipeStartY = null;
    this.dispatchEvent(new CustomEvent("popup-close", { bubbles: true, composed: true }));
  }

  private _openNativeMoreInfo(): void {
    const eid = this._activeEntityId;
    this._close();
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: eid },
        bubbles: true,
        composed: true,
      })
    );
  }

  // --- Header-only swipe-down gesture ---
  private _onHeaderPointerDown(e: PointerEvent): void {
    if ((e.target as HTMLElement)?.closest("button")) return;
    this._swipeStartY = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  private _onHeaderPointerMove(e: PointerEvent): void {
    if (this._swipeStartY === null) return;
    const dy = Math.max(0, e.clientY - this._swipeStartY);
    this._swipeOffsetY = dy;
  }

  private _onHeaderPointerUp(): void {
    if (this._swipeStartY === null) return;
    const shouldClose = this._swipeOffsetY > 90;
    this._swipeStartY = null;
    this._swipeOffsetY = 0;
    if (shouldClose) this._close();
  }

  // --- Power ---
  private _togglePower(): void {
    if (!this.hass) return;
    this.hass.callService("light", "toggle", { entity_id: this._activeEntityId });
  }

  // --- Dispatch RGBIC service in parallel across single light or all capable group members ---
  private _callRgbicService(
    service: "paint_segments" | "set_dreamlight_scene" | "set_music_mode",
    feature: "paint" | "scene" | "music" | "any",
    data: Record<string, any>
  ): void {
    if (!this.hass) return;
    const targets = getRgbicTargetEntityIds(this.hass, this._activeEntityId, feature);
    if (!targets.length) return;
    void Promise.allSettled(
      targets.map((eid) =>
        this.hass!.callService("tuya_lamp_local", service, {
          entity_id: eid,
          ...data,
        })
      )
    );
  }

  // --- Color / Brightness / Kelvin handlers ---
  private _onHsChange(e: CustomEvent<{ hs: [number, number]; commit: boolean }>): void {
    const { hs, commit } = e.detail;
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    const bPct = this._optBright ?? (getBrightnessPct(st) || 100);
    this._optHs = hs;
    this._activeCombinationId = null;

    const canPaint = supportsSegmentPaint(this.hass, eid);
    if (canPaint && (this._tool === "brush" || this._tool === "eraser")) {
      // Picking a color in Brush or Eraser mode switches cleanly to Brush without overwriting the strip
      this._tool = "brush";
      this._brushHs = hs;
      this._optHs = null;
      return;
    }

    const segCount =
      getEffectiveRgbicCapabilities(this.hass, eid)?.segment_count ??
      this.config?.strip_segments ??
      20;
    this._optSegments = Array.from({ length: segCount }, () => [hs[0], hs[1], bPct]);

    if (canPaint && this._tool === "fill") {
      this._callRgbicService("paint_segments", "paint", {
        tool: "fill",
        hs_color: hs,
        brightness_pct: bPct,
        gradient: this._gradient,
      });
    } else {
      this.hass?.callService("light", "turn_on", {
        entity_id: eid,
        hs_color: hs,
        brightness: Math.max(1, Math.min(255, Math.round((bPct / 100) * 255))),
      });
    }
    if (commit) this._armSettleClear();
  }

  private _onBrightnessChange(
    e: CustomEvent<{ brightnessPct: number; isWhite: boolean; commit: boolean }>
  ): void {
    const { brightnessPct, isWhite, commit } = e.detail;
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    this._optBright = brightnessPct;

    if (isWhite) {
      const payload = buildWhiteTurnOnPayload(st, brightnessPct);
      this.hass?.callService("light", "turn_on", {
        entity_id: eid,
        ...payload,
      });
    } else if (supportsSegmentPaint(this.hass, eid)) {
      const rgbic = getEffectiveRgbicState(this.hass, eid);
      const segCount =
        getEffectiveRgbicCapabilities(this.hass, eid)?.segment_count ??
        this.config?.strip_segments ??
        20;
      const currentSegs = this._optSegments ?? getDisplaySegments(this.hass, eid, segCount);
      const isMultiSegmentPaint =
        rgbic?.mode === "paint" ||
        this._activeCombinationId !== null ||
        this._tool === "brush" ||
        this._lightTab === "combination";

      if (isMultiSegmentPaint) {
        const scaled: SegmentColor[] = currentSegs.map((seg) =>
          seg ? [seg[0], seg[1], brightnessPct] : null
        );
        this._optSegments = scaled;
        this._callRgbicService("paint_segments", "paint", {
          tool: "segments",
          segments: scaled,
          brightness_pct: brightnessPct,
          gradient: this._gradient,
        });
      } else {
        const hs = this._optHs ?? getCurrentHs(st);
        this._optSegments = Array.from({ length: segCount }, () => [hs[0], hs[1], brightnessPct]);
        this._callRgbicService("paint_segments", "paint", {
          tool: "fill",
          hs_color: hs,
          brightness_pct: brightnessPct,
          gradient: this._gradient,
        });
      }
    } else {
      const hs = this._optHs ?? getCurrentHs(st);
      this.hass?.callService("light", "turn_on", {
        entity_id: eid,
        hs_color: hs,
        brightness: Math.max(1, Math.min(255, Math.round((brightnessPct / 100) * 255))),
      });
    }
    if (commit) this._armSettleClear();
  }

  private _onKelvinChange(e: CustomEvent<{ kelvin: number; commit: boolean }>): void {
    const { kelvin, commit } = e.detail;
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    const bPct = this._optBright ?? (getBrightnessPct(st) || 100);
    const payload = buildWhiteTurnOnPayload(st, bPct, kelvin);
    this.hass?.callService("light", "turn_on", {
      entity_id: eid,
      ...payload,
    });
    if (commit) this._armSettleClear();
  }

  private _onCombinationSelect(e: CustomEvent<{ palette: CombinationPalette }>): void {
    const { palette } = e.detail;
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    const bPct = this._optBright ?? (getBrightnessPct(st) || 100);
    const segCount =
      getEffectiveRgbicCapabilities(this.hass, eid)?.segment_count ??
      this.config?.strip_segments ??
      20;
    this._activeCombinationId = palette.id;
    this._optSegments = distributePaletteToSegments(palette.colors, bPct, segCount);

    this._callRgbicService("paint_segments", "paint", {
      tool: "combination",
      colors: palette.colors,
      brightness_pct: bPct,
      gradient: this._gradient,
    });
    this._armSettleClear(900);
  }

  private _toggleGradient(): void {
    this._gradient = !this._gradient;
    const eid = this._activeEntityId;
    if (!supportsSegmentPaint(this.hass, eid)) return;
    const segCount =
      getEffectiveRgbicCapabilities(this.hass, eid)?.segment_count ??
      this.config?.strip_segments ??
      20;
    const segs = this._optSegments ?? getDisplaySegments(this.hass, eid, segCount);
    this._callRgbicService("paint_segments", "paint", {
      tool: "segments",
      segments: segs,
      gradient: this._gradient,
    });
  }

  // --- Interactive Strip Paint / Erase ---
  private _onSegmentPaint(e: CustomEvent<{ tool: PaintTool; index: number }>): void {
    const { tool, index } = e.detail;
    const eid = this._activeEntityId;
    const st = this.hass?.states?.[eid];
    const segCount =
      getEffectiveRgbicCapabilities(this.hass, eid)?.segment_count ??
      this.config?.strip_segments ??
      20;
    const current = [...(this._optSegments ?? getDisplaySegments(this.hass, eid, segCount))];
    const hs =
      (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? getCurrentHs(st);
    const bPct = this._optBright ?? (getBrightnessPct(st) || 100);

    if (tool === "eraser") {
      current[index - 1] = null;
    } else {
      current[index - 1] = [hs[0], hs[1], bPct];
    }
    this._optSegments = current;
    this._pendingStrokeIndices.add(index);

    if (!this._paintThrottleTimer) {
      this._paintThrottleTimer = window.setTimeout(() => {
        this._flushPendingStroke(tool);
      }, 120);
    }
  }

  private _onSegmentStrokeEnd(e: CustomEvent<{ tool: PaintTool; indices: number[] }>): void {
    if (this._paintThrottleTimer) {
      window.clearTimeout(this._paintThrottleTimer);
      this._paintThrottleTimer = null;
    }
    for (const idx of e.detail.indices) {
      this._pendingStrokeIndices.add(idx);
    }
    this._flushPendingStroke(e.detail.tool);
    this._armSettleClear(700);
  }

  private _flushPendingStroke(tool: PaintTool): void {
    this._paintThrottleTimer = null;
    if (!this._pendingStrokeIndices.size || !this.hass) return;
    const indices = Array.from(this._pendingStrokeIndices).sort((a, b) => a - b);
    this._pendingStrokeIndices.clear();
    const eid = this._activeEntityId;
    const st = this.hass.states[eid];
    const hs =
      (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? getCurrentHs(st);
    const bPct = this._optBright ?? (getBrightnessPct(st) || 100);

    this._callRgbicService("paint_segments", "paint", {
      tool,
      hs_color: hs,
      brightness_pct: bPct,
      segments: indices,
      gradient: this._gradient,
    });
  }

  // --- Favorites ---
  private async _onFavoriteAdd(e: CustomEvent<{ hs: [number, number] }>): Promise<void> {
    if (!this.hass) return;
    const [h, s] = e.detail.hs;
    const exists = this._favorites.some(
      ([fh, fs]) => Math.abs(fh - h) <= 4 && Math.abs(fs - s) <= 4
    );
    if (exists) return;
    const next = [...this._favorites, [h, s] as [number, number]].slice(-12);
    this._favorites = next;
    await saveFavorites(this.hass, this._activeEntityId, next, this.config?.favorites_helper);
  }

  private async _onFavoriteRemove(e: CustomEvent<{ index: number }>): Promise<void> {
    if (!this.hass) return;
    const next = this._favorites.filter((_, i) => i !== e.detail.index);
    this._favorites = next;
    await saveFavorites(this.hass, this._activeEntityId, next, this.config?.favorites_helper);
  }

  // --- Scenes, DIY & Music ---
  private _onDreamlightSceneSelect(e: CustomEvent<{ scene: DreamlightScene }>): void {
    if (!this.hass) return;
    const sc = e.detail.scene;
    if (sc.id) {
      this._callRgbicService("set_dreamlight_scene", "scene", { scene_id: sc.id });
    } else {
      this._callRgbicService("set_dreamlight_scene", "scene", {
        animation: sc.animation || "flowing",
        speed: sc.speed ?? 75,
        brightness_pct: sc.brightness ?? 100,
        segmented: sc.segmented ?? true,
        direction_reverse: sc.direction_reverse ?? false,
        colors: sc.colors,
      });
    }
  }

  private async _onDiySceneSave(e: CustomEvent<Record<string, any>>): Promise<void> {
    if (!this.hass) return;
    await this.hass.callService("tuya_lamp_local", "save_diy_scene", {
      ...e.detail,
    });
    this._loadedForEntity = null;
    await this._loadRemoteData();
  }

  private async _onDiySceneDelete(e: CustomEvent<{ id: string }>): Promise<void> {
    if (!this.hass) return;
    await this.hass.callService("tuya_lamp_local", "delete_diy_scene", { id: e.detail.id });
    this._diyScenes = this._diyScenes.filter((s) => s.id !== e.detail.id);
  }

  private _onHaSceneSelect(e: CustomEvent<{ entityId: string }>): void {
    this.hass?.callService("scene", "turn_on", { entity_id: e.detail.entityId });
  }

  private _onDeviceEffectSelect(e: CustomEvent<{ effect: string }>): void {
    this.hass?.callService("light", "turn_on", {
      entity_id: this._activeEntityId,
      effect: e.detail.effect,
    });
  }

  private _onMusicApply(
    e: CustomEvent<{ enabled: boolean; mode: string; sensitivity: number }>
  ): void {
    if (!this.hass) return;
    const eid = this._activeEntityId;
    const { enabled, mode, sensitivity } = e.detail;
    if (!enabled) {
      this.hass.callService("light", "turn_on", {
        entity_id: eid,
        effect: "off",
      });
      return;
    }
    const rgbicTargets = getRgbicTargetEntityIds(this.hass, eid, "any");
    if (rgbicTargets.length > 0) {
      this._callRgbicService("set_music_mode", "any", { mode, sensitivity });
    } else {
      this.hass.callService("light", "turn_on", {
        entity_id: eid,
        effect: "Music",
      });
    }
  }

  static styles = css`
    :host {
      font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
      color: var(--primary-text-color, #f4f7fb);
    }

    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(6, 10, 18, 0.58);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      animation: fadeIn 180ms ease;
    }

    @media (min-width: 640px) {
      .backdrop {
        align-items: center;
        padding: 20px;
      }
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .sheet {
      width: 100%;
      max-width: 440px;
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      border-radius: 28px 28px 0 0;
      background: var(
        --ha-card-background,
        var(--card-background-color, rgba(20, 24, 34, 0.86))
      );
      backdrop-filter: blur(26px) saturate(140%);
      -webkit-backdrop-filter: blur(26px) saturate(140%);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 -10px 44px rgba(0, 0, 0, 0.55);
      overflow: hidden;
      transition: transform 160ms ease;
    }

    @media (min-width: 640px) {
      .sheet {
        border-radius: 28px;
      }
    }

    .drag-header {
      padding: 10px 18px 8px;
      cursor: grab;
      touch-action: none;
    }

    .handle {
      width: 42px;
      height: 4px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.24);
      margin: 0 auto 10px;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .title-col {
      min-width: 0;
    }

    .title {
      font-size: 19px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .area {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
    }

    .top-actions {
      display: inline-flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .icon-btn {
      width: 38px;
      height: 34px;
      border: none;
      background: transparent;
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .icon-btn + .icon-btn {
      border-left: 1px solid rgba(255, 255, 255, 0.12);
    }

    .channel-pill {
      display: flex;
      gap: 4px;
      margin-top: 8px;
      padding: 3px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      overflow-x: auto;
      scrollbar-width: none;
      max-width: 100%;
    }

    .channel-pill::-webkit-scrollbar {
      display: none;
    }

    .channel-pill button {
      border: none;
      border-radius: 999px;
      padding: 5px 11px;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      background: transparent;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .channel-pill button.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .member-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.35);
    }

    .content {
      padding: 0 16px 14px;
      overflow-y: auto;
      flex: 1;
    }

    /* Smart Life toolbar below strip preview */
    .toolbar-row {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      padding: 4px 2px 10px;
    }

    .tool-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .tool-btn {
      width: 44px;
      height: 36px;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 120ms ease, color 120ms ease;
    }

    .tool-btn.active {
      background: rgba(43, 140, 255, 0.24);
      color: var(--primary-color, #3b9cff);
    }

    .gradient-btn {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.08);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .gradient-btn.active {
      background: rgba(43, 140, 255, 0.26);
      border-color: var(--primary-color, #3b9cff);
      color: var(--primary-color, #3b9cff);
    }

    .panel-surface {
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 4.5%, transparent);
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 11%, transparent);
      border-radius: 22px;
      padding: 10px 12px 14px;
    }

    /* Bottom 5-item Navigation Bar (exact Smart Life style) */
    .bottom-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 12px 18px calc(14px + env(safe-area-inset-bottom, 0px));
      background: rgba(0, 0, 0, 0.22);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .power-pill {
      height: 44px;
      min-width: 82px;
      border-radius: 999px;
      border: none;
      background: rgba(255, 255, 255, 0.14);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 150ms ease, box-shadow 150ms ease;
    }

    .power-pill.on {
      background: var(--primary-color, #1e88ff);
      color: #ffffff;
      box-shadow: 0 4px 18px rgba(30, 136, 255, 0.45);
    }

    .nav-btn {
      width: 46px;
      height: 44px;
      border-radius: 14px;
      border: none;
      background: transparent;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.5));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: color 130ms ease, background 130ms ease;
    }

    .nav-btn.active {
      color: var(--primary-text-color, #ffffff);
      background: rgba(255, 255, 255, 0.1);
    }
  `;

  private _renderToolbar(canPaint: boolean) {
    if (!canPaint) return html``;
    const isWhiteTab = this._lightTab === "white";
    const isComboTab = this._lightTab === "combination";

    return html`
      <div class="toolbar-row">
        <div class="tool-group">
          <button
            class="tool-btn ${this._tool === "fill" || isWhiteTab || isComboTab ? "active" : ""}"
            title="Füllen (ganzer Streifen)"
            @click=${() => (this._tool = "fill")}
          >
            <ha-icon icon="mdi:format-color-fill"></ha-icon>
          </button>
          ${!isWhiteTab && !isComboTab
            ? html`
                <button
                  class="tool-btn ${this._tool === "brush" ? "active" : ""}"
                  title="Pinsel (einzelne Segmente bemalen)"
                  @click=${() => (this._tool = "brush")}
                >
                  <ha-icon icon="mdi:draw"></ha-icon>
                </button>
                <button
                  class="tool-btn ${this._tool === "eraser" ? "active" : ""}"
                  title="Radierer (Segmente ausschalten)"
                  @click=${() => (this._tool = "eraser")}
                >
                  <ha-icon icon="mdi:eraser"></ha-icon>
                </button>
              `
            : ""}
        </div>

        ${!isWhiteTab
          ? html`
              <button
                class="gradient-btn ${this._gradient ? "active" : ""}"
                title=${this._gradient ? "Farbverlauf: Ein (weich)" : "Farbverlauf: Aus (scharfe Segmente)"}
                @click=${this._toggleGradient}
              >
                <ha-icon icon="mdi:circle-double"></ha-icon>
              </button>
            `
          : ""}
      </div>
    `;
  }

  private _switchTarget(memberId: string | null): void {
    this._selectedMember = memberId;
    this._optHs = null;
    this._optBright = null;
    this._optSegments = null;
    this._loadedForEntity = null;
    this._syncInitialState();
    void this._loadRemoteData();
  }

  render() {
    if (!this.open || !this.config || !this.hass) return html``;

    const entityId = this._activeEntityId;
    const st = this.hass.states[entityId];
    const groupMembers = this._groupMembers;
    const related = discoverRelatedEntities(this.hass, this.config, entityId);
    const isOn = st?.state === "on";
    const rootState = this.hass.states[this.config.entity];
    const title =
      this.config.name || String(rootState?.attributes?.friendly_name || this.config.entity);
    const canPaint = supportsSegmentPaint(this.hass, entityId);
    const canDreamlight = supportsDreamlightScenes(this.hass, entityId);
    const canMusic = supportsMusicMode(this.hass, entityId);
    const effCaps = getEffectiveRgbicCapabilities(this.hass, entityId);
    const rgbicState = getEffectiveRgbicState(this.hass, entityId);
    const segCount = effCaps?.segment_count ?? this.config.strip_segments ?? 20;
    const displaySegments = this._optSegments ?? getDisplaySegments(this.hass, entityId, segCount);
    const previewMode = resolvePreviewMode(this.config, this.hass, entityId, related);
    const accent = getLightAccentCss(st);
    const auxState = related.auxLightEntity ? this.hass.states[related.auxLightEntity] : undefined;

    return html`
      <div
        class="backdrop"
        @click=${(e: Event) => {
          if (e.target === e.currentTarget) this._close();
        }}
      >
        <div
          class="sheet"
          style="transform: translateY(${this._swipeOffsetY}px); box-shadow: ${isOn
            ? `0 -8px 44px rgba(0,0,0,0.55), 0 0 30px ${withAlpha(accent, 0.25)}`
            : "0 -10px 44px rgba(0,0,0,0.55)"};"
        >
          <div
            class="drag-header"
            @pointerdown=${this._onHeaderPointerDown}
            @pointermove=${this._onHeaderPointerMove}
            @pointerup=${this._onHeaderPointerUp}
            @pointercancel=${this._onHeaderPointerUp}
          >
            <div class="handle"></div>
            <div class="top-bar">
              <div class="title-col">
                <div class="title">${this._page === "scene" ? "Szenen" : title}</div>
                ${related.areaName || groupMembers.length > 0
                  ? html`<div class="area">
                      ${[
                        related.areaName,
                        groupMembers.length > 0 ? `Gruppe · ${groupMembers.length} Lichter` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>`
                  : ""}
              </div>
              <div class="top-actions">
                <button class="icon-btn" title="HA Geräte-Details" @click=${this._openNativeMoreInfo}>
                  <ha-icon icon="mdi:dots-horizontal"></ha-icon>
                </button>
                <button class="icon-btn" title="Schließen" @click=${this._close}>
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              </div>
            </div>

            ${groupMembers.length > 0
              ? html`
                  <div class="channel-pill">
                    <button
                      class=${this._selectedMember === null ? "active" : ""}
                      @click=${() => this._switchTarget(null)}
                    >
                      Alle (${groupMembers.length})
                    </button>
                    ${groupMembers.map((mid) => {
                      const mst = this.hass!.states[mid];
                      const mName = String(
                        mst?.attributes?.friendly_name || mid.replace(/^light\./, "")
                      );
                      const mOn = mst?.state === "on";
                      return html`
                        <button
                          class=${this._selectedMember === mid ? "active" : ""}
                          @click=${() => this._switchTarget(mid)}
                        >
                          <span
                            class="member-dot"
                            style="background:${mOn ? getLightAccentCss(mst) : "rgba(180,180,195,0.28)"}"
                          ></span>
                          ${mName}
                        </button>
                      `;
                    })}
                  </div>
                `
              : related.auxLightEntity
                ? html`
                    <div class="channel-pill">
                      <button
                        class=${this._activeChannel === "main" ? "active" : ""}
                        @click=${() => {
                          this._activeChannel = "main";
                          this._loadedForEntity = null;
                          void this._loadRemoteData();
                        }}
                      >
                        Hauptlicht
                      </button>
                      <button
                        class=${this._activeChannel === "aux" ? "active" : ""}
                        @click=${() => {
                          this._activeChannel = "aux";
                          this._loadedForEntity = null;
                          void this._loadRemoteData();
                        }}
                      >
                        Sockel
                      </button>
                    </div>
                  `
                : ""}
          </div>

          <div class="content">
            ${this._page === "light"
              ? html`
                  <tuya-strip-preview
                    .segments=${displaySegments}
                    .mode=${previewMode}
                    .isOn=${isOn}
                    .gradient=${this._gradient}
                    .interactive=${canPaint &&
                    this._lightTab !== "white" &&
                    this._lightTab !== "combination"}
                    .tool=${this._tool}
                    .animated=${rgbicState?.mode === "dreamlight_scene"}
                    .auxColor=${getLightAccentCss(auxState)}
                    .auxOn=${auxState?.state === "on"}
                    @segment-paint=${this._onSegmentPaint}
                    @segment-stroke-end=${this._onSegmentStrokeEnd}
                  ></tuya-strip-preview>

                  ${this._renderToolbar(canPaint)}

                  <div class="panel-surface">
                    <tuya-light-tabs
                      .activeTab=${this._lightTab}
                      .supportsColor=${supportsColor(st)}
                      .supportsColorTemp=${supportsColorTemp(st)}
                      .supportsCombinations=${canPaint}
                      .hsColor=${(this._tool === "brush" ? this._brushHs : null) ??
                      this._optHs ??
                      getCurrentHs(st)}
                      .brightnessPct=${this._optBright ?? (getBrightnessPct(st) || 100)}
                      .kelvin=${Number(st?.attributes?.color_temp_kelvin || 3500)}
                      .minKelvin=${Number(st?.attributes?.min_color_temp_kelvin || 2700)}
                      .maxKelvin=${Number(st?.attributes?.max_color_temp_kelvin || 6500)}
                      .favorites=${this._favorites}
                      .activeCombinationId=${this._activeCombinationId}
                      @tab-change=${(e: CustomEvent<{ tab: LightSubTab }>) =>
                        (this._lightTab = e.detail.tab)}
                      @hs-change=${this._onHsChange}
                      @brightness-change=${this._onBrightnessChange}
                      @kelvin-change=${this._onKelvinChange}
                      @combination-select=${this._onCombinationSelect}
                      @favorite-add=${this._onFavoriteAdd}
                      @favorite-remove=${this._onFavoriteRemove}
                    ></tuya-light-tabs>
                  </div>
                `
              : ""}

            ${this._page === "scene"
              ? html`
                  <tuya-scene-panel
                    .presets=${this._presets}
                    .diyScenes=${this._diyScenes}
                    .haScenes=${discoverHaScenesForEntity(this.hass, entityId)}
                    .deviceEffects=${getDeviceEffects(st)}
                    .activeSceneId=${rgbicState?.active_scene_id || null}
                    .activeEffect=${st?.attributes?.effect || null}
                    .supportsDreamlight=${canDreamlight}
                    .supportsPaint=${canPaint}
                    .currentSegments=${displaySegments}
                    .currentGradient=${this._gradient}
                    @dreamlight-scene-select=${this._onDreamlightSceneSelect}
                    @diy-scene-save=${this._onDiySceneSave}
                    @diy-scene-delete=${this._onDiySceneDelete}
                    @ha-scene-select=${this._onHaSceneSelect}
                    @device-effect-select=${this._onDeviceEffectSelect}
                  ></tuya-scene-panel>
                `
              : ""}

            ${this._page === "music"
              ? html`
                  <tuya-music-panel
                    .active=${rgbicState?.mode === "music" ||
                    String(st?.attributes?.effect || "").toLowerCase() === "music"}
                    .supportsAdvancedMusic=${Boolean(effCaps?.music_dp)}
                    @music-apply=${this._onMusicApply}
                  ></tuya-music-panel>
                `
              : ""}

            ${this._page === "more"
              ? html`
                  <tuya-more-panel
                    .hass=${this.hass}
                    .stateObj=${st}
                    .related=${related}
                    @device-effect-select=${this._onDeviceEffectSelect}
                    @open-native-more-info=${this._openNativeMoreInfo}
                  ></tuya-more-panel>
                `
              : ""}
          </div>

          <div class="bottom-nav">
            <button
              class="power-pill ${isOn ? "on" : ""}"
              title=${isOn ? "Ausschalten" : "Einschalten"}
              @click=${this._togglePower}
            >
              <ha-icon icon="mdi:power"></ha-icon>
            </button>

            <button
              class="nav-btn ${this._page === "light" ? "active" : ""}"
              title="Licht"
              @click=${() => (this._page = "light")}
            >
              <ha-icon icon="mdi:lightbulb"></ha-icon>
            </button>

            <button
              class="nav-btn ${this._page === "scene" ? "active" : ""}"
              title="Szenen"
              @click=${() => (this._page = "scene")}
            >
              <ha-icon icon="mdi:palette"></ha-icon>
            </button>

            ${canMusic
              ? html`
                  <button
                    class="nav-btn ${this._page === "music" ? "active" : ""}"
                    title="Musik"
                    @click=${() => (this._page = "music")}
                  >
                    <ha-icon icon="mdi:music-note"></ha-icon>
                  </button>
                `
              : ""}

            <button
              class="nav-btn ${this._page === "more" ? "active" : ""}"
              title="Mehr"
              @click=${() => (this._page = "more")}
            >
              <ha-icon icon="mdi:view-grid"></ha-icon>
            </button>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tuya-light-popup": TuyaLightPopup;
  }
}
