/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Q = globalThis, pt = Q.ShadowRoot && (Q.ShadyCSS === void 0 || Q.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ut = Symbol(), _t = /* @__PURE__ */ new WeakMap();
let Pt = class {
  constructor(t, i, s) {
    if (this._$cssResult$ = !0, s !== ut) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (pt && t === void 0) {
      const s = i !== void 0 && i.length === 1;
      s && (t = _t.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && _t.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ut = (e) => new Pt(typeof e == "string" ? e : e + "", void 0, ut), N = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((s, r, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + e[n + 1], e[0]);
  return new Pt(i, e, ut);
}, Ft = (e, t) => {
  if (pt) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const s = document.createElement("style"), r = Q.litNonce;
    r !== void 0 && s.setAttribute("nonce", r), s.textContent = i.cssText, e.appendChild(s);
  }
}, vt = pt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const s of t.cssRules) i += s.cssText;
  return Ut(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: jt, defineProperty: Kt, getOwnPropertyDescriptor: Wt, getOwnPropertyNames: Yt, getOwnPropertySymbols: Gt, getPrototypeOf: Vt } = Object, nt = globalThis, yt = nt.trustedTypes, qt = yt ? yt.emptyScript : "", Xt = nt.reactiveElementPolyfillSupport, G = (e, t) => e, it = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? qt : null;
      break;
    case Object:
    case Array:
      e = e == null ? e : JSON.stringify(e);
  }
  return e;
}, fromAttribute(e, t) {
  let i = e;
  switch (t) {
    case Boolean:
      i = e !== null;
      break;
    case Number:
      i = e === null ? null : Number(e);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(e);
      } catch {
        i = null;
      }
  }
  return i;
} }, ft = (e, t) => !jt(e, t), xt = { attribute: !0, type: String, converter: it, reflect: !1, useDefault: !1, hasChanged: ft };
Symbol.metadata ??= Symbol("metadata"), nt.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let L = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, i = xt) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(t, i), !i.noAccessor) {
      const s = Symbol(), r = this.getPropertyDescriptor(t, s, i);
      r !== void 0 && Kt(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, i, s) {
    const { get: r, set: n } = Wt(this.prototype, t) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: r, set(o) {
      const a = r?.call(this);
      n?.call(this, o), this.requestUpdate(t, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? xt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(G("elementProperties"))) return;
    const t = Vt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(G("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(G("properties"))) {
      const i = this.properties, s = [...Yt(i), ...Gt(i)];
      for (const r of s) this.createProperty(r, i[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const i = litPropertyMetadata.get(t);
      if (i !== void 0) for (const [s, r] of i) this.elementProperties.set(s, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, s] of this.elementProperties) {
      const r = this._$Eu(i, s);
      r !== void 0 && this._$Eh.set(r, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const i = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const r of s) i.unshift(vt(r));
    } else t !== void 0 && i.push(vt(t));
    return i;
  }
  static _$Eu(t, i) {
    const s = i.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t) => t(this));
  }
  addController(t) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t), this.renderRoot !== void 0 && this.isConnected && t.hostConnected?.();
  }
  removeController(t) {
    this._$EO?.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const s of i.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ft(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, i, s) {
    this._$AK(t, s);
  }
  _$ET(t, i) {
    const s = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, s);
    if (r !== void 0 && s.reflect === !0) {
      const n = (s.converter?.toAttribute !== void 0 ? s.converter : it).toAttribute(i, s.type);
      this._$Em = t, n == null ? this.removeAttribute(r) : this.setAttribute(r, n), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const s = this.constructor, r = s._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const n = s.getPropertyOptions(r), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : it;
      this._$Em = r;
      const a = o.fromAttribute(i, n.type);
      this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
    }
  }
  requestUpdate(t, i, s, r = !1, n) {
    if (t !== void 0) {
      const o = this.constructor;
      if (r === !1 && (n = this[t]), s ??= o.getPropertyOptions(t), !((s.hasChanged ?? ft)(n, i) || s.useDefault && s.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, s)))) return;
      this.C(t, i, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: s, reflect: r, wrapped: n }, o) {
    s && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? i ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (i = void 0), this._$AL.set(t, i)), r === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [r, n] of s) {
        const { wrapped: o } = n, a = this[r];
        o !== !0 || this._$AL.has(r) || a === void 0 || this.C(r, void 0, n, a);
      }
    }
    let t = !1;
    const i = this._$AL;
    try {
      t = this.shouldUpdate(i), t ? (this.willUpdate(i), this._$EO?.forEach((s) => s.hostUpdate?.()), this.update(i)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(i);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((i) => i.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq &&= this._$Eq.forEach((i) => this._$ET(i, this[i])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
L.elementStyles = [], L.shadowRootOptions = { mode: "open" }, L[G("elementProperties")] = /* @__PURE__ */ new Map(), L[G("finalized")] = /* @__PURE__ */ new Map(), Xt?.({ ReactiveElement: L }), (nt.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const gt = globalThis, $t = (e) => e, st = gt.trustedTypes, wt = st ? st.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, Tt = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, Dt = "?" + D, Jt = `<${Dt}>`, O = document, V = () => O.createComment(""), q = (e) => e === null || typeof e != "object" && typeof e != "function", bt = Array.isArray, Zt = (e) => bt(e) || typeof e?.[Symbol.iterator] == "function", lt = `[ 	
\f\r]`, W = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, St = /-->/g, kt = />/g, H = RegExp(`>|${lt}(?:([^\\s"'>=/]+)(${lt}*=${lt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ct = /'/g, Et = /"/g, Ht = /^(?:script|style|textarea|title)$/i, It = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), c = It(1), tt = It(2), R = Symbol.for("lit-noChange"), y = Symbol.for("lit-nothing"), At = /* @__PURE__ */ new WeakMap(), I = O.createTreeWalker(O, 129);
function Ot(e, t) {
  if (!bt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return wt !== void 0 ? wt.createHTML(t) : t;
}
const Qt = (e, t) => {
  const i = e.length - 1, s = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = W;
  for (let a = 0; a < i; a++) {
    const l = e[a];
    let h, p, d = -1, g = 0;
    for (; g < l.length && (o.lastIndex = g, p = o.exec(l), p !== null); ) g = o.lastIndex, o === W ? p[1] === "!--" ? o = St : p[1] !== void 0 ? o = kt : p[2] !== void 0 ? (Ht.test(p[2]) && (r = RegExp("</" + p[2], "g")), o = H) : p[3] !== void 0 && (o = H) : o === H ? p[0] === ">" ? (o = r ?? W, d = -1) : p[1] === void 0 ? d = -2 : (d = o.lastIndex - p[2].length, h = p[1], o = p[3] === void 0 ? H : p[3] === '"' ? Et : Ct) : o === Et || o === Ct ? o = H : o === St || o === kt ? o = W : (o = H, r = void 0);
    const m = o === H && e[a + 1].startsWith("/>") ? " " : "";
    n += o === W ? l + Jt : d >= 0 ? (s.push(h), l.slice(0, d) + Tt + l.slice(d) + D + m) : l + D + (d === -2 ? a : m);
  }
  return [Ot(e, n + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class X {
  constructor({ strings: t, _$litType$: i }, s) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const a = t.length - 1, l = this.parts, [h, p] = Qt(t, i);
    if (this.el = X.createElement(h, s), I.currentNode = this.el.content, i === 2 || i === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = I.nextNode()) !== null && l.length < a; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(Tt)) {
          const g = p[o++], m = r.getAttribute(d).split(D), w = /([.?@])?(.*)/.exec(g);
          l.push({ type: 1, index: n, name: w[2], strings: m, ctor: w[1] === "." ? ee : w[1] === "?" ? ie : w[1] === "@" ? se : ot }), r.removeAttribute(d);
        } else d.startsWith(D) && (l.push({ type: 6, index: n }), r.removeAttribute(d));
        if (Ht.test(r.tagName)) {
          const d = r.textContent.split(D), g = d.length - 1;
          if (g > 0) {
            r.textContent = st ? st.emptyScript : "";
            for (let m = 0; m < g; m++) r.append(d[m], V()), I.nextNode(), l.push({ type: 2, index: ++n });
            r.append(d[g], V());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Dt) l.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(D, d + 1)) !== -1; ) l.push({ type: 7, index: n }), d += D.length - 1;
      }
      n++;
    }
  }
  static createElement(t, i) {
    const s = O.createElement("template");
    return s.innerHTML = t, s;
  }
}
function U(e, t, i = e, s) {
  if (t === R) return t;
  let r = s !== void 0 ? i._$Co?.[s] : i._$Cl;
  const n = q(t) ? void 0 : t._$litDirective$;
  return r?.constructor !== n && (r?._$AO?.(!1), n === void 0 ? r = void 0 : (r = new n(e), r._$AT(e, i, s)), s !== void 0 ? (i._$Co ??= [])[s] = r : i._$Cl = r), r !== void 0 && (t = U(e, r._$AS(e, t.values), r, s)), t;
}
class te {
  constructor(t, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: i }, parts: s } = this._$AD, r = (t?.creationScope ?? O).importNode(i, !0);
    I.currentNode = r;
    let n = I.nextNode(), o = 0, a = 0, l = s[0];
    for (; l !== void 0; ) {
      if (o === l.index) {
        let h;
        l.type === 2 ? h = new J(n, n.nextSibling, this, t) : l.type === 1 ? h = new l.ctor(n, l.name, l.strings, this, t) : l.type === 6 && (h = new re(n, this, t)), this._$AV.push(h), l = s[++a];
      }
      o !== l?.index && (n = I.nextNode(), o++);
    }
    return I.currentNode = O, r;
  }
  p(t) {
    let i = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, i), i += s.strings.length - 2) : s._$AI(t[i])), i++;
  }
}
class J {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, i, s, r) {
    this.type = 2, this._$AH = y, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = s, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && t?.nodeType === 11 && (t = i.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, i = this) {
    t = U(this, t, i), q(t) ? t === y || t == null || t === "" ? (this._$AH !== y && this._$AR(), this._$AH = y) : t !== this._$AH && t !== R && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Zt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== y && q(this._$AH) ? this._$AA.nextSibling.data = t : this.T(O.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: s } = t, r = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = X.createElement(Ot(s.h, s.h[0]), this.options)), s);
    if (this._$AH?._$AD === r) this._$AH.p(i);
    else {
      const n = new te(r, this), o = n.u(this.options);
      n.p(i), this.T(o), this._$AH = n;
    }
  }
  _$AC(t) {
    let i = At.get(t.strings);
    return i === void 0 && At.set(t.strings, i = new X(t)), i;
  }
  k(t) {
    bt(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let s, r = 0;
    for (const n of t) r === i.length ? i.push(s = new J(this.O(V()), this.O(V()), this, this.options)) : s = i[r], s._$AI(n), r++;
    r < i.length && (this._$AR(s && s._$AB.nextSibling, r), i.length = r);
  }
  _$AR(t = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); t !== this._$AB; ) {
      const s = $t(t).nextSibling;
      $t(t).remove(), t = s;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class ot {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, s, r, n) {
    this.type = 1, this._$AH = y, this._$AN = void 0, this.element = t, this.name = i, this._$AM = r, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = y;
  }
  _$AI(t, i = this, s, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = U(this, t, i, 0), o = !q(t) || t !== this._$AH && t !== R, o && (this._$AH = t);
    else {
      const a = t;
      let l, h;
      for (t = n[0], l = 0; l < n.length - 1; l++) h = U(this, a[s + l], i, l), h === R && (h = this._$AH[l]), o ||= !q(h) || h !== this._$AH[l], h === y ? t = y : t !== y && (t += (h ?? "") + n[l + 1]), this._$AH[l] = h;
    }
    o && !r && this.j(t);
  }
  j(t) {
    t === y ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class ee extends ot {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === y ? void 0 : t;
  }
}
class ie extends ot {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== y);
  }
}
class se extends ot {
  constructor(t, i, s, r, n) {
    super(t, i, s, r, n), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = U(this, t, i, 0) ?? y) === R) return;
    const s = this._$AH, r = t === y && s !== y || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, n = t !== y && (s === y || r);
    r && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class re {
  constructor(t, i, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    U(this, t);
  }
}
const ne = gt.litHtmlPolyfillSupport;
ne?.(X, J), (gt.litHtmlVersions ??= []).push("3.3.3");
const oe = (e, t, i) => {
  const s = i?.renderBefore ?? t;
  let r = s._$litPart$;
  if (r === void 0) {
    const n = i?.renderBefore ?? null;
    s._$litPart$ = r = new J(t.insertBefore(V(), n), n, void 0, i ?? {});
  }
  return r._$AI(e), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const mt = globalThis;
class E extends L {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = oe(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return R;
  }
}
E._$litElement$ = !0, E.finalized = !0, mt.litElementHydrateSupport?.({ LitElement: E });
const ae = mt.litElementPolyfillSupport;
ae?.({ LitElement: E });
(mt.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const B = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const le = { attribute: !0, type: String, converter: it, reflect: !1, hasChanged: ft }, ce = (e = le, t, i) => {
  const { kind: s, metadata: r } = i;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), s === "setter" && ((e = Object.create(e)).wrapped = !0), n.set(i.name, e), s === "accessor") {
    const { name: o } = i;
    return { set(a) {
      const l = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(o, l, e, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(o, void 0, e, a), a;
    } };
  }
  if (s === "setter") {
    const { name: o } = i;
    return function(a) {
      const l = this[o];
      t.call(this, a), this.requestUpdate(o, l, e, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function u(e) {
  return (t, i) => typeof i == "object" ? ce(e, t, i) : ((s, r, n) => {
    const o = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, s), o ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function f(e) {
  return u({ ...e, state: !0, attribute: !1 });
}
function zt(e, t, i = 100) {
  const s = (e % 360 + 360) % 360 / 60, r = Math.max(0, Math.min(100, t)) / 100, n = Math.max(0, Math.min(100, i)) / 100, o = n * r, a = o * (1 - Math.abs(s % 2 - 1)), l = n - o;
  let h = 0, p = 0, d = 0;
  return s < 1 ? [h, p, d] = [o, a, 0] : s < 2 ? [h, p, d] = [a, o, 0] : s < 3 ? [h, p, d] = [0, o, a] : s < 4 ? [h, p, d] = [0, a, o] : s < 5 ? [h, p, d] = [a, 0, o] : [h, p, d] = [o, 0, a], [
    Math.round((h + l) * 255),
    Math.round((p + l) * 255),
    Math.round((d + l) * 255)
  ];
}
function Nt(e, t, i) {
  const s = Math.max(0, Math.min(255, e)) / 255, r = Math.max(0, Math.min(255, t)) / 255, n = Math.max(0, Math.min(255, i)) / 255, o = Math.max(s, r, n), a = Math.min(s, r, n), l = o - a;
  let h = 0;
  l !== 0 && (o === s ? h = 60 * ((r - n) / l % 6) : o === r ? h = 60 * ((n - s) / l + 2) : h = 60 * ((s - r) / l + 4)), h < 0 && (h += 360);
  const p = o === 0 ? 0 : l / o * 100;
  return [Math.round(h) % 360, Math.round(p)];
}
function A(e, t, i = 100, s) {
  const [r, n, o] = zt(e, t, i);
  return s !== void 0 ? `rgba(${r}, ${n}, ${o}, ${s.toFixed(3)})` : `rgb(${r}, ${n}, ${o})`;
}
function Bt(e) {
  const t = Math.max(1e3, Math.min(4e4, e)) / 100;
  let i, s, r;
  return t <= 66 ? (i = 255, s = Math.max(0, Math.min(255, 99.4708 * Math.log(t) - 161.1196)), r = t <= 19 ? 0 : Math.max(0, Math.min(255, 138.5177 * Math.log(t - 10) - 305.0448))) : (i = Math.max(0, Math.min(255, 329.6987 * Math.pow(t - 60, -0.1332))), s = Math.max(0, Math.min(255, 288.1222 * Math.pow(t - 60, -0.0755))), r = 255), `rgb(${Math.round(i)}, ${Math.round(s)}, ${Math.round(r)})`;
}
const de = [
  0,
  28,
  56,
  92,
  122,
  158,
  182,
  208,
  240,
  272,
  304,
  336
], he = [20, 40, 62, 82, 100], pe = he.map(
  (e) => de.map((t) => [t, e])
), ue = [
  { id: "rose_blush", name: "Rose Blush", colors: [[340, 45], [344, 72], [346, 95], [332, 65]] },
  { id: "lavender_sky", name: "Lavender Sky", colors: [[275, 48], [218, 42]] },
  { id: "primary_pop", name: "Primary Pop", colors: [[222, 95], [278, 92], [342, 96], [56, 92]] },
  { id: "retro_sunset", name: "Retro Sunset", colors: [[14, 88], [40, 82], [68, 65], [192, 82]] },
  { id: "arctic_ice", name: "Arctic Ice", colors: [[196, 32], [194, 72], [196, 94], [198, 58]] },
  { id: "spring_leaf", name: "Spring Leaf", colors: [[92, 62], [86, 48], [84, 38], [96, 72]] },
  { id: "citrus_grove", name: "Citrus Grove", colors: [[102, 78], [72, 82], [38, 95], [28, 96]] },
  { id: "tropical_fire", name: "Tropical Fire", colors: [[16, 92], [36, 96], [116, 78], [24, 96]] },
  { id: "neon_arcade", name: "Neon Arcade", colors: [[262, 88], [220, 95], [292, 90], [62, 65]] },
  { id: "royal_violet", name: "Royal Violet", colors: [[268, 54], [264, 78], [258, 90], [272, 68]] },
  { id: "golden_sand", name: "Golden Sand", colors: [[38, 86], [36, 62], [34, 48], [40, 74]] },
  { id: "cyber_flame", name: "Cyber Flame", colors: [[26, 95], [192, 94], [268, 92], [10, 95]] },
  { id: "ocean_dream", name: "Ocean Dream", colors: [[126, 42], [188, 65], [196, 92], [264, 74]] },
  { id: "berry_sunburst", name: "Berry Sunburst", colors: [[288, 86], [344, 94], [18, 96], [54, 92]] },
  { id: "amethyst_fade", name: "Amethyst Fade", colors: [[262, 86], [268, 68], [274, 48], [256, 78]] },
  { id: "crimson_ember", name: "Crimson Ember", colors: [[4, 94], [10, 86], [356, 96], [16, 82], [0, 90]] },
  { id: "sunset_azure", name: "Sunset Azure", colors: [[216, 92], [202, 68], [38, 72], [34, 94], [26, 96]] },
  { id: "pastel_prism", name: "Pastel Prism", colors: [[274, 48], [58, 62], [104, 52], [192, 68], [252, 54]] },
  { id: "vivid_horizon", name: "Vivid Horizon", colors: [[235, 86], [275, 82], [6, 94], [42, 90], [198, 86]] },
  { id: "meadow_fresh", name: "Meadow Fresh", colors: [[92, 68], [82, 54], [100, 48], [110, 62], [76, 44]] },
  { id: "coastal_breeze", name: "Coastal Breeze", colors: [[196, 72], [248, 64], [38, 82], [24, 92], [184, 58]] },
  { id: "ruby_bloom", name: "Ruby Bloom", colors: [[352, 92], [346, 68], [340, 46], [356, 84], [336, 58]] }
], fe = [
  {
    id: "iceland_blue",
    name: "Iceland blue",
    category: "scenery",
    scene_id: 21,
    animation: "flowing",
    speed: 82,
    flags: 224,
    brightness: 100,
    colors: [[193, 97], [180, 48], [181, 82], [196, 99]]
  },
  {
    id: "glacier_express",
    name: "Glacier express",
    category: "scenery",
    scene_id: 22,
    animation: "flowing",
    speed: 75,
    flags: 224,
    brightness: 100,
    colors: [[198, 90], [160, 88], [142, 92], [178, 80], [202, 94]]
  },
  {
    id: "sea_of_clouds",
    name: "Sea of clouds",
    category: "scenery",
    scene_id: 23,
    animation: "flowing",
    speed: 65,
    flags: 224,
    brightness: 100,
    colors: [[212, 82], [282, 76], [48, 86], [28, 92], [216, 78]]
  },
  {
    id: "fireworks_at_sea",
    name: "Fireworks at sea",
    category: "scenery",
    scene_id: 24,
    animation: "fireworks",
    speed: 80,
    flags: 224,
    brightness: 100,
    colors: [[220, 95], [330, 92], [45, 98], [185, 90]]
  },
  {
    id: "sunset_glow",
    name: "Sunset",
    category: "scenery",
    scene_id: 25,
    animation: "flowing",
    speed: 55,
    flags: 224,
    brightness: 100,
    colors: [[12, 96], [28, 92], [42, 88], [338, 80], [275, 72]]
  },
  {
    id: "forest_breeze",
    name: "Forest",
    category: "scenery",
    scene_id: 26,
    animation: "breathe",
    speed: 50,
    flags: 224,
    brightness: 95,
    colors: [[128, 90], [96, 82], [156, 76], [72, 65]]
  },
  {
    id: "northern_aurora",
    name: "Aurora",
    category: "scenery",
    scene_id: 27,
    animation: "flowing",
    speed: 68,
    flags: 224,
    brightness: 100,
    colors: [[152, 95], [182, 92], [268, 88], [295, 80]]
  },
  {
    id: "life_gaming",
    name: "Gaming",
    category: "life",
    scene_id: 31,
    animation: "flowing",
    speed: 78,
    flags: 224,
    brightness: 100,
    colors: [[272, 96], [235, 95], [190, 95], [312, 92]]
  },
  {
    id: "life_movie",
    name: "Movie",
    category: "life",
    scene_id: 32,
    animation: "breathe",
    speed: 35,
    flags: 96,
    brightness: 65,
    colors: [[232, 78], [255, 72], [210, 68]]
  },
  {
    id: "life_reading",
    name: "Reading",
    category: "life",
    scene_id: 33,
    animation: "static",
    speed: 50,
    flags: 96,
    brightness: 90,
    colors: [[34, 38], [38, 28], [32, 42]]
  },
  {
    id: "life_working",
    name: "Working",
    category: "life",
    scene_id: 34,
    animation: "static",
    speed: 50,
    flags: 96,
    brightness: 100,
    colors: [[205, 18], [210, 12], [198, 20]]
  },
  {
    id: "life_night",
    name: "Night",
    category: "life",
    scene_id: 35,
    animation: "breathe",
    speed: 25,
    flags: 96,
    brightness: 35,
    colors: [[24, 88], [18, 92], [32, 82]]
  },
  {
    id: "festival_party",
    name: "Party",
    category: "festival",
    scene_id: 41,
    animation: "rainbow",
    speed: 90,
    flags: 224,
    brightness: 100,
    colors: [[0, 100], [55, 100], [120, 100], [195, 100], [280, 100], [325, 100]]
  },
  {
    id: "festival_christmas",
    name: "Christmas",
    category: "festival",
    scene_id: 42,
    animation: "chase",
    speed: 65,
    flags: 224,
    brightness: 100,
    colors: [[0, 98], [125, 96], [42, 88], [0, 98]]
  },
  {
    id: "festival_halloween",
    name: "Halloween",
    category: "festival",
    scene_id: 43,
    animation: "twinkle",
    speed: 72,
    flags: 224,
    brightness: 100,
    colors: [[24, 100], [278, 96], [12, 98], [290, 90]]
  },
  {
    id: "festival_new_year",
    name: "New Year",
    category: "festival",
    scene_id: 44,
    animation: "fireworks",
    speed: 85,
    flags: 224,
    brightness: 100,
    colors: [[45, 95], [350, 95], [200, 95], [285, 95]]
  },
  {
    id: "mood_cyberpunk",
    name: "Cyberpunk",
    category: "mood",
    scene_id: 51,
    animation: "flowing",
    speed: 75,
    flags: 224,
    brightness: 100,
    colors: [[315, 98], [186, 98], [268, 95], [335, 92]]
  },
  {
    id: "mood_romance",
    name: "Romance",
    category: "mood",
    scene_id: 52,
    animation: "breathe",
    speed: 45,
    flags: 224,
    brightness: 85,
    colors: [[335, 86], [300, 74], [352, 82], [280, 68]]
  },
  {
    id: "mood_relax",
    name: "Relax",
    category: "mood",
    scene_id: 53,
    animation: "fade",
    speed: 40,
    flags: 224,
    brightness: 80,
    colors: [[198, 72], [225, 68], [172, 60], [248, 62]]
  },
  {
    id: "mood_warm_cozy",
    name: "Warm Cozy",
    category: "mood",
    scene_id: 54,
    animation: "flowing",
    speed: 38,
    flags: 96,
    brightness: 85,
    colors: [[24, 82], [32, 72], [16, 88], [38, 64]]
  }
], ge = [
  { id: "flowing", label: "Verlauf / Welle" },
  { id: "static", label: "Statisch" },
  { id: "breathe", label: "Atmen" },
  { id: "rainbow", label: "Regenbogen" },
  { id: "chase", label: "Lauflicht" },
  { id: "twinkle", label: "Funkeln" },
  { id: "meteor", label: "Meteor" },
  { id: "fireworks", label: "Feuerwerk" },
  { id: "fade", label: "Sanfter Wechsel" },
  { id: "jump", label: "Sprung" },
  { id: "marquee", label: "Laufschrift" },
  { id: "falling", label: "Regen" }
], be = [
  { id: "rock", label: "Rock", icon: "mdi:guitar-electric" },
  { id: "jazz", label: "Jazz", icon: "mdi:saxophone" },
  { id: "classic", label: "Klassik", icon: "mdi:violin" },
  { id: "rolling", label: "Rolling", icon: "mdi:waveform" },
  { id: "energy", label: "Energie", icon: "mdi:lightning-bolt" },
  { id: "spectrum", label: "Spektrum", icon: "mdi:equalizer" }
];
function me(e, t = 20) {
  if (!e || e.length === 0)
    return Array.from({ length: t }, () => "rgb(120, 140, 255)");
  if (e.length === 1) {
    const r = A(e[0][0], e[0][1], 100);
    return Array.from({ length: t }, () => r);
  }
  const i = e.map(([r, n]) => zt(r, n, 100)), s = [];
  for (let r = 0; r < t; r++) {
    const n = t === 1 ? 0 : r / (t - 1) * (i.length - 1), o = Math.floor(n), a = Math.min(i.length - 1, o + 1), l = n - o, h = Math.round(i[o][0] + (i[a][0] - i[o][0]) * l), p = Math.round(i[o][1] + (i[a][1] - i[o][1]) * l), d = Math.round(i[o][2] + (i[a][2] - i[o][2]) * l);
    s.push(`rgb(${h}, ${p}, ${d})`);
  }
  return s;
}
function _e(e, t, i = 20) {
  if (!e.length)
    return Array.from({ length: i }, () => [0, 0, t]);
  const s = Math.max(1, Math.min(100, Math.round(t)));
  return Array.from({ length: i }, (r, n) => {
    const o = Math.min(e.length - 1, Math.floor(n * e.length / i)), [a, l] = e[o];
    return [Math.round(a) % 360, Math.round(l), s];
  });
}
function ve(e) {
  if (!e.length) return "rgb(120,120,120)";
  const t = 360 / e.length;
  return `conic-gradient(from -90deg, ${e.map(([s, r], n) => {
    const o = A(s, r, 100), a = (n * t).toFixed(1), l = ((n + 1) * t).toFixed(1);
    return `${o} ${a}deg ${l}deg`;
  }).join(", ")})`;
}
function C(e) {
  const t = e?.attributes?.rgbic_capabilities;
  return !t || typeof t != "object" ? null : t;
}
function rt(e) {
  const t = e?.attributes?.rgbic_state;
  return !t || typeof t != "object" ? null : t;
}
function Z(e) {
  const t = C(e);
  return !!(t?.paint_dp && (t.segment_count ?? 20) > 1);
}
function ye(e) {
  return !!C(e)?.scene_dp;
}
function ct(e) {
  return (e?.attributes?.supported_color_modes || []).some((i) => i === "hs" || i === "rgb" || i === "rgbw" || i === "rgbww" || i === "xy");
}
function Lt(e) {
  return (e?.attributes?.supported_color_modes || []).includes("color_temp");
}
function xe(e) {
  return (e?.attributes?.supported_color_modes || []).includes("white");
}
function $e(e) {
  return C(e)?.music_dp ? !0 : (e?.attributes?.effect_list || []).some((i) => i.toLowerCase() === "music");
}
function we(e) {
  return (e?.attributes?.effect_list || []).filter((i) => i.toLowerCase() !== "off" && i.toLowerCase() !== "music");
}
function Mt(e, t, i) {
  const s = Math.max(1, Math.min(100, Math.round(t))), r = Math.max(1, Math.min(255, Math.round(s / 100 * 255)));
  if (Lt(e)) {
    const n = { brightness: r };
    return i !== void 0 ? n.color_temp_kelvin = Math.round(i) : e?.attributes?.color_temp_kelvin && (n.color_temp_kelvin = Math.round(e.attributes.color_temp_kelvin)), n;
  }
  return xe(e) ? { white: r } : ct(e) ? { hs_color: [0, 0], brightness: r } : { brightness: r };
}
function P(e) {
  if (!e || e.state !== "on") return 0;
  const t = e.attributes?.brightness;
  return typeof t == "number" ? Math.max(1, Math.min(100, Math.round(t / 255 * 100))) : 100;
}
function Y(e) {
  const t = e?.attributes?.hs_color;
  if (Array.isArray(t) && t.length >= 2)
    return [Math.round(Number(t[0])) % 360, Math.round(Number(t[1]))];
  const i = e?.attributes?.rgb_color;
  return Array.isArray(i) && i.length >= 3 ? Nt(Number(i[0]), Number(i[1]), Number(i[2])) : [225, 80];
}
function dt(e) {
  if (!e || e.state !== "on")
    return "rgba(180, 195, 220, 0.35)";
  const t = e.attributes?.color_mode;
  if (t === "color_temp" && e.attributes?.color_temp_kelvin)
    return Bt(Number(e.attributes.color_temp_kelvin));
  if (t === "white")
    return "rgb(255, 246, 232)";
  const i = e.attributes?.rgb_color;
  if (Array.isArray(i) && i.length >= 3)
    return `rgb(${i[0]}, ${i[1]}, ${i[2]})`;
  const s = e.attributes?.hs_color;
  return Array.isArray(s) && s.length >= 2 ? A(Number(s[0]), Number(s[1]), 100) : "rgb(255, 244, 224)";
}
function et(e, t = 20) {
  if (!(e?.state === "on"))
    return Array.from({ length: t }, () => null);
  const s = rt(e);
  if (s?.mode === "paint" && Array.isArray(s.segments) && s.segments.length > 0)
    return Array.from({ length: t }, (l, h) => {
      const p = s.segments[h % s.segments.length];
      return p ? [p[0], p[1], p[2]] : null;
    });
  if (s?.mode === "dreamlight_scene" && Array.isArray(s.active_scene_colors) && s.active_scene_colors.length > 0) {
    const l = s.active_scene_colors, h = P(e) || 100;
    return Array.from({ length: t }, (p, d) => {
      const g = Math.min(l.length - 1, Math.floor(d * l.length / t));
      return [l[g][0], l[g][1], h];
    });
  }
  const r = e?.attributes?.color_mode, n = P(e) || 100;
  if (r === "white")
    return Array.from({ length: t }, () => [36, 12, n]);
  const [o, a] = Y(e);
  return Array.from({ length: t }, () => [o, a, n]);
}
function Se(e, t, i) {
  if (e.preview_mode && e.preview_mode !== "auto")
    return e.preview_mode;
  if (i.auxLightEntity) return "floor_lamp";
  const s = C(t), r = `${t?.entity_id || ""} ${t?.attributes?.friendly_name || ""}`.toLowerCase(), n = String(t?.attributes?.icon || "").toLowerCase();
  return r.includes("bar") || r.includes("wandlicht") ? "bar" : (s?.segment_count ?? 0) > 1 || n.includes("led-strip") || r.includes("strip") || r.includes("led") ? "strip" : "bulb";
}
function ht(e, t) {
  const i = {
    deviceId: null,
    areaName: null,
    countdownEntity: t.timer_entity || null,
    pixelCountEntity: null,
    colorOrderEntity: null,
    doNotDisturbEntity: null,
    auxLightEntity: t.aux_entity || null
  };
  if (!e || !t.entity) return i;
  const s = e.entities || {}, r = s[t.entity], n = r?.device_id || null;
  i.deviceId = n;
  const o = r?.area_id || (n ? e.devices?.[n]?.area_id : null) || null;
  if (o && e.areas?.[o] && (i.areaName = e.areas[o].name), n)
    for (const [a, l] of Object.entries(s)) {
      if (l.device_id !== n || a === t.entity) continue;
      const h = (l.translation_key || "").toLowerCase();
      !i.countdownEntity && a.startsWith("number.") && (h.includes("countdown") || a.includes("countdown_timer")) ? i.countdownEntity = a : !i.pixelCountEntity && a.startsWith("number.") && (h === "pixel_count" || a.includes("pixel_count") || a.includes("pixelanzahl")) ? i.pixelCountEntity = a : !i.colorOrderEntity && a.startsWith("select.") && (h === "color_order" || a.includes("color_order") || a.includes("farbreihenfolge")) ? i.colorOrderEntity = a : !i.doNotDisturbEntity && a.startsWith("switch.") && (h === "do_not_disturb" || a.includes("do_not_disturb") || a.includes("nicht_storen")) ? i.doNotDisturbEntity = a : !i.auxLightEntity && a.startsWith("light.") && (h === "aux_light" || a.includes("sockel")) && (i.auxLightEntity = a);
    }
  return i;
}
function ke(e, t) {
  if (!e?.states || !t) return [];
  const i = [];
  for (const [s, r] of Object.entries(e.states)) {
    if (!s.startsWith("scene.")) continue;
    const n = Array.isArray(r.attributes?.entity_id) ? r.attributes.entity_id : [];
    n.includes(t) && i.push({
      entity_id: s,
      name: String(r.attributes?.friendly_name || s.replace(/^scene\./, "")),
      icon: String(r.attributes?.icon || "mdi:palette"),
      entityCount: n.length
    });
  }
  return i.sort((s, r) => s.name.localeCompare(r.name, "de")), i;
}
function Ce(e) {
  return Array.isArray(e.hs_color) && e.hs_color.length >= 2 ? [Math.round(e.hs_color[0]) % 360, Math.round(e.hs_color[1])] : Array.isArray(e.rgb_color) && e.rgb_color.length >= 3 ? Nt(e.rgb_color[0], e.rgb_color[1], e.rgb_color[2]) : null;
}
async function Ee(e, t, i) {
  if (i && e.states[i])
    try {
      const s = JSON.parse(e.states[i].state);
      if (Array.isArray(s))
        return s.filter((r) => Array.isArray(r) && r.length >= 2).map((r) => [Math.round(Number(r[0])) % 360, Math.round(Number(r[1]))]);
    } catch {
    }
  try {
    const r = (await e.callWS({
      type: "config/entity_registry/get",
      entity_id: t
    }))?.options?.light?.favorite_colors || [], n = [];
    for (const o of r) {
      const a = Ce(o);
      a && n.push(a);
    }
    if (n.length > 0) return n;
  } catch {
  }
  return [
    [28, 85],
    [210, 90],
    [272, 92],
    [338, 88],
    [165, 85]
  ];
}
async function Ae(e, t, i, s) {
  if (s && e.states[s]) {
    const r = JSON.stringify(i).slice(0, 255);
    return await e.callService("input_text", "set_value", {
      entity_id: s,
      value: r
    }), !0;
  }
  try {
    return await e.callWS({
      type: "config/entity_registry/update",
      entity_id: t,
      options_domain: "light",
      options: {
        favorite_colors: i.map(([r, n]) => ({ hs_color: [r, n] }))
      }
    }), !0;
  } catch {
    return !1;
  }
}
function Rt(e) {
  const t = Math.max(0, Math.round(e));
  if (t === 0) return "Aus";
  const i = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), r = t % 60;
  return i > 0 && s > 0 ? `${i} Std ${s} Min` : i > 0 ? `${i} Std` : s > 0 ? `${s} Min` : `${r} Sek`;
}
var Me = Object.defineProperty, Pe = Object.getOwnPropertyDescriptor, S = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Pe(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && Me(t, i, r), r;
};
let $ = class extends E {
  constructor() {
    super(...arguments), this.activeTab = "colour", this.supportsColor = !0, this.supportsColorTemp = !1, this.supportsCombinations = !1, this.hsColor = [225, 85], this.brightnessPct = 100, this.kelvin = 3500, this.minKelvin = 2700, this.maxKelvin = 6500, this.favorites = [], this.activeCombinationId = null, this._dragHs = null, this._dragBright = null, this._dragKelvin = null, this._lastThrottleTs = 0;
  }
  _shouldEmitThrottled(e) {
    if (e) return !0;
    const t = performance.now();
    return t - this._lastThrottleTs >= 120 ? (this._lastThrottleTs = t, !0) : !1;
  }
  _selectTab(e) {
    this.dispatchEvent(
      new CustomEvent("tab-change", { detail: { tab: e }, bubbles: !0, composed: !0 })
    );
  }
  // --- 2D HS Colour Field Pointer Handlers ---
  _updateHsFromPointer(e, t) {
    const s = e.currentTarget.getBoundingClientRect(), r = Math.max(0, Math.min(1, (e.clientX - s.left) / Math.max(1, s.width))), n = Math.max(0, Math.min(1, (e.clientY - s.top) / Math.max(1, s.height))), o = Math.round(r * 360) % 360, a = Math.round(n * 100);
    this._dragHs = [o, a], this._shouldEmitThrottled(t) && this.dispatchEvent(
      new CustomEvent("hs-change", {
        detail: { hs: [o, a], commit: t },
        bubbles: !0,
        composed: !0
      })
    ), t && (this._dragHs = null);
  }
  _onHsDown(e) {
    e.preventDefault(), e.currentTarget.setPointerCapture?.(e.pointerId), this._updateHsFromPointer(e, !1);
  }
  _onHsMove(e) {
    this._dragHs && (e.preventDefault(), this._updateHsFromPointer(e, !1));
  }
  _onHsUp(e) {
    this._dragHs && (e.preventDefault(), this._updateHsFromPointer(e, !0));
  }
  // --- Brightness Bar Pointer Handlers ---
  _updateBrightFromPointer(e, t, i) {
    const r = e.currentTarget.getBoundingClientRect(), n = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))), o = Math.max(1, Math.min(100, Math.round(n * 100)));
    this._dragBright = o, this._shouldEmitThrottled(t) && this.dispatchEvent(
      new CustomEvent("brightness-change", {
        detail: { brightnessPct: o, isWhite: i, commit: t },
        bubbles: !0,
        composed: !0
      })
    ), t && (this._dragBright = null);
  }
  _onBrightDown(e, t) {
    e.preventDefault(), e.currentTarget.setPointerCapture?.(e.pointerId), this._updateBrightFromPointer(e, !1, t);
  }
  _onBrightMove(e, t) {
    this._dragBright !== null && (e.preventDefault(), this._updateBrightFromPointer(e, !1, t));
  }
  _onBrightUp(e, t) {
    this._dragBright !== null && (e.preventDefault(), this._updateBrightFromPointer(e, !0, t));
  }
  // --- Kelvin CCT Slider Pointer Handlers ---
  _updateKelvinFromPointer(e, t) {
    const s = e.currentTarget.getBoundingClientRect(), r = Math.max(0, Math.min(1, (e.clientX - s.left) / Math.max(1, s.width))), n = Math.round(this.minKelvin + r * (this.maxKelvin - this.minKelvin));
    this._dragKelvin = n, this._shouldEmitThrottled(t) && this.dispatchEvent(
      new CustomEvent("kelvin-change", {
        detail: { kelvin: n, commit: t },
        bubbles: !0,
        composed: !0
      })
    ), t && (this._dragKelvin = null);
  }
  _onCctDown(e) {
    e.preventDefault(), e.currentTarget.setPointerCapture?.(e.pointerId), this._updateKelvinFromPointer(e, !1);
  }
  _onCctMove(e) {
    this._dragKelvin !== null && (e.preventDefault(), this._updateKelvinFromPointer(e, !1));
  }
  _onCctUp(e) {
    this._dragKelvin !== null && (e.preventDefault(), this._updateKelvinFromPointer(e, !0));
  }
  _pickColorCard(e) {
    this.dispatchEvent(
      new CustomEvent("hs-change", {
        detail: { hs: e, commit: !0 },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _pickCombination(e) {
    this.dispatchEvent(
      new CustomEvent("combination-select", {
        detail: { palette: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _addCurrentFavorite() {
    this.dispatchEvent(
      new CustomEvent("favorite-add", {
        detail: { hs: this._dragHs ?? this.hsColor },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _renderBrightnessBar(e, t) {
    const i = this._dragBright ?? Math.max(1, this.brightnessPct || 100);
    return c`
      <div
        class="bright-bar ${e ? "standalone" : ""}"
        @pointerdown=${(s) => this._onBrightDown(s, t)}
        @pointermove=${(s) => this._onBrightMove(s, t)}
        @pointerup=${(s) => this._onBrightUp(s, t)}
        @pointercancel=${(s) => this._onBrightUp(s, t)}
      >
        <div class="bright-fill" style="width:${i}%"></div>
        <span class="bright-label">
          <ha-icon icon="mdi:white-balance-sunny"></ha-icon>
          <span>${i}%</span>
        </span>
      </div>
    `;
  }
  _renderColourTab() {
    const [e, t] = this._dragHs ?? this.hsColor, i = e % 360 / 360 * 100, s = Math.max(0, Math.min(100, t));
    return c`
      <div class="picker-card">
        <div
          class="hs-field"
          @pointerdown=${this._onHsDown}
          @pointermove=${this._onHsMove}
          @pointerup=${this._onHsUp}
          @pointercancel=${this._onHsUp}
        >
          <div
            class="hs-thumb"
            style="left:${i}%; top:${s}%; background:${A(e, t, 100)};"
          ></div>
        </div>
        ${this._renderBrightnessBar(!1, !1)}
      </div>
    `;
  }
  _renderWhiteTab() {
    const e = this._dragKelvin ?? this.kelvin, t = Math.max(
      0,
      Math.min(1, (e - this.minKelvin) / Math.max(1, this.maxKelvin - this.minKelvin))
    );
    return c`
      ${this.supportsColorTemp ? c`
            <div class="cct-wrap">
              <div
                class="cct-bar"
                @pointerdown=${this._onCctDown}
                @pointermove=${this._onCctMove}
                @pointerup=${this._onCctUp}
                @pointercancel=${this._onCctUp}
              >
                <span class="cct-tag">${this.minKelvin} K</span>
                <span class="cct-tag">${e} K</span>
                <span class="cct-tag">${this.maxKelvin} K</span>
                <div
                  class="cct-thumb"
                  style="left:${t * 100}%; background:${Bt(e)};"
                ></div>
              </div>
            </div>
          ` : ""}
      ${this._renderBrightnessBar(!0, !0)}
    `;
  }
  _renderColorCardTab() {
    const [e, t] = this._dragHs ?? this.hsColor, i = (s, r) => Math.min(Math.abs(s - e), 360 - Math.abs(s - e)) <= 14 && Math.abs(r - t) <= 12;
    return c`
      <div class="picker-card">
        <div class="color-grid">
          ${pe.map(
      (s) => s.map(
        ([r, n]) => c`
                <button
                  class="color-cell ${i(r, n) ? "selected" : ""}"
                  style="background:${A(r, n, 100)}"
                  title="H ${r}° · S ${n}%"
                  @click=${() => this._pickColorCard([r, n])}
                ></button>
              `
      )
    )}
        </div>
        ${this._renderBrightnessBar(!1, !1)}
      </div>
      <div class="fav-row">
        <span class="fav-label">Favoriten</span>
        ${this.favorites.map(
      ([s, r]) => c`
            <button
              class="fav-dot"
              style="background:${A(s, r, 100)}"
              title="Favorit H ${s}° S ${r}%"
              @click=${() => this._pickColorCard([s, r])}
            ></button>
          `
    )}
        <button class="fav-add" title="Aktuelle Farbe als Favorit speichern" @click=${this._addCurrentFavorite}>
          +
        </button>
      </div>
    `;
  }
  _renderCombinationTab() {
    return c`
      <div class="combo-grid">
        ${ue.map(
      (e) => c`
            <button
              class="combo-btn ${this.activeCombinationId === e.id ? "active" : ""}"
              style="background:${ve(e.colors)}"
              title=${e.name}
              @click=${() => this._pickCombination(e)}
            ></button>
          `
    )}
      </div>
    `;
  }
  render() {
    const e = [
      { id: "colour", label: "Farbe", visible: this.supportsColor },
      { id: "white", label: "Weiß", visible: !0 },
      { id: "color_card", label: "Farbkarte", visible: this.supportsColor },
      { id: "combination", label: "Kombination", visible: this.supportsCombinations }
    ];
    return c`
      <div class="tabs-bar">
        ${e.filter((t) => t.visible).map(
      (t) => c`
              <button
                class="tab-btn ${this.activeTab === t.id ? "active" : ""}"
                @click=${() => this._selectTab(t.id)}
              >
                ${t.label}
              </button>
            `
    )}
      </div>
      ${this.activeTab === "colour" ? this._renderColourTab() : ""}
      ${this.activeTab === "white" ? this._renderWhiteTab() : ""}
      ${this.activeTab === "color_card" ? this._renderColorCardTab() : ""}
      ${this.activeTab === "combination" ? this._renderCombinationTab() : ""}
    `;
  }
};
$.styles = N`
    :host {
      display: block;
      width: 100%;
    }

    .tabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-around;
      gap: 4px;
      padding: 6px 4px 12px;
    }

    .tab-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.62));
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      padding: 8px 10px;
      cursor: pointer;
      white-space: nowrap;
      border-radius: 10px;
      transition: color 140ms ease;
    }

    .tab-btn.active {
      color: var(--primary-color, #2b8cff);
      font-weight: 600;
    }

    .tab-btn.active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 2px;
      transform: translateX(-50%);
      width: 18px;
      height: 3px;
      border-radius: 99px;
      background: var(--primary-color, #2b8cff);
    }

    .picker-card {
      border-radius: 18px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    /* 2D HS Colour Field */
    .hs-field {
      position: relative;
      width: 100%;
      height: 178px;
      touch-action: none;
      cursor: crosshair;
      background:
        linear-gradient(to bottom, #ffffff 0%, rgba(255, 255, 255, 0) 100%),
        linear-gradient(
          to right,
          #ff0000 0%,
          #ffff00 16.6%,
          #00ff00 33.3%,
          #00ffff 50%,
          #0000ff 66.6%,
          #ff00ff 83.3%,
          #ff0000 100%
        );
    }

    .hs-thumb {
      position: absolute;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid #ffffff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    /* Brightness Bar integrated below picker (Smart Life pill style) */
    .bright-bar {
      position: relative;
      height: 46px;
      background: rgba(255, 255, 255, 0.1);
      touch-action: none;
      cursor: ew-resize;
      overflow: hidden;
      display: flex;
      align-items: center;
      padding: 0 14px;
      gap: 8px;
    }

    .bright-bar.standalone {
      height: 92px;
      border-radius: 18px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      margin-top: 4px;
    }

    .bright-fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: rgba(255, 255, 255, 0.92);
      transition: width 60ms linear;
      pointer-events: none;
    }

    .bright-label {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #16181d;
      mix-blend-mode: normal;
      background: rgba(255, 255, 255, 0.72);
      padding: 3px 9px;
      border-radius: 99px;
      pointer-events: none;
    }

    .bright-label ha-icon {
      --mdc-icon-size: 18px;
    }

    /* Kelvin CCT slider */
    .cct-wrap {
      margin-bottom: 12px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }

    .cct-bar {
      position: relative;
      height: 52px;
      touch-action: none;
      cursor: ew-resize;
      background: linear-gradient(90deg, #ffab4c 0%, #fff3df 50%, #cde4ff 100%);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
    }

    .cct-thumb {
      position: absolute;
      top: 50%;
      width: 24px;
      height: 36px;
      border-radius: 10px;
      border: 3px solid #ffffff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    .cct-tag {
      position: relative;
      z-index: 1;
      font-size: 12px;
      font-weight: 600;
      color: #1b1d22;
      background: rgba(255, 255, 255, 0.75);
      padding: 2px 8px;
      border-radius: 99px;
      pointer-events: none;
    }

    /* 12x5 Color Card Grid */
    .color-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      width: 100%;
    }

    .color-cell {
      aspect-ratio: 1 / 1.08;
      border: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      position: relative;
      transition: transform 90ms ease;
    }

    .color-cell.selected {
      z-index: 2;
      outline: 2.5px solid #ffffff;
      border-radius: 6px;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 4px 12px rgba(0, 0, 0, 0.35);
      transform: scale(1.06);
    }

    /* Favorites strip below Color Card */
    .fav-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 2px 2px 0;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .fav-row::-webkit-scrollbar {
      display: none;
    }

    .fav-label {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      margin-right: 2px;
      flex-shrink: 0;
    }

    .fav-dot {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.25);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 110ms ease, border-color 110ms ease;
    }

    .fav-dot:hover {
      transform: scale(1.08);
      border-color: #ffffff;
    }

    .fav-add {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1.5px dashed rgba(255, 255, 255, 0.38);
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }

    /* Combination 6-column pie-chart grid (Screenshot 4) */
    .combo-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 12px 10px;
      padding: 6px 2px 4px;
      max-height: 248px;
      overflow-y: auto;
    }

    .combo-btn {
      aspect-ratio: 1;
      width: 100%;
      max-width: 48px;
      margin: 0 auto;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.14);
      cursor: pointer;
      padding: 0;
      transition: transform 110ms ease, box-shadow 130ms ease, border-color 130ms ease;
    }

    .combo-btn:hover {
      transform: scale(1.08);
    }

    .combo-btn.active {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px var(--primary-color, #2b8cff), 0 4px 12px rgba(0, 0, 0, 0.4);
      transform: scale(1.06);
    }
  `;
S([
  u({ type: String })
], $.prototype, "activeTab", 2);
S([
  u({ type: Boolean })
], $.prototype, "supportsColor", 2);
S([
  u({ type: Boolean })
], $.prototype, "supportsColorTemp", 2);
S([
  u({ type: Boolean })
], $.prototype, "supportsCombinations", 2);
S([
  u({ type: Array })
], $.prototype, "hsColor", 2);
S([
  u({ type: Number })
], $.prototype, "brightnessPct", 2);
S([
  u({ type: Number })
], $.prototype, "kelvin", 2);
S([
  u({ type: Number })
], $.prototype, "minKelvin", 2);
S([
  u({ type: Number })
], $.prototype, "maxKelvin", 2);
S([
  u({ type: Array })
], $.prototype, "favorites", 2);
S([
  u({ type: String })
], $.prototype, "activeCombinationId", 2);
S([
  f()
], $.prototype, "_dragHs", 2);
S([
  f()
], $.prototype, "_dragBright", 2);
S([
  f()
], $.prototype, "_dragKelvin", 2);
$ = S([
  B("tuya-light-tabs")
], $);
var Te = Object.defineProperty, De = Object.getOwnPropertyDescriptor, T = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? De(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && Te(t, i, r), r;
};
const He = [
  { label: "Aus", seconds: 0 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min", seconds: 1800 },
  { label: "1 Std", seconds: 3600 },
  { label: "2 Std", seconds: 7200 }
];
let z = class extends E {
  constructor() {
    super(...arguments), this.active = !1, this.supportsAdvancedMusic = !1, this._mode = "rock", this._sensitivity = 60;
  }
  _emitMusic(e = !0) {
    this.dispatchEvent(
      new CustomEvent("music-apply", {
        detail: {
          enabled: e,
          mode: this._mode,
          sensitivity: this._sensitivity
        },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    return c`
      <div class="music-card">
        <div class="head">
          <div>
            <div class="title">Musik-Synchronisation</div>
            <div class="subtitle">Reagiert über das integrierte Controller-Mikrofon</div>
          </div>
          <button
            class="toggle-btn ${this.active ? "active" : ""}"
            @click=${() => this._emitMusic(!this.active)}
          >
            ${this.active ? "Aktiv" : "Starten"}
          </button>
        </div>

        ${this.supportsAdvancedMusic ? c`
              <div class="mode-grid">
                ${be.map(
      (e) => c`
                    <button
                      class="mode-btn ${this._mode === e.id && this.active ? "active" : ""}"
                      @click=${() => {
        this._mode = e.id, this._emitMusic(!0);
      }}
                    >
                      <ha-icon icon=${e.icon}></ha-icon>
                      <span>${e.label}</span>
                    </button>
                  `
    )}
              </div>

              <div class="slider-row">
                <label><span>Mikrofon-Empfindlichkeit</span><span>${this._sensitivity}%</span></label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  .value=${String(this._sensitivity)}
                  @change=${(e) => {
      this._sensitivity = Number(e.target.value), this._emitMusic(!0);
    }}
                />
              </div>
            ` : ""}
      </div>
    `;
  }
};
z.styles = N`
    :host {
      display: block;
      width: 100%;
    }

    .music-card {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .title {
      font-size: 16px;
      font-weight: 700;
    }

    .subtitle {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.62));
      margin-top: 2px;
    }

    .toggle-btn {
      border: none;
      border-radius: 999px;
      padding: 10px 18px;
      font: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.14);
      color: var(--primary-text-color, #ffffff);
      transition: background 140ms ease;
    }

    .toggle-btn.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
      box-shadow: 0 4px 16px rgba(43, 140, 255, 0.4);
    }

    .mode-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .mode-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 12px 8px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .mode-btn.active {
      border-color: var(--primary-color, #2b8cff);
      background: rgba(43, 140, 255, 0.2);
    }

    .slider-row {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .slider-row label {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
    }

    .slider-row input {
      width: 100%;
      accent-color: var(--primary-color, #2b8cff);
    }
  `;
T([
  u({ type: Boolean })
], z.prototype, "active", 2);
T([
  u({ type: Boolean })
], z.prototype, "supportsAdvancedMusic", 2);
T([
  f()
], z.prototype, "_mode", 2);
T([
  f()
], z.prototype, "_sensitivity", 2);
z = T([
  B("tuya-music-panel")
], z);
let F = class extends E {
  _setCountdown(e) {
    const t = this.related?.countdownEntity;
    !this.hass || !t || this.hass.callService("number", "set_value", { entity_id: t, value: e });
  }
  _setPixelCount(e) {
    const t = this.related?.pixelCountEntity;
    !this.hass || !t || !Number.isFinite(e) || this.hass.callService("number", "set_value", {
      entity_id: t,
      value: Math.max(1, Math.min(1e3, Math.round(e)))
    });
  }
  _setColorOrder(e) {
    const t = this.related?.colorOrderEntity;
    !this.hass || !t || this.hass.callService("select", "select_option", { entity_id: t, option: e });
  }
  _toggleDnd() {
    const e = this.related?.doNotDisturbEntity;
    !this.hass || !e || this.hass.callService("switch", "toggle", { entity_id: e });
  }
  _stopEffect() {
    this.dispatchEvent(
      new CustomEvent("device-effect-select", {
        detail: { effect: "off" },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _openMoreInfo() {
    this.dispatchEvent(
      new CustomEvent("open-native-more-info", {
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const e = this.related?.countdownEntity ? this.hass?.states?.[this.related.countdownEntity] : void 0, t = e && Number(e.state) || 0, i = this.related?.pixelCountEntity ? this.hass?.states?.[this.related.pixelCountEntity] : void 0, s = this.related?.colorOrderEntity ? this.hass?.states?.[this.related.colorOrderEntity] : void 0, r = this.related?.doNotDisturbEntity ? this.hass?.states?.[this.related.doNotDisturbEntity] : void 0;
    return c`
      <div class="stack">
        ${e ? c`
              <div class="block">
                <div class="block-head">
                  <span>Countdown-Timer</span>
                  <span class="pill-value">${Rt(t)}</span>
                </div>
                <div class="preset-row">
                  ${He.map(
      (n) => c`
                      <button
                        class="preset-btn ${Math.abs(t - n.seconds) <= 5 && (n.seconds > 0 || t === 0) ? "active" : ""}"
                        @click=${() => this._setCountdown(n.seconds)}
                      >
                        ${n.label}
                      </button>
                    `
    )}
                </div>
              </div>
            ` : ""}

        ${i || s || r ? c`
              <div class="block">
                <div class="block-head"><span>Streifen- &amp; Geräteparameter</span></div>
                ${i ? c`
                      <div class="row-item">
                        <span>LED-Pixelanzahl</span>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          .value=${String(Math.round(Number(i.state) || 0))}
                          @change=${(n) => this._setPixelCount(Number(n.target.value))}
                        />
                      </div>
                    ` : ""}
                ${s ? c`
                      <div class="row-item">
                        <span>Farbreihenfolge</span>
                        <select
                          .value=${s.state}
                          @change=${(n) => this._setColorOrder(n.target.value)}
                        >
                          ${(s.attributes?.options || []).map(
      (n) => c`<option value=${n}>${n}</option>`
    )}
                        </select>
                      </div>
                    ` : ""}
                ${r ? c`
                      <div class="row-item">
                        <span>Nicht stören (Power-Memory)</span>
                        <button
                          class="switch-pill ${r.state === "on" ? "on" : ""}"
                          @click=${this._toggleDnd}
                        >
                          ${r.state === "on" ? "Ein" : "Aus"}
                        </button>
                      </div>
                    ` : ""}
              </div>
            ` : ""}

        <button class="action-btn" @click=${this._stopEffect}>
          <span>Aktiven Effekt / Szene beenden</span>
          <ha-icon icon="mdi:stop-circle-outline"></ha-icon>
        </button>

        <button class="action-btn" @click=${this._openMoreInfo}>
          <span>Home Assistant Geräte-Details öffnen</span>
          <ha-icon icon="mdi:chevron-right"></ha-icon>
        </button>
      </div>
    `;
  }
};
F.styles = N`
    :host {
      display: block;
      width: 100%;
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 360px;
      overflow-y: auto;
    }

    .block {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .block-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      font-weight: 600;
    }

    .pill-value {
      font-size: 12px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      color: var(--primary-text-color, #ffffff);
    }

    .preset-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .preset-btn {
      flex: 1;
      min-width: 56px;
      padding: 8px 6px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .preset-btn.active {
      background: var(--primary-color, #2b8cff);
      border-color: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .row-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 14px;
    }

    .row-item select,
    .row-item input[type="number"] {
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      border-radius: 10px;
      padding: 6px 10px;
      font: inherit;
      font-size: 13px;
      min-width: 88px;
    }

    .action-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
    }

    .switch-pill {
      border: none;
      border-radius: 999px;
      padding: 6px 14px;
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.12);
      color: var(--primary-text-color, #ffffff);
    }

    .switch-pill.on {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }
  `;
T([
  u({ attribute: !1 })
], F.prototype, "hass", 2);
T([
  u({ attribute: !1 })
], F.prototype, "stateObj", 2);
T([
  u({ attribute: !1 })
], F.prototype, "related", 2);
F = T([
  B("tuya-more-panel")
], F);
var Ie = Object.defineProperty, Oe = Object.getOwnPropertyDescriptor, _ = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Oe(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && Ie(t, i, r), r;
};
let b = class extends E {
  constructor() {
    super(...arguments), this.presets = [], this.diyScenes = [], this.haScenes = [], this.deviceEffects = [], this.activeSceneId = null, this.activeEffect = null, this.supportsDreamlight = !1, this.supportsPaint = !1, this.currentSegments = [], this.currentGradient = !1, this._category = "scenery", this._editorOpen = !1, this._editMode = "dreamlight", this._editName = "Meine Szene", this._editAnimation = "flowing", this._editSpeed = 75, this._editBrightness = 100, this._editSegmented = !0, this._editReverse = !1, this._editColors = [
      [195, 95],
      [265, 92],
      [320, 90]
    ], this._editingColorIdx = 0;
  }
  _renderWavePreview(e) {
    const t = me(e, 20);
    return c`
      <svg class="wave-svg" viewBox="0 0 300 26" aria-hidden="true">
        ${t.map((i, s) => {
      const r = 8 + s * 14.9, n = 13 + Math.sin(s / 19 * Math.PI * 2.15) * 4.2;
      return tt`
            <circle cx=${r} cy=${n} r="4.3" fill=${i} />
          `;
    })}
      </svg>
    `;
  }
  _activateDreamlight(e) {
    this.dispatchEvent(
      new CustomEvent("dreamlight-scene-select", {
        detail: { scene: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _deleteDiy(e, t) {
    e.stopPropagation(), this.dispatchEvent(
      new CustomEvent("diy-scene-delete", {
        detail: { id: t },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _activateHaScene(e) {
    this.dispatchEvent(
      new CustomEvent("ha-scene-select", {
        detail: { entityId: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _activateDeviceEffect(e) {
    this.dispatchEvent(
      new CustomEvent("device-effect-select", {
        detail: { effect: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _previewDiyDraft() {
    this._editMode !== "segments" && this.dispatchEvent(
      new CustomEvent("dreamlight-scene-select", {
        detail: {
          scene: {
            id: "",
            name: this._editName,
            category: "diy",
            scene_type: "dreamlight",
            animation: this._editAnimation,
            speed: this._editSpeed,
            brightness: this._editBrightness,
            segmented: this._editSegmented,
            direction_reverse: this._editReverse,
            colors: this._editColors
          }
        },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _saveDiyDraft() {
    const e = this._editMode === "segments" ? {
      name: this._editName.trim() || "Mein Streifen",
      scene_type: "segments",
      segments: this.currentSegments,
      gradient: this.currentGradient,
      brightness_pct: this._editBrightness
    } : {
      name: this._editName.trim() || "Neue Szene",
      scene_type: "dreamlight",
      animation: this._editAnimation,
      speed: this._editSpeed,
      brightness_pct: this._editBrightness,
      segmented: this._editSegmented,
      direction_reverse: this._editReverse,
      colors: this._editColors
    };
    this.dispatchEvent(
      new CustomEvent("diy-scene-save", {
        detail: e,
        bubbles: !0,
        composed: !0
      })
    ), this._editorOpen = !1, this._category = "diy";
  }
  _renderDiyEditor() {
    const e = this._editColors[this._editingColorIdx] ?? [195, 95], t = this.currentSegments.filter((i) => Array.isArray(i)).map(([i, s]) => [i, s]);
    return c`
      <div class="editor-box">
        <div class="editor-title">
          <span>Neue DIY-Szene</span>
          <button class="btn secondary" @click=${() => this._editorOpen = !1}>Abbrechen</button>
        </div>

        ${this.supportsPaint ? c`
              <div class="seg-toggle">
                <button
                  class=${this._editMode === "dreamlight" ? "active" : ""}
                  @click=${() => this._editMode = "dreamlight"}
                >
                  Animiert (DP 51)
                </button>
                <button
                  class=${this._editMode === "segments" ? "active" : ""}
                  @click=${() => this._editMode = "segments"}
                >
                  Aktuelles Streifen-Muster
                </button>
              </div>
            ` : ""}

        <div class="field">
          <label>Name</label>
          <input
            type="text"
            .value=${this._editName}
            @input=${(i) => this._editName = i.target.value}
          />
        </div>

        ${this._renderWavePreview(
      this._editMode === "segments" ? t.length ? t : [[220, 85]] : this._editColors
    )}

        ${this._editMode === "dreamlight" ? c`
              <div class="field">
                <label>Animation</label>
                <select
                  .value=${this._editAnimation}
                  @change=${(i) => this._editAnimation = i.target.value}
                >
                  ${ge.map(
      (i) => c`<option value=${i.id}>${i.label}</option>`
    )}
                </select>
              </div>

              <div class="field">
                <label><span>Geschwindigkeit</span><span>${this._editSpeed}%</span></label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  .value=${String(this._editSpeed)}
                  @input=${(i) => this._editSpeed = Number(i.target.value)}
                />
              </div>

              <div class="field">
                <label><span>Helligkeit</span><span>${this._editBrightness}%</span></label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  .value=${String(this._editBrightness)}
                  @input=${(i) => this._editBrightness = Number(i.target.value)}
                />
              </div>

              <div class="field">
                <label>Farbpalette (max. 8 Farben)</label>
                <div class="stops-row">
                  ${this._editColors.map(
      ([i, s], r) => c`
                      <button
                        class="stop-dot ${this._editingColorIdx === r ? "active" : ""}"
                        style="background:${A(i, s, 100)}"
                        @click=${() => this._editingColorIdx = r}
                      ></button>
                    `
    )}
                  ${this._editColors.length < 8 ? c`<button
                        class="stop-mini-btn"
                        @click=${() => {
      this._editColors = [...this._editColors, [(e[0] + 55) % 360, 95]], this._editingColorIdx = this._editColors.length - 1;
    }}
                      >
                        + Farbe
                      </button>` : ""}
                  ${this._editColors.length > 1 ? c`<button
                        class="stop-mini-btn"
                        @click=${() => {
      this._editColors = this._editColors.filter(
        (i, s) => s !== this._editingColorIdx
      ), this._editingColorIdx = Math.max(0, this._editingColorIdx - 1);
    }}
                      >
                        Entfernen
                      </button>` : ""}
                </div>
              </div>

              <div class="field">
                <label><span>Farbton</span><span>${e[0]}°</span></label>
                <div class="hue-bar"></div>
                <input
                  type="range"
                  min="0"
                  max="359"
                  .value=${String(e[0])}
                  @input=${(i) => {
      const s = Number(i.target.value), r = [...this._editColors];
      r[this._editingColorIdx] = [s, e[1]], this._editColors = r;
    }}
                />
              </div>

              <div class="field">
                <label><span>Sättigung</span><span>${e[1]}%</span></label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  .value=${String(e[1])}
                  @input=${(i) => {
      const s = Number(i.target.value), r = [...this._editColors];
      r[this._editingColorIdx] = [e[0], s], this._editColors = r;
    }}
                />
              </div>
            ` : c`
              <div class="empty-msg" style="padding:8px 4px">
                Speichert deine aktuell auf dem Streifen bemalten 20 Segmente dauerhaft als DIY-Szene in Home Assistant.
              </div>
            `}

        <div class="editor-actions">
          ${this._editMode === "dreamlight" ? c`<button class="btn secondary" @click=${this._previewDiyDraft}>Live testen</button>` : ""}
          <button class="btn primary" @click=${this._saveDiyDraft}>Dauerhaft speichern</button>
        </div>
      </div>
    `;
  }
  _renderDreamlightList(e, t) {
    return e.length ? c`
      <div class="scene-list">
        ${e.map(
      (i) => c`
            <button
              class="scene-card ${this.activeSceneId === i.id ? "active" : ""}"
              @click=${() => this._activateDreamlight(i)}
            >
              <div class="scene-head">
                <span class="scene-name">${i.name}</span>
                <span class="scene-meta">
                  ${t ? c`<span class="badge">DIY</span>` : ""}
                  ${t ? c`<span
                        class="del-btn"
                        role="button"
                        title="DIY-Szene löschen"
                        @click=${(s) => this._deleteDiy(s, i.id)}
                      >
                        ✕
                      </span>` : ""}
                </span>
              </div>
              ${this._renderWavePreview(i.colors)}
            </button>
          `
    )}
      </div>
    ` : c`
        <div class="empty-msg">
          ${t ? "Noch keine eigenen DIY-Szenen gespeichert. Tippe oben rechts auf „Add +“." : "Keine Szenen in dieser Kategorie."}
        </div>
      `;
  }
  _renderHaTab() {
    return c`
      <div class="scene-list">
        ${this.deviceEffects.length ? c`
              <div class="section-title">Geräte-Effekte</div>
              <div class="effect-chips">
                ${this.deviceEffects.map(
      (e) => c`
                    <button
                      class="effect-chip ${this.activeEffect === e ? "active" : ""}"
                      @click=${() => this._activateDeviceEffect(e)}
                    >
                      ${e}
                    </button>
                  `
    )}
              </div>
            ` : ""}

        <div class="section-title">Home Assistant Szenen</div>
        ${this.haScenes.length ? this.haScenes.map(
      (e) => c`
                <button class="scene-card" @click=${() => this._activateHaScene(e.entity_id)}>
                  <div class="scene-head" style="margin-bottom:0">
                    <span class="scene-name" style="display:inline-flex;align-items:center;gap:8px">
                      <ha-icon icon=${e.icon}></ha-icon>
                      ${e.name}
                    </span>
                    <span class="badge subtle">
                      ${e.entityCount > 1 ? `Raumszene · ${e.entityCount} Lichter` : "Einzelszene"}
                    </span>
                  </div>
                </button>
              `
    ) : c`<div class="empty-msg">Keine HA-Szenen mit diesem Licht gefunden.</div>`}
      </div>
    `;
  }
  render() {
    if (this._editorOpen)
      return this._renderDiyEditor();
    const t = [
      { id: "diy", label: "DIY", visible: this.supportsDreamlight || this.supportsPaint },
      { id: "scenery", label: "Scenery", visible: this.supportsDreamlight },
      { id: "life", label: "Life", visible: this.supportsDreamlight },
      { id: "festival", label: "Festival", visible: this.supportsDreamlight },
      { id: "mood", label: "Mood", visible: this.supportsDreamlight },
      { id: "ha", label: "HA", visible: !0 }
    ].filter((s) => s.visible), i = t.some((s) => s.id === this._category) ? this._category : t[0]?.id || "ha";
    return c`
      <div class="cat-row">
        ${t.map(
      (s) => c`
            <button
              class="cat-btn ${i === s.id ? "active" : ""}"
              @click=${() => this._category = s.id}
            >
              ${s.label}
            </button>
          `
    )}
        ${this.supportsDreamlight || this.supportsPaint ? c`<button class="add-btn" @click=${() => this._editorOpen = !0}>Add +</button>` : ""}
      </div>

      ${i === "diy" ? this._renderDreamlightList(this.diyScenes, !0) : ""}
      ${i === "ha" ? this._renderHaTab() : i !== "diy" ? this._renderDreamlightList(
      this.presets.filter((s) => s.category === i),
      !1
    ) : ""}
    `;
  }
};
b.styles = N`
    :host {
      display: block;
      width: 100%;
    }

    .cat-row {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 2px 12px;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .cat-row::-webkit-scrollbar {
      display: none;
    }

    .cat-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      padding: 7px 10px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .cat-btn.active {
      color: var(--primary-text-color, #ffffff);
      font-weight: 700;
    }

    .cat-btn.active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 0;
      transform: translateX(-50%);
      width: 16px;
      height: 3px;
      border-radius: 99px;
      background: #ffffff;
    }

    .add-btn {
      margin-left: auto;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .scene-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 360px;
      overflow-y: auto;
      padding-right: 2px;
    }

    .scene-card {
      position: relative;
      width: 100%;
      text-align: left;
      background: rgba(255, 255, 255, 0.06);
      border: 1.5px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 13px 16px 12px;
      cursor: pointer;
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      transition: border-color 140ms ease, background 140ms ease, transform 100ms ease;
    }

    .scene-card:hover {
      background: rgba(255, 255, 255, 0.09);
    }

    .scene-card.active {
      border-color: var(--primary-color, #2563eb);
      background: rgba(37, 99, 235, 0.14);
      box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.35), inset 0 0 20px rgba(37, 99, 235, 0.14);
    }

    .scene-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .scene-name {
      font-size: 15px;
      font-weight: 600;
    }

    .scene-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .badge.subtle {
      background: rgba(255, 255, 255, 0.12);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.8));
      font-weight: 500;
    }

    .del-btn {
      background: rgba(255, 80, 80, 0.18);
      border: none;
      color: #ff8e8e;
      border-radius: 999px;
      width: 26px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .wave-svg {
      width: 100%;
      height: 26px;
      display: block;
      overflow: visible;
    }

    .section-title {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.55));
      margin: 8px 4px 4px;
    }

    .effect-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .effect-chip {
      padding: 8px 14px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .effect-chip.active {
      background: rgba(43, 140, 255, 0.25);
      border-color: var(--primary-color, #2b8cff);
    }

    .empty-msg {
      text-align: center;
      padding: 28px 16px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      font-size: 14px;
    }

    /* DIY Editor */
    .editor-box {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 380px;
      overflow-y: auto;
    }

    .editor-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 15px;
      font-weight: 700;
    }

    .seg-toggle {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: rgba(0, 0, 0, 0.22);
      padding: 4px;
      border-radius: 12px;
    }

    .seg-toggle button {
      border: none;
      background: transparent;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      padding: 7px 8px;
      border-radius: 9px;
      cursor: pointer;
    }

    .seg-toggle button.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field label {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.72));
      display: flex;
      justify-content: space-between;
    }

    .field input[type="text"],
    .field select {
      background: rgba(0, 0, 0, 0.26);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: var(--primary-text-color, #ffffff);
      border-radius: 10px;
      padding: 8px 10px;
      font: inherit;
      font-size: 14px;
    }

    .field input[type="range"] {
      width: 100%;
      accent-color: var(--primary-color, #2b8cff);
    }

    .stops-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .stop-dot {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.28);
      cursor: pointer;
    }

    .stop-dot.active {
      border-color: #ffffff;
      box-shadow: 0 0 0 2px var(--primary-color, #2b8cff);
    }

    .stop-mini-btn {
      height: 32px;
      padding: 0 10px;
      border-radius: 999px;
      border: 1px dashed rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.06);
      color: var(--primary-text-color, #ffffff);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }

    .hue-bar {
      height: 18px;
      border-radius: 99px;
      background: linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
      margin-bottom: 4px;
    }

    .editor-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 4px;
    }

    .btn {
      border: none;
      border-radius: 12px;
      padding: 9px 14px;
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn.secondary {
      background: rgba(255, 255, 255, 0.1);
      color: var(--primary-text-color, #ffffff);
    }

    .btn.primary {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
    }
  `;
_([
  u({ type: Array })
], b.prototype, "presets", 2);
_([
  u({ type: Array })
], b.prototype, "diyScenes", 2);
_([
  u({ type: Array })
], b.prototype, "haScenes", 2);
_([
  u({ type: Array })
], b.prototype, "deviceEffects", 2);
_([
  u({ type: String })
], b.prototype, "activeSceneId", 2);
_([
  u({ type: String })
], b.prototype, "activeEffect", 2);
_([
  u({ type: Boolean })
], b.prototype, "supportsDreamlight", 2);
_([
  u({ type: Boolean })
], b.prototype, "supportsPaint", 2);
_([
  u({ type: Array })
], b.prototype, "currentSegments", 2);
_([
  u({ type: Boolean })
], b.prototype, "currentGradient", 2);
_([
  f()
], b.prototype, "_category", 2);
_([
  f()
], b.prototype, "_editorOpen", 2);
_([
  f()
], b.prototype, "_editMode", 2);
_([
  f()
], b.prototype, "_editName", 2);
_([
  f()
], b.prototype, "_editAnimation", 2);
_([
  f()
], b.prototype, "_editSpeed", 2);
_([
  f()
], b.prototype, "_editBrightness", 2);
_([
  f()
], b.prototype, "_editSegmented", 2);
_([
  f()
], b.prototype, "_editReverse", 2);
_([
  f()
], b.prototype, "_editColors", 2);
_([
  f()
], b.prototype, "_editingColorIdx", 2);
b = _([
  B("tuya-scene-panel")
], b);
var ze = Object.defineProperty, Ne = Object.getOwnPropertyDescriptor, M = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Ne(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && ze(t, i, r), r;
};
function Be() {
  const e = [], l = [22, 68, 114, 160, 206, 252], h = l[5], p = l[1];
  for (let d = 0; d < 5; d++) {
    const g = d === 0 ? l[0] : l[d] + 4.5, m = l[d + 1] - 4.5;
    e.push({ index: d + 1, d: `M ${g} 22 L ${m} 22` });
  }
  e.push({
    index: 6,
    d: `M ${h} 22 L ${h + 8} 22 A 22 22 0 0 1 ${h + 8} 66 L ${h} 66`
  });
  for (let d = 0; d < 4; d++) {
    const g = 5 - d, m = g - 1, w = l[g] - 4.5, K = l[m] + 4.5;
    e.push({ index: 7 + d, d: `M ${w} 66 L ${K} 66` });
  }
  e.push({
    index: 11,
    d: `M ${p} 66 L 46 66 A 22 22 0 0 0 46 110 L ${p} 110`
  });
  for (let d = 0; d < 4; d++) {
    const g = 1 + d, m = g + 1, w = l[g] + 4.5, K = l[m] - 4.5;
    e.push({ index: 12 + d, d: `M ${w} 110 L ${K} 110` });
  }
  e.push({
    index: 16,
    d: `M ${h} 110 L ${h + 8} 110 A 22 22 0 0 1 ${h + 8} 154 L ${h} 154`
  });
  for (let d = 0; d < 4; d++) {
    const g = 5 - d, m = g - 1, w = l[g] - 4.5, K = d === 3 ? l[1] : l[m] + 4.5;
    e.push({ index: 17 + d, d: `M ${w} 154 L ${K} 154` });
  }
  return e;
}
const Le = Be();
let k = class extends E {
  constructor() {
    super(...arguments), this.segments = [], this.mode = "strip", this.isOn = !1, this.gradient = !1, this.interactive = !1, this.tool = "fill", this.animated = !1, this.auxColor = "", this.auxOn = !1, this._painting = !1, this._strokeTouched = /* @__PURE__ */ new Set(), this._lastHit = null;
  }
  _segCss(e) {
    if (!this.isOn || !e)
      return {
        stroke: "rgba(150, 160, 180, 0.24)",
        glow: "transparent",
        isOff: !0
      };
    const [t, i, s] = e, r = 0.35 + Math.max(1, Math.min(100, s)) / 100 * 0.65;
    return {
      stroke: A(t, i, 100, r),
      glow: A(t, i, 100, r * 0.85),
      isOff: !1
    };
  }
  _hitTestSegment(e, t) {
    const i = this.shadowRoot;
    if (!i) return null;
    const r = i.elementFromPoint(e, t)?.getAttribute?.("data-seg-index");
    if (!r) return null;
    const n = Number(r);
    return Number.isFinite(n) && n >= 1 ? n : null;
  }
  _handlePointerDown(e) {
    !this.interactive || this.tool !== "brush" && this.tool !== "eraser" || (e.preventDefault(), e.currentTarget.setPointerCapture?.(e.pointerId), this._painting = !0, this._strokeTouched.clear(), this._lastHit = null, this._processHit(e.clientX, e.clientY));
  }
  _handlePointerMove(e) {
    this._painting && (e.preventDefault(), this._processHit(e.clientX, e.clientY));
  }
  _handlePointerUp() {
    this._painting && (this._painting = !1, this._strokeTouched.size > 0 && this.dispatchEvent(
      new CustomEvent("segment-stroke-end", {
        detail: {
          tool: this.tool,
          indices: Array.from(this._strokeTouched).sort((e, t) => e - t)
        },
        bubbles: !0,
        composed: !0
      })
    ), this._strokeTouched.clear(), this._lastHit = null);
  }
  _processHit(e, t) {
    const i = this._hitTestSegment(e, t);
    i === null || i === this._lastHit || (this._lastHit = i, this._strokeTouched.add(i), this.dispatchEvent(
      new CustomEvent("segment-paint", {
        detail: {
          tool: this.tool,
          index: i,
          indices: Array.from(this._strokeTouched).sort((s, r) => s - r)
        },
        bubbles: !0,
        composed: !0
      })
    ));
  }
  _renderStrip() {
    const e = this.interactive && (this.tool === "brush" || this.tool === "eraser");
    return c`
      <div
        class="preview-wrap ${e ? "interactive" : ""} ${this.animated ? "animated" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        ${e ? c`<span class="hint-badge">
              ${this.tool === "brush" ? "Tippen / Ziehen zum Malen" : "Tippen / Ziehen zum Radieren"}
            </span>` : ""}
        <svg class="strip-svg" viewBox="0 0 302 178" role="img" aria-label="LED Streifen Vorschau">
          ${Le.map((t) => {
      const i = this.segments[t.index - 1] ?? null, { stroke: s, glow: r, isOff: n } = this._segCss(i), o = t.index === 1 || t.index === 20;
      return tt`
              ${n ? "" : tt`<path
                      class="seg-glow ${this.gradient ? "gradient-on" : ""}"
                      d=${t.d}
                      stroke=${r}
                    />`}
              <path
                class="seg-body ${n ? "off-seg" : ""} ${o ? "cap-start" : ""}"
                d=${t.d}
                stroke=${s}
              />
              <path
                class="seg-hit"
                data-seg-index=${t.index}
                d=${t.d}
              />
            `;
    })}
        </svg>
      </div>
    `;
  }
  _renderBar() {
    const e = this.interactive && (this.tool === "brush" || this.tool === "eraser"), t = Math.max(1, this.segments.length || 20);
    return c`
      <div
        class="bar-wrap ${e ? "interactive" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        <div class="bar-track ${this.gradient ? "gradient-on" : ""}">
          ${Array.from({ length: t }, (i, s) => {
      const r = this.segments[s] ?? null, { stroke: n, glow: o, isOff: a } = this._segCss(r);
      return c`
              <div
                class="bar-seg"
                data-seg-index=${s + 1}
                style="background:${n}; box-shadow:${a ? "none" : `0 0 12px ${o}`};"
              ></div>
            `;
    })}
        </div>
      </div>
    `;
  }
  _renderFloorLamp() {
    const e = this._segCss(this.segments[0] ?? null), t = this.auxOn && this.auxColor ? this.auxColor : "rgba(150, 160, 180, 0.25)";
    return c`
      <div class="bulb-wrap">
        <svg class="floor-lamp-svg" viewBox="0 0 100 140">
          ${e.isOff ? "" : tt`<line x1="50" y1="14" x2="50" y2="108" stroke=${e.glow} stroke-width="18" stroke-linecap="round" style="filter:blur(7px)" />`}
          <line x1="50" y1="14" x2="50" y2="108" stroke=${e.stroke} stroke-width="8" stroke-linecap="round" />
          <ellipse
            cx="50"
            cy="122"
            rx="28"
            ry="8"
            fill=${t}
            stroke="rgba(255,255,255,0.22)"
            stroke-width="1.5"
            style=${this.auxOn ? `filter:drop-shadow(0 0 10px ${t})` : ""}
          />
        </svg>
      </div>
    `;
  }
  _renderBulb() {
    const e = this._segCss(this.segments[0] ?? null);
    return c`
      <div class="bulb-wrap">
        <div
          class="bulb-orb"
          style="background:${e.isOff ? "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.14), rgba(120,130,150,0.18))" : `radial-gradient(circle at 35% 35%, #ffffff 0%, ${e.stroke} 62%)`};
          box-shadow:${e.isOff ? "none" : `0 0 36px ${e.glow}`};"
        ></div>
      </div>
    `;
  }
  render() {
    return this.mode === "none" ? c`` : this.mode === "bar" ? this._renderBar() : this.mode === "floor_lamp" ? this._renderFloorLamp() : this.mode === "bulb" ? this._renderBulb() : this._renderStrip();
  }
};
k.styles = N`
    :host {
      display: block;
      width: 100%;
      user-select: none;
      -webkit-user-select: none;
    }

    .preview-wrap {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 12px 4px;
      min-height: 156px;
    }

    .preview-wrap.interactive {
      touch-action: none;
      cursor: crosshair;
    }

    svg.strip-svg {
      width: 100%;
      max-width: 340px;
      height: auto;
      overflow: visible;
    }

    .seg-hit {
      fill: none;
      stroke: transparent;
      stroke-width: 28;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .seg-glow {
      fill: none;
      stroke-width: 22;
      stroke-linecap: round;
      stroke-linejoin: round;
      filter: blur(8px);
      opacity: 0.45;
      transition: stroke 120ms ease, opacity 160ms ease;
      pointer-events: none;
    }

    .seg-glow.gradient-on {
      stroke-width: 26;
      filter: blur(11px);
      opacity: 0.65;
    }

    .seg-body {
      fill: none;
      stroke-width: 15;
      stroke-linecap: butt;
      stroke-linejoin: round;
      transition: stroke 100ms ease, opacity 140ms ease;
      pointer-events: none;
    }

    .seg-body.cap-start {
      stroke-linecap: round;
    }

    .seg-body.off-seg {
      stroke: rgba(145, 155, 175, 0.24);
    }

    .animated .seg-body {
      animation: scenePulse 2.4s ease-in-out infinite alternate;
    }

    @keyframes scenePulse {
      0% {
        filter: brightness(0.92);
      }
      100% {
        filter: brightness(1.16);
      }
    }

    .bar-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 18px 8px;
      min-height: 112px;
    }

    .bar-track {
      display: flex;
      width: 100%;
      max-width: 330px;
      height: 22px;
      gap: 3px;
      padding: 4px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .bar-track.gradient-on {
      gap: 0;
    }

    .bar-seg {
      flex: 1;
      border-radius: 6px;
      transition: background 100ms ease, box-shadow 140ms ease;
    }

    .bar-track.gradient-on .bar-seg {
      border-radius: 0;
    }

    .bar-track.gradient-on .bar-seg:first-child {
      border-radius: 8px 0 0 8px;
    }

    .bar-track.gradient-on .bar-seg:last-child {
      border-radius: 0 8px 8px 0;
    }

    .bulb-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 138px;
      padding: 10px 0;
    }

    .bulb-orb {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
      transition: background 180ms ease, box-shadow 220ms ease;
    }

    .floor-lamp-svg {
      width: 110px;
      height: 150px;
      overflow: visible;
    }

    .hint-badge {
      position: absolute;
      top: 2px;
      right: 10px;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.65));
      pointer-events: none;
    }
  `;
M([
  u({ type: Array })
], k.prototype, "segments", 2);
M([
  u({ type: String })
], k.prototype, "mode", 2);
M([
  u({ type: Boolean })
], k.prototype, "isOn", 2);
M([
  u({ type: Boolean })
], k.prototype, "gradient", 2);
M([
  u({ type: Boolean })
], k.prototype, "interactive", 2);
M([
  u({ type: String })
], k.prototype, "tool", 2);
M([
  u({ type: Boolean })
], k.prototype, "animated", 2);
M([
  u({ type: String })
], k.prototype, "auxColor", 2);
M([
  u({ type: Boolean })
], k.prototype, "auxOn", 2);
k = M([
  B("tuya-strip-preview")
], k);
var Re = Object.defineProperty, Ue = Object.getOwnPropertyDescriptor, x = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Ue(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && Re(t, i, r), r;
};
let v = class extends E {
  constructor() {
    super(...arguments), this.open = !1, this._page = "light", this._lightTab = "colour", this._tool = "fill", this._gradient = !1, this._activeChannel = "main", this._activeCombinationId = null, this._presets = [...fe], this._diyScenes = [], this._favorites = [], this._optHs = null, this._brushHs = null, this._optBright = null, this._optSegments = null, this._swipeOffsetY = 0, this._swipeStartY = null, this._settleTimer = null, this._paintThrottleTimer = null, this._pendingStrokeIndices = /* @__PURE__ */ new Set(), this._loadedForEntity = null, this._onKeyDown = (e) => {
      e.key === "Escape" && this.open && this._close();
    };
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("keydown", this._onKeyDown);
  }
  disconnectedCallback() {
    window.removeEventListener("keydown", this._onKeyDown), this._settleTimer && window.clearTimeout(this._settleTimer), this._paintThrottleTimer && window.clearTimeout(this._paintThrottleTimer), super.disconnectedCallback();
  }
  updated(e) {
    e.has("open") && this.open && (this._syncInitialState(), this._loadRemoteData());
  }
  get _activeEntityId() {
    if (!this.config) return "";
    if (this._activeChannel === "aux") {
      const e = ht(this.hass, this.config);
      if (e.auxLightEntity) return e.auxLightEntity;
    }
    return this.config.entity;
  }
  _syncInitialState() {
    const e = this.hass?.states?.[this._activeEntityId];
    if (!e) return;
    const t = rt(e);
    t?.gradient !== void 0 && (this._gradient = !!t.gradient), ct(e) ? (e.attributes?.color_mode === "white" || e.attributes?.color_mode === "color_temp") && (this._lightTab = "white") : this._lightTab = "white";
  }
  async _loadRemoteData() {
    if (!this.hass || !this.config?.entity) return;
    const e = this._activeEntityId;
    if (this._loadedForEntity !== e) {
      this._loadedForEntity = e, this._favorites = await Ee(this.hass, e, this.config.favorites_helper);
      try {
        const t = await this.hass.callWS({
          type: "call_service",
          domain: "tuya_lamp_local",
          service: "get_scenes",
          service_data: { entity_id: e },
          return_response: !0
        }), i = t?.response || t;
        Array.isArray(i?.presets) && i.presets.length > 0 && (this._presets = i.presets), Array.isArray(i?.diy_scenes) && (this._diyScenes = i.diy_scenes);
      } catch {
      }
    }
  }
  _armSettleClear(e = 480) {
    this._settleTimer && window.clearTimeout(this._settleTimer), this._settleTimer = window.setTimeout(() => {
      this._optHs = null, this._optBright = null, this._optSegments = null, this._settleTimer = null;
    }, e);
  }
  _close() {
    this._swipeOffsetY = 0, this._swipeStartY = null, this.dispatchEvent(new CustomEvent("popup-close", { bubbles: !0, composed: !0 }));
  }
  _openNativeMoreInfo() {
    const e = this._activeEntityId;
    this._close(), this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  // --- Header-only swipe-down gesture ---
  _onHeaderPointerDown(e) {
    e.target?.closest("button") || (this._swipeStartY = e.clientY, e.currentTarget.setPointerCapture?.(e.pointerId));
  }
  _onHeaderPointerMove(e) {
    if (this._swipeStartY === null) return;
    const t = Math.max(0, e.clientY - this._swipeStartY);
    this._swipeOffsetY = t;
  }
  _onHeaderPointerUp() {
    if (this._swipeStartY === null) return;
    const e = this._swipeOffsetY > 90;
    this._swipeStartY = null, this._swipeOffsetY = 0, e && this._close();
  }
  // --- Power ---
  _togglePower() {
    this.hass && this.hass.callService("light", "toggle", { entity_id: this._activeEntityId });
  }
  // --- Color / Brightness / Kelvin handlers ---
  _onHsChange(e) {
    const { hs: t, commit: i } = e.detail, s = this.hass?.states?.[this._activeEntityId], r = this._optBright ?? (P(s) || 100);
    if (this._optHs = t, this._activeCombinationId = null, Z(s) && this._tool === "brush") {
      this._brushHs = t, this._optHs = null;
      return;
    }
    const n = C(s)?.segment_count ?? this.config?.strip_segments ?? 20;
    this._optSegments = Array.from({ length: n }, () => [t[0], t[1], r]), Z(s) && this._tool === "fill" ? this.hass?.callService("tuya_lamp_local", "paint_segments", {
      entity_id: this._activeEntityId,
      tool: "fill",
      hs_color: t,
      brightness_pct: r,
      gradient: this._gradient
    }) : this.hass?.callService("light", "turn_on", {
      entity_id: this._activeEntityId,
      hs_color: t,
      brightness: Math.max(1, Math.min(255, Math.round(r / 100 * 255)))
    }), i && this._armSettleClear();
  }
  _onBrightnessChange(e) {
    const { brightnessPct: t, isWhite: i, commit: s } = e.detail, r = this.hass?.states?.[this._activeEntityId];
    if (this._optBright = t, i) {
      const n = Mt(r, t);
      this.hass?.callService("light", "turn_on", {
        entity_id: this._activeEntityId,
        ...n
      });
    } else {
      const n = (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? Y(r);
      this.hass?.callService("light", "turn_on", {
        entity_id: this._activeEntityId,
        hs_color: n,
        brightness: Math.max(1, Math.min(255, Math.round(t / 100 * 255)))
      });
    }
    s && this._armSettleClear();
  }
  _onKelvinChange(e) {
    const { kelvin: t, commit: i } = e.detail, s = this.hass?.states?.[this._activeEntityId], r = this._optBright ?? (P(s) || 100), n = Mt(s, r, t);
    this.hass?.callService("light", "turn_on", {
      entity_id: this._activeEntityId,
      ...n
    }), i && this._armSettleClear();
  }
  _onCombinationSelect(e) {
    const { palette: t } = e.detail, i = this.hass?.states?.[this._activeEntityId], s = this._optBright ?? (P(i) || 100), r = C(i)?.segment_count ?? this.config?.strip_segments ?? 20;
    this._activeCombinationId = t.id, this._optSegments = _e(t.colors, s, r), this.hass?.callService("tuya_lamp_local", "paint_segments", {
      entity_id: this._activeEntityId,
      tool: "combination",
      colors: t.colors,
      brightness_pct: s,
      gradient: this._gradient
    }), this._armSettleClear(900);
  }
  _toggleGradient() {
    this._gradient = !this._gradient;
    const e = this.hass?.states?.[this._activeEntityId];
    if (!Z(e)) return;
    const t = C(e)?.segment_count ?? this.config?.strip_segments ?? 20, i = this._optSegments ?? et(e, t);
    this.hass?.callService("tuya_lamp_local", "paint_segments", {
      entity_id: this._activeEntityId,
      tool: "segments",
      segments: i,
      gradient: this._gradient
    });
  }
  // --- Interactive Strip Paint / Erase ---
  _onSegmentPaint(e) {
    const { tool: t, index: i } = e.detail, s = this.hass?.states?.[this._activeEntityId], r = C(s)?.segment_count ?? this.config?.strip_segments ?? 20, n = [...this._optSegments ?? et(s, r)], o = (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? Y(s), a = this._optBright ?? (P(s) || 100);
    t === "eraser" ? n[i - 1] = null : n[i - 1] = [o[0], o[1], a], this._optSegments = n, this._pendingStrokeIndices.add(i), this._paintThrottleTimer || (this._paintThrottleTimer = window.setTimeout(() => {
      this._flushPendingStroke(t);
    }, 120));
  }
  _onSegmentStrokeEnd(e) {
    this._paintThrottleTimer && (window.clearTimeout(this._paintThrottleTimer), this._paintThrottleTimer = null);
    for (const t of e.detail.indices)
      this._pendingStrokeIndices.add(t);
    this._flushPendingStroke(e.detail.tool), this._armSettleClear(700);
  }
  _flushPendingStroke(e) {
    if (this._paintThrottleTimer = null, !this._pendingStrokeIndices.size || !this.hass) return;
    const t = Array.from(this._pendingStrokeIndices).sort((n, o) => n - o);
    this._pendingStrokeIndices.clear();
    const i = this.hass.states[this._activeEntityId], s = (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? Y(i), r = this._optBright ?? (P(i) || 100);
    this.hass.callService("tuya_lamp_local", "paint_segments", {
      entity_id: this._activeEntityId,
      tool: e,
      hs_color: s,
      brightness_pct: r,
      segments: t,
      gradient: this._gradient
    });
  }
  // --- Favorites ---
  async _onFavoriteAdd(e) {
    if (!this.hass) return;
    const [t, i] = e.detail.hs;
    if (this._favorites.some(([n, o]) => Math.abs(n - t) <= 4 && Math.abs(o - i) <= 4)) return;
    const r = [...this._favorites, [t, i]].slice(-12);
    this._favorites = r, await Ae(this.hass, this._activeEntityId, r, this.config?.favorites_helper);
  }
  // --- Scenes, DIY & Music ---
  _onDreamlightSceneSelect(e) {
    if (!this.hass) return;
    const t = e.detail.scene;
    t.id ? this.hass.callService("tuya_lamp_local", "set_dreamlight_scene", {
      entity_id: this._activeEntityId,
      scene_id: t.id
    }) : this.hass.callService("tuya_lamp_local", "set_dreamlight_scene", {
      entity_id: this._activeEntityId,
      animation: t.animation || "flowing",
      speed: t.speed ?? 75,
      brightness_pct: t.brightness ?? 100,
      segmented: t.segmented ?? !0,
      direction_reverse: t.direction_reverse ?? !1,
      colors: t.colors
    });
  }
  async _onDiySceneSave(e) {
    this.hass && (await this.hass.callService("tuya_lamp_local", "save_diy_scene", {
      ...e.detail
    }), this._loadedForEntity = null, await this._loadRemoteData());
  }
  async _onDiySceneDelete(e) {
    this.hass && (await this.hass.callService("tuya_lamp_local", "delete_diy_scene", { id: e.detail.id }), this._diyScenes = this._diyScenes.filter((t) => t.id !== e.detail.id));
  }
  _onHaSceneSelect(e) {
    this.hass?.callService("scene", "turn_on", { entity_id: e.detail.entityId });
  }
  _onDeviceEffectSelect(e) {
    this.hass?.callService("light", "turn_on", {
      entity_id: this._activeEntityId,
      effect: e.detail.effect
    });
  }
  _onMusicApply(e) {
    if (!this.hass) return;
    const { enabled: t, mode: i, sensitivity: s } = e.detail;
    if (!t) {
      this.hass.callService("light", "turn_on", {
        entity_id: this._activeEntityId,
        effect: "off"
      });
      return;
    }
    C(this.hass.states[this._activeEntityId]) ? this.hass.callService("tuya_lamp_local", "set_music_mode", {
      entity_id: this._activeEntityId,
      mode: i,
      sensitivity: s
    }) : this.hass.callService("light", "turn_on", {
      entity_id: this._activeEntityId,
      effect: "Music"
    });
  }
  _renderToolbar(e) {
    if (!e) return c``;
    const t = this._lightTab === "white", i = this._lightTab === "combination";
    return c`
      <div class="toolbar-row">
        <div class="tool-group">
          <button
            class="tool-btn ${this._tool === "fill" || t || i ? "active" : ""}"
            title="Füllen (ganzer Streifen)"
            @click=${() => this._tool = "fill"}
          >
            <ha-icon icon="mdi:format-color-fill"></ha-icon>
          </button>
          ${!t && !i ? c`
                <button
                  class="tool-btn ${this._tool === "brush" ? "active" : ""}"
                  title="Pinsel (einzelne Segmente bemalen)"
                  @click=${() => this._tool = "brush"}
                >
                  <ha-icon icon="mdi:draw"></ha-icon>
                </button>
                <button
                  class="tool-btn ${this._tool === "eraser" ? "active" : ""}"
                  title="Radierer (Segmente ausschalten)"
                  @click=${() => this._tool = "eraser"}
                >
                  <ha-icon icon="mdi:eraser"></ha-icon>
                </button>
              ` : ""}
        </div>

        ${t ? "" : c`
              <button
                class="gradient-btn ${this._gradient ? "active" : ""}"
                title=${this._gradient ? "Farbverlauf: Ein (weich)" : "Farbverlauf: Aus (scharfe Segmente)"}
                @click=${this._toggleGradient}
              >
                <ha-icon icon="mdi:circle-double"></ha-icon>
              </button>
            `}
      </div>
    `;
  }
  render() {
    if (!this.open || !this.config || !this.hass) return c``;
    const e = this._activeEntityId, t = this.hass.states[e], i = ht(this.hass, this.config), s = t?.state === "on", r = this.config.name || String(t?.attributes?.friendly_name || e), n = Z(t), o = ye(t), a = $e(t), l = rt(t), h = C(t)?.segment_count ?? this.config.strip_segments ?? 20, p = this._optSegments ?? et(t, h), d = Se(this.config, t, i), g = dt(t), m = i.auxLightEntity ? this.hass.states[i.auxLightEntity] : void 0;
    return c`
      <div
        class="backdrop"
        @click=${(w) => {
      w.target === w.currentTarget && this._close();
    }}
      >
        <div
          class="sheet"
          style="transform: translateY(${this._swipeOffsetY}px); box-shadow: ${s ? `0 -8px 44px rgba(0,0,0,0.55), 0 0 28px ${g}33` : "0 -10px 44px rgba(0,0,0,0.55)"};"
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
                <div class="title">${this._page === "scene" ? "Szenen" : r}</div>
                ${i.areaName ? c`<div class="area">${i.areaName}</div>` : ""}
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

            ${i.auxLightEntity ? c`
                  <div class="channel-pill">
                    <button
                      class=${this._activeChannel === "main" ? "active" : ""}
                      @click=${() => {
      this._activeChannel = "main", this._loadedForEntity = null, this._loadRemoteData();
    }}
                    >
                      Hauptlicht
                    </button>
                    <button
                      class=${this._activeChannel === "aux" ? "active" : ""}
                      @click=${() => {
      this._activeChannel = "aux", this._loadedForEntity = null, this._loadRemoteData();
    }}
                    >
                      Sockel
                    </button>
                  </div>
                ` : ""}
          </div>

          <div class="content">
            ${this._page === "light" ? c`
                  <tuya-strip-preview
                    .segments=${p}
                    .mode=${d}
                    .isOn=${s}
                    .gradient=${this._gradient}
                    .interactive=${n && this._lightTab !== "white" && this._lightTab !== "combination"}
                    .tool=${this._tool}
                    .animated=${l?.mode === "dreamlight_scene"}
                    .auxColor=${dt(m)}
                    .auxOn=${m?.state === "on"}
                    @segment-paint=${this._onSegmentPaint}
                    @segment-stroke-end=${this._onSegmentStrokeEnd}
                  ></tuya-strip-preview>

                  ${this._renderToolbar(n)}

                  <div class="panel-surface">
                    <tuya-light-tabs
                      .activeTab=${this._lightTab}
                      .supportsColor=${ct(t)}
                      .supportsColorTemp=${Lt(t)}
                      .supportsCombinations=${n}
                      .hsColor=${(this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? Y(t)}
                      .brightnessPct=${this._optBright ?? (P(t) || 100)}
                      .kelvin=${Number(t?.attributes?.color_temp_kelvin || 3500)}
                      .minKelvin=${Number(t?.attributes?.min_color_temp_kelvin || 2700)}
                      .maxKelvin=${Number(t?.attributes?.max_color_temp_kelvin || 6500)}
                      .favorites=${this._favorites}
                      .activeCombinationId=${this._activeCombinationId}
                      @tab-change=${(w) => this._lightTab = w.detail.tab}
                      @hs-change=${this._onHsChange}
                      @brightness-change=${this._onBrightnessChange}
                      @kelvin-change=${this._onKelvinChange}
                      @combination-select=${this._onCombinationSelect}
                      @favorite-add=${this._onFavoriteAdd}
                    ></tuya-light-tabs>
                  </div>
                ` : ""}

            ${this._page === "scene" ? c`
                  <tuya-scene-panel
                    .presets=${this._presets}
                    .diyScenes=${this._diyScenes}
                    .haScenes=${ke(this.hass, e)}
                    .deviceEffects=${we(t)}
                    .activeSceneId=${l?.active_scene_id || null}
                    .activeEffect=${t?.attributes?.effect || null}
                    .supportsDreamlight=${o}
                    .supportsPaint=${n}
                    .currentSegments=${p}
                    .currentGradient=${this._gradient}
                    @dreamlight-scene-select=${this._onDreamlightSceneSelect}
                    @diy-scene-save=${this._onDiySceneSave}
                    @diy-scene-delete=${this._onDiySceneDelete}
                    @ha-scene-select=${this._onHaSceneSelect}
                    @device-effect-select=${this._onDeviceEffectSelect}
                  ></tuya-scene-panel>
                ` : ""}

            ${this._page === "music" ? c`
                  <tuya-music-panel
                    .active=${l?.mode === "music" || String(t?.attributes?.effect || "").toLowerCase() === "music"}
                    .supportsAdvancedMusic=${!!C(t)?.music_dp}
                    @music-apply=${this._onMusicApply}
                  ></tuya-music-panel>
                ` : ""}

            ${this._page === "more" ? c`
                  <tuya-more-panel
                    .hass=${this.hass}
                    .stateObj=${t}
                    .related=${i}
                    @device-effect-select=${this._onDeviceEffectSelect}
                    @open-native-more-info=${this._openNativeMoreInfo}
                  ></tuya-more-panel>
                ` : ""}
          </div>

          <div class="bottom-nav">
            <button
              class="power-pill ${s ? "on" : ""}"
              title=${s ? "Ausschalten" : "Einschalten"}
              @click=${this._togglePower}
            >
              <ha-icon icon="mdi:power"></ha-icon>
            </button>

            <button
              class="nav-btn ${this._page === "light" ? "active" : ""}"
              title="Licht"
              @click=${() => this._page = "light"}
            >
              <ha-icon icon="mdi:lightbulb"></ha-icon>
            </button>

            <button
              class="nav-btn ${this._page === "scene" ? "active" : ""}"
              title="Szenen"
              @click=${() => this._page = "scene"}
            >
              <ha-icon icon="mdi:palette"></ha-icon>
            </button>

            ${a ? c`
                  <button
                    class="nav-btn ${this._page === "music" ? "active" : ""}"
                    title="Musik"
                    @click=${() => this._page = "music"}
                  >
                    <ha-icon icon="mdi:music-note"></ha-icon>
                  </button>
                ` : ""}

            <button
              class="nav-btn ${this._page === "more" ? "active" : ""}"
              title="Mehr"
              @click=${() => this._page = "more"}
            >
              <ha-icon icon="mdi:view-grid"></ha-icon>
            </button>
          </div>
        </div>
      </div>
    `;
  }
};
v.styles = N`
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
      display: inline-flex;
      gap: 4px;
      margin-top: 8px;
      padding: 3px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
    }

    .channel-pill button {
      border: none;
      border-radius: 999px;
      padding: 5px 12px;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      background: transparent;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      cursor: pointer;
    }

    .channel-pill button.active {
      background: var(--primary-color, #2b8cff);
      color: #ffffff;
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
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.1);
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
x([
  u({ attribute: !1 })
], v.prototype, "hass", 2);
x([
  u({ attribute: !1 })
], v.prototype, "config", 2);
x([
  u({ type: Boolean })
], v.prototype, "open", 2);
x([
  f()
], v.prototype, "_page", 2);
x([
  f()
], v.prototype, "_lightTab", 2);
x([
  f()
], v.prototype, "_tool", 2);
x([
  f()
], v.prototype, "_gradient", 2);
x([
  f()
], v.prototype, "_activeChannel", 2);
x([
  f()
], v.prototype, "_activeCombinationId", 2);
x([
  f()
], v.prototype, "_presets", 2);
x([
  f()
], v.prototype, "_diyScenes", 2);
x([
  f()
], v.prototype, "_favorites", 2);
x([
  f()
], v.prototype, "_optHs", 2);
x([
  f()
], v.prototype, "_brushHs", 2);
x([
  f()
], v.prototype, "_optBright", 2);
x([
  f()
], v.prototype, "_optSegments", 2);
x([
  f()
], v.prototype, "_swipeOffsetY", 2);
v = x([
  B("tuya-light-popup")
], v);
var Fe = Object.defineProperty, je = Object.getOwnPropertyDescriptor, at = (e, t, i, s) => {
  for (var r = s > 1 ? void 0 : s ? je(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (r = (s ? o(t, i, r) : o(r)) || r);
  return s && r && Fe(t, i, r), r;
};
let j = class extends E {
  constructor() {
    super(...arguments), this._popupOpen = !1, this._portalEl = null;
  }
  setConfig(e) {
    if (!e || !e.entity)
      throw new Error("Bitte eine Licht-Entity (entity) konfigurieren.");
    this._config = {
      preview_mode: "auto",
      strip_segments: 20,
      show_brightness_bar: !0,
      interactive_tile_slider: !1,
      ...e
    };
  }
  getCardSize() {
    return 2;
  }
  getGridOptions() {
    return {
      rows: 2,
      columns: 6,
      min_rows: 1,
      min_columns: 4
    };
  }
  /** Declarative Home Assistant Visual Card Editor (HA 2025/2026 native schema form). */
  static getConfigForm() {
    return {
      schema: [
        {
          name: "entity",
          required: !0,
          selector: { entity: { domain: "light" } }
        },
        {
          name: "name",
          selector: { text: {} }
        },
        {
          name: "preview_mode",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "auto", label: "Automatisch erkennen" },
                { value: "strip", label: "LED-Streifen (20 Segmente)" },
                { value: "bar", label: "Light Bar / Wandlicht" },
                { value: "floor_lamp", label: "Stehlampe (Hauptlicht + Sockel)" },
                { value: "bulb", label: "Lampe / Glühbirne" },
                { value: "none", label: "Keine Vorschau" }
              ]
            }
          }
        },
        {
          name: "show_brightness_bar",
          selector: { boolean: {} }
        },
        {
          name: "timer_entity",
          selector: { entity: { domain: "number" } }
        },
        {
          name: "favorites_helper",
          selector: { entity: { domain: "input_text" } }
        }
      ],
      computeLabel: (e) => ({
        entity: "Licht-Entity",
        name: "Anzeigename (optional)",
        preview_mode: "Vorschau-Typ im Pop-up",
        show_brightness_bar: "Helligkeitsleiste auf Kachel anzeigen",
        timer_entity: "Countdown-Timer Entity (optional, sonst automatisch)",
        favorites_helper: "Favoriten input_text Helfer (optional für Nicht-Admin-Tablets)"
      })[e.name] || e.name
    };
  }
  static getStubConfig(e) {
    return {
      type: "custom:tuya-light-control-card",
      entity: Object.keys(e?.states || {}).find((i) => i.startsWith("light.")) || "light.gaming_led_couch",
      preview_mode: "auto",
      show_brightness_bar: !0
    };
  }
  disconnectedCallback() {
    this._destroyPortal(), super.disconnectedCallback();
  }
  updated() {
    this._syncPortal();
  }
  _ensurePortal() {
    if (!this._portalEl) {
      const e = document.createElement("tuya-light-popup");
      e.addEventListener("popup-close", () => {
        this._popupOpen = !1, this._syncPortal();
      }), e.addEventListener("hass-more-info", (t) => {
        const i = t;
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: i.detail,
            bubbles: !0,
            composed: !0
          })
        );
      }), document.body.appendChild(e), this._portalEl = e;
    }
    return this._portalEl;
  }
  _syncPortal() {
    if (!this._popupOpen) {
      this._portalEl && (this._portalEl.open = !1);
      return;
    }
    const e = this._ensurePortal();
    e.hass = this.hass, e.config = this._config, e.open = !0;
  }
  _destroyPortal() {
    this._portalEl && (this._portalEl.remove(), this._portalEl = null);
  }
  _toggleLight(e) {
    e.stopPropagation(), !(!this.hass || !this._config) && this.hass.callService("light", "toggle", { entity_id: this._config.entity });
  }
  _openPopup() {
    this._popupOpen = !0, this._syncPortal();
  }
  render() {
    if (!this._config || !this.hass) return c``;
    const e = this.hass.states[this._config.entity];
    if (!e)
      return c`
        <ha-card>
          <div class="name">Entity nicht gefunden: ${this._config.entity}</div>
        </ha-card>
      `;
    const t = e.state === "on", i = this._config.name || String(e.attributes?.friendly_name || e.entity_id), s = String(e.attributes?.icon || "mdi:led-strip-variant"), r = P(e), n = dt(e), o = rt(e), a = ht(this.hass, this._config), l = a.countdownEntity && this.hass.states[a.countdownEntity] && Number(this.hass.states[a.countdownEntity].state) || 0, h = [];
    if (t)
      if (o?.mode === "dreamlight_scene" && o.active_scene_colors?.length)
        for (const [d, g] of o.active_scene_colors.slice(0, 4))
          h.push(A(d, g, 100));
      else if (o?.mode === "paint") {
        const d = et(e, 20);
        for (const g of [0, 6, 13, 19]) {
          const m = d[g];
          m && h.push(A(m[0], m[1], 100));
        }
      } else
        h.push(n);
    let p = "Aus";
    return t && (o?.mode === "music" || String(e.attributes?.effect || "").toLowerCase() === "music" ? p = "Musik-Modus" : o?.mode === "dreamlight_scene" && o.active_scene_id ? p = `Szene · ${r}%` : o?.mode === "paint" ? p = `Segment-Farben · ${r}%` : p = `An · ${r}%`, l > 0 && (p += ` · ⏱ ${Rt(l)}`)), c`
      <ha-card
        style=${t ? `border-color: ${n}88; box-shadow: 0 4px 20px ${n}2a;` : ""}
        @click=${this._openPopup}
      >
        <div class="row">
          <button
            class="icon-btn"
            style=${t ? `background: ${n}2e; border-color: ${n}88; color: ${n}; box-shadow: 0 0 14px ${n}44;` : ""}
            title=${t ? "Ausschalten" : "Einschalten"}
            @click=${this._toggleLight}
          >
            <ha-icon icon=${s}></ha-icon>
          </button>

          <div class="info">
            <div class="name">${i}</div>
            <div class="status">${p}</div>
          </div>

          ${h.length ? c`
                <div class="mini-dots">
                  ${h.map(
      (d) => c`<span class="mini-dot" style="background:${d}"></span>`
    )}
                </div>
              ` : ""}
        </div>

        ${this._config.show_brightness_bar !== !1 ? c`
              <div class="progress-track">
                <div
                  class="progress-fill"
                  style="width:${t ? r : 0}%; background:${h.length > 1 ? `linear-gradient(90deg, ${h.join(", ")})` : n};"
                ></div>
              </div>
            ` : ""}
      </ha-card>
    `;
  }
};
j.styles = N`
    :host {
      display: block;
    }

    ha-card {
      position: relative;
      overflow: hidden;
      cursor: pointer;
      border-radius: var(--ha-card-border-radius, 20px);
      background: var(--ha-card-background, rgba(255, 255, 255, 0.08));
      backdrop-filter: blur(18px) saturate(135%);
      -webkit-backdrop-filter: blur(18px) saturate(135%);
      border: 1.5px solid var(--ha-card-border-color, rgba(255, 255, 255, 0.14));
      padding: 12px 14px;
      transition: border-color 180ms ease, box-shadow 220ms ease, transform 100ms ease;
    }

    ha-card:active {
      transform: scale(0.985);
    }

    .row {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .icon-btn {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.08);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      cursor: pointer;
      transition: background 160ms ease, box-shadow 180ms ease, color 160ms ease;
    }

    .info {
      min-width: 0;
      flex: 1;
    }

    .name {
      font-size: 15px;
      font-weight: 600;
      color: var(--primary-text-color, #ffffff);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .status {
      font-size: 12px;
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.65));
      margin-top: 2px;
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mini-dots {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }

    .mini-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
    }

    .progress-track {
      height: 5px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.12);
      margin-top: 10px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      border-radius: 99px;
      transition: width 160ms ease, background 180ms ease;
    }
  `;
at([
  u({ attribute: !1 })
], j.prototype, "hass", 2);
at([
  f()
], j.prototype, "_config", 2);
at([
  f()
], j.prototype, "_popupOpen", 2);
j = at([
  B("tuya-light-control-card")
], j);
window.customCards = window.customCards || [];
window.customCards.some((e) => e.type === "tuya-light-control-card") || window.customCards.push({
  type: "tuya-light-control-card",
  name: "Tuya Light Control Card",
  description: "Smart-Life-artige Licht- und RGBIC-Streifensteuerung im Liquid-Glass-Stil (Segment-Pinsel, Farbkarte, Kombinationen, Dreamlight-Szenen & DIY-Editor).",
  preview: !0
});
console.info(
  "%c TUYA-LIGHT-CONTROL-CARD %c v0.1.0 ",
  "color: #ffffff; background: #1e88ff; font-weight: 700; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #1e88ff; background: #101624; font-weight: 700; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);
