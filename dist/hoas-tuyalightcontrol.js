/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const nt = globalThis, vt = nt.ShadowRoot && (nt.ShadyCSS === void 0 || nt.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, yt = Symbol(), Et = /* @__PURE__ */ new WeakMap();
let Rt = class {
  constructor(t, i, r) {
    if (this._$cssResult$ = !0, r !== yt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = i;
  }
  get styleSheet() {
    let t = this.o;
    const i = this.t;
    if (vt && t === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (t = Et.get(i)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), r && Et.set(i, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Qt = (e) => new Rt(typeof e == "string" ? e : e + "", void 0, yt), I = (e, ...t) => {
  const i = e.length === 1 ? e[0] : t.reduce((r, s, n) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + e[n + 1], e[0]);
  return new Rt(i, e, yt);
}, te = (e, t) => {
  if (vt) e.adoptedStyleSheets = t.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of t) {
    const r = document.createElement("style"), s = nt.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, e.appendChild(r);
  }
}, Ct = vt ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let i = "";
  for (const r of t.cssRules) i += r.cssText;
  return Qt(i);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ee, defineProperty: ie, getOwnPropertyDescriptor: se, getOwnPropertyNames: re, getOwnPropertySymbols: ne, getPrototypeOf: oe } = Object, dt = globalThis, Mt = dt.trustedTypes, ae = Mt ? Mt.emptyScript : "", le = dt.reactiveElementPolyfillSupport, Z = (e, t) => e, lt = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? ae : null;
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
} }, xt = (e, t) => !ee(e, t), At = { attribute: !0, type: String, converter: lt, reflect: !1, useDefault: !1, hasChanged: xt };
Symbol.metadata ??= Symbol("metadata"), dt.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let U = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, i = At) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(t, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(t, r, i);
      s !== void 0 && ie(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, i, r) {
    const { get: s, set: n } = se(this.prototype, t) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: s, set(o) {
      const l = s?.call(this);
      n?.call(this, o), this.requestUpdate(t, l, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? At;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Z("elementProperties"))) return;
    const t = oe(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Z("properties"))) {
      const i = this.properties, r = [...re(i), ...ne(i)];
      for (const s of r) this.createProperty(s, i[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const i = litPropertyMetadata.get(t);
      if (i !== void 0) for (const [r, s] of i) this.elementProperties.set(r, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, r] of this.elementProperties) {
      const s = this._$Eu(i, r);
      s !== void 0 && this._$Eh.set(s, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const i = [];
    if (Array.isArray(t)) {
      const r = new Set(t.flat(1 / 0).reverse());
      for (const s of r) i.unshift(Ct(s));
    } else t !== void 0 && i.push(Ct(t));
    return i;
  }
  static _$Eu(t, i) {
    const r = i.attribute;
    return r === !1 ? void 0 : typeof r == "string" ? r : typeof t == "string" ? t.toLowerCase() : void 0;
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
    for (const r of i.keys()) this.hasOwnProperty(r) && (t.set(r, this[r]), delete this[r]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return te(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, i, r) {
    this._$AK(t, r);
  }
  _$ET(t, i) {
    const r = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, r);
    if (s !== void 0 && r.reflect === !0) {
      const n = (r.converter?.toAttribute !== void 0 ? r.converter : lt).toAttribute(i, r.type);
      this._$Em = t, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(t, i) {
    const r = this.constructor, s = r._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const n = r.getPropertyOptions(s), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : lt;
      this._$Em = s;
      const l = o.fromAttribute(i, n.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, i, r, s = !1, n) {
    if (t !== void 0) {
      const o = this.constructor;
      if (s === !1 && (n = this[t]), r ??= o.getPropertyOptions(t), !((r.hasChanged ?? xt)(n, i) || r.useDefault && r.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(o._$Eu(t, r)))) return;
      this.C(t, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, i, { useDefault: r, reflect: s, wrapped: n }, o) {
    r && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, o ?? i ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || r || (i = void 0), this._$AL.set(t, i)), s === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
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
        for (const [s, n] of this._$Ep) this[s] = n;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [s, n] of r) {
        const { wrapped: o } = n, l = this[s];
        o !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, n, l);
      }
    }
    let t = !1;
    const i = this._$AL;
    try {
      t = this.shouldUpdate(i), t ? (this.willUpdate(i), this._$EO?.forEach((r) => r.hostUpdate?.()), this.update(i)) : this._$EM();
    } catch (r) {
      throw t = !1, this._$EM(), r;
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
U.elementStyles = [], U.shadowRootOptions = { mode: "open" }, U[Z("elementProperties")] = /* @__PURE__ */ new Map(), U[Z("finalized")] = /* @__PURE__ */ new Map(), le?.({ ReactiveElement: U }), (dt.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $t = globalThis, Pt = (e) => e, ct = $t.trustedTypes, Tt = ct ? ct.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, It = "$lit$", O = `lit$${Math.random().toFixed(9).slice(2)}$`, Ft = "?" + O, ce = `<${Ft}>`, L = document, Q = () => L.createComment(""), tt = (e) => e === null || typeof e != "object" && typeof e != "function", wt = Array.isArray, de = (e) => wt(e) || typeof e?.[Symbol.iterator] == "function", ft = `[ 	
\f\r]`, q = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Dt = /-->/g, Ht = />/g, N = RegExp(`>|${ft}(?:([^\\s"'>=/]+)(${ft}*=${ft}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ot = /'/g, Bt = /"/g, Ut = /^(?:script|style|textarea|title)$/i, jt = (e) => (t, ...i) => ({ _$litType$: e, strings: t, values: i }), h = jt(1), ot = jt(2), W = Symbol.for("lit-noChange"), $ = Symbol.for("lit-nothing"), Nt = /* @__PURE__ */ new WeakMap(), z = L.createTreeWalker(L, 129);
function Kt(e, t) {
  if (!wt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Tt !== void 0 ? Tt.createHTML(t) : t;
}
const he = (e, t) => {
  const i = e.length - 1, r = [];
  let s, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = q;
  for (let l = 0; l < i; l++) {
    const a = e[l];
    let p, d, c = -1, u = 0;
    for (; u < a.length && (o.lastIndex = u, d = o.exec(a), d !== null); ) u = o.lastIndex, o === q ? d[1] === "!--" ? o = Dt : d[1] !== void 0 ? o = Ht : d[2] !== void 0 ? (Ut.test(d[2]) && (s = RegExp("</" + d[2], "g")), o = N) : d[3] !== void 0 && (o = N) : o === N ? d[0] === ">" ? (o = s ?? q, c = -1) : d[1] === void 0 ? c = -2 : (c = o.lastIndex - d[2].length, p = d[1], o = d[3] === void 0 ? N : d[3] === '"' ? Bt : Ot) : o === Bt || o === Ot ? o = N : o === Dt || o === Ht ? o = q : (o = N, s = void 0);
    const f = o === N && e[l + 1].startsWith("/>") ? " " : "";
    n += o === q ? a + ce : c >= 0 ? (r.push(p), a.slice(0, c) + It + a.slice(c) + O + f) : a + O + (c === -2 ? l : f);
  }
  return [Kt(e, n + (e[i] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
};
class et {
  constructor({ strings: t, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const l = t.length - 1, a = this.parts, [p, d] = he(t, i);
    if (this.el = et.createElement(p, r), z.currentNode = this.el.content, i === 2 || i === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = z.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(It)) {
          const u = d[o++], f = s.getAttribute(c).split(O), m = /([.?@])?(.*)/.exec(u);
          a.push({ type: 1, index: n, name: m[2], strings: f, ctor: m[1] === "." ? ue : m[1] === "?" ? fe : m[1] === "@" ? ge : ht }), s.removeAttribute(c);
        } else c.startsWith(O) && (a.push({ type: 6, index: n }), s.removeAttribute(c));
        if (Ut.test(s.tagName)) {
          const c = s.textContent.split(O), u = c.length - 1;
          if (u > 0) {
            s.textContent = ct ? ct.emptyScript : "";
            for (let f = 0; f < u; f++) s.append(c[f], Q()), z.nextNode(), a.push({ type: 2, index: ++n });
            s.append(c[u], Q());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ft) a.push({ type: 2, index: n });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(O, c + 1)) !== -1; ) a.push({ type: 7, index: n }), c += O.length - 1;
      }
      n++;
    }
  }
  static createElement(t, i) {
    const r = L.createElement("template");
    return r.innerHTML = t, r;
  }
}
function Y(e, t, i = e, r) {
  if (t === W) return t;
  let s = r !== void 0 ? i._$Co?.[r] : i._$Cl;
  const n = tt(t) ? void 0 : t._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(e), s._$AT(e, i, r)), r !== void 0 ? (i._$Co ??= [])[r] = s : i._$Cl = s), s !== void 0 && (t = Y(e, s._$AS(e, t.values), s, r)), t;
}
class pe {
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
    const { el: { content: i }, parts: r } = this._$AD, s = (t?.creationScope ?? L).importNode(i, !0);
    z.currentNode = s;
    let n = z.nextNode(), o = 0, l = 0, a = r[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let p;
        a.type === 2 ? p = new st(n, n.nextSibling, this, t) : a.type === 1 ? p = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (p = new be(n, this, t)), this._$AV.push(p), a = r[++l];
      }
      o !== a?.index && (n = z.nextNode(), o++);
    }
    return z.currentNode = L, s;
  }
  p(t) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(t, r, i), i += r.strings.length - 2) : r._$AI(t[i])), i++;
  }
}
class st {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, i, r, s) {
    this.type = 2, this._$AH = $, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = s?.isConnected ?? !0;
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
    t = Y(this, t, i), tt(t) ? t === $ || t == null || t === "" ? (this._$AH !== $ && this._$AR(), this._$AH = $) : t !== this._$AH && t !== W && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : de(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== $ && tt(this._$AH) ? this._$AA.nextSibling.data = t : this.T(L.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: i, _$litType$: r } = t, s = typeof r == "number" ? this._$AC(t) : (r.el === void 0 && (r.el = et.createElement(Kt(r.h, r.h[0]), this.options)), r);
    if (this._$AH?._$AD === s) this._$AH.p(i);
    else {
      const n = new pe(s, this), o = n.u(this.options);
      n.p(i), this.T(o), this._$AH = n;
    }
  }
  _$AC(t) {
    let i = Nt.get(t.strings);
    return i === void 0 && Nt.set(t.strings, i = new et(t)), i;
  }
  k(t) {
    wt(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const n of t) s === i.length ? i.push(r = new st(this.O(Q()), this.O(Q()), this, this.options)) : r = i[s], r._$AI(n), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(t = this._$AA.nextSibling, i) {
    for (this._$AP?.(!1, !0, i); t !== this._$AB; ) {
      const r = Pt(t).nextSibling;
      Pt(t).remove(), t = r;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class ht {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, i, r, s, n) {
    this.type = 1, this._$AH = $, this._$AN = void 0, this.element = t, this.name = i, this._$AM = s, this.options = n, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = $;
  }
  _$AI(t, i = this, r, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = Y(this, t, i, 0), o = !tt(t) || t !== this._$AH && t !== W, o && (this._$AH = t);
    else {
      const l = t;
      let a, p;
      for (t = n[0], a = 0; a < n.length - 1; a++) p = Y(this, l[r + a], i, a), p === W && (p = this._$AH[a]), o ||= !tt(p) || p !== this._$AH[a], p === $ ? t = $ : t !== $ && (t += (p ?? "") + n[a + 1]), this._$AH[a] = p;
    }
    o && !s && this.j(t);
  }
  j(t) {
    t === $ ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class ue extends ht {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === $ ? void 0 : t;
  }
}
class fe extends ht {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== $);
  }
}
class ge extends ht {
  constructor(t, i, r, s, n) {
    super(t, i, r, s, n), this.type = 5;
  }
  _$AI(t, i = this) {
    if ((t = Y(this, t, i, 0) ?? $) === W) return;
    const r = this._$AH, s = t === $ && r !== $ || t.capture !== r.capture || t.once !== r.once || t.passive !== r.passive, n = t !== $ && (r === $ || s);
    s && this.element.removeEventListener(this.name, this, r), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class be {
  constructor(t, i, r) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Y(this, t);
  }
}
const me = $t.litHtmlPolyfillSupport;
me?.(et, st), ($t.litHtmlVersions ??= []).push("3.3.3");
const _e = (e, t, i) => {
  const r = i?.renderBefore ?? t;
  let s = r._$litPart$;
  if (s === void 0) {
    const n = i?.renderBefore ?? null;
    r._$litPart$ = s = new st(t.insertBefore(Q(), n), n, void 0, i ?? {});
  }
  return s._$AI(e), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const St = globalThis;
class C extends U {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = _e(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return W;
  }
}
C._$litElement$ = !0, C.finalized = !0, St.litElementHydrateSupport?.({ LitElement: C });
const ve = St.litElementPolyfillSupport;
ve?.({ LitElement: C });
(St.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const F = (e) => (t, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ye = { attribute: !0, type: String, converter: lt, reflect: !1, hasChanged: xt }, xe = (e = ye, t, i) => {
  const { kind: r, metadata: s } = i;
  let n = globalThis.litPropertyMetadata.get(s);
  if (n === void 0 && globalThis.litPropertyMetadata.set(s, n = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), n.set(i.name, e), r === "accessor") {
    const { name: o } = i;
    return { set(l) {
      const a = t.get.call(this);
      t.set.call(this, l), this.requestUpdate(o, a, e, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, e, l), l;
    } };
  }
  if (r === "setter") {
    const { name: o } = i;
    return function(l) {
      const a = this[o];
      t.call(this, l), this.requestUpdate(o, a, e, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function g(e) {
  return (t, i) => typeof i == "object" ? xe(e, t, i) : ((r, s, n) => {
    const o = s.hasOwnProperty(n);
    return s.constructor.createProperty(n, r), o ? Object.getOwnPropertyDescriptor(s, n) : void 0;
  })(e, t, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function b(e) {
  return g({ ...e, state: !0, attribute: !1 });
}
function Wt(e, t, i = 100) {
  const r = (e % 360 + 360) % 360 / 60, s = Math.max(0, Math.min(100, t)) / 100, n = Math.max(0, Math.min(100, i)) / 100, o = n * s, l = o * (1 - Math.abs(r % 2 - 1)), a = n - o;
  let p = 0, d = 0, c = 0;
  return r < 1 ? [p, d, c] = [o, l, 0] : r < 2 ? [p, d, c] = [l, o, 0] : r < 3 ? [p, d, c] = [0, o, l] : r < 4 ? [p, d, c] = [0, l, o] : r < 5 ? [p, d, c] = [l, 0, o] : [p, d, c] = [o, 0, l], [
    Math.round((p + a) * 255),
    Math.round((d + a) * 255),
    Math.round((c + a) * 255)
  ];
}
function Yt(e, t, i) {
  const r = Math.max(0, Math.min(255, e)) / 255, s = Math.max(0, Math.min(255, t)) / 255, n = Math.max(0, Math.min(255, i)) / 255, o = Math.max(r, s, n), l = Math.min(r, s, n), a = o - l;
  let p = 0;
  a !== 0 && (o === r ? p = 60 * ((s - n) / a % 6) : o === s ? p = 60 * ((n - r) / a + 2) : p = 60 * ((r - s) / a + 4)), p < 0 && (p += 360);
  const d = o === 0 ? 0 : a / o * 100;
  return [Math.round(p) % 360, Math.round(d)];
}
function M(e, t, i = 100, r) {
  const [s, n, o] = Wt(e, t, i);
  return r !== void 0 ? `rgba(${s}, ${n}, ${o}, ${r.toFixed(3)})` : `rgb(${s}, ${n}, ${o})`;
}
function j(e, t) {
  const i = Math.max(0, Math.min(1, t)), r = e.match(
    /rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/i
  );
  if (r)
    return `rgba(${Math.round(Number(r[1]))}, ${Math.round(Number(r[2]))}, ${Math.round(Number(r[3]))}, ${i.toFixed(3)})`;
  const s = e.trim().match(/^#([0-9a-f]{6})$/i);
  if (s) {
    const n = s[1], o = parseInt(n.slice(0, 2), 16), l = parseInt(n.slice(2, 4), 16), a = parseInt(n.slice(4, 6), 16);
    return `rgba(${o}, ${l}, ${a}, ${i.toFixed(3)})`;
  }
  return e;
}
function Gt(e) {
  const t = Math.max(1e3, Math.min(4e4, e)) / 100;
  let i, r, s;
  return t <= 66 ? (i = 255, r = Math.max(0, Math.min(255, 99.4708 * Math.log(t) - 161.1196)), s = t <= 19 ? 0 : Math.max(0, Math.min(255, 138.5177 * Math.log(t - 10) - 305.0448))) : (i = Math.max(0, Math.min(255, 329.6987 * Math.pow(t - 60, -0.1332))), r = Math.max(0, Math.min(255, 288.1222 * Math.pow(t - 60, -0.0755))), s = 255), `rgb(${Math.round(i)}, ${Math.round(r)}, ${Math.round(s)})`;
}
const $e = [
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
], we = [20, 40, 62, 82, 100], Se = we.map(
  (e) => $e.map((t) => [t, e])
), ke = [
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
], Ee = [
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
], Ce = [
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
], Me = [
  { id: "rock", label: "Rock", icon: "mdi:guitar-electric" },
  { id: "jazz", label: "Jazz", icon: "mdi:saxophone" },
  { id: "classic", label: "Klassik", icon: "mdi:violin" },
  { id: "rolling", label: "Rolling", icon: "mdi:waveform" },
  { id: "energy", label: "Energie", icon: "mdi:lightning-bolt" },
  { id: "spectrum", label: "Spektrum", icon: "mdi:equalizer" }
];
function Ae(e, t = 20) {
  if (!e || e.length === 0)
    return Array.from({ length: t }, () => "rgb(120, 140, 255)");
  if (e.length === 1) {
    const s = M(e[0][0], e[0][1], 100);
    return Array.from({ length: t }, () => s);
  }
  const i = e.map(([s, n]) => Wt(s, n, 100)), r = [];
  for (let s = 0; s < t; s++) {
    const n = t === 1 ? 0 : s / (t - 1) * (i.length - 1), o = Math.floor(n), l = Math.min(i.length - 1, o + 1), a = n - o, p = Math.round(i[o][0] + (i[l][0] - i[o][0]) * a), d = Math.round(i[o][1] + (i[l][1] - i[o][1]) * a), c = Math.round(i[o][2] + (i[l][2] - i[o][2]) * a);
    r.push(`rgb(${p}, ${d}, ${c})`);
  }
  return r;
}
function Pe(e, t, i = 20) {
  if (!e.length)
    return Array.from({ length: i }, () => [0, 0, t]);
  const r = Math.max(1, Math.min(100, Math.round(t)));
  return Array.from({ length: i }, (s, n) => {
    const o = Math.min(e.length - 1, Math.floor(n * e.length / i)), [l, a] = e[o];
    return [Math.round(l) % 360, Math.round(a), r];
  });
}
function Te(e) {
  if (!e.length) return "rgb(120,120,120)";
  const t = 360 / e.length;
  return `conic-gradient(from -90deg, ${e.map(([r, s], n) => {
    const o = M(r, s, 100), l = (n * t).toFixed(1), a = ((n + 1) * t).toFixed(1);
    return `${o} ${l}deg ${a}deg`;
  }).join(", ")})`;
}
function B(e, t, i = /* @__PURE__ */ new Set()) {
  if (!e?.states || !t || i.has(t)) return [];
  i.add(t);
  const s = e.states[t]?.attributes?.entity_id;
  if (!Array.isArray(s) || s.length === 0) return [];
  const n = [];
  for (const o of s) {
    if (typeof o != "string" || !o.startsWith("light.")) continue;
    const l = B(e, o, i);
    if (l.length > 0)
      for (const a of l)
        n.includes(a) || n.push(a);
    else n.includes(o) || n.push(o);
  }
  return n;
}
function De(e, t) {
  if (!t) return [];
  const i = B(e, t);
  return i.length > 0 ? i : [t];
}
function it(e) {
  const t = e?.attributes?.rgbic_capabilities;
  return !t || typeof t != "object" ? null : t;
}
function A(e, t) {
  if (!e?.states || !t) return null;
  const i = it(e.states[t]);
  if (i) return i;
  const r = B(e, t);
  if (!r.length) return null;
  const s = r.map((a) => it(e.states[a])).filter((a) => a !== null);
  if (!s.length) return null;
  const n = s.filter((a) => a.paint_dp && (a.segment_count ?? 20) > 1), o = s.filter((a) => a.scene_dp), l = s.filter((a) => a.music_dp);
  return {
    paint_dp: n.length > 0 ? n[0].paint_dp : null,
    scene_dp: o.length > 0 ? o[0].scene_dp : null,
    music_dp: l.length > 0 ? l[0].music_dp : null,
    segment_count: n.length > 0 ? Math.min(...n.map((a) => a.segment_count ?? 20)) : s[0].segment_count ?? 20,
    pixel_count: s.find((a) => a.pixel_count != null)?.pixel_count ?? null,
    color_order: s.find((a) => a.color_order != null)?.color_order ?? null,
    paint_version: n[0]?.paint_version ?? s[0].paint_version ?? 0
  };
}
function Vt(e) {
  return !e || e.state === "unavailable" || e.state === "unknown";
}
function gt(e, t, i = "any") {
  if (!e?.states || !t) return [];
  const s = De(e, t).filter((n) => {
    const o = it(e.states[n]);
    return o ? i === "paint" ? !!(o.paint_dp && (o.segment_count ?? 20) > 1) : i === "scene" ? !!o.scene_dp : i === "music" ? !!o.music_dp : !!(o.paint_dp || o.scene_dp || o.music_dp) : !1;
  });
  if (s.length > 1) {
    const n = s.filter((o) => !Vt(e.states[o]));
    if (n.length > 0) return n;
  }
  return s;
}
function bt(e) {
  const t = e?.attributes?.rgbic_state;
  return !t || typeof t != "object" ? null : t;
}
function J(e, t) {
  if (!e?.states || !t) return null;
  const i = bt(e.states[t]);
  if (i) return i;
  const r = B(e, t);
  if (!r.length) return null;
  for (const s of r) {
    const n = e.states[s];
    if (n?.state === "on") {
      const o = bt(n);
      if (o) return o;
    }
  }
  for (const s of r) {
    const n = bt(e.states[s]);
    if (n) return n;
  }
  return null;
}
function rt(e, t) {
  const i = t && e && "states" in e ? A(e, t) : it(e);
  return !!(i?.paint_dp && (i.segment_count ?? 20) > 1);
}
function He(e, t) {
  return !!(t && e && "states" in e ? A(e, t) : it(e))?.scene_dp;
}
function mt(e) {
  return (e?.attributes?.supported_color_modes || []).some((i) => i === "hs" || i === "rgb" || i === "rgbw" || i === "rgbww" || i === "xy");
}
function qt(e) {
  return (e?.attributes?.supported_color_modes || []).includes("color_temp");
}
function Oe(e) {
  return (e?.attributes?.supported_color_modes || []).includes("white");
}
function Be(e, t) {
  return !e?.states || !t ? !1 : A(e, t)?.music_dp ? !0 : (e.states[t]?.attributes?.effect_list || []).some((s) => s.toLowerCase() === "music");
}
function Ne(e) {
  return (e?.attributes?.effect_list || []).filter((i) => i.toLowerCase() !== "off" && i.toLowerCase() !== "music");
}
function zt(e, t, i) {
  const r = Math.max(1, Math.min(100, Math.round(t))), s = Math.max(1, Math.min(255, Math.round(r / 100 * 255)));
  if (qt(e)) {
    const n = { brightness: s };
    return i !== void 0 ? n.color_temp_kelvin = Math.round(i) : e?.attributes?.color_temp_kelvin && (n.color_temp_kelvin = Math.round(e.attributes.color_temp_kelvin)), n;
  }
  return Oe(e) ? { white: s } : mt(e) ? { hs_color: [0, 0], brightness: s } : { brightness: s };
}
function D(e) {
  if (!e || e.state !== "on") return 0;
  const t = e.attributes?.brightness;
  return typeof t == "number" ? Math.max(1, Math.min(100, Math.round(t / 255 * 100))) : 100;
}
function K(e) {
  const t = e?.attributes?.hs_color;
  if (Array.isArray(t) && t.length >= 2)
    return [Math.round(Number(t[0])) % 360, Math.round(Number(t[1]))];
  const i = e?.attributes?.rgb_color;
  return Array.isArray(i) && i.length >= 3 ? Yt(Number(i[0]), Number(i[1]), Number(i[2])) : [225, 80];
}
function at(e) {
  if (!e || e.state !== "on")
    return "rgba(180, 195, 220, 0.35)";
  const t = e.attributes?.color_mode;
  if (t === "color_temp" && e.attributes?.color_temp_kelvin)
    return Gt(Number(e.attributes.color_temp_kelvin));
  if (t === "white")
    return "rgb(255, 246, 232)";
  const i = e.attributes?.rgb_color;
  if (Array.isArray(i) && i.length >= 3)
    return `rgb(${i[0]}, ${i[1]}, ${i[2]})`;
  const r = e.attributes?.hs_color;
  return Array.isArray(r) && r.length >= 2 ? M(Number(r[0]), Number(r[1]), 100) : "rgb(255, 244, 224)";
}
function X(e, t, i = 20) {
  const r = t ? e?.states?.[t] : void 0;
  if (!(r?.state === "on"))
    return Array.from({ length: i }, () => null);
  const n = J(e, t);
  if (n?.mode === "paint" && Array.isArray(n.segments) && n.segments.length > 0)
    return Array.from({ length: i }, (d, c) => {
      const u = n.segments[c % n.segments.length];
      return u ? [u[0], u[1], u[2]] : null;
    });
  if (n?.mode === "dreamlight_scene" && Array.isArray(n.active_scene_colors) && n.active_scene_colors.length > 0) {
    const d = n.active_scene_colors, c = D(r) || 100;
    return Array.from({ length: i }, (u, f) => {
      const m = Math.min(d.length - 1, Math.floor(f * d.length / i));
      return [d[m][0], d[m][1], c];
    });
  }
  const o = r?.attributes?.color_mode, l = D(r) || 100;
  if (o === "white")
    return Array.from({ length: i }, () => [36, 12, l]);
  const [a, p] = K(r);
  return Array.from({ length: i }, () => [a, p, l]);
}
function ze(e, t, i, r) {
  if (e.preview_mode && e.preview_mode !== "auto")
    return e.preview_mode;
  const s = i ? t?.states?.[i] : void 0;
  if (r.auxLightEntity) return "floor_lamp";
  const n = A(t, i), o = `${s?.entity_id || ""} ${s?.attributes?.friendly_name || ""}`.toLowerCase(), l = String(s?.attributes?.icon || "").toLowerCase();
  return o.includes("bar") || o.includes("wandlicht") ? "bar" : (n?.segment_count ?? 0) > 1 || l.includes("led-strip") || o.includes("strip") || o.includes("led") ? "strip" : "bulb";
}
function _t(e, t, i) {
  const r = i || t.entity, s = {
    deviceId: null,
    areaName: null,
    countdownEntity: t.timer_entity || null,
    countdownEntities: t.timer_entity ? [t.timer_entity] : [],
    pixelCountEntity: null,
    colorOrderEntity: null,
    doNotDisturbEntity: null,
    powerMemoryEntity: null,
    auxLightEntity: t.aux_entity || null
  };
  if (!e || !r) return s;
  const n = e.entities || {}, o = B(e, r);
  if (o.length > 0) {
    const d = n[r], c = /* @__PURE__ */ new Set();
    d?.area_id && c.add(d.area_id);
    const u = /* @__PURE__ */ new Set();
    for (const f of o) {
      const m = n[f];
      m?.device_id && u.add(m.device_id);
      const S = m?.area_id || (m?.device_id ? e.devices?.[m.device_id]?.area_id : null);
      S && c.add(S);
    }
    if (c.size === 1) {
      const f = Array.from(c)[0];
      e.areas?.[f] && (s.areaName = e.areas[f].name);
    }
    for (const [f, m] of Object.entries(n)) {
      if (!m.device_id || !u.has(m.device_id)) continue;
      const S = (m.translation_key || "").toLowerCase();
      f.startsWith("number.") && (S.includes("countdown") || f.includes("countdown_timer")) && (s.countdownEntities.includes(f) || s.countdownEntities.push(f));
    }
    return !s.countdownEntity && s.countdownEntities.length > 0 && (s.countdownEntity = s.countdownEntities[0]), s;
  }
  const l = n[r], a = l?.device_id || null;
  s.deviceId = a;
  const p = l?.area_id || (a ? e.devices?.[a]?.area_id : null) || null;
  if (p && e.areas?.[p] && (s.areaName = e.areas[p].name), a)
    for (const [d, c] of Object.entries(n)) {
      if (c.device_id !== a || d === r) continue;
      const u = (c.translation_key || "").toLowerCase();
      d.startsWith("number.") && (u.includes("countdown") || d.includes("countdown_timer")) ? (s.countdownEntity || (s.countdownEntity = d), s.countdownEntities.includes(d) || s.countdownEntities.push(d)) : !s.pixelCountEntity && d.startsWith("number.") && (u === "pixel_count" || d.includes("pixel_count") || d.includes("pixelanzahl")) ? s.pixelCountEntity = d : !s.colorOrderEntity && d.startsWith("select.") && (u === "color_order" || d.includes("color_order") || d.includes("farbreihenfolge")) ? s.colorOrderEntity = d : !s.powerMemoryEntity && d.startsWith("select.") && (u === "power_memory" || d.includes("power_memory") || d.includes("einschaltverhalten")) ? s.powerMemoryEntity = d : !s.doNotDisturbEntity && d.startsWith("switch.") && (u === "do_not_disturb" || d.includes("do_not_disturb") || d.includes("nicht_storen")) ? s.doNotDisturbEntity = d : !s.auxLightEntity && d.startsWith("light.") && (u === "aux_light" || d.includes("sockel")) && (s.auxLightEntity = d);
    }
  return s;
}
function Le(e, t) {
  if (!e?.states || !t) return [];
  const i = /* @__PURE__ */ new Set([t, ...B(e, t)]), r = [];
  for (const [s, n] of Object.entries(e.states)) {
    if (!s.startsWith("scene.")) continue;
    const o = Array.isArray(n.attributes?.entity_id) ? n.attributes.entity_id : [];
    o.some((l) => i.has(l)) && r.push({
      entity_id: s,
      name: String(n.attributes?.friendly_name || s.replace(/^scene\./, "")),
      icon: String(n.attributes?.icon || "mdi:palette"),
      entityCount: o.length
    });
  }
  return r.sort((s, n) => s.name.localeCompare(n.name, "de")), r;
}
function Re(e) {
  return Array.isArray(e.hs_color) && e.hs_color.length >= 2 ? [Math.round(e.hs_color[0]) % 360, Math.round(e.hs_color[1])] : Array.isArray(e.rgb_color) && e.rgb_color.length >= 3 ? Yt(e.rgb_color[0], e.rgb_color[1], e.rgb_color[2]) : null;
}
async function Ie(e, t, i) {
  if (i && e.states[i])
    try {
      const r = JSON.parse(e.states[i].state);
      if (Array.isArray(r))
        return r.filter((s) => Array.isArray(s) && s.length >= 2).map((s) => [Math.round(Number(s[0])) % 360, Math.round(Number(s[1]))]);
    } catch {
    }
  try {
    const s = (await e.callWS({
      type: "config/entity_registry/get",
      entity_id: t
    }))?.options?.light?.favorite_colors || [], n = [];
    for (const o of s) {
      const l = Re(o);
      l && n.push(l);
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
async function Lt(e, t, i, r) {
  if (r && e.states[r]) {
    const s = JSON.stringify(i).slice(0, 255);
    return await e.callService("input_text", "set_value", {
      entity_id: r,
      value: s
    }), !0;
  }
  try {
    return await e.callWS({
      type: "config/entity_registry/update",
      entity_id: t,
      options_domain: "light",
      options: {
        favorite_colors: i.map(([s, n]) => ({ hs_color: [s, n] }))
      }
    }), !0;
  } catch {
    return !1;
  }
}
function Xt(e) {
  const t = Math.max(0, Math.round(e));
  if (t === 0) return "Aus";
  const i = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), s = t % 60;
  return i > 0 && r > 0 ? `${i} Std ${r} Min` : i > 0 ? `${i} Std` : r > 0 ? `${r} Min` : `${s} Sek`;
}
var Fe = Object.defineProperty, Ue = Object.getOwnPropertyDescriptor, k = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Ue(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Fe(t, i, s), s;
};
let w = class extends C {
  constructor() {
    super(...arguments), this.activeTab = "colour", this.supportsColor = !0, this.supportsColorTemp = !1, this.supportsCombinations = !1, this.hsColor = [225, 85], this.brightnessPct = 100, this.kelvin = 3500, this.minKelvin = 2700, this.maxKelvin = 6500, this.favorites = [], this.activeCombinationId = null, this._dragHs = null, this._dragBright = null, this._dragKelvin = null, this._editFavorites = !1, this._lastThrottleTs = 0;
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
    const r = e.currentTarget.getBoundingClientRect(), s = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))), n = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height))), o = Math.round(s * 360) % 360, l = Math.round(n * 100);
    this._dragHs = [o, l], this._shouldEmitThrottled(t) && this.dispatchEvent(
      new CustomEvent("hs-change", {
        detail: { hs: [o, l], commit: t },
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
    const s = e.currentTarget.getBoundingClientRect(), n = Math.max(0, Math.min(1, (e.clientX - s.left) / Math.max(1, s.width))), o = Math.max(1, Math.min(100, Math.round(n * 100)));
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
    const r = e.currentTarget.getBoundingClientRect(), s = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))), n = Math.round(this.minKelvin + s * (this.maxKelvin - this.minKelvin));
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
  _removeFavorite(e) {
    this.dispatchEvent(
      new CustomEvent("favorite-remove", {
        detail: { index: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _renderBrightnessBar(e, t) {
    const i = this._dragBright ?? Math.max(1, this.brightnessPct || 100);
    return h`
      <div
        class="bright-bar ${e ? "standalone" : ""}"
        @pointerdown=${(r) => this._onBrightDown(r, t)}
        @pointermove=${(r) => this._onBrightMove(r, t)}
        @pointerup=${(r) => this._onBrightUp(r, t)}
        @pointercancel=${(r) => this._onBrightUp(r, t)}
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
    const [e, t] = this._dragHs ?? this.hsColor, i = e % 360 / 360 * 100, r = Math.max(0, Math.min(100, t));
    return h`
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
            style="left:${i}%; top:${r}%; background:${M(e, t, 100)};"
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
    return h`
      ${this.supportsColorTemp ? h`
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
                  style="left:${t * 100}%; background:${Gt(e)};"
                ></div>
              </div>
            </div>
          ` : ""}
      ${this._renderBrightnessBar(!0, !0)}
    `;
  }
  _renderColorCardTab() {
    const [e, t] = this._dragHs ?? this.hsColor, i = (r, s) => Math.min(Math.abs(r - e), 360 - Math.abs(r - e)) <= 14 && Math.abs(s - t) <= 12;
    return h`
      <div class="picker-card">
        <div class="color-grid">
          ${Se.map(
      (r) => r.map(
        ([s, n]) => h`
                <button
                  class="color-cell ${i(s, n) ? "selected" : ""}"
                  style="background:${M(s, n, 100)}"
                  title="H ${s}° · S ${n}%"
                  @click=${() => this._pickColorCard([s, n])}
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
      ([r, s], n) => h`
            <button
              class="fav-dot ${this._editFavorites ? "removing" : ""}"
              style="background:${M(r, s, 100)}"
              title=${this._editFavorites ? "Favorit entfernen" : `Favorit H ${r}° S ${s}%`}
              @click=${() => this._editFavorites ? this._removeFavorite(n) : this._pickColorCard([r, s])}
              @contextmenu=${(o) => {
        o.preventDefault(), this._removeFavorite(n);
      }}
            >
              ${this._editFavorites ? h`<span class="fav-x">✕</span>` : ""}
            </button>
          `
    )}
        <button class="fav-add" title="Aktuelle Farbe als Favorit speichern" @click=${this._addCurrentFavorite}>
          +
        </button>
        ${this.favorites.length > 0 ? h`
              <button
                class="fav-edit ${this._editFavorites ? "active" : ""}"
                title=${this._editFavorites ? "Fertig" : "Favoriten löschen"}
                @click=${() => this._editFavorites = !this._editFavorites}
              >
                <ha-icon
                  icon=${this._editFavorites ? "mdi:check" : "mdi:trash-can-outline"}
                  style="--mdc-icon-size:16px"
                ></ha-icon>
              </button>
            ` : ""}
      </div>
    `;
  }
  _renderCombinationTab() {
    return h`
      <div class="combo-grid">
        ${ke.map(
      (e) => h`
            <button
              class="combo-btn ${this.activeCombinationId === e.id ? "active" : ""}"
              style="background:${Te(e.colors)}"
              title=${e.name}
              @click=${() => this._pickCombination(e)}
            ></button>
          `
    )}
      </div>
      <div class="combo-bright-wrap">
        ${this._renderBrightnessBar(!1, !1)}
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
    return h`
      <div class="tabs-bar">
        ${e.filter((t) => t.visible).map(
      (t) => h`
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
w.styles = I`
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
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 13%, transparent);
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
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 26%, transparent);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 110ms ease, border-color 110ms ease;
    }

    .fav-dot:hover {
      transform: scale(1.08);
      border-color: var(--primary-text-color, #ffffff);
    }

    .fav-dot.removing {
      border-color: #ff6b6b;
    }

    .fav-dot .fav-x {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.45);
      color: #ffffff;
      font-size: 13px;
      font-weight: 700;
    }

    .fav-add {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1.5px dashed color-mix(in srgb, var(--primary-text-color, #ffffff) 38%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      color: var(--primary-text-color, #ffffff);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      flex-shrink: 0;
    }

    .fav-edit {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 18%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 6%, transparent);
      color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }

    .fav-edit.active {
      background: rgba(255, 90, 90, 0.22);
      border-color: #ff6b6b;
      color: #ff8a8a;
    }

    .combo-bright-wrap {
      margin-top: 10px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 12%, transparent);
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
k([
  g({ type: String })
], w.prototype, "activeTab", 2);
k([
  g({ type: Boolean })
], w.prototype, "supportsColor", 2);
k([
  g({ type: Boolean })
], w.prototype, "supportsColorTemp", 2);
k([
  g({ type: Boolean })
], w.prototype, "supportsCombinations", 2);
k([
  g({ type: Array })
], w.prototype, "hsColor", 2);
k([
  g({ type: Number })
], w.prototype, "brightnessPct", 2);
k([
  g({ type: Number })
], w.prototype, "kelvin", 2);
k([
  g({ type: Number })
], w.prototype, "minKelvin", 2);
k([
  g({ type: Number })
], w.prototype, "maxKelvin", 2);
k([
  g({ type: Array })
], w.prototype, "favorites", 2);
k([
  g({ type: String })
], w.prototype, "activeCombinationId", 2);
k([
  b()
], w.prototype, "_dragHs", 2);
k([
  b()
], w.prototype, "_dragBright", 2);
k([
  b()
], w.prototype, "_dragKelvin", 2);
k([
  b()
], w.prototype, "_editFavorites", 2);
w = k([
  F("tuya-light-tabs")
], w);
var je = Object.defineProperty, Ke = Object.getOwnPropertyDescriptor, H = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Ke(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && je(t, i, s), s;
};
const We = {
  initial: "Standard (Werkseinstellung)",
  memory: "Letzter Zustand (Memory)",
  custom: "Benutzerdefiniert"
}, Ye = [
  { label: "Aus", seconds: 0 },
  { label: "15 Min", seconds: 900 },
  { label: "30 Min", seconds: 1800 },
  { label: "1 Std", seconds: 3600 },
  { label: "2 Std", seconds: 7200 }
];
let R = class extends C {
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
    return h`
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

        ${this.supportsAdvancedMusic ? h`
              <div class="mode-grid">
                ${Me.map(
      (e) => h`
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
R.styles = I`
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
H([
  g({ type: Boolean })
], R.prototype, "active", 2);
H([
  g({ type: Boolean })
], R.prototype, "supportsAdvancedMusic", 2);
H([
  b()
], R.prototype, "_mode", 2);
H([
  b()
], R.prototype, "_sensitivity", 2);
R = H([
  F("tuya-music-panel")
], R);
let G = class extends C {
  _setCountdown(e) {
    const t = this.related?.countdownEntities?.length ? this.related.countdownEntities : this.related?.countdownEntity ? [this.related.countdownEntity] : [];
    !this.hass || !t.length || Promise.all(
      t.map(
        (i) => this.hass.callService("number", "set_value", { entity_id: i, value: e })
      )
    );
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
  _setPowerMemory(e) {
    const t = this.related?.powerMemoryEntity;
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
    const e = this.related?.countdownEntity ? this.hass?.states?.[this.related.countdownEntity] : void 0, t = e && Number(e.state) || 0, i = this.related?.pixelCountEntity ? this.hass?.states?.[this.related.pixelCountEntity] : void 0, r = this.related?.colorOrderEntity ? this.hass?.states?.[this.related.colorOrderEntity] : void 0, s = this.related?.doNotDisturbEntity ? this.hass?.states?.[this.related.doNotDisturbEntity] : void 0, n = this.related?.powerMemoryEntity ? this.hass?.states?.[this.related.powerMemoryEntity] : void 0;
    return h`
      <div class="stack">
        ${e ? h`
              <div class="block">
                <div class="block-head">
                  <span>
                    Countdown-Timer${(this.related?.countdownEntities?.length ?? 0) > 1 ? ` (${this.related.countdownEntities.length} synchron)` : ""}
                  </span>
                  <span class="pill-value">${Xt(t)}</span>
                </div>
                <div class="preset-row">
                  ${Ye.map(
      (o) => h`
                      <button
                        class="preset-btn ${Math.abs(t - o.seconds) <= 5 && (o.seconds > 0 || t === 0) ? "active" : ""}"
                        @click=${() => this._setCountdown(o.seconds)}
                      >
                        ${o.label}
                      </button>
                    `
    )}
                </div>
              </div>
            ` : ""}

        ${i || r || s || n ? h`
              <div class="block">
                <div class="block-head"><span>Streifen- &amp; Geräteparameter</span></div>
                ${i ? h`
                      <div class="row-item">
                        <span>LED-Pixelanzahl</span>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          .value=${String(Math.round(Number(i.state) || 0))}
                          @change=${(o) => this._setPixelCount(Number(o.target.value))}
                        />
                      </div>
                    ` : ""}
                ${r ? h`
                      <div class="row-item">
                        <span>Farbreihenfolge</span>
                        <select
                          .value=${r.state}
                          @change=${(o) => this._setColorOrder(o.target.value)}
                        >
                          ${(r.attributes?.options || []).map(
      (o) => h`<option value=${o}>${o}</option>`
    )}
                        </select>
                      </div>
                    ` : ""}
                ${n ? h`
                      <div class="row-item">
                        <span>Einschaltverhalten</span>
                        <select
                          .value=${n.state}
                          @change=${(o) => this._setPowerMemory(o.target.value)}
                        >
                          ${(n.attributes?.options || []).map(
      (o) => h`<option value=${o}>${We[o] || o}</option>`
    )}
                        </select>
                      </div>
                    ` : ""}
                ${s ? h`
                      <div class="row-item">
                        <span>Nicht stören (Power-Memory)</span>
                        <button
                          class="switch-pill ${s.state === "on" ? "on" : ""}"
                          @click=${this._toggleDnd}
                        >
                          ${s.state === "on" ? "Ein" : "Aus"}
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
G.styles = I`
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
H([
  g({ attribute: !1 })
], G.prototype, "hass", 2);
H([
  g({ attribute: !1 })
], G.prototype, "stateObj", 2);
H([
  g({ attribute: !1 })
], G.prototype, "related", 2);
G = H([
  F("tuya-more-panel")
], G);
var Ge = Object.defineProperty, Ve = Object.getOwnPropertyDescriptor, v = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Ve(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Ge(t, i, s), s;
};
let _ = class extends C {
  constructor() {
    super(...arguments), this.presets = [], this.diyScenes = [], this.haScenes = [], this.deviceEffects = [], this.activeSceneId = null, this.activeEffect = null, this.supportsDreamlight = !1, this.supportsPaint = !1, this.currentSegments = [], this.currentGradient = !1, this._category = "scenery", this._editorOpen = !1, this._editMode = "dreamlight", this._editName = "Meine Szene", this._editAnimation = "flowing", this._editSpeed = 75, this._editBrightness = 100, this._editSegmented = !0, this._editReverse = !1, this._editColors = [
      [195, 95],
      [265, 92],
      [320, 90]
    ], this._editingColorIdx = 0;
  }
  _renderWavePreview(e) {
    const t = Ae(e, 20);
    return h`
      <svg class="wave-svg" viewBox="0 0 300 26" aria-hidden="true">
        ${t.map((i, r) => {
      const s = 8 + r * 14.9, n = 13 + Math.sin(r / 19 * Math.PI * 2.15) * 4.2;
      return ot`
            <circle cx=${s} cy=${n} r="4.3" fill=${i} />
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
    const e = this._editColors[this._editingColorIdx] ?? [195, 95], t = this.currentSegments.filter((i) => Array.isArray(i)).map(([i, r]) => [i, r]);
    return h`
      <div class="editor-box">
        <div class="editor-title">
          <span>Neue DIY-Szene</span>
          <button class="btn secondary" @click=${() => this._editorOpen = !1}>Abbrechen</button>
        </div>

        ${this.supportsPaint ? h`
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

        ${this._editMode === "dreamlight" ? h`
              <div class="field">
                <label>Animation</label>
                <select
                  .value=${this._editAnimation}
                  @change=${(i) => this._editAnimation = i.target.value}
                >
                  ${Ce.map(
      (i) => h`<option value=${i.id}>${i.label}</option>`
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
      ([i, r], s) => h`
                      <button
                        class="stop-dot ${this._editingColorIdx === s ? "active" : ""}"
                        style="background:${M(i, r, 100)}"
                        @click=${() => this._editingColorIdx = s}
                      ></button>
                    `
    )}
                  ${this._editColors.length < 8 ? h`<button
                        class="stop-mini-btn"
                        @click=${() => {
      this._editColors = [...this._editColors, [(e[0] + 55) % 360, 95]], this._editingColorIdx = this._editColors.length - 1;
    }}
                      >
                        + Farbe
                      </button>` : ""}
                  ${this._editColors.length > 1 ? h`<button
                        class="stop-mini-btn"
                        @click=${() => {
      this._editColors = this._editColors.filter(
        (i, r) => r !== this._editingColorIdx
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
      const r = Number(i.target.value), s = [...this._editColors];
      s[this._editingColorIdx] = [r, e[1]], this._editColors = s;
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
      const r = Number(i.target.value), s = [...this._editColors];
      s[this._editingColorIdx] = [e[0], r], this._editColors = s;
    }}
                />
              </div>
            ` : h`
              <div class="empty-msg" style="padding:8px 4px">
                Speichert deine aktuell auf dem Streifen bemalten 20 Segmente dauerhaft als DIY-Szene in Home Assistant.
              </div>
            `}

        <div class="editor-actions">
          ${this._editMode === "dreamlight" ? h`<button class="btn secondary" @click=${this._previewDiyDraft}>Live testen</button>` : ""}
          <button class="btn primary" @click=${this._saveDiyDraft}>Dauerhaft speichern</button>
        </div>
      </div>
    `;
  }
  _renderDreamlightList(e, t) {
    return e.length ? h`
      <div class="scene-list">
        ${e.map(
      (i) => h`
            <button
              class="scene-card ${this.activeSceneId === i.id ? "active" : ""}"
              @click=${() => this._activateDreamlight(i)}
            >
              <div class="scene-head">
                <span class="scene-name">${i.name}</span>
                <span class="scene-meta">
                  ${t ? h`<span class="badge">DIY</span>` : ""}
                  ${t ? h`<span
                        class="del-btn"
                        role="button"
                        title="DIY-Szene löschen"
                        @click=${(r) => this._deleteDiy(r, i.id)}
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
    ` : h`
        <div class="empty-msg">
          ${t ? "Noch keine eigenen DIY-Szenen gespeichert. Tippe oben rechts auf „Add +“." : "Keine Szenen in dieser Kategorie."}
        </div>
      `;
  }
  _renderHaTab() {
    return h`
      <div class="scene-list">
        ${this.deviceEffects.length ? h`
              <div class="section-title">Geräte-Effekte</div>
              <div class="effect-chips">
                ${this.deviceEffects.map(
      (e) => h`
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
      (e) => h`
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
    ) : h`<div class="empty-msg">Keine HA-Szenen mit diesem Licht gefunden.</div>`}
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
    ].filter((r) => r.visible), i = t.some((r) => r.id === this._category) ? this._category : t[0]?.id || "ha";
    return h`
      <div class="cat-row">
        ${t.map(
      (r) => h`
            <button
              class="cat-btn ${i === r.id ? "active" : ""}"
              @click=${() => this._category = r.id}
            >
              ${r.label}
            </button>
          `
    )}
        ${this.supportsDreamlight || this.supportsPaint ? h`<button class="add-btn" @click=${() => this._editorOpen = !0}>Add +</button>` : ""}
      </div>

      ${i === "diy" ? this._renderDreamlightList(this.diyScenes, !0) : ""}
      ${i === "ha" ? this._renderHaTab() : i !== "diy" ? this._renderDreamlightList(
      this.presets.filter((r) => r.category === i),
      !1
    ) : ""}
    `;
  }
};
_.styles = I`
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
      background: var(--primary-text-color, #ffffff);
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
v([
  g({ type: Array })
], _.prototype, "presets", 2);
v([
  g({ type: Array })
], _.prototype, "diyScenes", 2);
v([
  g({ type: Array })
], _.prototype, "haScenes", 2);
v([
  g({ type: Array })
], _.prototype, "deviceEffects", 2);
v([
  g({ type: String })
], _.prototype, "activeSceneId", 2);
v([
  g({ type: String })
], _.prototype, "activeEffect", 2);
v([
  g({ type: Boolean })
], _.prototype, "supportsDreamlight", 2);
v([
  g({ type: Boolean })
], _.prototype, "supportsPaint", 2);
v([
  g({ type: Array })
], _.prototype, "currentSegments", 2);
v([
  g({ type: Boolean })
], _.prototype, "currentGradient", 2);
v([
  b()
], _.prototype, "_category", 2);
v([
  b()
], _.prototype, "_editorOpen", 2);
v([
  b()
], _.prototype, "_editMode", 2);
v([
  b()
], _.prototype, "_editName", 2);
v([
  b()
], _.prototype, "_editAnimation", 2);
v([
  b()
], _.prototype, "_editSpeed", 2);
v([
  b()
], _.prototype, "_editBrightness", 2);
v([
  b()
], _.prototype, "_editSegmented", 2);
v([
  b()
], _.prototype, "_editReverse", 2);
v([
  b()
], _.prototype, "_editColors", 2);
v([
  b()
], _.prototype, "_editingColorIdx", 2);
_ = v([
  F("tuya-scene-panel")
], _);
var qe = Object.defineProperty, Xe = Object.getOwnPropertyDescriptor, P = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Xe(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && qe(t, i, s), s;
};
function Ze() {
  const e = [], a = [22, 68, 114, 160, 206, 252], p = a[5], d = a[1];
  for (let c = 0; c < 5; c++) {
    const u = c === 0 ? a[0] : a[c] + 4.5, f = a[c + 1] - 4.5;
    e.push({ index: c + 1, d: `M ${u} 22 L ${f} 22` });
  }
  e.push({
    index: 6,
    d: `M ${p} 22 L ${p + 8} 22 A 22 22 0 0 1 ${p + 8} 66 L ${p} 66`
  });
  for (let c = 0; c < 4; c++) {
    const u = 5 - c, f = u - 1, m = a[u] - 4.5, S = a[f] + 4.5;
    e.push({ index: 7 + c, d: `M ${m} 66 L ${S} 66` });
  }
  e.push({
    index: 11,
    d: `M ${d} 66 L 46 66 A 22 22 0 0 0 46 110 L ${d} 110`
  });
  for (let c = 0; c < 4; c++) {
    const u = 1 + c, f = u + 1, m = a[u] + 4.5, S = a[f] - 4.5;
    e.push({ index: 12 + c, d: `M ${m} 110 L ${S} 110` });
  }
  e.push({
    index: 16,
    d: `M ${p} 110 L ${p + 8} 110 A 22 22 0 0 1 ${p + 8} 154 L ${p} 154`
  });
  for (let c = 0; c < 4; c++) {
    const u = 5 - c, f = u - 1, m = a[u] - 4.5, S = c === 3 ? a[1] : a[f] + 4.5;
    e.push({ index: 17 + c, d: `M ${m} 154 L ${S} 154` });
  }
  return e;
}
const Je = Ze();
let E = class extends C {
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
    const [t, i, r] = e, s = 0.35 + Math.max(1, Math.min(100, r)) / 100 * 0.65;
    return {
      stroke: M(t, i, 100, s),
      glow: M(t, i, 100, s * 0.85),
      isOff: !1
    };
  }
  _hitTestSegment(e, t) {
    const i = this.shadowRoot;
    if (!i) return null;
    const s = i.elementFromPoint(e, t)?.getAttribute?.("data-seg-index");
    if (!s) return null;
    const n = Number(s);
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
          indices: Array.from(this._strokeTouched).sort((r, s) => r - s)
        },
        bubbles: !0,
        composed: !0
      })
    ));
  }
  _renderStrip() {
    const e = this.interactive && (this.tool === "brush" || this.tool === "eraser");
    return h`
      <div
        class="preview-wrap ${e ? "interactive" : ""} ${this.animated ? "animated" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        ${e ? h`<span class="hint-badge">
              ${this.tool === "brush" ? "Tippen / Ziehen zum Malen" : "Tippen / Ziehen zum Radieren"}
            </span>` : ""}
        <svg class="strip-svg" viewBox="0 0 302 178" role="img" aria-label="LED Streifen Vorschau">
          ${Je.map((t) => {
      const i = this.segments[t.index - 1] ?? null, { stroke: r, glow: s, isOff: n } = this._segCss(i), o = t.index === 1 || t.index === 20;
      return ot`
              ${n ? "" : ot`<path
                      class="seg-glow ${this.gradient ? "gradient-on" : ""}"
                      d=${t.d}
                      stroke=${s}
                    />`}
              <path
                class="seg-body ${n ? "off-seg" : ""} ${o ? "cap-start" : ""}"
                d=${t.d}
                stroke=${r}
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
    return h`
      <div
        class="bar-wrap ${e ? "interactive" : ""}"
        @pointerdown=${this._handlePointerDown}
        @pointermove=${this._handlePointerMove}
        @pointerup=${this._handlePointerUp}
        @pointercancel=${this._handlePointerUp}
      >
        <div class="bar-track ${this.gradient ? "gradient-on" : ""}">
          ${Array.from({ length: t }, (i, r) => {
      const s = this.segments[r] ?? null, { stroke: n, glow: o, isOff: l } = this._segCss(s);
      return h`
              <div
                class="bar-seg"
                data-seg-index=${r + 1}
                style="background:${n}; box-shadow:${l ? "none" : `0 0 12px ${o}`};"
              ></div>
            `;
    })}
        </div>
      </div>
    `;
  }
  _renderFloorLamp() {
    const e = this._segCss(this.segments[0] ?? null), t = this.auxOn && this.auxColor ? this.auxColor : "rgba(150, 160, 180, 0.25)";
    return h`
      <div class="bulb-wrap">
        <svg class="floor-lamp-svg" viewBox="0 0 100 140">
          ${e.isOff ? "" : ot`<line x1="50" y1="14" x2="50" y2="108" stroke=${e.glow} stroke-width="18" stroke-linecap="round" style="filter:blur(7px)" />`}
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
    return h`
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
    return this.mode === "none" ? h`` : this.mode === "bar" ? this._renderBar() : this.mode === "floor_lamp" ? this._renderFloorLamp() : this.mode === "bulb" ? this._renderBulb() : this._renderStrip();
  }
};
E.styles = I`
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
P([
  g({ type: Array })
], E.prototype, "segments", 2);
P([
  g({ type: String })
], E.prototype, "mode", 2);
P([
  g({ type: Boolean })
], E.prototype, "isOn", 2);
P([
  g({ type: Boolean })
], E.prototype, "gradient", 2);
P([
  g({ type: Boolean })
], E.prototype, "interactive", 2);
P([
  g({ type: String })
], E.prototype, "tool", 2);
P([
  g({ type: Boolean })
], E.prototype, "animated", 2);
P([
  g({ type: String })
], E.prototype, "auxColor", 2);
P([
  g({ type: Boolean })
], E.prototype, "auxOn", 2);
E = P([
  F("tuya-strip-preview")
], E);
var Qe = Object.defineProperty, ti = Object.getOwnPropertyDescriptor, x = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? ti(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && Qe(t, i, s), s;
};
let y = class extends C {
  constructor() {
    super(...arguments), this.open = !1, this._page = "light", this._lightTab = "colour", this._tool = "fill", this._gradient = !1, this._activeChannel = "main", this._selectedMember = null, this._activeCombinationId = null, this._presets = [...Ee], this._diyScenes = [], this._favorites = [], this._optHs = null, this._brushHs = null, this._optBright = null, this._optSegments = null, this._swipeOffsetY = 0, this._swipeStartY = null, this._settleTimer = null, this._paintThrottleTimer = null, this._pendingStrokeIndices = /* @__PURE__ */ new Set(), this._loadedForEntity = null, this._onKeyDown = (e) => {
      e.key === "Escape" && this.open && this._close();
    }, this._lastConfigEntity = null;
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("keydown", this._onKeyDown);
  }
  disconnectedCallback() {
    window.removeEventListener("keydown", this._onKeyDown), this._settleTimer && window.clearTimeout(this._settleTimer), this._paintThrottleTimer && window.clearTimeout(this._paintThrottleTimer), super.disconnectedCallback();
  }
  updated(e) {
    e.has("config") && this.config?.entity !== this._lastConfigEntity && (this._lastConfigEntity = this.config?.entity || null, this._selectedMember = null, this._loadedForEntity = null), e.has("open") && this.open && (this._syncInitialState(), this._loadRemoteData());
  }
  get _groupMembers() {
    return this.config?.entity ? B(this.hass, this.config.entity) : [];
  }
  get _activeEntityId() {
    if (!this.config) return "";
    if (this._selectedMember && this._groupMembers.includes(this._selectedMember))
      return this._selectedMember;
    if (this._activeChannel === "aux" && this._groupMembers.length === 0) {
      const e = _t(this.hass, this.config);
      if (e.auxLightEntity) return e.auxLightEntity;
    }
    return this.config.entity;
  }
  _syncInitialState() {
    const e = this._activeEntityId, t = this.hass?.states?.[e];
    if (!t) return;
    const i = J(this.hass, e);
    i?.gradient !== void 0 && (this._gradient = !!i.gradient), mt(t) ? (t.attributes?.color_mode === "white" || t.attributes?.color_mode === "color_temp") && (this._lightTab = "white") : this._lightTab = "white";
  }
  async _loadRemoteData() {
    if (!this.hass || !this.config?.entity) return;
    const e = this._activeEntityId;
    if (this._loadedForEntity === e) return;
    this._loadedForEntity = e, this._favorites = await Ie(this.hass, e, this.config.favorites_helper);
    const i = gt(this.hass, e, "any")[0] || e;
    try {
      const r = await this.hass.callWS({
        type: "call_service",
        domain: "tuya_lamp_local",
        service: "get_scenes",
        service_data: { entity_id: i },
        return_response: !0
      }), s = r?.response || r;
      Array.isArray(s?.presets) && s.presets.length > 0 && (this._presets = s.presets), Array.isArray(s?.diy_scenes) && (this._diyScenes = s.diy_scenes);
    } catch {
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
  // --- Dispatch RGBIC service in parallel across single light or all capable group members ---
  _callRgbicService(e, t, i) {
    if (!this.hass) return;
    const r = gt(this.hass, this._activeEntityId, t);
    r.length && Promise.allSettled(
      r.map(
        (s) => this.hass.callService("tuya_lamp_local", e, {
          entity_id: s,
          ...i
        })
      )
    );
  }
  // --- Color / Brightness / Kelvin handlers ---
  _onHsChange(e) {
    const { hs: t, commit: i } = e.detail, r = this._activeEntityId, s = this.hass?.states?.[r], n = this._optBright ?? (D(s) || 100);
    this._optHs = t, this._activeCombinationId = null;
    const o = rt(this.hass, r);
    if (o && (this._tool === "brush" || this._tool === "eraser")) {
      this._tool = "brush", this._brushHs = t, this._optHs = null;
      return;
    }
    const l = A(this.hass, r)?.segment_count ?? this.config?.strip_segments ?? 20;
    this._optSegments = Array.from({ length: l }, () => [t[0], t[1], n]), o && this._tool === "fill" ? this._callRgbicService("paint_segments", "paint", {
      tool: "fill",
      hs_color: t,
      brightness_pct: n,
      gradient: this._gradient
    }) : this.hass?.callService("light", "turn_on", {
      entity_id: r,
      hs_color: t,
      brightness: Math.max(1, Math.min(255, Math.round(n / 100 * 255)))
    }), i && this._armSettleClear();
  }
  _onBrightnessChange(e) {
    const { brightnessPct: t, isWhite: i, commit: r } = e.detail, s = this._activeEntityId, n = this.hass?.states?.[s];
    if (this._optBright = t, i) {
      const o = zt(n, t);
      this.hass?.callService("light", "turn_on", {
        entity_id: s,
        ...o
      });
    } else if (rt(this.hass, s)) {
      const o = J(this.hass, s), l = A(this.hass, s)?.segment_count ?? this.config?.strip_segments ?? 20, a = this._optSegments ?? X(this.hass, s, l);
      if (o?.mode === "paint" || this._activeCombinationId !== null || this._tool === "brush" || this._lightTab === "combination") {
        const d = a.map(
          (c) => c ? [c[0], c[1], t] : null
        );
        this._optSegments = d, this._callRgbicService("paint_segments", "paint", {
          tool: "segments",
          segments: d,
          brightness_pct: t,
          gradient: this._gradient
        });
      } else {
        const d = this._optHs ?? K(n);
        this._optSegments = Array.from({ length: l }, () => [d[0], d[1], t]), this._callRgbicService("paint_segments", "paint", {
          tool: "fill",
          hs_color: d,
          brightness_pct: t,
          gradient: this._gradient
        });
      }
    } else {
      const o = this._optHs ?? K(n);
      this.hass?.callService("light", "turn_on", {
        entity_id: s,
        hs_color: o,
        brightness: Math.max(1, Math.min(255, Math.round(t / 100 * 255)))
      });
    }
    r && this._armSettleClear();
  }
  _onKelvinChange(e) {
    const { kelvin: t, commit: i } = e.detail, r = this._activeEntityId, s = this.hass?.states?.[r], n = this._optBright ?? (D(s) || 100), o = zt(s, n, t);
    this.hass?.callService("light", "turn_on", {
      entity_id: r,
      ...o
    }), i && this._armSettleClear();
  }
  _onCombinationSelect(e) {
    const { palette: t } = e.detail, i = this._activeEntityId, r = this.hass?.states?.[i], s = this._optBright ?? (D(r) || 100), n = A(this.hass, i)?.segment_count ?? this.config?.strip_segments ?? 20;
    this._activeCombinationId = t.id, this._optSegments = Pe(t.colors, s, n), this._callRgbicService("paint_segments", "paint", {
      tool: "combination",
      colors: t.colors,
      brightness_pct: s,
      gradient: this._gradient
    }), this._armSettleClear(900);
  }
  _toggleGradient() {
    this._gradient = !this._gradient;
    const e = this._activeEntityId;
    if (!rt(this.hass, e)) return;
    const t = A(this.hass, e)?.segment_count ?? this.config?.strip_segments ?? 20, i = this._optSegments ?? X(this.hass, e, t);
    this._callRgbicService("paint_segments", "paint", {
      tool: "segments",
      segments: i,
      gradient: this._gradient
    });
  }
  // --- Interactive Strip Paint / Erase ---
  _onSegmentPaint(e) {
    const { tool: t, index: i } = e.detail, r = this._activeEntityId, s = this.hass?.states?.[r], n = A(this.hass, r)?.segment_count ?? this.config?.strip_segments ?? 20, o = [...this._optSegments ?? X(this.hass, r, n)], l = (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? K(s), a = this._optBright ?? (D(s) || 100);
    t === "eraser" ? o[i - 1] = null : o[i - 1] = [l[0], l[1], a], this._optSegments = o, this._pendingStrokeIndices.add(i), this._paintThrottleTimer || (this._paintThrottleTimer = window.setTimeout(() => {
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
    const t = Array.from(this._pendingStrokeIndices).sort((o, l) => o - l);
    this._pendingStrokeIndices.clear();
    const i = this._activeEntityId, r = this.hass.states[i], s = (this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? K(r), n = this._optBright ?? (D(r) || 100);
    this._callRgbicService("paint_segments", "paint", {
      tool: e,
      hs_color: s,
      brightness_pct: n,
      segments: t,
      gradient: this._gradient
    });
  }
  // --- Favorites ---
  async _onFavoriteAdd(e) {
    if (!this.hass) return;
    const [t, i] = e.detail.hs;
    if (this._favorites.some(
      ([n, o]) => Math.abs(n - t) <= 4 && Math.abs(o - i) <= 4
    )) return;
    const s = [...this._favorites, [t, i]].slice(-12);
    this._favorites = s, await Lt(this.hass, this._activeEntityId, s, this.config?.favorites_helper);
  }
  async _onFavoriteRemove(e) {
    if (!this.hass) return;
    const t = this._favorites.filter((i, r) => r !== e.detail.index);
    this._favorites = t, await Lt(this.hass, this._activeEntityId, t, this.config?.favorites_helper);
  }
  // --- Scenes, DIY & Music ---
  _onDreamlightSceneSelect(e) {
    if (!this.hass) return;
    const t = e.detail.scene;
    t.id ? this._callRgbicService("set_dreamlight_scene", "scene", { scene_id: t.id }) : this._callRgbicService("set_dreamlight_scene", "scene", {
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
    const t = this._activeEntityId, { enabled: i, mode: r, sensitivity: s } = e.detail;
    if (!i) {
      this.hass.callService("light", "turn_on", {
        entity_id: t,
        effect: "off"
      });
      return;
    }
    gt(this.hass, t, "any").length > 0 ? this._callRgbicService("set_music_mode", "any", { mode: r, sensitivity: s }) : this.hass.callService("light", "turn_on", {
      entity_id: t,
      effect: "Music"
    });
  }
  _renderToolbar(e) {
    if (!e) return h``;
    const t = this._lightTab === "white", i = this._lightTab === "combination";
    return h`
      <div class="toolbar-row">
        <div class="tool-group">
          <button
            class="tool-btn ${this._tool === "fill" || t || i ? "active" : ""}"
            title="Füllen (ganzer Streifen)"
            @click=${() => this._tool = "fill"}
          >
            <ha-icon icon="mdi:format-color-fill"></ha-icon>
          </button>
          ${!t && !i ? h`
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

        ${t ? "" : h`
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
  _switchTarget(e) {
    this._selectedMember = e, this._optHs = null, this._optBright = null, this._optSegments = null, this._loadedForEntity = null, this._syncInitialState(), this._loadRemoteData();
  }
  render() {
    if (!this.open || !this.config || !this.hass) return h``;
    const e = this._activeEntityId, t = this.hass.states[e], i = this._groupMembers, r = _t(this.hass, this.config, e), s = t?.state === "on", n = this.hass.states[this.config.entity], o = this.config.name || String(n?.attributes?.friendly_name || this.config.entity), l = rt(this.hass, e), a = He(this.hass, e), p = Be(this.hass, e), d = A(this.hass, e), c = J(this.hass, e), u = d?.segment_count ?? this.config.strip_segments ?? 20, f = this._optSegments ?? X(this.hass, e, u), m = ze(this.config, this.hass, e, r), S = at(t), kt = r.auxLightEntity ? this.hass.states[r.auxLightEntity] : void 0;
    return h`
      <div
        class="backdrop"
        @click=${(T) => {
      T.target === T.currentTarget && this._close();
    }}
      >
        <div
          class="sheet"
          style="transform: translateY(${this._swipeOffsetY}px); box-shadow: ${s ? `0 -8px 44px rgba(0,0,0,0.55), 0 0 30px ${j(S, 0.25)}` : "0 -10px 44px rgba(0,0,0,0.55)"};"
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
                <div class="title">${this._page === "scene" ? "Szenen" : o}</div>
                ${r.areaName || i.length > 0 ? h`<div class="area">
                      ${[
      r.areaName,
      i.length > 0 ? `Gruppe · ${i.length} Lichter` : ""
    ].filter(Boolean).join(" · ")}
                    </div>` : ""}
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

            ${i.length > 0 ? h`
                  <div class="channel-pill">
                    <button
                      class=${this._selectedMember === null ? "active" : ""}
                      @click=${() => this._switchTarget(null)}
                    >
                      Alle (${i.length})
                    </button>
                    ${i.map((T) => {
      const ut = this.hass.states[T], Zt = String(
        ut?.attributes?.friendly_name || T.replace(/^light\./, "")
      ), Jt = ut?.state === "on";
      return h`
                        <button
                          class=${this._selectedMember === T ? "active" : ""}
                          @click=${() => this._switchTarget(T)}
                        >
                          <span
                            class="member-dot"
                            style="background:${Jt ? at(ut) : "rgba(180,180,195,0.28)"}"
                          ></span>
                          ${Zt}
                        </button>
                      `;
    })}
                  </div>
                ` : r.auxLightEntity ? h`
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
            ${this._page === "light" ? h`
                  <tuya-strip-preview
                    .segments=${f}
                    .mode=${m}
                    .isOn=${s}
                    .gradient=${this._gradient}
                    .interactive=${l && this._lightTab !== "white" && this._lightTab !== "combination"}
                    .tool=${this._tool}
                    .animated=${c?.mode === "dreamlight_scene"}
                    .auxColor=${at(kt)}
                    .auxOn=${kt?.state === "on"}
                    @segment-paint=${this._onSegmentPaint}
                    @segment-stroke-end=${this._onSegmentStrokeEnd}
                  ></tuya-strip-preview>

                  ${this._renderToolbar(l)}

                  <div class="panel-surface">
                    <tuya-light-tabs
                      .activeTab=${this._lightTab}
                      .supportsColor=${mt(t)}
                      .supportsColorTemp=${qt(t)}
                      .supportsCombinations=${l}
                      .hsColor=${(this._tool === "brush" ? this._brushHs : null) ?? this._optHs ?? K(t)}
                      .brightnessPct=${this._optBright ?? (D(t) || 100)}
                      .kelvin=${Number(t?.attributes?.color_temp_kelvin || 3500)}
                      .minKelvin=${Number(t?.attributes?.min_color_temp_kelvin || 2700)}
                      .maxKelvin=${Number(t?.attributes?.max_color_temp_kelvin || 6500)}
                      .favorites=${this._favorites}
                      .activeCombinationId=${this._activeCombinationId}
                      @tab-change=${(T) => this._lightTab = T.detail.tab}
                      @hs-change=${this._onHsChange}
                      @brightness-change=${this._onBrightnessChange}
                      @kelvin-change=${this._onKelvinChange}
                      @combination-select=${this._onCombinationSelect}
                      @favorite-add=${this._onFavoriteAdd}
                      @favorite-remove=${this._onFavoriteRemove}
                    ></tuya-light-tabs>
                  </div>
                ` : ""}

            ${this._page === "scene" ? h`
                  <tuya-scene-panel
                    .presets=${this._presets}
                    .diyScenes=${this._diyScenes}
                    .haScenes=${Le(this.hass, e)}
                    .deviceEffects=${Ne(t)}
                    .activeSceneId=${c?.active_scene_id || null}
                    .activeEffect=${t?.attributes?.effect || null}
                    .supportsDreamlight=${a}
                    .supportsPaint=${l}
                    .currentSegments=${f}
                    .currentGradient=${this._gradient}
                    @dreamlight-scene-select=${this._onDreamlightSceneSelect}
                    @diy-scene-save=${this._onDiySceneSave}
                    @diy-scene-delete=${this._onDiySceneDelete}
                    @ha-scene-select=${this._onHaSceneSelect}
                    @device-effect-select=${this._onDeviceEffectSelect}
                  ></tuya-scene-panel>
                ` : ""}

            ${this._page === "music" ? h`
                  <tuya-music-panel
                    .active=${c?.mode === "music" || String(t?.attributes?.effect || "").toLowerCase() === "music"}
                    .supportsAdvancedMusic=${!!d?.music_dp}
                    @music-apply=${this._onMusicApply}
                  ></tuya-music-panel>
                ` : ""}

            ${this._page === "more" ? h`
                  <tuya-more-panel
                    .hass=${this.hass}
                    .stateObj=${t}
                    .related=${r}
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

            ${p ? h`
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
y.styles = I`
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
x([
  g({ attribute: !1 })
], y.prototype, "hass", 2);
x([
  g({ attribute: !1 })
], y.prototype, "config", 2);
x([
  g({ type: Boolean })
], y.prototype, "open", 2);
x([
  b()
], y.prototype, "_page", 2);
x([
  b()
], y.prototype, "_lightTab", 2);
x([
  b()
], y.prototype, "_tool", 2);
x([
  b()
], y.prototype, "_gradient", 2);
x([
  b()
], y.prototype, "_activeChannel", 2);
x([
  b()
], y.prototype, "_selectedMember", 2);
x([
  b()
], y.prototype, "_activeCombinationId", 2);
x([
  b()
], y.prototype, "_presets", 2);
x([
  b()
], y.prototype, "_diyScenes", 2);
x([
  b()
], y.prototype, "_favorites", 2);
x([
  b()
], y.prototype, "_optHs", 2);
x([
  b()
], y.prototype, "_brushHs", 2);
x([
  b()
], y.prototype, "_optBright", 2);
x([
  b()
], y.prototype, "_optSegments", 2);
x([
  b()
], y.prototype, "_swipeOffsetY", 2);
y = x([
  F("tuya-light-popup")
], y);
var ei = Object.defineProperty, ii = Object.getOwnPropertyDescriptor, pt = (e, t, i, r) => {
  for (var s = r > 1 ? void 0 : r ? ii(t, i) : t, n = e.length - 1, o; n >= 0; n--)
    (o = e[n]) && (s = (r ? o(t, i, s) : o(s)) || s);
  return r && s && ei(t, i, s), s;
};
let V = class extends C {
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
    if (!this._config || !this.hass) return h``;
    const e = this.hass.states[this._config.entity];
    if (!e)
      return h`
        <ha-card>
          <div class="name">Entity nicht gefunden: ${this._config.entity}</div>
        </ha-card>
      `;
    const t = Vt(e), i = e.state === "on", r = this._config.name || String(e.attributes?.friendly_name || e.entity_id), s = t ? "mdi:wifi-off" : String(e.attributes?.icon || "mdi:led-strip-variant"), n = D(e), o = at(e), l = J(this.hass, this._config.entity), a = B(this.hass, this._config.entity), p = _t(this.hass, this._config), d = p.countdownEntity && this.hass.states[p.countdownEntity] && Number(this.hass.states[p.countdownEntity].state) || 0, c = [];
    if (i)
      if (l?.mode === "dreamlight_scene" && l.active_scene_colors?.length)
        for (const [f, m] of l.active_scene_colors.slice(0, 4))
          c.push(M(f, m, 100));
      else if (l?.mode === "paint") {
        const f = X(this.hass, this._config.entity, 20);
        for (const m of [0, 6, 13, 19]) {
          const S = f[m];
          S && c.push(M(S[0], S[1], 100));
        }
      } else
        c.push(o);
    let u = t ? "Nicht erreichbar" : a.length > 0 ? `${a.length} Lichter · Aus` : "Aus";
    if (i) {
      const f = a.length > 0 ? `${a.length} Lichter · ` : "";
      l?.mode === "music" || String(e.attributes?.effect || "").toLowerCase() === "music" ? u = `${f}Musik-Modus` : l?.mode === "dreamlight_scene" && l.active_scene_id ? u = `${f}Szene · ${n}%` : l?.mode === "paint" ? u = `${f}Segment-Farben · ${n}%` : u = `${f}An · ${n}%`, d > 0 && (u += ` · ⏱ ${Xt(d)}`);
    }
    return h`
      <ha-card
        class=${t ? "unavailable" : ""}
        style=${i ? `border-color: ${j(o, 0.55)}; box-shadow: 0 4px 22px ${j(o, 0.18)};` : ""}
        @click=${this._openPopup}
      >
        <div class="row">
          <button
            class="icon-btn"
            style=${i ? `background: ${j(o, 0.2)}; border-color: ${j(o, 0.55)}; color: ${o}; box-shadow: 0 0 14px ${j(o, 0.28)};` : ""}
            title=${t ? "Nicht erreichbar" : i ? "Ausschalten" : "Einschalten"}
            ?disabled=${t}
            @click=${this._toggleLight}
          >
            <ha-icon icon=${s}></ha-icon>
          </button>

          <div class="info">
            <div class="name">${r}</div>
            <div class="status">${u}</div>
          </div>

          ${c.length ? h`
                <div class="mini-dots">
                  ${c.map(
      (f) => h`<span class="mini-dot" style="background:${f}"></span>`
    )}
                </div>
              ` : ""}
        </div>

        ${this._config.show_brightness_bar !== !1 ? h`
              <div class="progress-track">
                <div
                  class="progress-fill"
                  style="width:${i ? n : 0}%; background:${c.length > 1 ? `linear-gradient(90deg, ${c.join(", ")})` : o};"
                ></div>
              </div>
            ` : ""}
      </ha-card>
    `;
  }
};
V.styles = I`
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

    ha-card.unavailable {
      opacity: 0.65;
    }

    .icon-btn {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #ffffff) 14%, transparent);
      background: color-mix(in srgb, var(--primary-text-color, #ffffff) 8%, transparent);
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
pt([
  g({ attribute: !1 })
], V.prototype, "hass", 2);
pt([
  b()
], V.prototype, "_config", 2);
pt([
  b()
], V.prototype, "_popupOpen", 2);
V = pt([
  F("tuya-light-control-card")
], V);
window.customCards = window.customCards || [];
window.customCards.some((e) => e.type === "tuya-light-control-card") || window.customCards.push({
  type: "tuya-light-control-card",
  name: "Tuya Light Control Card",
  description: "Smart-Life-artige Licht- und RGBIC-Streifensteuerung im Liquid-Glass-Stil (Segment-Pinsel, Farbkarte, Kombinationen, Dreamlight-Szenen & DIY-Editor).",
  preview: !0
});
console.info(
  "%c TUYA-LIGHT-CONTROL-CARD %c v0.2.1 ",
  "color: #ffffff; background: #1e88ff; font-weight: 700; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #1e88ff; background: #101624; font-weight: 700; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);
