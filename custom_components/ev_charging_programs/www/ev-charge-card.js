/*! ev-charge-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i6 = decorators.length - 1, decorator; i6 >= 0; i6--)
    if (decorator = decorators[i6])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t5, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t5, this.t = e6;
  }
  get styleSheet() {
    let t5 = this.o;
    const s4 = this.t;
    if (e && void 0 === t5) {
      const e6 = void 0 !== s4 && 1 === s4.length;
      e6 && (t5 = o.get(s4)), void 0 === t5 && ((this.o = t5 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s4, t5));
    }
    return t5;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t5) => new n("string" == typeof t5 ? t5 : t5 + "", void 0, s);
var i = (t5, ...e6) => {
  const o6 = 1 === t5.length ? t5[0] : e6.reduce((e7, s4, o7) => e7 + ((t6) => {
    if (true === t6._$cssResult$) return t6.cssText;
    if ("number" == typeof t6) return t6;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t6 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t5[o7 + 1], t5[0]);
  return new n(o6, t5, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t5) => t5 instanceof CSSStyleSheet ? t5 : t5.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t5) => t5 : (t5) => t5 instanceof CSSStyleSheet ? ((t6) => {
  let e6 = "";
  for (const s4 of t6.cssRules) e6 += s4.cssText;
  return r(e6);
})(t5) : t5;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t5, s4) => t5;
var u = { toAttribute(t5, s4) {
  switch (s4) {
    case Boolean:
      t5 = t5 ? l : null;
      break;
    case Object:
    case Array:
      t5 = null == t5 ? t5 : JSON.stringify(t5);
  }
  return t5;
}, fromAttribute(t5, s4) {
  let i6 = t5;
  switch (s4) {
    case Boolean:
      i6 = null !== t5;
      break;
    case Number:
      i6 = null === t5 ? null : Number(t5);
      break;
    case Object:
    case Array:
      try {
        i6 = JSON.parse(t5);
      } catch (t6) {
        i6 = null;
      }
  }
  return i6;
} };
var f = (t5, s4) => !i2(t5, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t5) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t5);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t5, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t5) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t5, s4), !s4.noAccessor) {
      const i6 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t5, i6, s4);
      void 0 !== h3 && e2(this.prototype, t5, h3);
    }
  }
  static getPropertyDescriptor(t5, s4, i6) {
    const { get: e6, set: r7 } = h(this.prototype, t5) ?? { get() {
      return this[s4];
    }, set(t6) {
      this[s4] = t6;
    } };
    return { get: e6, set(s5) {
      const h3 = e6?.call(this);
      r7?.call(this, s5), this.requestUpdate(t5, h3, i6);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t5) {
    return this.elementProperties.get(t5) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t5 = n2(this);
    t5.finalize(), void 0 !== t5.l && (this.l = [...t5.l]), this.elementProperties = new Map(t5.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t6 = this.properties, s4 = [...r2(t6), ...o2(t6)];
      for (const i6 of s4) this.createProperty(i6, t6[i6]);
    }
    const t5 = this[Symbol.metadata];
    if (null !== t5) {
      const s4 = litPropertyMetadata.get(t5);
      if (void 0 !== s4) for (const [t6, i6] of s4) this.elementProperties.set(t6, i6);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t6, s4] of this.elementProperties) {
      const i6 = this._$Eu(t6, s4);
      void 0 !== i6 && this._$Eh.set(i6, t6);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i6 = [];
    if (Array.isArray(s4)) {
      const e6 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e6) i6.unshift(c(s5));
    } else void 0 !== s4 && i6.push(c(s4));
    return i6;
  }
  static _$Eu(t5, s4) {
    const i6 = s4.attribute;
    return false === i6 ? void 0 : "string" == typeof i6 ? i6 : "string" == typeof t5 ? t5.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t5) => this.enableUpdating = t5), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t5) => t5(this));
  }
  addController(t5) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t5), void 0 !== this.renderRoot && this.isConnected && t5.hostConnected?.();
  }
  removeController(t5) {
    this._$EO?.delete(t5);
  }
  _$E_() {
    const t5 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i6 of s4.keys()) this.hasOwnProperty(i6) && (t5.set(i6, this[i6]), delete this[i6]);
    t5.size > 0 && (this._$Ep = t5);
  }
  createRenderRoot() {
    const t5 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t5, this.constructor.elementStyles), t5;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t5) => t5.hostConnected?.());
  }
  enableUpdating(t5) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t5) => t5.hostDisconnected?.());
  }
  attributeChangedCallback(t5, s4, i6) {
    this._$AK(t5, i6);
  }
  _$ET(t5, s4) {
    const i6 = this.constructor.elementProperties.get(t5), e6 = this.constructor._$Eu(t5, i6);
    if (void 0 !== e6 && true === i6.reflect) {
      const h3 = (void 0 !== i6.converter?.toAttribute ? i6.converter : u).toAttribute(s4, i6.type);
      this._$Em = t5, null == h3 ? this.removeAttribute(e6) : this.setAttribute(e6, h3), this._$Em = null;
    }
  }
  _$AK(t5, s4) {
    const i6 = this.constructor, e6 = i6._$Eh.get(t5);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t6 = i6.getPropertyOptions(e6), h3 = "function" == typeof t6.converter ? { fromAttribute: t6.converter } : void 0 !== t6.converter?.fromAttribute ? t6.converter : u;
      this._$Em = e6;
      const r7 = h3.fromAttribute(s4, t6.type);
      this[e6] = r7 ?? this._$Ej?.get(e6) ?? r7, this._$Em = null;
    }
  }
  requestUpdate(t5, s4, i6, e6 = false, h3) {
    if (void 0 !== t5) {
      const r7 = this.constructor;
      if (false === e6 && (h3 = this[t5]), i6 ?? (i6 = r7.getPropertyOptions(t5)), !((i6.hasChanged ?? f)(h3, s4) || i6.useDefault && i6.reflect && h3 === this._$Ej?.get(t5) && !this.hasAttribute(r7._$Eu(t5, i6)))) return;
      this.C(t5, s4, i6);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t5, s4, { useDefault: i6, reflect: e6, wrapped: h3 }, r7) {
    i6 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t5) && (this._$Ej.set(t5, r7 ?? s4 ?? this[t5]), true !== h3 || void 0 !== r7) || (this._$AL.has(t5) || (this.hasUpdated || i6 || (s4 = void 0), this._$AL.set(t5, s4)), true === e6 && this._$Em !== t5 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t5));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t6) {
      Promise.reject(t6);
    }
    const t5 = this.scheduleUpdate();
    return null != t5 && await t5, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t7, s5] of this._$Ep) this[t7] = s5;
        this._$Ep = void 0;
      }
      const t6 = this.constructor.elementProperties;
      if (t6.size > 0) for (const [s5, i6] of t6) {
        const { wrapped: t7 } = i6, e6 = this[s5];
        true !== t7 || this._$AL.has(s5) || void 0 === e6 || this.C(s5, void 0, i6, e6);
      }
    }
    let t5 = false;
    const s4 = this._$AL;
    try {
      t5 = this.shouldUpdate(s4), t5 ? (this.willUpdate(s4), this._$EO?.forEach((t6) => t6.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t5 = false, this._$EM(), s5;
    }
    t5 && this._$AE(s4);
  }
  willUpdate(t5) {
  }
  _$AE(t5) {
    this._$EO?.forEach((t6) => t6.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t5)), this.updated(t5);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t5) {
    return true;
  }
  update(t5) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t6) => this._$ET(t6, this[t6]))), this._$EM();
  }
  updated(t5) {
  }
  firstUpdated(t5) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t5) => t5;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t5) => t5 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t5) => null === t5 || "object" != typeof t5 && "function" != typeof t5;
var u2 = Array.isArray;
var d2 = (t5) => u2(t5) || "function" == typeof t5?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t5) => (i6, ...s4) => ({ _$litType$: t5, strings: i6, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t5, i6) {
  if (!u2(t5) || !t5.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i6) : i6;
}
var N = (t5, i6) => {
  const s4 = t5.length - 1, e6 = [];
  let n5, l4 = 2 === i6 ? "<svg>" : 3 === i6 ? "<math>" : "", c4 = v;
  for (let i7 = 0; i7 < s4; i7++) {
    const s5 = t5[i7];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t5[i7 + 1].startsWith("/>") ? " " : "";
    l4 += c4 === v ? s5 + r3 : d3 >= 0 ? (e6.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i7 : x2);
  }
  return [V(t5, l4 + (t5[s4] || "<?>") + (2 === i6 ? "</svg>" : 3 === i6 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t5, _$litType$: i6 }, e6) {
    let r7;
    this.parts = [];
    let l4 = 0, a3 = 0;
    const u3 = t5.length - 1, d3 = this.parts, [f3, v2] = N(t5, i6);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i6 || 3 === i6) {
      const t6 = this.el.content.firstChild;
      t6.replaceWith(...t6.childNodes);
    }
    for (; null !== (r7 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r7.nodeType) {
        if (r7.hasAttributes()) for (const t6 of r7.getAttributeNames()) if (t6.endsWith(h2)) {
          const i7 = v2[a3++], s4 = r7.getAttribute(t6).split(o3), e7 = /([.?@])?(.*)/.exec(i7);
          d3.push({ type: 1, index: l4, name: e7[2], strings: s4, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r7.removeAttribute(t6);
        } else t6.startsWith(o3) && (d3.push({ type: 6, index: l4 }), r7.removeAttribute(t6));
        if (y2.test(r7.tagName)) {
          const t6 = r7.textContent.split(o3), i7 = t6.length - 1;
          if (i7 > 0) {
            r7.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i7; s4++) r7.append(t6[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l4 });
            r7.append(t6[i7], c3());
          }
        }
      } else if (8 === r7.nodeType) if (r7.data === n3) d3.push({ type: 2, index: l4 });
      else {
        let t6 = -1;
        for (; -1 !== (t6 = r7.data.indexOf(o3, t6 + 1)); ) d3.push({ type: 7, index: l4 }), t6 += o3.length - 1;
      }
      l4++;
    }
  }
  static createElement(t5, i6) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t5, s4;
  }
};
function M(t5, i6, s4 = t5, e6) {
  if (i6 === E) return i6;
  let h3 = void 0 !== e6 ? s4._$Co?.[e6] : s4._$Cl;
  const o6 = a2(i6) ? void 0 : i6._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t5), h3._$AT(t5, s4, e6)), void 0 !== e6 ? (s4._$Co ?? (s4._$Co = []))[e6] = h3 : s4._$Cl = h3), void 0 !== h3 && (i6 = M(t5, h3._$AS(t5, i6.values), h3, e6)), i6;
}
var R = class {
  constructor(t5, i6) {
    this._$AV = [], this._$AN = void 0, this._$AD = t5, this._$AM = i6;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t5) {
    const { el: { content: i6 }, parts: s4 } = this._$AD, e6 = (t5?.creationScope ?? l2).importNode(i6, true);
    P.currentNode = e6;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r7 = s4[0];
    for (; void 0 !== r7; ) {
      if (o6 === r7.index) {
        let i7;
        2 === r7.type ? i7 = new k(h3, h3.nextSibling, this, t5) : 1 === r7.type ? i7 = new r7.ctor(h3, r7.name, r7.strings, this, t5) : 6 === r7.type && (i7 = new Z(h3, this, t5)), this._$AV.push(i7), r7 = s4[++n5];
      }
      o6 !== r7?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t5) {
    let i6 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t5, s4, i6), i6 += s4.strings.length - 2) : s4._$AI(t5[i6])), i6++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t5, i6, s4, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t5, this._$AB = i6, this._$AM = s4, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t5 = this._$AA.parentNode;
    const i6 = this._$AM;
    return void 0 !== i6 && 11 === t5?.nodeType && (t5 = i6.parentNode), t5;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t5, i6 = this) {
    t5 = M(this, t5, i6), a2(t5) ? t5 === A || null == t5 || "" === t5 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t5 !== this._$AH && t5 !== E && this._(t5) : void 0 !== t5._$litType$ ? this.$(t5) : void 0 !== t5.nodeType ? this.T(t5) : d2(t5) ? this.k(t5) : this._(t5);
  }
  O(t5) {
    return this._$AA.parentNode.insertBefore(t5, this._$AB);
  }
  T(t5) {
    this._$AH !== t5 && (this._$AR(), this._$AH = this.O(t5));
  }
  _(t5) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t5 : this.T(l2.createTextNode(t5)), this._$AH = t5;
  }
  $(t5) {
    const { values: i6, _$litType$: s4 } = t5, e6 = "number" == typeof s4 ? this._$AC(t5) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e6) this._$AH.p(i6);
    else {
      const t6 = new R(e6, this), s5 = t6.u(this.options);
      t6.p(i6), this.T(s5), this._$AH = t6;
    }
  }
  _$AC(t5) {
    let i6 = C.get(t5.strings);
    return void 0 === i6 && C.set(t5.strings, i6 = new S2(t5)), i6;
  }
  k(t5) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i6 = this._$AH;
    let s4, e6 = 0;
    for (const h3 of t5) e6 === i6.length ? i6.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i6[e6], s4._$AI(h3), e6++;
    e6 < i6.length && (this._$AR(s4 && s4._$AB.nextSibling, e6), i6.length = e6);
  }
  _$AR(t5 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t5 !== this._$AB; ) {
      const s5 = i3(t5).nextSibling;
      i3(t5).remove(), t5 = s5;
    }
  }
  setConnected(t5) {
    void 0 === this._$AM && (this._$Cv = t5, this._$AP?.(t5));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t5, i6, s4, e6, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t5, this.name = i6, this._$AM = e6, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t5, i6 = this, s4, e6) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t5 = M(this, t5, i6, 0), o6 = !a2(t5) || t5 !== this._$AH && t5 !== E, o6 && (this._$AH = t5);
    else {
      const e7 = t5;
      let n5, r7;
      for (t5 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r7 = M(this, e7[s4 + n5], i6, n5), r7 === E && (r7 = this._$AH[n5]), o6 || (o6 = !a2(r7) || r7 !== this._$AH[n5]), r7 === A ? t5 = A : t5 !== A && (t5 += (r7 ?? "") + h3[n5 + 1]), this._$AH[n5] = r7;
    }
    o6 && !e6 && this.j(t5);
  }
  j(t5) {
    t5 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t5 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t5) {
    this.element[this.name] = t5 === A ? void 0 : t5;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t5) {
    this.element.toggleAttribute(this.name, !!t5 && t5 !== A);
  }
};
var z = class extends H {
  constructor(t5, i6, s4, e6, h3) {
    super(t5, i6, s4, e6, h3), this.type = 5;
  }
  _$AI(t5, i6 = this) {
    if ((t5 = M(this, t5, i6, 0) ?? A) === E) return;
    const s4 = this._$AH, e6 = t5 === A && s4 !== A || t5.capture !== s4.capture || t5.once !== s4.once || t5.passive !== s4.passive, h3 = t5 !== A && (s4 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t5), this._$AH = t5;
  }
  handleEvent(t5) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t5) : this._$AH.handleEvent(t5);
  }
};
var Z = class {
  constructor(t5, i6, s4) {
    this.element = t5, this.type = 6, this._$AN = void 0, this._$AM = i6, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t5) {
    M(this, t5);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t5, i6, s4) => {
  const e6 = s4?.renderBefore ?? i6;
  let h3 = e6._$litPart$;
  if (void 0 === h3) {
    const t6 = s4?.renderBefore ?? null;
    e6._$litPart$ = h3 = new k(i6.insertBefore(c3(), t6), t6, void 0, s4 ?? {});
  }
  return h3._$AI(t5), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t5 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t5.firstChild), t5;
  }
  update(t5) {
    const r7 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t5), this._$Do = D(r7, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t5 = o5, e6, r7) => {
  const { kind: n5, metadata: i6 } = r7;
  let s4 = globalThis.litPropertyMetadata.get(i6);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i6, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t5 = Object.create(t5)).wrapped = true), s4.set(r7.name, t5), "accessor" === n5) {
    const { name: o6 } = r7;
    return { set(r8) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r8), this.requestUpdate(o6, n6, t5, true, r8);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t5, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r7;
    return function(r8) {
      const n6 = this[o6];
      e6.call(this, r8), this.requestUpdate(o6, n6, t5, true, r8);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t5) {
  return (e6, o6) => "object" == typeof o6 ? r4(t5, e6, o6) : ((t6, e7, o7) => {
    const r7 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t6), r7 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t5, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r7) {
  return n4({ ...r7, state: true, attribute: false });
}

// src/scale.ts
function niceUp(value) {
  if (!(value > 0)) {
    return 0;
  }
  const power = 10 ** Math.floor(Math.log10(value));
  const lead = value / power;
  return (lead <= 1.000001 ? 1 : lead <= 2.000001 ? 2 : lead <= 2.500001 ? 2.5 : lead <= 5.000001 ? 5 : 10) * power;
}
function decimals(step) {
  if (!(step > 0)) {
    return 0;
  }
  const power = Math.floor(Math.log10(step));
  const half = Math.abs(step / 10 ** power - 2.5) < 1e-3 ? 1 : 0;
  return Math.min(Math.max(-power + half, 0), 6);
}

// src/charging.ts
var SLOT_MS = 15 * 6e4;
var MINUTE_MS = 6e4;
var HOUR_MS = 36e5;
var DAY_MS = 24 * HOUR_MS;
var DAY_MINUTES = 24 * 60;
var clocks = /* @__PURE__ */ new Map();
function clock(at, zone) {
  let format = clocks.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
    clocks.set(zone, format);
  }
  return format.format(at);
}
var minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
function hourStart(at, zone) {
  return Math.floor(at / MINUTE_MS) * MINUTE_MS - minutes(clock(at, zone)) % 60 * MINUTE_MS;
}
function nextTime(time, now, zone) {
  const wanted = minutes(time);
  if (Number.isNaN(wanted)) {
    return void 0;
  }
  const from = Math.ceil(now / MINUTE_MS) * MINUTE_MS;
  const at = from + (wanted - minutes(clock(from, zone)) + DAY_MINUTES) % DAY_MINUTES * MINUTE_MS;
  const off = (wanted - minutes(clock(at, zone)) + 1.5 * DAY_MINUTES) % DAY_MINUTES;
  return at + (off - DAY_MINUTES / 2) * MINUTE_MS;
}
function slots(charger, now, zone) {
  const prices = new Map(charger.prices.map(([start, price, limit]) => [Date.parse(start), { price, limit: limit ?? void 0 }]));
  const planned = new Set(charger.planned.map((start) => Date.parse(start)));
  const charged = new Set(charger.charged.map((start) => Date.parse(start)));
  const hour = hourStart(now, zone);
  const session = charger.session ? Math.floor(Date.parse(charger.session.start) / SLOT_MS) * SLOT_MS : hour;
  const from = Math.min(hour, Math.max(session, hour - 12 * HOUR_MS));
  const known = charger.forecast ? Math.max(hour + HOUR_MS, ...[...prices.keys()].map((start) => start + SLOT_MS)) : hour + 12 * HOUR_MS;
  const to = Math.min(Math.max(known, ...[...planned].map((start) => start + SLOT_MS)), hour + 36 * HOUR_MS);
  const found = [];
  for (let start = from; start < to; start += SLOT_MS) {
    found.push({
      start,
      ...charger.forecast ? prices.get(start) : void 0,
      planned: planned.has(start) && start + SLOT_MS > now,
      charged: charged.has(start) && charger.session !== null && start >= session
    });
  }
  return found;
}
function runs(charger, now) {
  const starts = charger.planned.map((start) => Date.parse(start)).filter((start) => start + SLOT_MS > now).sort((a3, b3) => a3 - b3);
  if (!starts.length) {
    return {};
  }
  const finish = starts[starts.length - 1] + SLOT_MS;
  if (starts[0] > now) {
    return { next: starts[0], finish };
  }
  const last = starts.findIndex((start, index) => starts[index + 1] !== start + SLOT_MS);
  return last === starts.length - 1 ? { finish } : { pause: starts[last] + SLOT_MS, next: starts[last + 1], finish };
}
var upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);
var lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);
var COLORS = {
  success: "var(--success-color, #43a047)",
  warning: "var(--warning-color, #ffa600)",
  error: "var(--error-color, #db4437)",
  info: "var(--info-color, #039be5)",
  neutral: "var(--secondary-text-color)"
};
var LOOKS = {
  off: ["mdi:power-standby", "neutral"],
  unavailable: ["mdi:help-circle", "neutral"],
  charging: ["mdi:lightning-bolt", "success"],
  full: ["mdi:battery-check", "success"],
  target_reached: ["mdi:check", "success"],
  not_responding: ["mdi:alert-circle", "error"],
  blocked: ["mdi:cancel", "error"],
  not_plugged: ["mdi:power-plug-off", "neutral"],
  home_not_plugged: ["mdi:power-plug-off", "error"],
  price_too_high: ["mdi:cash-clock", "warning"],
  no_price: ["mdi:database-off", "warning"],
  waiting_for_prices: ["mdi:timer-sand", "warning"],
  target_unavailable: ["mdi:help-circle", "warning"],
  too_late: ["mdi:clock-alert", "warning"]
};
function sentence(said, charger, now, text, time, number2) {
  const { pause, next, finish } = runs(charger, now);
  const [icon, color] = LOOKS[said.status] ?? ["mdi:clock-outline", "info"];
  const starts = (key = "starts") => next === void 0 ? void 0 : text(`sentence.${key}`, { time: time(next) });
  const price = (value) => `${number2(value, 2)} ${charger.price_unit ?? ""}`.trim();
  const power = charger.power ? number2(charger.power, 1) : void 0;
  let detail;
  let brief;
  switch (said.status) {
    case "off":
      if (said.charger) {
        detail = said.charger === "charging" && power ? text("charger.charging_power", { power }) : text(`charger.${said.charger}`);
      }
      break;
    case "charging": {
      const powered = power ? "power_" : "";
      if (finish === void 0) {
        detail = power && text("sentence.power", { power });
        break;
      }
      const times = { power: power ?? "", time: time(finish) };
      detail = pause === void 0 ? text(`sentence.${powered}finish`, times) : text(`sentence.${powered}pause`, { ...times, pause: time(pause) });
      brief = { text: text("sentence.finish", times), short: times.time };
      break;
    }
    case "price_too_high":
      detail = starts() ?? (said.limit === void 0 ? void 0 : text("sentence.limit", { limit: price(said.limit) }));
      break;
    case "waiting_for_prices":
      detail = starts("latest");
      break;
    case "waiting_for_slot":
    case "waiting_for_period":
    case "no_price":
      detail = starts();
      break;
    case "waiting_for_car":
    case "target_unavailable":
    case "too_late":
      detail = text(`sentence.${said.status}`);
      break;
    case "target_reached":
      detail = said.target && text("sentence.target_reached", { target: said.target });
      break;
    case "not_plugged":
    case "home_not_plugged":
      detail = said.mode;
      break;
    case "not_responding":
      detail = said.reason ? text(`reason.${said.reason}`) : void 0;
      break;
  }
  if (said.reachable === false && !["off", "not_plugged", "home_not_plugged", "full", "target_reached", "not_responding"].includes(said.status)) {
    detail = text("sentence.unreachable");
    brief = void 0;
  } else if (!brief && detail && next !== void 0 && (detail === starts() || detail === starts("latest"))) {
    brief = { text: detail, short: time(next) };
  }
  const leaving = said.leaving && text("sentence.leaving", { mode: said.leaving });
  return {
    icon,
    color: COLORS[color],
    blinks: said.status === "home_not_plugged",
    title: text(`status.${said.status}`),
    detail: upper([detail, leaving].filter(Boolean).join(", ")) || void 0,
    // One row has no room for what happens later.
    brief: brief ?? (detail ? { text: detail } : void 0)
  };
}
var dates = /* @__PURE__ */ new Map();
function dayNumber(at, zone) {
  let format = dates.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    dates.set(zone, format);
  }
  return Math.round(Date.parse(`${format.format(at)}T00:00:00Z`) / DAY_MS);
}
var sum = (values) => values.reduce((total, value) => total + value, 0);
function totalCost(sessions) {
  const costs = sessions.flatMap(({ cost }) => cost === null ? [] : [cost]);
  return costs.length ? sum(costs) : void 0;
}
function meanPrice(sessions) {
  const priced = sessions.filter((session) => session.cost !== null && session.energy > 0);
  const energy = sum(priced.map((session) => session.energy));
  return energy > 0 ? sum(priced.map((session) => session.cost)) / energy : void 0;
}
function recent(sessions, days, now, zone) {
  const first = dayNumber(now, zone) - days + 1;
  const oldest = now - (days + 1) * DAY_MS;
  return sessions.filter(({ start }) => Date.parse(start) >= oldest && dayNumber(Date.parse(start), zone) >= first);
}
function daily(sessions, days, now, zone) {
  const today = dayNumber(now, zone);
  const dayOf = sessions.map((session) => dayNumber(Date.parse(session.start), zone));
  return Array.from({ length: days }, (_2, index) => {
    const day = today - days + 1 + index;
    const own = sessions.filter((_3, at) => dayOf[at] === day);
    return {
      start: day * DAY_MS + 12 * HOUR_MS,
      energy: sum(own.map((session) => session.energy)),
      price: meanPrice(own),
      cost: totalCost(own),
      sessions: own
    };
  });
}
function between(price, low, high) {
  return high > low ? Math.min(Math.max((price - low) / (high - low), 0), 1) : 0;
}
function priceScale(high, low) {
  let step = niceUp((high + low) / 4);
  const count = (value) => step && value > 0 ? Math.ceil(value / step - 1e-9) : 0;
  while (count(high) + count(low) > 4) {
    step = niceUp(step * 1.01);
  }
  return { step, above: count(high), below: count(low) };
}
function priceColor(share) {
  return `color-mix(in oklab, var(--error-color, #db4437) ${Math.round(share * 100)}%, var(--success-color, #43a047))`;
}
function priceLine(list) {
  const prices = list.map(({ price }) => price).filter((price) => price !== void 0);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  const color = ({ price }) => price === void 0 ? "transparent" : priceColor(between(price, low, high));
  return `linear-gradient(to right, ${list.map((slot, index) => `${color(slot)} ${(index + 0.5) / list.length * 100}%`).join(", ")})`;
}
function stepped(value, step, direction, min, max) {
  const places = Math.round(value / step * 1e6) / 1e6;
  const next = (direction > 0 ? Math.floor(places) + 1 : Math.ceil(places) - 1) * step;
  return Math.round(Math.min(max, Math.max(min, next)) * 1e6) / 1e6;
}

// src/const.ts
var CARD_VERSION = "2.0.0";
var DOMAIN = "ev_charging_programs";

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "EV charging",
    description: "What the car's charging does and why, from the EV charging programs integration",
    invalid_configuration: "Invalid configuration",
    invalid_history_days: "Invalid history_days. It must be a whole number from 1 to 60.",
    invalid_car_entities: "Invalid car_entities. It must be a list of entities.",
    invalid_chart_hours: "Invalid chart_hours. It must be a number from 1 to 100.",
    no_charger: "Select a charger in the card's settings",
    not_found: "Charger not found",
    unavailable: "The charger's data is not available right now",
    invalid_option: "Unknown value in {options}",
    invalid_size: "Invalid height. rows must be a whole number of at least {options}, height at least {pixels}, and list_rows a positive whole number."
  },
  mode: {
    program: "Program",
    always: "Always on",
    blocked: "Blocked"
  },
  status: {
    not_plugged: "Not plugged in",
    home_not_plugged: "Home, not plugged in",
    not_responding: "Not responding",
    full: "Battery full",
    charging: "Charging",
    waiting_for_car: "Waiting",
    blocked: "Blocked",
    price_too_high: "Too expensive",
    no_price: "No price",
    waiting_for_period: "Waiting",
    waiting_for_slot: "Waiting",
    waiting_for_prices: "Awaiting prices",
    target_reached: "Ready",
    target_unavailable: "No target",
    too_late: "Too late",
    unavailable: "Not available",
    off: "Control off"
  },
  charger: {
    charging: "The charger is charging",
    charging_power: "The charger is charging at {power} kW",
    paused: "The charger is paused",
    full: "The charger is waiting, the car takes no power",
    not_plugged: "The car isn't plugged in",
    unavailable: "The charger's state isn't known"
  },
  reason: {
    not_starting: "Charging doesn't start",
    not_stopping: "Charging doesn't stop"
  },
  sentence: {
    finish: "Ready at about {time}",
    pause: "Pauses at {pause}, ready at {time}",
    starts: "Charging starts at {time}",
    latest: "Charging starts by {time}",
    limit: "The limit is {limit}",
    unreachable: "Can't reach the target in time",
    power: "{power} kW",
    power_finish: "{power} kW, ready at about {time}",
    power_pause: "{power} kW, pauses at {pause}, ready at {time}",
    waiting_for_car: "The car hasn't asked for a charge",
    target_reached: "Target of {target} reached",
    target_unavailable: "The target can't be calculated",
    too_late: "The ready-by time has passed",
    leaving: "{mode} when the car leaves"
  },
  card: {
    history: "History",
    charges: "Charges",
    since: "since {date}",
    energy: "Energy",
    cost: "Cost",
    mean_price: "Average price",
    no_sessions: "No charging history",
    history_failed: "The history is not available right now",
    close: "Close",
    plan: "Plan",
    so_far: "{cost} so far",
    estimate: "estimate {cost}",
    of: "{done} of {total} kWh",
    target: "Target {value}",
    charges_now: "Charges",
    charged: "Charged",
    idle: "Doesn't charge",
    ready_by: "Ready by",
    chart: "Charging plan",
    battery: "Battery level",
    power: "Power",
    finish: "Ready",
    last_charge: "Last charge",
    its_cost: "Its cost",
    month_energy: "This month",
    month_cost: "Cost this month",
    price_limit: "Price limit",
    target_label: "Target",
    target_percent: "Battery level",
    target_energy: "Charged energy",
    target_time: "Charging time",
    learning: "Learning the charging power, one charge needed",
    less: "Less",
    more: "More",
    modes: "Charging mode",
    turn_on: "Turn control on",
    turn_off: "Turn control off",
    loading: "Loading\u2026",
    only_under: "Charge only under",
    about_program: "What the program does",
    leaving: "When the car leaves, change to",
    leaving_stay: "Keep the current mode",
    edit_program: "Edit the program"
  },
  program: {
    list: "Programs",
    new: "New program",
    create: "New program",
    in_use: "In use",
    name: "Name",
    add_period: "Add period",
    delete_period: "Remove period",
    days: "Starts on",
    clock: "Time",
    start: "Period start",
    end: "Period end",
    charging: "Charging",
    otherwise: "At other times",
    always_base: "Always",
    save: "Save",
    delete: "Delete",
    confirm_delete: "Confirm deletion",
    kind_ready: "Ready by the end of the period",
    kind_price: "By price limit",
    kind_always: "All the time",
    kind_none: "No charging",
    every_day: "Every day",
    weekdays: "Weekdays",
    weekends: "Weekends",
    no_days: "No days",
    two_days: "{from} and {to}",
    when: "{days} {start}\u2013{end}",
    under: "under {limit}",
    ready: "{target} by {time}",
    charges_under: "charges when under {limit}",
    ready_under: "{target} by {time} when under {limit}",
    from: "{days} from {start}",
    always: "Charges all the time",
    none: "No charging",
    error_no_name: "The program needs a name",
    error_name_taken: "There is already a program with this name",
    error_no_days: "A period has no days",
    error_overlap: "Periods overlap",
    error_not_saved: "The change failed"
  },
  editor: {
    charger: "Charger",
    show_history_totals: "Summary of the charging history",
    history_view: "How the charging history is shown",
    history_view_chart: "Bar chart",
    history_view_list: "List",
    history_view_none: "Neither",
    history_days: "Length of the charging history in days",
    car_entities: "Car's figures",
    title: "Title",
    title_helper: "Left empty, the title shown is the charging status. With a title of your own, the status is shown under it. If a space is set as its content, the title and the status are hidden. With no title, icon or buttons the whole header is hidden.",
    title_history_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    show_power: "Power button of the charging control",
    show_battery: "Battery level",
    show_plan: "Energy and cost of the plan and the charge",
    show_chart: "Chart",
    show_legend: "Legend",
    show_modes: "Charging modes",
    show_settings: "Mode's settings",
    show_car: "Car's figures",
    show_session: "Charges' figures",
    show_history: "Button for the charging history",
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    layout_history: "Charging history",
    shown: "Details shown",
    chart: "Chart",
    chart_prices: "Plan over prices",
    chart_timeline: "Timeline",
    chart_rows: "Height of the chart, in rows",
    chart_rows_helper: "Rows mean the rows of a sections view",
    list_rows: "Greatest height of the list of days, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls.",
    read_only: "Read only",
    read_only_helper: "The card gets no buttons. Meant for a static dashboard, such as a kiosk screen without touch.",
    car_none: "No figures",
    car_add: "Add a figure",
    car_new: "New figure",
    entity: "Entity",
    name: "Name",
    name_helper: "Left empty, the entity's name is used",
    chart_hours: "Length of the chart in hours",
    chart_hours_helper: "Left empty, no chart is shown",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove"
  },
  short: {
    always: "Charges at any price",
    blocked: "The car isn't charged",
    off: "The charger isn't controlled"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Auton lataus",
    description: "Mit\xE4 auton lataus tekee ja miksi, EV charging programs -integraatiosta",
    invalid_configuration: "Virheellinen m\xE4\xE4ritys",
    invalid_history_days: "Virheellinen history_days. Sen on oltava kokonaisluku v\xE4lilt\xE4 1\u201360.",
    invalid_car_entities: "Virheellinen car_entities. Sen on oltava lista entiteeteist\xE4.",
    invalid_chart_hours: "Virheellinen chart_hours. Sen on oltava luku v\xE4lilt\xE4 1\u2013100.",
    no_charger: "Valitse laturi kortin asetuksista",
    not_found: "Laturia ei l\xF6ydy",
    unavailable: "Laturin tiedot eiv\xE4t ole juuri nyt saatavilla",
    invalid_option: "Tuntematon arvo asetuksessa {options}",
    invalid_size: "Virheellinen korkeus. Arvon rows on oltava kokonaisluku ja v\xE4hint\xE4\xE4n {options}, arvon height v\xE4hint\xE4\xE4n {pixels} ja arvon list_rows positiivinen kokonaisluku."
  },
  mode: {
    program: "Ohjelma",
    always: "Aina p\xE4\xE4ll\xE4",
    blocked: "Estetty"
  },
  status: {
    not_plugged: "Ei kytketty",
    home_not_plugged: "Kotona, ei kytketty",
    not_responding: "Ei vastaa",
    full: "Akku t\xE4ynn\xE4",
    charging: "Latautuu",
    waiting_for_car: "Odottaa",
    blocked: "Estetty",
    price_too_high: "Liian kallista",
    no_price: "Ei hintatietoa",
    waiting_for_period: "Odottaa",
    waiting_for_slot: "Odottaa",
    waiting_for_prices: "Odottaa hintoja",
    target_reached: "Valmis",
    target_unavailable: "Ei tavoitetta",
    too_late: "My\xF6h\xE4ss\xE4",
    unavailable: "Ei saatavilla",
    off: "Ohjaus pois"
  },
  charger: {
    charging: "Laturi lataa",
    charging_power: "Laturi lataa {power} kW",
    paused: "Laturi on tauolla",
    full: "Laturi odottaa, auto ei ota virtaa",
    not_plugged: "Autoa ei ole kytketty",
    unavailable: "Laturin tilaa ei tiedet\xE4"
  },
  reason: {
    not_starting: "Lataus ei k\xE4ynnisty",
    not_stopping: "Lataus ei pys\xE4hdy"
  },
  sentence: {
    finish: "Valmis noin klo {time}",
    pause: "Tauko klo {pause}, valmis klo {time}",
    starts: "Lataus alkaa klo {time}",
    latest: "Lataus alkaa viimeist\xE4\xE4n klo {time}",
    limit: "Raja on {limit}",
    unreachable: "Tavoitetta ei saavuteta ajoissa",
    power: "{power} kW",
    power_finish: "{power} kW, valmis noin klo {time}",
    power_pause: "{power} kW, tauko klo {pause}, valmis klo {time}",
    waiting_for_car: "Auto ei ole pyyt\xE4nyt latausta",
    target_reached: "Tavoite {target} saavutettu",
    target_unavailable: "Tavoitetta ei voi laskea",
    too_late: "Tavoiteaika on jo ohitettu",
    leaving: "auton l\xE4htiess\xE4 {mode}"
  },
  card: {
    history: "Historia",
    charges: "Lataukset",
    since: "alkaen {date}",
    energy: "Energia",
    cost: "Hinta",
    mean_price: "Keskihinta",
    no_sessions: "Ei lataushistoriaa",
    history_failed: "Historia ei ole juuri nyt saatavilla",
    close: "Sulje",
    plan: "Suunnitelma",
    so_far: "{cost} t\xE4h\xE4n asti",
    estimate: "arvio {cost}",
    of: "{done} / {total} kWh",
    target: "Tavoite {value}",
    charges_now: "Lataa",
    charged: "Ladattu",
    idle: "Ei lataa",
    ready_by: "Valmis",
    chart: "Lataussuunnitelma",
    battery: "Akun varaustaso",
    power: "Teho",
    finish: "Valmis",
    last_charge: "Viime lataus",
    its_cost: "Sen hinta",
    month_energy: "T\xE4ss\xE4 kuussa",
    month_cost: "Kulut kuussa",
    price_limit: "Hintaraja",
    target_label: "Tavoite",
    target_percent: "Varaustaso",
    target_energy: "Ladattu energia",
    target_time: "Latauksen kesto",
    learning: "Oppii lataustehoa, tarvitaan yksi lataus",
    less: "V\xE4hemm\xE4n",
    more: "Enemm\xE4n",
    modes: "Lataustapa",
    turn_on: "Ota ohjaus k\xE4ytt\xF6\xF6n",
    turn_off: "Ohjaus pois p\xE4\xE4lt\xE4",
    loading: "Ladataan\u2026",
    only_under: "Lataa vain alle",
    about_program: "Ohjelman sis\xE4lt\xF6",
    leaving: "Auton l\xE4htiess\xE4 vaihda tilaksi",
    leaving_stay: "Pid\xE4 nykyinen tila",
    edit_program: "Muokkaa ohjelmaa"
  },
  program: {
    list: "Ohjelmat",
    new: "Uusi ohjelma",
    create: "Uusi ohjelma",
    in_use: "K\xE4yt\xF6ss\xE4",
    name: "Nimi",
    add_period: "Lis\xE4\xE4 jakso",
    delete_period: "Poista jakso",
    days: "Alkaa",
    clock: "Kello",
    start: "Jakson alku",
    end: "Jakson loppu",
    charging: "Lataus",
    otherwise: "Muulloin",
    always_base: "Aina",
    save: "Tallenna",
    delete: "Poista",
    confirm_delete: "Vahvista poisto",
    kind_ready: "Valmis jakson loppuun menness\xE4",
    kind_price: "Hintarajan mukaan",
    kind_always: "Koko ajan",
    kind_none: "Ei ladata",
    every_day: "Joka p\xE4iv\xE4",
    weekdays: "Arkisin",
    weekends: "Viikonloppuisin",
    no_days: "Ei p\xE4ivi\xE4",
    two_days: "{from} ja {to}",
    when: "{days} klo {start}\u2013{end}",
    under: "alle {limit}",
    ready: "{target} klo {time} menness\xE4",
    charges_under: "ladataan, kun alle {limit}",
    ready_under: "{target} klo {time} menness\xE4, kun alle {limit}",
    from: "{days} klo {start} alkaen",
    always: "Lataa koko ajan",
    none: "Ei ladata",
    error_no_name: "Ohjelmalta puuttuu nimi",
    error_name_taken: "Samanniminen ohjelma on jo olemassa",
    error_no_days: "Jaksolta puuttuvat p\xE4iv\xE4t",
    error_overlap: "Jaksot menev\xE4t p\xE4\xE4llekk\xE4in",
    error_not_saved: "Muutos ei onnistunut"
  },
  editor: {
    charger: "Laturi",
    show_history_totals: "Lataushistorian yhteenveto",
    history_view: "Lataushistorian esitystapa",
    history_view_chart: "Pylv\xE4skaavio",
    history_view_list: "Luettelo",
    history_view_none: "Ei kumpaakaan",
    history_days: "Lataushistorian pituus p\xE4iviss\xE4",
    car_entities: "Auton tiedot",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n latauksen tila. Oman otsikon kanssa tila n\xE4ytet\xE4\xE4n otsikon alla. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko ja tila piilotetaan. Ilman otsikkoa, kuvaketta ja painikkeita koko otsikkorivi piilotetaan.",
    title_history_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    show_power: "Latauksen ohjauksen virtapainike",
    show_battery: "Akun varaustaso",
    show_plan: "Suunnitelman ja latauksen energia ja hinta",
    show_chart: "Kaavio",
    show_legend: "Selitteet",
    show_modes: "Lataustavat",
    show_settings: "Lataustavan asetukset",
    show_car: "Auton tiedot",
    show_session: "Latausten tiedot",
    show_history: "Lataushistorian painike",
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    layout_history: "Lataushistoria",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    chart: "Kaavio",
    chart_prices: "Suunnitelma ja hinnat",
    chart_timeline: "Aikajana",
    chart_rows: "Kaavion korkeus rivein\xE4",
    chart_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4",
    list_rows: "P\xE4ivien luettelon suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi luettelo vierii.",
    read_only: "Vain luku",
    read_only_helper: "Kortille ei lis\xE4t\xE4 painikkeita. Tarkoitettu staattiselle kojelaudalle, esim. kioskin\xE4yt\xF6lle, joka ei tue kosketusta.",
    car_none: "Ei auton tietoja",
    car_add: "Lis\xE4\xE4 tieto",
    car_new: "Uusi tieto",
    entity: "Entiteetti",
    name: "Nimi",
    name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 k\xE4ytet\xE4\xE4n entiteetin nime\xE4",
    chart_hours: "Kuvaajan pituus tunteina",
    chart_hours_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaajaa ei n\xE4ytet\xE4",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista"
  },
  short: {
    always: "Lataa s\xE4hk\xF6n hinnasta riippumatta",
    blocked: "Autoa ei ladata",
    off: "Laturia ei ohjata"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var LAYOUTS = ["full", "line", "history"];
var CHARTS = ["prices", "timeline"];
var DEFAULT_HISTORY_DAYS = 14;
var MAX_HISTORY_DAYS = 60;
var PARTS = [
  "show_power",
  "show_battery",
  "show_plan",
  "show_chart",
  "show_legend",
  "show_modes",
  "show_settings",
  "show_car",
  "show_session",
  "show_history"
];
var HISTORY_VIEWS = ["chart", "list", "none"];
var ICON_MODES = ["auto", "custom"];
function isHistory(config) {
  return config?.layout === "history";
}
function showsPart(config, part) {
  return (config?.[part] ?? true) && !isHistory(config);
}
function historyView(config, counted) {
  const view = config?.history_view ?? "chart";
  return view === "chart" && !counted ? "list" : view;
}
function ownTitle(config) {
  return config?.title == null ? void 0 : String(config.title).trim();
}
function iconModeOf(config) {
  return config?.icon_mode ?? (config?.icon?.trim() ? "custom" : "auto");
}
function hasIcon(config) {
  return iconModeOf(config) === "auto" || Boolean(config?.icon?.trim());
}
function carEntities(config) {
  return (config?.car_entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry).filter((entry) => Boolean(entry?.entity));
}

// src/size.ts
var ROW_STEP_PX = 64;
var ROW_GAP_PX2 = 8;
var PART_GAP = 12;
var EDGES = 2 * 16 + 2 * 1;
var HEADER = 32;
var SUB = 14;
var BATTERY = 36;
var PLAN = 18;
var PROGRESS = 10;
var STRIP = 32;
var STRIP_PRICES = 6;
var MODES = 42;
var SETTINGS = 28;
var TILE = 48;
var TILE_GAP = 8;
var TOTALS = 60;
var HISTORY_CHART = 138;
var MESSAGE = 20;
var DAY = 41;
var CHARGE = 24;
var CHARGES_END = 8;
var LIST_LEAST = 2 * DAY;
var GAP_GROWS = 12;
var CHART_ROWS = [1, 2, 3, 4];
var DEFAULT_CHART_ROWS = 2;
var LEAST_TRAITS = { battery: false, forecast: false, counted: false, priced: false, buttons: false };
function chartHeight(rows) {
  return rows * ROW_STEP_PX - PART_GAP;
}
function overPrices(config, traits) {
  return config.chart !== "timeline" && traits.forecast;
}
var tiles = (count) => {
  const lines = Math.ceil(count / 2);
  return lines ? [lines * TILE + (lines - 1) * TILE_GAP] : [];
};
function hasHeader(config, buttons) {
  return ownTitle(config) !== "" || hasIcon(config) || buttons;
}
function partHeights(config, traits, empty, fill = "preferred") {
  const shows = (part) => showsPart(config, part);
  const battery = shows("show_battery") && traits.battery;
  const curve = overPrices(config, traits);
  return [
    ...hasHeader(config, traits.buttons) ? [HEADER + (!isHistory(config) && ownTitle(config) !== "" ? SUB : 0)] : [],
    ...battery ? [BATTERY] : [],
    ...shows("show_plan") ? [PLAN + (battery ? 0 : PROGRESS)] : [],
    ...shows("show_chart") ? curve ? [chartHeight(fill === "least" ? CHART_ROWS[0] : config.chart_rows ?? DEFAULT_CHART_ROWS)] : [STRIP + (traits.forecast ? STRIP_PRICES : 0)] : [],
    ...shows("show_modes") ? [MODES] : [],
    ...shows("show_settings") ? [SETTINGS] : [],
    ...shows("show_car") ? tiles(carEntities(config).length) : [],
    ...shows("show_session") && traits.counted ? tiles(traits.priced ? 4 : 2) : [],
    ...isHistory(config) && empty ? [MESSAGE] : [],
    ...isHistory(config) && !empty && traits.counted ? [
      ...config.show_history_totals ?? true ? [TOTALS] : [],
      ...historyView(config, traits.counted) === "chart" ? [HISTORY_CHART] : []
    ] : []
  ];
}
function contentHeight(parts2, list) {
  return EDGES + parts2.reduce((total, part) => total + part, 0) + PART_GAP * Math.max(parts2.length - 1 + (list ? 1 : 0), 0);
}
function daysHeight(days, open) {
  const opened = days.filter((day) => open.has(day.start)).reduce((sum2, day) => sum2 + day.sessions.length * CHARGE + CHARGES_END, 0);
  return days.length ? days.length * DAY - 1 + opened : 0;
}
function gapGrowth(spare, gaps) {
  return gaps > 0 ? Math.min(Math.max(spare, 0) / gaps, GAP_GROWS) : 0;
}
function rowsFor(pixels) {
  return Math.max(1, Math.ceil((pixels + ROW_GAP_PX2) / ROW_STEP_PX - 1e-9));
}
function wholeRowsFor(pixels) {
  return rowsHeight(rowsFor(pixels));
}

// src/trend.ts
var HOUR_MS2 = 36e5;
var MAX_TREND_HOURS = 100;
var COLUMNS = 150;
function reading(time, state) {
  return state.trim() !== "" && Number.isFinite(Number(state)) ? { time, value: Number(state) } : { time };
}
async function readTrends(hass, hours, now) {
  const trends = /* @__PURE__ */ new Map();
  await Promise.all(
    [...new Set(hours.values())].map(async (span) => {
      const ids = [...hours].filter(([, its]) => its === span).map(([id]) => id);
      const answer = await hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(now - span * HOUR_MS2).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true
      });
      for (const id of ids) {
        trends.set(
          id,
          (answer[id] ?? []).map((row) => reading((row.lc ?? row.lu) * 1e3, row.s))
        );
      }
    })
  );
  return trends;
}
function valueAt(readings, time) {
  return readings.filter((entry) => entry.time <= time).at(-1)?.value;
}
function since(readings, from) {
  const first = readings.filter((entry) => entry.time <= from).at(-1);
  return [...first ? [{ ...first, time: from }] : [], ...readings.filter((entry) => entry.time > from)];
}
function thinned(readings, from, to) {
  if (readings.length <= COLUMNS * 2) {
    return readings;
  }
  const columns = /* @__PURE__ */ new Map();
  for (const entry of readings) {
    const column = Math.floor((entry.time - from) / (to - from) * COLUMNS);
    const list = columns.get(column);
    if (list) {
      list.push(entry);
    } else {
      columns.set(column, [entry]);
    }
  }
  return [...columns.values()].flatMap((list) => {
    const known = list.filter((entry) => entry.value !== void 0);
    const kept = /* @__PURE__ */ new Set([list[0], list[list.length - 1]]);
    if (known.length) {
      kept.add(known.reduce((low, entry) => entry.value < low.value ? entry : low));
      kept.add(known.reduce((high, entry) => entry.value > high.value ? entry : high));
    }
    return list.filter((entry) => kept.has(entry));
  });
}
function trendPaths(readings, from, to, reach = []) {
  const list = thinned(since(readings, from), from, to);
  const values = list.flatMap(({ value }) => value === void 0 ? [] : [value]);
  if (!values.length) {
    return void 0;
  }
  const low = Math.min(...values, ...reach);
  const high = Math.max(...values, ...reach);
  const x2 = (time) => Math.round((time - from) / (to - from) * 1e4) / 10;
  const bottom = low === 0 ? 99 : 92;
  const flat = low === 0 ? bottom : 50;
  const y3 = (value) => high > low ? Math.round((bottom - (value - low) / (high - low) * (bottom - 8)) * 10) / 10 : flat;
  let line = "";
  let area = "";
  let run;
  const end = (time) => {
    if (run) {
      line += `${run.path}H${x2(time)}`;
      area += `${run.path}H${x2(time)}V100H${run.start}Z`;
      run = void 0;
    }
  };
  for (const { time, value } of list) {
    if (value === void 0) {
      end(time);
    } else if (run) {
      run.path += `H${x2(time)}V${y3(value)}`;
    } else {
      run = { start: x2(time), path: `M${x2(time)} ${y3(value)}` };
    }
  }
  end(to);
  return { line, area };
}
function midnights(from, to, zone) {
  const list = [];
  let at = nextTime("00:00", from, zone);
  while (at < to) {
    list.push(at);
    at = nextTime("00:00", at + HOUR_MS2, zone);
  }
  return list;
}

// src/editor.ts
var DEFAULTS = {
  layout: "full",
  icon_mode: "auto",
  icon_color: true,
  chart: "prices",
  chart_rows: DEFAULT_CHART_ROWS,
  show_history_totals: true,
  history_view: "chart",
  history_days: DEFAULT_HISTORY_DAYS,
  read_only: false
};
var TYPED = ["title", "chart_rows", "history_days", "list_rows"];
var number = (name, min, max, unit) => ({
  name,
  selector: { number: { min, max, step: 1, mode: "box", ...unit ? { unit_of_measurement: unit } : {} } }
});
var EvChargeCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:ev-charge-card" };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const { config } = this;
    const text = (key) => this.text(key);
    const shows = (part) => showsPart(config, part);
    const header = [
      layoutField(LAYOUTS, text),
      { name: "title", selector: { text: {} } },
      dropdown("icon_mode", ICON_MODES, text),
      ...iconModeOf(config) === "custom" ? [{ name: "icon", selector: { icon: {} } }] : [],
      // The history alone has no status to colour its icon by.
      ...hasIcon(config) && !isHistory(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : [],
      { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } }
    ];
    const readOnly = { name: "read_only", selector: { boolean: {} } };
    const history = (held) => [
      { name: "show_history_totals", selector: { boolean: {} } },
      dropdown("history_view", HISTORY_VIEWS, text),
      number("history_days", 1, MAX_HISTORY_DAYS),
      ...config.history_view === "list" ? listRowsField(held) : []
    ];
    if (isHistory(config)) {
      const schema = [...header, ...history(heightStyle(config, "grid") !== ""), readOnly];
      return this.form(schema, this.data(), (value) => this.changed(value));
    }
    const first = [
      ...header,
      shownField(
        PARTS.filter((part) => part !== "show_legend" || shows("show_chart") && config.chart !== "timeline"),
        (part) => text(`editor.${part}`)
      ),
      ...shows("show_chart") ? [
        dropdown("chart", CHARTS, text),
        ...config.chart === "timeline" ? [] : [number("chart_rows", CHART_ROWS[0], CHART_ROWS[CHART_ROWS.length - 1])]
      ] : []
    ];
    const last = [
      // Read only, there is no button to open it with.
      ...shows("show_history") && !config.read_only ? history(false) : [],
      readOnly
    ];
    return b2`${this.form(first, this.data(), (value) => this.changed(value))} ${shows("show_car") ? this.car() : A}
        ${this.form(last, this.data(), (value) => this.changed(value))}`;
  }
  form(schema, data, changed) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => entry.name === "title" && isHistory(this.config) ? helperOf((key) => this.text(key), "title_history", this.text("card.charges")) : helperOf((key) => this.text(key), entry.name)}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed({ ...event.detail.value });
    }}
        ></ha-form>`;
  }
  /** The defaults are shown in the form but left out of the configuration. */
  data() {
    const parts2 = isHistory(this.config) ? {} : { shown: PARTS.filter((part) => showsPart(this.config, part)) };
    return { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config), ...parts2 };
  }
  changed({ shown, ...value }) {
    const offered = PARTS.filter((part) => part !== "show_legend" || showsPart(this.config, "show_chart"));
    for (const part of Array.isArray(shown) ? offered : []) {
      value[part] = shown.includes(part) ? void 0 : false;
    }
    if (value.icon_mode === "auto") {
      delete value.icon;
    }
    for (const [key, set] of Object.entries(value)) {
      if (set === void 0 || set === null || set === "" || DEFAULTS[key] === set) {
        delete value[key];
      }
    }
    this.set(value, TYPED);
  }
  set(config, typed) {
    const waits = typedOnly(config, this.config, typed);
    this.config = config;
    this.typing.changed(waits);
  }
  // ---- The car's figures ----
  /** The figures in one form. One just added has no entity yet. */
  figures() {
    return (this.config.car_entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry);
  }
  car() {
    const figures = this.figures();
    const texts = { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") };
    return editorList(
      figures.map((figure, index) => {
        const entity = this.hass?.states[figure.entity];
        const name = figure.name || entity && (this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || entity.attributes.friendly_name) || figure.entity;
        return {
          icon: figure.chart_hours ? "mdi:chart-line" : "mdi:car-info",
          title: name || this.text("editor.car_new"),
          sub: name === figure.entity ? "" : figure.entity,
          open: this.open === index,
          toggle: () => this.open = this.open === index ? void 0 : index,
          tools: editorTools(
            index,
            figures.length,
            texts,
            (by) => this.move(index, by),
            () => {
              this.open = void 0;
              this.setFigures(figures.filter((_2, other) => other !== index));
            }
          ),
          form: () => this.form(
            [
              { name: "entity", required: true, selector: { entity: {} } },
              { name: "name", selector: { text: {} } },
              number("chart_hours", 1, MAX_TREND_HOURS, "h")
            ],
            { ...figure },
            (value) => {
              const after = value;
              const waits = typedOnly(after, figure, ["name", "chart_hours"]);
              this.setFigures(
                figures.map((other, at) => at === index ? after : other),
                waits
              );
            }
          )
        };
      }),
      { heading: this.text("editor.car_entities"), none: this.text("editor.car_none"), add: this.text("editor.car_add") },
      () => {
        this.open = figures.length;
        this.setFigures([...figures, { entity: "" }]);
      }
    );
  }
  move(index, by) {
    const figures = this.figures();
    figures.splice(index + by, 0, ...figures.splice(index, 1));
    this.open = this.open === index ? index + by : this.open === index + by ? index : this.open;
    this.setFigures(figures);
  }
  /** A bare entity id where nothing else is set. */
  setFigures(figures, typed = false) {
    const list = figures.map(
      ({ entity, name, chart_hours: hours }) => name || hours ? { entity, ...name ? { name } : {}, ...hours ? { chart_hours: hours } : {} } : entity
    );
    const config = { ...this.config };
    if (list.length) {
      config.car_entities = list;
    } else {
      delete config.car_entities;
    }
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
};
EvChargeCardEditor.styles = editorListStyle;
__decorateClass([
  n4({ attribute: false })
], EvChargeCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], EvChargeCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], EvChargeCardEditor.prototype, "open", 2);
if (!customElements.get("ev-charge-card-editor")) {
  customElements.define("ev-charge-card-editor", EvChargeCardEditor);
}

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts2, hidesBar = () => false) {
    this.host = host;
    this.parts = parts2;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/format.ts
var made = /* @__PURE__ */ new Map();
function once(key, make) {
  const known = made.get(key) ?? make();
  made.set(key, known);
  return known;
}
function dateFormat(language, options) {
  return once(`date ${language} ${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(language, options));
}
function numberFormat(language, options) {
  return once(`number ${language} ${JSON.stringify(options)}`, () => new Intl.NumberFormat(language, options));
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
function revealIn(scroller, first, last) {
  const box = scroller.getBoundingClientRect();
  const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
  if (down > 0) {
    scroller.scrollBy({ top: down, behavior: "smooth" });
  }
}
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookSwitch = /* @__PURE__ */ (() => i`
    .look-switch {
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
        cursor: pointer;
        transition: background-color 0.2s ease;
    }

    .look-switch::before {
        content: "";
        position: absolute;
        top: 3px;
        inset-inline-start: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        transition:
            inset-inline-start 0.2s ease,
            background-color 0.2s ease;
    }

    /* A finger's worth of room around it, which takes none in the layout. */
    .look-switch::after {
        content: "";
        position: absolute;
        inset: -10px -6px;
    }

    .look-switch.on {
        background: color-mix(in srgb, var(--success-color, #43a047) 35%, transparent);
    }

    .look-switch.on::before {
        inset-inline-start: 19px;
        background: var(--success-color, #43a047);
    }

    .look-switch:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .look-switch:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-switch:not(:disabled):hover::before {
            background: var(--primary-text-color);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-switch,
        .look-switch::before {
            transition: none;
        }
    }
`)();
function slideSwitch(on, name, turn) {
  return b2`<button
        type="button"
        role="switch"
        class="look-switch ${on ? "on" : ""}"
        aria-checked=${on ? "true" : "false"}
        aria-label=${name}
        title=${name}
        ?disabled=${on === void 0}
        @click=${turn}
    ></button>`;
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts2, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts2.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts2.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts2.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/plot.ts
var NUMBER_HEIGHT = 15;
var NUMBER_GAP = 3;
var LEGEND_PADDING = 5;
var LEGEND_SHARE = 0.3;
var PLOT_SIDE = 4;
var INSET = PLOT_SIDE + 1;
function alongBars(event, inset = INSET) {
  const plot = event.currentTarget.getBoundingClientRect();
  return Math.min(Math.max((event.clientX - plot.left - inset) / (plot.width - 2 * inset), 0), 1 - 1e-6);
}
function alongKeys(event, at, count) {
  const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[event.key];
  if (next === void 0 || !count) {
    return void 0;
  }
  event.preventDefault();
  return Math.min(Math.max(next, 0), count - 1);
}
var LABEL_SHARE = 0.013;
var labelFits = (share, label) => Math.min(share, 1 - share) >= label.length * LABEL_SHARE;
var labelWithin = (share, label) => Math.min(Math.max(share, label.length * LABEL_SHARE), 1 - label.length * LABEL_SHARE);
var labelsApart = (share, label, other, otherLabel) => Math.abs(share - other) >= (label.length + otherLabel.length + 1) * LABEL_SHARE;
var numbersRoom = (numbers, unit) => numbers.map((number2) => `${number2} ${unit}`).join("\n");
function drawnScale(card) {
  const own = parseFloat(getComputedStyle(card).width) || card.offsetWidth;
  return card.getBoundingClientRect().width / own || 1;
}
function fitLegend(legend, plot, scale) {
  if (!legend || !plot?.clientHeight) {
    return { share: 0, covers: 0 };
  }
  const room = (plot.querySelector("[data-room]")?.offsetWidth ?? 0) + 2 * NUMBER_GAP;
  legend.style.width = "";
  const entries = [...legend.children].map((entry) => entry.getBoundingClientRect());
  const width = Math.max(...entries.map((entry) => entry.right)) - Math.min(...entries.map((entry) => entry.left));
  legend.style.width = `${Math.ceil(width / scale + 2 * LEGEND_PADDING)}px`;
  const part = (height) => Math.min(Math.round(height / plot.clientHeight * 100) / 100, 1);
  return {
    share: part(legend.offsetHeight + 2 * NUMBER_GAP),
    covers: legend.offsetLeft < room ? part(legend.offsetHeight) : 0
  };
}
var plotStyles = i`
    .chart {
        display: flex;
        flex-direction: column;
        min-height: 0;
    }
    /* The popup is beside the plot, which clips what it holds. */
    .frame {
        position: relative;
        flex: 1 1 0;
        min-height: 0;
        display: flex;
    }
    .frame > .look-plot {
        flex: 1 1 0;
        min-width: 0;
    }
    /* Each number is under its line, over the bars. */
    .numbers {
        position: absolute;
        inset: 0;
        container-type: size;
        pointer-events: none;
    }
    .numbers [data-room]::before {
        content: attr(data-room);
        white-space: pre;
    }
    .numbers [data-room] {
        visibility: hidden;
        font-style: normal;
    }
    .numbers .look-plate {
        left: ${NUMBER_GAP}px;
        margin-top: ${NUMBER_GAP}px;
        font-variant-numeric: tabular-nums;
    }
    .numbers.rate .look-plate {
        left: auto;
        right: ${NUMBER_GAP}px;
    }
    /* A low chart has room for the first number only. */
    @container (max-height: 72px) {
        .numbers span + span {
            display: none;
        }
    }
    .look-plate.look-legend {
        top: ${NUMBER_GAP}px;
        right: ${NUMBER_GAP}px;
        box-sizing: border-box;
        max-width: calc(100% - ${2 * NUMBER_GAP}px);
        max-height: calc(100% - ${2 * NUMBER_GAP}px);
        overflow: hidden;
        flex-wrap: wrap;
        gap: 0 10px;
    }
    .look-legend > span {
        display: flex;
        align-items: center;
        min-width: 0;
        max-width: 100%;
        white-space: nowrap;
    }
    .dot {
        display: inline-block;
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: 2px;
        margin-inline-end: 5px;
    }
    /* As wide as the bars, so its labels are under them. */
    .axis {
        flex: none;
        position: relative;
        margin: 0 ${INSET}px;
        height: 18px;
        box-sizing: border-box;
        padding-top: 4px;
        font-size: 10.5px;
        line-height: 14px;
        font-variant-numeric: tabular-nums;
        color: var(--secondary-text-color);
    }
    .axis span {
        position: absolute;
        transform: translateX(-50%);
        white-space: nowrap;
    }
    .tip {
        display: flex;
        flex-direction: column;
        min-width: 120px;
        max-width: 70%;
    }
    .tip > span {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        color: var(--secondary-text-color);
    }
    /* A name too long for the popup wraps under itself, and its amount stays on the right. */
    .tip > span > :first-child {
        display: flex;
        min-width: 0;
        white-space: normal;
    }
    .tip > span > :last-child {
        flex: none;
    }
    .tip .dot {
        margin-top: 3.5px;
    }
    .tip .rule {
        margin-top: 2px;
        padding-top: 3px;
        border-top: 1px solid var(--divider-color);
    }
    .tip em {
        font-style: normal;
        color: var(--primary-color);
    }
`;

// node_modules/lit-html/directive.js
var t3 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t5) => (...e6) => ({ _$litDirective$: t5, values: e6 });
var i5 = class {
  constructor(t5) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t5, e6, i6) {
    this._$Ct = t5, this._$AM = e6, this._$Ci = i6;
  }
  _$AS(t5, e6) {
    return this.update(t5, e6);
  }
  update(t5, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t4 } = j;
var r6 = (o6) => void 0 === o6.strings;
var m2 = {};
var p3 = (o6, t5 = m2) => o6._$AH = t5;

// node_modules/lit-html/directives/live.js
var l3 = e5(class extends i5 {
  constructor(r7) {
    if (super(r7), r7.type !== t3.PROPERTY && r7.type !== t3.ATTRIBUTE && r7.type !== t3.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
    if (!r6(r7)) throw Error("`live` bindings can only contain a single expression");
  }
  render(r7) {
    return r7;
  }
  update(i6, [t5]) {
    if (t5 === E || t5 === A) return t5;
    const o6 = i6.element, l4 = i6.name;
    if (i6.type === t3.PROPERTY) {
      if (t5 === o6[l4]) return E;
    } else if (i6.type === t3.BOOLEAN_ATTRIBUTE) {
      if (!!t5 === o6.hasAttribute(l4)) return E;
    } else if (i6.type === t3.ATTRIBUTE && o6.getAttribute(l4) === t5 + "") return E;
    return p3(i6), t5;
  }
});

// src/programs.ts
var DAY2 = 24 * 60;
var WEEK = 7 * DAY2;
var MONDAY = Date.UTC(2024, 0, 1);
var WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
var minutes2 = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
function dayName(day, words, weekday = "short") {
  return words.format(MONDAY + day * DAY2 * 6e4, { weekday, timeZone: "UTC" });
}
function spans(period) {
  const start = minutes2(period.start);
  const length = (minutes2(period.end) - start + DAY2) % DAY2 || DAY2;
  return period.days.map((day) => [day * DAY2 + start, day * DAY2 + start + length]);
}
function problem2(program, others) {
  const name = program.name.trim();
  if (!name) {
    return "no_name";
  }
  if (others.some((other) => other.id !== program.id && other.name.toLowerCase() === name.toLowerCase())) {
    return "name_taken";
  }
  if (program.periods.some((period) => !period.days.length)) {
    return "no_days";
  }
  const taken = program.periods.flatMap(spans).sort(([a3], [b3]) => a3 - b3);
  const round = [...taken, ...taken.slice(0, 1).map(([start, end]) => [start + WEEK, end + WEEK])];
  return round.some(([, end], index) => index + 1 < round.length && end > round[index + 1][0]) ? "overlap" : void 0;
}
function parts(program, day) {
  const midnight = day * DAY2;
  return program.periods.flatMap(
    (period) => spans(period).flatMap(([start, end]) => [
      [start, end],
      [start - WEEK, end - WEEK]
    ]).map(([start, end]) => ({
      kind: period.rule.kind,
      from: (Math.max(start, midnight) - midnight) / DAY2,
      to: (Math.min(end, midnight + DAY2) - midnight) / DAY2
    })).filter(({ from, to }) => to > from)
  );
}
function daysText(days, words) {
  const said = { "0123456": "every_day", "01234": "weekdays", "56": "weekends", "": "no_days" }[[...days].sort().join("")];
  if (said) {
    return words.text(`program.${said}`);
  }
  const on = (day) => days.includes(day % 7);
  const runs2 = [0, 1, 2, 3, 4, 5, 6].filter((day) => on(day) && !on(day + 6)).map((first) => {
    let last = first;
    while (on(last + 1)) {
      last += 1;
    }
    const [from, to] = [first, last % 7].map((day) => dayName(day, words));
    return last === first ? from : last === first + 1 ? words.text("program.two_days", { from, to }) : `${from}\u2013${to}`;
  });
  return upper(runs2.join(", "));
}
function clockText(time, words) {
  return words.format(minutes2(time) * 6e4, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
}
function whenText(period, words) {
  return words.text("program.when", {
    days: daysText(period.days, words),
    start: clockText(period.start, words),
    end: clockText(period.end, words)
  });
}
var TARGET_UNITS = { percent: "%", energy: "kWh", time: "h" };
var priceText = (limit, words) => `${words.number(limit, 0, 3)}\xA0${words.unit}`.trim();
var targetText = (rule, words) => `${words.number(rule.amount, 0, 2)}\xA0${TARGET_UNITS[rule.target]}`;
function ruleText(rule, words, end = "") {
  const under = (limit) => words.text("program.under", { limit: priceText(limit, words) });
  switch (rule.kind) {
    case "price":
      return upper(under(rule.limit ?? 0));
    case "ready": {
      const ready = words.text("program.ready", { target: targetText(rule, words), time: clockText(end, words) });
      return typeof rule.limit === "number" ? `${ready}, ${under(rule.limit)}` : ready;
    }
    default:
      return words.text(`program.${rule.kind}`);
  }
}
function otherwiseText(program, words) {
  return `${words.text("program.otherwise")} ${lower(ruleText(program.base, words))}`;
}
function doing(rule, words, end) {
  if (rule.kind !== "price" && rule.kind !== "ready" || typeof rule.limit !== "number") {
    return lower(ruleText(rule, words, end));
  }
  const limit = priceText(rule.limit, words);
  return rule.kind === "price" ? words.text("program.charges_under", { limit }) : words.text("program.ready_under", { target: targetText(rule, words), time: clockText(end, words), limit });
}
function outlook(program, at, zone, words) {
  const weekday = dateFormat("en-GB", { weekday: "short", timeZone: zone }).format(at);
  const now = WEEKDAYS.indexOf(weekday) * DAY2 + minutes2(clock(at, zone));
  const periodAt = (minute2) => program.periods.find(
    (period2) => spans(period2).some(([start2, end]) => [minute2, minute2 + WEEK].some((each) => start2 <= each && each < end))
  );
  const doingAt = (minute2) => {
    const period2 = periodAt(minute2);
    return doing(period2?.rule ?? program.base, words, period2?.end ?? "");
  };
  const said = doingAt(now);
  const next = program.periods.flatMap(spans).flat().map((edge) => (edge - now + WEEK) % WEEK || WEEK).sort((a3, b3) => a3 - b3).find((away) => doingAt((now + away) % WEEK) !== said);
  if (next === void 0) {
    return upper(said);
  }
  const minute = (now + next) % WEEK;
  const period = periodAt(minute);
  const days = next < DAY2 ? "" : dayName(Math.floor(minute / DAY2), words);
  const start = words.format(minute % DAY2 * 6e4, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  const when = period ? words.text("program.when", { days, start, end: clockText(period.end, words) }) : words.text("program.from", { days, start });
  return `${upper(said)}. ${upper(when.trim())} ${doingAt(minute)}.`;
}

// src/styles.ts
var cardStyles = [
  lookHeader,
  lookScroll,
  fadeStyles,
  lookMessage,
  lookLine,
  lookPlot,
  lookPills,
  lookSwitch,
  lookTip,
  lookDialog,
  plotStyles,
  i`
        :host {
            display: block;
            --charge-color: var(--ev-charge-color, var(--success-color, #43a047));
            --charged-color: color-mix(in srgb, var(--charge-color) 50%, var(--card-background-color, #fff));
            --idle-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            --over-color: color-mix(in srgb, var(--error-color, #db4437) 42%, transparent);
            --past-color: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --charge-ground: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --charge-lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            --charge-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
            --charge-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            --charge-slide: 0.6s ease-out;
            --charge-fold: var(--ha-animation-duration-normal, 250ms) ease;
        }
        /* In a sections view the card fills a cell whose rows are set in the layout tab. */
        :host(:not([in-dialog])) {
            height: 100%;
        }
        ha-card {
            display: flex;
            flex-direction: column;
            gap: calc(${PART_GAP}px + var(--gap-grows, 0px));
            justify-content: safe center;
            box-sizing: border-box;
            position: relative;
            padding: 16px;
            scrollbar-width: thin;
            /* A popup may reach over the card's edge, so nothing is cut. */
            transition: none;
        }
        ha-card.narrow {
            padding: 12px;
        }
        ha-card.narrow > .history {
            --look-pad: 12px;
        }
        ha-card.line {
            padding: 0;
            gap: 0;
        }
        /* The card grows with the day that opens. */
        ha-card.sliding {
            transition: height var(--charge-fold);
        }
        ha-card > * {
            flex: none;
        }
        b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
        }
        button:focus-visible,
        select:focus-visible,
        input:focus-visible,
        .look-plot:focus-visible,
        .strip-bar:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }
        .message {
            font-size: 13px;
            line-height: ${MESSAGE}px;
            color: var(--secondary-text-color);
        }
        .look-line[role="button"] {
            cursor: pointer;
        }
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
            border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
        }
        /* The line keeps its place when there is nothing to say. */
        .look-sub {
            height: 16px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        /* The last button's icon ends where the parts under it do. */
        .buttons {
            flex: none;
            display: flex;
            margin-inline-end: -6px;
        }
        .icon-button {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }
        .icon-button.on {
            color: var(--primary-color);
        }
        .icon-button.close {
            width: 40px;
            height: 40px;
            margin-inline-end: -10px;
        }
        ha-icon {
            display: flex;
        }

        /* The battery and the plan */
        .battery {
            position: relative;
            height: 36px;
            border-radius: 8px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--charge-border);
            background: var(--charge-ground);
        }
        .battery > * {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .battery .level {
            left: 0;
            background: color-mix(in srgb, var(--charge-color) 55%, transparent);
            transition: width var(--charge-slide);
        }
        .battery .added {
            background: repeating-linear-gradient(45deg, var(--charge-color) 0 5px, transparent 5px 10px);
            opacity: 0.4;
            transition:
                left var(--charge-slide),
                width var(--charge-slide);
        }
        .battery .mark {
            width: 2px;
            margin-left: -2px;
            background: var(--primary-text-color);
            transition: left var(--charge-slide);
        }
        .battery .figures {
            inset: 0;
            display: flex;
            align-items: center;
            padding: 0 12px;
            font-size: 12px;
            white-space: nowrap;
        }
        /* Before the target's mark, or at the bar's end when the mark is too far left to reach it there. */
        .battery .figures span {
            position: absolute;
            text-shadow: 0 0 3px var(--card-background-color, #fff);
        }
        .battery .figures b {
            font-size: 15px;
        }
        .plan-line {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            font-size: 13px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .plan-line span {
            flex: none;
        }
        .plan-line b {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .progress {
            height: 4px;
            margin-top: 6px;
            border-radius: 2px;
            overflow: hidden;
            background: var(--charge-track);
        }
        .progress div {
            height: 100%;
            border-radius: 2px;
            background: var(--charge-color);
            transition: width var(--charge-slide);
        }

        /* The charts. The plan's takes the room the rows leave over. */
        .curve {
            flex: 1 1 var(--chart);
            min-height: 52px;
        }
        .strip {
            flex: none;
        }
        .quarters,
        .days-plot,
        .mini {
            cursor: crosshair;
            touch-action: pan-y;
        }
        .quarters svg {
            position: absolute;
            inset: 0 ${PLOT_SIDE}px;
            width: calc(100% - ${2 * PLOT_SIDE}px);
            height: 100%;
            display: block;
            overflow: visible;
        }
        .strip .frame {
            display: block;
            flex: none;
        }
        .strip .axis {
            margin: 0;
        }
        .strip .marked {
            font-weight: 600;
            color: var(--primary-text-color);
        }
        .strip-bar {
            position: relative;
            cursor: crosshair;
            touch-action: pan-y;
        }
        .track {
            position: relative;
            height: 14px;
            border-radius: 7px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--charge-border);
            background: var(--charge-ground);
        }
        .strip-bar i {
            position: absolute;
            top: 0;
            height: 100%;
        }
        .track.split {
            height: 20px;
        }
        .track.split .slot {
            height: 9px;
        }
        .strip-prices {
            position: absolute;
            inset: 10px 0 0;
        }
        .strip-bar .moment {
            top: -3px;
            height: calc(100% + 6px);
            width: 2px;
            margin-left: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
        }
        .strip-bar .now {
            background: var(--primary-color);
        }
        .strip .look-tip {
            bottom: calc(100% + 8px);
        }
        .look-plot line,
        .look-plot path {
            vector-effect: non-scaling-stroke;
        }
        .grid {
            stroke: var(--charge-track);
        }
        .slot.planned {
            fill: var(--charge-color);
            background: var(--charge-color);
        }
        .slot.charged {
            fill: var(--charged-color);
            background: var(--charged-color);
        }
        .slot.idle {
            fill: var(--idle-color);
        }
        /* The price keeps the mode from charging. */
        .slot.over {
            fill: var(--over-color);
        }
        .slot.past {
            fill: var(--past-color);
        }
        .slot.unpriced {
            opacity: 0.35;
        }
        .limit {
            fill: none;
            vector-effect: non-scaling-stroke;
            stroke: var(--warning-color, #ffa600);
            stroke-width: 1.5;
            stroke-dasharray: 4 4;
        }
        .deadline {
            stroke: var(--primary-text-color);
            stroke-width: 1.5;
        }
        .now-line {
            stroke: var(--primary-color);
            stroke-width: 1.5;
            stroke-dasharray: 2 3;
        }
        .track .idle {
            background: var(--charge-lit);
        }
        .pointed {
            fill: var(--primary-text-color);
            background: var(--primary-text-color);
            opacity: 0.16;
        }
        .look-legend i {
            flex: none;
            margin-inline-end: 5px;
        }
        .mark-box {
            width: 10px;
            height: 10px;
            border-radius: 3px;
        }
        .mark-box.planned {
            background: var(--charge-color);
        }
        .mark-box.charged {
            background: var(--charged-color);
        }
        .dash {
            width: 14px;
            border-top: 1.5px dashed var(--warning-color, #ffa600);
        }
        .stem {
            height: 10px;
            border-left: 2px solid var(--primary-text-color);
        }
        .ramp i {
            width: 40px;
            height: 8px;
            margin: 0 5px;
            border-radius: 3px;
            background: linear-gradient(to right in oklab, var(--success-color, #43a047), var(--error-color, #db4437));
        }

        /* The modes */
        .modes {
            position: relative;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--charge-ground);
        }
        .modes button,
        .ghost > div {
            flex: 1 1 auto;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            min-width: 0;
            height: 36px;
            padding: 0 6px;
            border-radius: 8px;
            font-size: 12px;
            /* The icon's height, so both are centred on the same pixels in any font. */
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }
        .modes button.on {
            color: var(--primary-color);
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
        }
        .modes.off button {
            opacity: 0.38;
        }
        .ghost {
            position: absolute;
            visibility: hidden;
            pointer-events: none;
            display: flex;
            gap: 3px;
            width: max-content;
            height: 0;
            overflow: hidden;
        }
        .ghost > div {
            flex: none;
        }
        .modes ha-icon {
            flex: none;
            width: 18px;
            height: 18px;
        }
        .blinks {
            animation: blink 0.8s ease-in-out infinite alternate;
        }
        @keyframes blink {
            to {
                opacity: 0.25;
            }
        }
        .setting {
            display: flex;
            align-items: center;
            height: 32px;
            margin-top: -4px;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .setting > span {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        /* Two lines fill the line's height, so the card is as high whatever the program says. */
        .setting .outlook {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            font-size: 12px;
            line-height: 16px;
            white-space: normal;
        }
        .setting .select {
            flex: 0 1 auto;
            overflow: visible;
        }
        .setting .about {
            margin-inline-start: 4px;
        }
        .bubble {
            position: fixed;
            inset: auto;
            margin: 0;
            box-sizing: border-box;
            overflow-y: auto;
            padding: 10px 12px;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
            border-radius: 10px;
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
            font-size: 13px;
            line-height: 18px;
        }
        .bubble div {
            margin-top: 6px;
        }
        .bubble span {
            display: block;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .bubble > button {
            display: block;
            width: calc(100% + 12px);
            margin-inline: -6px;
            padding: 7px 6px;
            border-radius: 6px;
            text-align: start;
        }
        .bubble > span + button {
            margin-top: 4px;
        }
        .bubble > button.on {
            color: var(--primary-color);
        }

        /* The figures */
        .tiles {
            position: relative;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: ${TILE_GAP}px;
        }
        .tile {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            height: ${TILE}px;
            box-sizing: border-box;
            padding: 6px 10px;
            border-radius: 12px;
            background: var(--charge-ground);
            text-align: start;
        }
        /* The last of an odd number, with a popup after it or without. */
        .tile:nth-child(odd):not(:has(+ .tile)) {
            grid-column: 1 / -1;
        }
        ha-card.narrow .tile {
            gap: 6px;
            padding: 6px 8px;
        }
        .tile-text {
            flex: 0 1 auto;
            min-width: 0;
        }
        .tile-text > * {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .tile-text span {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-text b {
            font-size: 14px;
            line-height: 20px;
            font-weight: 400;
        }
        /* As wide in every tile, whatever its text. */
        .mini {
            flex: 0 0 clamp(36px, 100% - 84px, 120px);
            height: 34px;
            margin-inline-start: auto;
        }
        .mini svg {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            display: block;
        }
        .mini .area {
            fill: var(--primary-color);
            fill-opacity: 0.12;
        }
        .mini .trend {
            fill: none;
            stroke: var(--primary-color);
            stroke-width: 1.5;
            stroke-linejoin: round;
        }
        .mini .at {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 2;
        }

        /* The history */
        .days-label {
            flex: none;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .days-label.chosen {
            color: var(--primary-color);
        }
        .history {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            container-type: inline-size;
        }
        .history > * {
            flex: none;
        }
        .totals {
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: 1fr;
            gap: ${TILE_GAP}px;
        }
        .total {
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: var(--charge-ground);
            white-space: nowrap;
        }
        .total > * {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .total span {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .total b {
            font-size: 18px;
            line-height: 28px;
            font-weight: 400;
        }
        @container (max-width: 380px) {
            .totals {
                grid-auto-columns: auto;
            }
            .total {
                padding-inline: 8px;
            }
            .total b {
                font-size: 14px;
            }
        }
        /* A charge's times on a 12-hour clock need more than the bars' column has here. */
        @container (max-width: 316px) {
            .charge .date {
                width: 10px;
            }
        }
        /* It takes the room the rows leave over. */
        .history > .day-chart {
            flex: 1 1 ${HISTORY_CHART}px;
        }
        .field {
            position: absolute;
            inset: 0;
        }
        /* The bars end under the legend. */
        .field.under-legend {
            top: 24px;
        }
        .rule-line {
            position: absolute;
            left: 0;
            right: 0;
            height: 1px;
            background: var(--charge-track);
        }
        .bars {
            position: absolute;
            inset: 0 ${PLOT_SIDE}px;
            display: flex;
        }
        .bar {
            flex: 1 1 0;
            min-width: 0;
            padding: 0 1px;
            display: flex;
            align-items: flex-end;
            border: none;
            border-radius: 2px;
            background: none;
            font: inherit;
        }
        button.bar {
            cursor: pointer;
        }
        /* The day the totals show: the pointed one's tint, fainter. */
        .bar[aria-pressed="true"] {
            background: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
        }
        .bar.on {
            background: var(--charge-lit);
        }
        .bar:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .bar i {
            width: 100%;
            border-radius: 3px 3px 0 0;
            transition:
                height var(--charge-slide),
                background-color var(--charge-slide);
        }
        .days {
            flex: 1 1 auto;
            min-height: ${LIST_LEAST}px;
            /* Room for the lit line and its focus ring at the start. The end has the scrollbar's. */
            margin-inline-start: -6px;
            padding-inline-start: 6px;
        }
        /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
        .narrow .days {
            --look-before-bar: 5px;
        }
        .day + .day {
            border-top: 1px solid var(--divider-color);
        }
        .day-line,
        .charge {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            text-align: start;
            font-variant-numeric: tabular-nums;
        }
        .day-line {
            position: relative;
            height: 40px;
            font-size: 13px;
            color: var(--primary-text-color);
        }
        .listing {
            position: relative;
        }
        .day > button::after,
        .listing::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        .day > button:focus-visible,
        .listing:focus-visible {
            outline: none;
        }
        .day > button:focus-visible::after,
        .listing:focus-visible::after {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .date {
            flex: none;
            width: 42px;
        }
        .day-bar {
            flex: 1 1 0;
            min-width: 0;
            white-space: nowrap;
        }
        .day-bar i {
            display: block;
            height: 4px;
            border-radius: 2px;
        }
        .amount {
            flex: none;
            width: 60px;
            text-align: end;
            white-space: nowrap;
        }
        .chevron {
            flex: none;
            display: flex;
            justify-content: center;
            width: 15px;
            height: 20px;
            overflow: hidden;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }
        .chevron ha-icon {
            flex: none;
            transition: transform var(--charge-fold);
        }
        .day.open .chevron ha-icon,
        .period.open .chevron ha-icon {
            transform: rotate(90deg);
        }
        .fold {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows var(--charge-fold);
        }
        .day.open .fold,
        .period.open .fold {
            grid-template-rows: 1fr;
        }
        .fold > div {
            min-height: 0;
            overflow: hidden;
        }
        .charge {
            font-size: 12px;
            line-height: 24px;
            color: var(--secondary-text-color);
        }
        .charge:last-child {
            padding-bottom: 8px;
        }

        /* The popups */
        .popup {
            position: fixed;
            /* Placed over the card by the shared placeDialog(). */
            inset: auto;
            margin: 0;
            box-sizing: border-box;
            /* The browser's own keeps a dialog narrower than a card as wide as the window. */
            max-width: none;
            max-height: calc(100dvh - 16px);
            padding: 0;
            overflow: hidden;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
            border-radius: var(--ha-card-border-radius, 12px);
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
            /* As .look-dialog has it. */
            outline: none;
            animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
        }
        .popup[open] {
            display: flex;
        }
        .popup-content {
            flex: 1 1 auto;
            min-width: 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: ${PART_GAP}px;
            padding: 16px;
            box-sizing: border-box;
        }
        .popup-content > :not(.history) {
            flex: none;
        }
        .popup-content > .history {
            flex: 0 1 auto;
        }
        .row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px 8px;
            min-height: 44px;
            padding: 4px 0;
            box-sizing: border-box;
            font-size: 13px;
        }
        .row > span:first-child {
            flex: 1;
            color: var(--secondary-text-color);
        }
        /* A control too wide to be beside its name is under it, still at the end. */
        .row > :last-child {
            margin-inline-start: auto;
        }
        .row + .row {
            border-top: 1px solid var(--charge-track);
        }
        .note {
            padding-bottom: 10px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        select,
        input[type="time"],
        input[type="text"] {
            max-width: 100%;
            box-sizing: border-box;
            height: 32px;
            padding: 0 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: var(--card-background-color, #fff);
            color: var(--primary-text-color);
            font: inherit;
            font-size: 13px;
            color-scheme: light dark;
        }
        .select {
            position: relative;
            display: inline-flex;
            max-width: 100%;
        }
        .select select {
            appearance: none;
            padding-right: 30px;
            text-overflow: ellipsis;
        }
        .select ha-icon {
            position: absolute;
            right: 8px;
            top: 0;
            bottom: 0;
            height: auto;
            align-items: center;
            color: var(--secondary-text-color);
            pointer-events: none;
            --mdc-icon-size: 18px;
        }
        option {
            background: var(--card-background-color, #fff);
            color: var(--primary-text-color);
        }
        option:disabled {
            color: var(--disabled-text-color, #888);
        }
        .stepper {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        /* The number and its unit in one field, as wide as a price needs. */
        .stepper label {
            display: flex;
            align-items: center;
            gap: 3px;
            box-sizing: border-box;
            height: 32px;
            padding: 0 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            cursor: text;
        }
        .stepper label:focus-within {
            border-color: var(--primary-color);
        }
        .stepper input[type="text"] {
            width: 38px;
            height: auto;
            padding: 0;
            border: 0;
            outline: none;
            background: none;
            text-align: end;
            font-variant-numeric: tabular-nums;
        }
        .stepper small {
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .stepper button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            --mdc-icon-size: 18px;
        }
        .stepper button:disabled {
            opacity: 0.4;
        }
        .take {
            flex: none;
            height: 32px;
            padding: 0 16px;
            border-radius: 999px;
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            font-size: 13px;
        }
        .take:disabled,
        .link:disabled {
            opacity: 0.4;
        }

        /* The programs. As high as the dialog lets them be, not as a card in its cell. */
        ev-charge-programs {
            height: auto;
        }
        .body {
            --look-pad: 16px;
            flex: 0 1 auto !important;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            /* It clips, and a text button's hover and focus ring start before the text. */
            margin-inline-start: -12px;
            padding-inline-start: 12px;
        }
        .body > * {
            flex: none;
        }
        .body.list {
            gap: 0;
        }
        /* The thumb would change size on every frame of a slide. */
        .body.sliding::-webkit-scrollbar-thumb {
            background: transparent;
        }
        .body > .row {
            padding: 0;
            min-height: 36px;
            border: 0;
        }
        .row input[type="text"] {
            min-width: 0;
        }
        .row > input[type="text"] {
            flex: 0 1 210px;
        }
        .back {
            margin-inline: -6px 2px;
        }
        .link {
            display: flex;
            align-items: center;
            align-self: flex-start;
            gap: 4px;
            height: 32px;
            margin-inline-start: -8px;
            padding: 0 10px 0 8px;
            border-radius: 16px;
            font-size: 13px;
            font-weight: 500;
            color: var(--primary-color);
            --mdc-icon-size: 18px;
        }
        .link.remove {
            color: var(--error-color, #db4437);
        }
        .foot {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .wrong {
            flex: 1;
            min-width: 0;
            text-align: end;
            font-size: 12px;
            line-height: 16px;
            color: var(--error-color, #db4437);
        }
        .listing {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 8px 0;
            text-align: start;
            font-size: 13px;
            line-height: 18px;
            --mdc-icon-size: 20px;
        }
        .listing + .listing {
            border-top: 1px solid var(--charge-track);
        }
        .listing > span:not(.chevron),
        .summary > span:not(.chevron) {
            flex: 1;
            min-width: 0;
        }
        .listing small,
        .summary small {
            display: block;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .listing em {
            font-size: 12px;
            font-style: normal;
            color: var(--primary-color);
        }
        .period {
            padding: 0 12px;
            border: 1px solid var(--divider-color);
            border-radius: 10px;
        }
        .summary {
            display: flex;
            align-items: center;
            gap: 10px;
            /* As wide as the period's frame, for its focus ring to go around the text. */
            width: calc(100% + 24px);
            margin-inline: -12px;
            padding: 8px 12px;
            border-radius: 9px;
            text-align: start;
            font-size: 13px;
            line-height: 18px;
        }
        .summary:focus-visible {
            outline-offset: -2px;
        }
        .summary i {
            flex: none;
            width: 10px;
            height: 10px;
            border-radius: 50%;
        }
        /* A fold clips, and the controls' focus rings reach past them. */
        .period > .fold {
            margin-inline: -12px;
        }
        .period > .fold > div {
            padding-inline: 12px;
        }
        .fields {
            border-top: 1px solid var(--charge-track);
            padding-bottom: 6px;
        }
        .period > .row > b {
            flex: 1;
        }
        .clocks {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .week-days {
            display: flex;
            gap: 4px;
        }
        .week-days button {
            box-sizing: border-box;
            min-width: 30px;
            height: 28px;
            padding: 0 4px;
            border: 1px solid var(--divider-color);
            border-radius: 14px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .week-days .on {
            color: var(--primary-color);
            border-color: var(--primary-color);
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }
        .kind-ready {
            background: var(--primary-color);
        }
        .kind-price {
            background: var(--warning-color, #ffa600);
        }
        .kind-always {
            background: var(--success-color, #43a047);
        }
        .kind-none {
            background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
        }
        .week {
            display: grid;
            grid-template-columns: max-content 1fr;
            align-items: center;
            gap: 3px 8px;
            font-size: 11px;
            line-height: 14px;
            color: var(--secondary-text-color);
        }
        .day-strip {
            position: relative;
            height: 12px;
            border-radius: 4px;
            overflow: hidden;
            background: var(--charge-track);
        }
        .day-strip i {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .hours {
            position: relative;
            height: 14px;
        }
        .hours span {
            position: absolute;
            white-space: nowrap;
            transform: translateX(-50%);
        }
        .hours span:first-child {
            transform: none;
        }
        .hours span:last-child {
            transform: translateX(-100%);
        }

        /* A tap would leave it on. */
        @media (hover: hover) {
            .icon-button:hover {
                color: var(--primary-text-color);
                background: var(--charge-lit);
            }
            .modes button:not(.on):not(:disabled):hover {
                color: var(--primary-text-color);
            }
            button.tile:hover,
            .day > button:hover::after,
            .listing:hover::after {
                background: var(--charge-lit);
            }
            .day > button:hover .chevron,
            .summary:hover .chevron,
            .listing:hover .chevron {
                color: var(--primary-text-color);
            }
            .stepper button:not(:disabled):hover,
            .stepper label:not(:focus-within):hover,
            .week-days button:not(.on):hover,
            select:hover,
            input[type="time"]:hover,
            input[type="text"]:hover {
                border-color: var(--secondary-text-color);
            }
            .bubble > button:hover {
                background: var(--charge-lit);
            }
            .link:not(:disabled):hover {
                text-decoration: underline;
            }
            .take:not(:disabled):hover {
                filter: brightness(1.1);
            }
        }
        @media (prefers-reduced-motion: reduce) {
            *,
            ha-card.sliding {
                transition: none !important;
                animation: none !important;
            }
        }

        /* As high as the window lets it be, as a whole card is mostly charts, which are no use cut. */
        .look-dialog {
            padding: 0;
            max-height: calc(100dvh - 16px);
            overflow: auto;
            /* Without this the browser draws its own bar in place of the one below. */
            scrollbar-color: auto;
        }
        .look-dialog::-webkit-scrollbar {
            width: 4px;
        }
        .look-dialog::-webkit-scrollbar-thumb {
            border-radius: 999px;
            background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
        }
        @supports not selector(::-webkit-scrollbar) {
            .look-dialog {
                scrollbar-width: thin;
                scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
            }
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
           dialog, whose own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }
    `
];

// src/program-editor.ts
var DAYS = [0, 1, 2, 3, 4, 5, 6];
var KINDS = ["ready", "price", "always", "none"];
var AMOUNTS = {
  percent: [100, 5, 5, 100],
  energy: [10, 1, 0.5, 200],
  time: [3, 0.5, 0.25, 48]
};
var LIMIT_MOST = 1e3;
var SLIDE_MS = 1e3;
function chooser(label, options, chosen, choose) {
  return b2`<span class="select"
        ><select aria-label=${label} .value=${l3(chosen)} @change=${(event) => choose(event.target.value)}>
            ${options.map(
    ([value, name, off]) => b2`<option value=${value} ?selected=${value === chosen} ?disabled=${Boolean(off)}>${name}</option>`
  )}</select
        ><ha-icon icon="mdi:chevron-down"></ha-icon
    ></span>`;
}
var ProgramEditor = class extends i4 {
  constructor() {
    super();
    this.targets = {};
    /** The draft as it was opened. */
    this.opened = "";
    this.openPeriod = -1;
    this.sliding = false;
    this.deleting = false;
    this.busy = false;
    this.create = () => {
      const name = this.words.text("program.new");
      const taken = this.charger.programs.map((program) => program.name);
      let free = name;
      for (let count = 2; taken.includes(free); count += 1) {
        free = `${name} ${count}`;
      }
      const base = this.priced() ? { kind: "price", limit: this.usualLimit() } : { kind: "none" };
      this.edit({ id: "", name: free, base, periods: [] });
    };
    this.slid = (event) => {
      if (event.propertyName === "grid-template-rows" && event.target === event.currentTarget) {
        this.slideEnded();
      }
    };
    this.slideEnded = () => {
      window.clearTimeout(this.slideTimer);
      this.sliding = false;
      const scroller = this.renderRoot.querySelector(".look-scroll");
      const open = this.renderRoot.querySelector(".period.open");
      if (scroller && open) {
        revealIn(scroller, open, open);
      }
    };
    this.addPeriod = () => {
      const periods = this.draft.periods;
      this.change({ periods: [...periods, { days: [...DAYS], start: "21:00", end: "07:00", rule: this.freshRule("ready") }] });
      this.openPeriod = periods.length;
      void this.updateComplete.then(this.slideEnded);
    };
    this.save = () => {
      const { id, ...program } = this.draft;
      return this.ask("save_program", { program: id ? { id, ...program } : program });
    };
    this.deleteProgram = async () => {
      if (!this.deleting) {
        this.deleting = true;
        return;
      }
      await this.ask("delete_program", { program_id: this.draft.id });
    };
    new ScrollFade(this, () => this.renderRoot.querySelectorAll(".look-scroll"));
  }
  /** Whether something changed would be lost by closing. */
  get changed() {
    return this.draft !== void 0 && JSON.stringify(this.draft) !== this.opened;
  }
  willUpdate() {
    if (!this.hasUpdated) {
      this.edit(this.charger.programs.find(({ id }) => id === this.charger.program));
    }
  }
  updated() {
    markBar(this, this.renderRoot.querySelector(".look-scroll"));
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.slideTimer);
  }
  render() {
    const { draft } = this;
    const text = this.words.text;
    return b2`<div class="look-header">
                ${draft ? this.icon("mdi:arrow-left", text("program.list"), () => this.edit(void 0), "back") : A}
                <span class="look-title">${draft ? draft.name.trim() || "\u2013" : text("program.list")}</span>
                ${this.icon("mdi:close", text("card.close"), this.close, "close")}
            </div>
            ${draft ? this.program(draft) : this.list()}`;
  }
  icon(icon, label, act, kind) {
    return b2`<button type="button" class="icon-button ${kind}" title=${label} aria-label=${label} @click=${act}>
            <ha-icon .icon=${icon}></ha-icon>
        </button>`;
  }
  // ---- The list ----
  list() {
    const text = this.words.text;
    return b2`<div class="body list look-scroll">
                ${this.charger.programs.map(
      (program) => b2`<button type="button" class="listing" @click=${() => this.edit(program)}>
                            <span>
                                <b>${program.name}</b>
                                ${this.lines(program).map((line) => b2`<small>${line}</small>`)}
                            </span>
                            ${program.id === this.charger.program ? b2`<em>${text("program.in_use")}</em>` : A}
                            <span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
                        </button>`
    )}
            </div>
            <div class="foot">
                <button type="button" class="link" @click=${this.create}>
                    <ha-icon icon="mdi:plus"></ha-icon>${text("program.create")}
                </button>
            </div>`;
  }
  lines(program) {
    return program.periods.length ? [
      ...program.periods.map(
        (period) => `${whenText(period, this.words)}, ${lower(ruleText(period.rule, this.words, period.end))}`
      ),
      otherwiseText(program, this.words)
    ] : [ruleText(program.base, this.words)];
  }
  edit(program) {
    this.draft = program && structuredClone(program);
    this.opened = JSON.stringify(this.draft);
    this.openPeriod = -1;
    this.deleting = false;
    this.failure = void 0;
  }
  // ---- One program ----
  priced() {
    return this.charger.price_kind === "sensor";
  }
  /** A limit to begin with, from the program itself or the first that has one. */
  usualLimit() {
    const rules = [...this.draft ? [this.draft] : [], ...this.charger.programs].flatMap((program) => [
      program.base,
      ...program.periods.map(({ rule }) => rule)
    ]);
    const limits = rules.flatMap((rule) => "limit" in rule && typeof rule.limit === "number" ? [rule.limit] : []);
    return limits[0] ?? 0.1 / this.charger.price_scale;
  }
  change(changes) {
    this.draft = { ...this.draft, ...changes };
    this.failure = void 0;
    this.deleting = false;
  }
  changePeriod(index, changes) {
    this.change({ periods: this.draft.periods.map((period, at) => at === index ? { ...period, ...changes } : period) });
  }
  program(draft) {
    const text = this.words.text;
    const wrong = problem2(draft, this.charger.programs) ?? this.failure;
    return b2`<div class="body look-scroll ${this.sliding ? "sliding" : ""}">
                <div class="row">
                    <span>${text("program.name")}</span>
                    <input
                        type="text"
                        aria-label=${text("program.name")}
                        maxlength="60"
                        .value=${l3(draft.name)}
                        @input=${(event) => this.change({ name: event.target.value })}
                    />
                </div>
                ${draft.periods.length ? this.week(draft) : A}
                ${draft.periods.map((period, index) => this.period(period, index, index === this.openPeriod))}
                <button type="button" class="link" @click=${this.addPeriod}>
                    <ha-icon icon="mdi:plus"></ha-icon>${text("program.add_period")}
                </button>
                ${this.base(draft)}
            </div>
            <div class="foot">
                ${draft.id && this.charger.programs.length > 1 ? b2`<button type="button" class="link remove" ?disabled=${this.busy} @click=${this.deleteProgram}>
                              ${text(this.deleting ? "program.confirm_delete" : "program.delete")}
                          </button>` : A}
                <span class="wrong" role="status">${wrong ? text(`program.error_${wrong}`) : A}</span>
                <button type="button" class="take" ?disabled=${this.busy || wrong !== this.failure} @click=${this.save}>
                    ${text("program.save")}
                </button>
            </div>`;
  }
  /** The week as a picture: a line for each day, with the periods in their rules' colours. */
  week(draft) {
    return b2`<div class="week" aria-hidden="true">
            ${DAYS.map(
      (day) => b2`<span>${dayName(day, this.words)}</span>
                        <div class="day-strip">
                            ${parts(draft, day).map(
        ({ kind, from, to }) => b2`<i class="kind-${kind}" style="left: ${from * 100}%; width: ${(to - from) * 100}%"></i>`
      )}
                        </div>`
    )}
            <span></span>
            <div class="hours">
                ${[0, 6, 12, 18, 24].map(
      (hour) => b2`<span style="left: ${hour / 24 * 100}%"
                            >${this.words.format(hour * 36e5, { hour: "numeric", timeZone: "UTC" })}</span
                        >`
    )}
            </div>
        </div>`;
  }
  period(period, index, open) {
    const text = this.words.text;
    const { rule } = period;
    const clock2 = (key) => b2`<input
                type="time"
                aria-label=${text(`program.${key}`)}
                .value=${l3(period[key])}
                @change=${(event) => {
      const { value } = event.target;
      if (value) {
        this.changePeriod(index, { [key]: value.slice(0, 5) });
      }
      this.requestUpdate();
    }}
            />`;
    return b2`<div class="period ${open ? "open" : ""}">
            <button type="button" class="summary" aria-expanded=${open} @click=${() => this.togglePeriod(index)}>
                <i class="kind-${rule.kind}"></i>
                <span><b>${whenText(period, this.words)}</b><small>${ruleText(rule, this.words, period.end)}</small></span>
                <span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
            </button>
            <div class="fold" ?inert=${!open} @transitionend=${this.slid}>
                <div>
                    <div class="fields">
                        <div class="row">
                            <span>${text("program.days")}</span>
                            <span class="week-days" role="group" aria-label=${text("program.days")}>
                                ${DAYS.map((day) => {
      const on = period.days.includes(day);
      const days = on ? period.days.filter((other) => other !== day) : [...period.days, day].sort();
      return b2`<button
                                        type="button"
                                        class=${on ? "on" : ""}
                                        aria-pressed=${on}
                                        aria-label=${dayName(day, this.words, "long")}
                                        title=${dayName(day, this.words, "long")}
                                        @click=${() => this.changePeriod(index, { days })}
                                    >
                                        ${dayName(day, this.words)}
                                    </button>`;
    })}
                            </span>
                        </div>
                        <div class="row">
                            <span>${text("program.clock")}</span><span class="clocks">${clock2("start")}–${clock2("end")}</span>
                        </div>
                        <div class="row">
                            <span>${text("program.charging")}</span>
                            ${chooser(
      text("program.charging"),
      KINDS.filter((kind) => kind !== "price" || this.priced() || kind === rule.kind).map((kind) => [
        kind,
        text(`program.kind_${kind}`)
      ]),
      rule.kind,
      (kind) => this.changePeriod(index, { rule: this.freshRule(kind) })
    )}
                        </div>
                        ${rule.kind === "ready" ? this.ready(rule, index) : A}
                        ${rule.kind === "price" ? this.limit(rule.limit, (limit) => this.changePeriod(index, { rule: { ...rule, limit } })) : A}
                        <button type="button" class="link remove" @click=${() => this.removePeriod(index)}>
                            ${text("program.delete_period")}
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
  }
  togglePeriod(index) {
    this.openPeriod = this.openPeriod === index ? -1 : index;
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(this.slideEnded, SLIDE_MS);
  }
  freshRule(kind) {
    if (kind === "price") {
      return { kind, limit: this.usualLimit() };
    }
    const target = this.targets.percent === "ok" ? "percent" : "time";
    return kind === "ready" ? { kind, limit: null, target, amount: AMOUNTS[target][0] } : { kind };
  }
  ready(rule, index) {
    const text = this.words.text;
    const set = (changes) => this.changePeriod(index, { rule: { ...rule, ...changes } });
    const targets = Object.entries({ ...this.targets, [rule.target]: this.targets[rule.target] ?? "ok" });
    const [, step, least, most] = AMOUNTS[rule.target];
    const limited = typeof rule.limit === "number";
    return b2`<div class="row">
                <span>${text("card.target_label")}</span>
                ${chooser(
      text("card.target_label"),
      targets.map(([target, known]) => [target, text(`card.target_${target}`), known !== "ok"]),
      rule.target,
      (target) => set({ target, amount: AMOUNTS[target][0] })
    )}
                ${this.stepper(text("card.target_label"), rule.amount, step, least, most, TARGET_UNITS[rule.target], (amount) => set({ amount }))}
            </div>
            ${Object.values(this.targets).includes("learning") ? b2`<div class="note">${text("card.learning")}</div>` : A}
            ${this.priced() || limited ? b2`<div class="row">
                              <span>${text("card.price_limit")}</span>
                              ${slideSwitch(limited, text("card.price_limit"), () => set({ limit: limited ? null : this.usualLimit() }))}
                          </div>
                          ${limited ? this.limit(rule.limit, (limit) => set({ limit })) : A}` : A}`;
  }
  base(draft) {
    const text = this.words.text;
    const { base } = draft;
    const price = base.kind === "price";
    const when = text(draft.periods.length ? "program.otherwise" : "program.always_base");
    return b2`<div class="period">
            <div class="row">
                <b>${when}</b>
                ${this.priced() || price ? this.pills(when, [
      [text("program.kind_none"), !price, () => this.change({ base: { kind: "none" } })],
      [text("program.kind_price"), price, () => price || this.change({ base: this.freshRule("price") })]
    ]) : b2`<span>${text("program.kind_none")}</span>`}
            </div>
            ${price ? this.limit(base.limit, (limit) => this.change({ base: { kind: "price", limit } })) : A}
        </div>`;
  }
  limit(limit, set) {
    const label = this.words.text("card.only_under");
    const step = this.charger.price_scale < 1 ? 1 : 0.01;
    return b2`<div class="row">
            <span>${label}</span>${this.stepper(label, limit, step, -LIMIT_MOST, LIMIT_MOST, this.words.unit, set)}
        </div>`;
  }
  pills(label, options) {
    return b2`<span class="look-pills" role="group" aria-label=${label}>
            ${options.map(
      ([name, on, act]) => b2`<button type="button" class="look-pill ${on ? "on" : ""}" aria-pressed=${on} @click=${act}>${name}</button>`
    )}
        </span>`;
  }
  /** A number that is stepped with the buttons or typed. */
  stepper(label, value, step, least, most, unit, set) {
    const button = (direction) => {
      const name = this.words.text(direction > 0 ? "card.more" : "card.less");
      return b2`<button
                type="button"
                title=${name}
                aria-label=${name}
                ?disabled=${direction > 0 ? value >= most : value <= least}
                @click=${() => set(stepped(value, step, direction, least, most))}
            >
                <ha-icon icon=${direction > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
    };
    return b2`<span class="stepper"
            >${button(-1)}<label
                ><input
                    type="text"
                    inputmode="decimal"
                    aria-label=${label}
                    .value=${l3(this.words.number(value, 0, 3))}
                    @change=${(event) => {
      const typed = event.target.value.replace(",", ".").replace("\u2212", "-").trim();
      if (typed && Number.isFinite(Number(typed))) {
        set(Math.min(most, Math.max(least, Number(typed))));
      }
      this.requestUpdate();
    }}
                /><small>${unit}</small></label
            >${button(1)}</span
        >`;
  }
  removePeriod(index) {
    this.change({ periods: this.draft.periods.filter((_2, at) => at !== index) });
    this.openPeriod = -1;
  }
  async ask(command, message2) {
    this.busy = true;
    this.failure = void 0;
    try {
      await this.send(command, message2);
      this.close();
    } catch {
      this.failure = "not_saved";
    } finally {
      this.busy = false;
    }
  }
  static get styles() {
    return cardStyles;
  }
};
__decorateClass([
  n4({ attribute: false })
], ProgramEditor.prototype, "charger", 2);
__decorateClass([
  n4({ attribute: false })
], ProgramEditor.prototype, "words", 2);
__decorateClass([
  n4({ attribute: false })
], ProgramEditor.prototype, "targets", 2);
__decorateClass([
  n4({ attribute: false })
], ProgramEditor.prototype, "send", 2);
__decorateClass([
  n4({ attribute: false })
], ProgramEditor.prototype, "close", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "draft", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "openPeriod", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "sliding", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "deleting", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "busy", 2);
__decorateClass([
  r5()
], ProgramEditor.prototype, "failure", 2);
if (!customElements.get("ev-charge-programs")) {
  customElements.define("ev-charge-programs", ProgramEditor);
}

// src/ev-charge-card.ts
var READ_MS = 6e4;
var RETRY_MS = 1e4;
var SHOWN_ENTITIES = ["status", "problem", "enabled", "leaving", "mode", "program", "month_energy", "month_cost"];
var TRENDS_MS = 6e5;
var NARROW_PX = 400;
var SLIDE_MS2 = 1e3;
var BEYOND = 100;
var DASH = "\u2013";
var BUBBLE_GAP = 4;
var OWN_OPTIONS = ["layout", "rows", "height", "grid_options", "layout_options"];
var MODE_ICONS = {
  program: "mdi:calendar-clock",
  always: "mdi:lightning-bolt",
  blocked: "mdi:cancel"
};
var HISTORY_ICON = "mdi:history";
function limitPath(list, width, place) {
  return list.map(({ limit }, index) => {
    if (limit === void 0) {
      return "";
    }
    const joined = list[index - 1]?.limit !== void 0;
    return `${joined ? "L" : "M"}${index * width} ${place(limit)}H${(index + 1) * width}`;
  }).join("");
}
var EvChargeCard = class extends i4 {
  constructor() {
    super();
    this.sessionsFailed = false;
    this.now = Date.now();
    this.openDays = /* @__PURE__ */ new Set();
    this.sliding = false;
    this.trends = /* @__PURE__ */ new Map();
    this.modeForm = "both";
    this.headroom = 0;
    this.covered = 0;
    this.narrow = false;
    this.lineFit = { rest: "words", label: true };
    /** Counts the reads started, so an answer that a later read has overtaken is dropped. */
    this.reads = 0;
    this.askedAt = 0;
    /** Whether the status has changed since the charger was last asked for, to be read at the timer's next tick. */
    this.behind = false;
    /** The entities and hours the charts were last read for, and when. */
    this.trendsOf = "";
    this.trendsAt = 0;
    /** Whether the charger has a battery level, kept through a moment its status can't be read. */
    this.hasBattery = true;
    /** Set while a touch on a figure's chart shows its popup, so the touch isn't also a tap on the figure. */
    this.chartTouched = false;
    // Measured at once, not in the next frame, so a resized card is never painted half settled.
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.outside = (event) => {
      const inside = (name) => event.composedPath().some((target) => target instanceof Element && target.matches(name) && this.renderRoot.contains(target));
      if (this.pointed !== void 0 && !inside(".quarters, .strip-bar")) {
        this.pointed = void 0;
      }
      if (this.pointedDay !== void 0 && !inside(".days-plot")) {
        this.pointedDay = void 0;
      }
      if (this.pointedFigure !== void 0 && !inside(".mini")) {
        this.pointedFigure = void 0;
      }
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) {
        return;
      }
      const inner = document.createElement("ev-charge-card");
      inner.setConfig(
        Object.fromEntries(Object.entries(this.config).filter(([key]) => !OWN_OPTIONS.includes(key)))
      );
      inner.charger = this.charger;
      inner.trends = this.trends;
      inner.hasBattery = this.hasBattery;
      inner.hass = this.hass;
      inner.toggleAttribute("in-dialog", true);
      this.inner = inner;
      dialog.replaceChildren(inner);
      this.openOver(dialog);
      void inner.updateComplete.then(this.place);
    };
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog[open]");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) {
        placeDialog(dialog, card);
      }
    };
    this.dialogResizes = new ResizeObserver(this.place);
    this.wholeClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
    this.leaveChart = () => {
      this.pointed = void 0;
    };
    this.unpoint = (event) => {
      if (event.pointerType !== "touch") {
        this.pointed = void 0;
      }
    };
    /** The popup is in the top layer, so it is placed by hand: over its button, or under it where there is more room. */
    this.placeBubble = (event) => {
      const bubble = event.currentTarget;
      const button = this.renderRoot.querySelector(`.icon-button[popovertarget="${bubble.id}"]`)?.getBoundingClientRect();
      const card = this.renderRoot.querySelector("ha-card")?.getBoundingClientRect();
      if (event.newState !== "open" || !button || !card) {
        return;
      }
      const over = button.top > window.innerHeight - button.bottom;
      bubble.style.maxWidth = `${card.width - 2 * BUBBLE_GAP}px`;
      bubble.style.maxHeight = `${(over ? button.top : window.innerHeight - button.bottom) - 3 * BUBBLE_GAP}px`;
      const left = button.left + button.width / 2 - bubble.offsetWidth / 2;
      bubble.style.left = `${Math.min(Math.max(left, card.left + BUBBLE_GAP), card.right - bubble.offsetWidth - BUBBLE_GAP)}px`;
      bubble.style.top = `${over ? button.top - bubble.offsetHeight - BUBBLE_GAP : button.bottom + BUBBLE_GAP}px`;
    };
    /** Sends a change of the programs, and reads the charger after it. */
    this.send = async (command, message2) => {
      await this.hass.callWS({ type: `${DOMAIN}/${command}`, entry_id: this.config.charger, ...message2 });
      await this.read();
    };
    this.slid = (event) => {
      if (event.propertyName === "grid-template-rows" && event.target === event.currentTarget) {
        this.slideEnded(event.currentTarget.closest(".day"));
      }
    };
    /** Escape, a phone's back and a tap beside the dialog close it, unless that would lose what has been changed. */
    this.keepUnsaved = (event) => {
      if (this.unsaved) {
        event.preventDefault();
      }
    };
    this.closeDialog = () => {
      this.renderRoot.querySelector(".popup")?.close();
    };
    new ScrollFade(this, () => this.renderRoot.querySelectorAll(".look-scroll"));
  }
  static getConfigElement() {
    return document.createElement("ev-charge-card-editor");
  }
  /** The first charger there is, so the card picker's preview shows one. */
  static async getStubConfig(hass) {
    try {
      const entries = await hass?.callWS?.({ type: "config_entries/get", domain: DOMAIN });
      return entries?.length ? { charger: entries[0].entry_id } : {};
    } catch {
      return {};
    }
  }
  setConfig(config) {
    const fail = (key, options = "") => new Error(translate(browserLanguage(), `common.${key}`).replace("{options}", options));
    if (!config) {
      throw fail("invalid_configuration");
    }
    const known = (value, values) => value === void 0 || value === null || values.includes(value);
    const strange = [
      ...known(config.layout, LAYOUTS) ? [] : ["layout"],
      ...known(config.history_view, HISTORY_VIEWS) ? [] : ["history_view"],
      ...known(config.chart, CHARTS) ? [] : ["chart"],
      ...known(config.chart_rows, CHART_ROWS) ? [] : ["chart_rows"],
      ...known(config.read_only, [true, false]) ? [] : ["read_only"],
      ...known(config.icon_mode, ICON_MODES) ? [] : ["icon_mode"],
      ...known(config.icon_color, [true, false]) ? [] : ["icon_color"]
    ];
    if (strange.length) {
      throw fail("invalid_option", strange.join(", "));
    }
    const days = config.history_days;
    if (days != null && !(Number.isInteger(days) && days >= 1 && days <= MAX_HISTORY_DAYS)) {
      throw fail("invalid_history_days");
    }
    if (config.car_entities != null && !Array.isArray(config.car_entities)) {
      throw fail("invalid_car_entities");
    }
    if (carEntities(config).some(
      ({ chart_hours: hours }) => hours != null && !(typeof hours === "number" && hours >= 1 && hours <= MAX_TREND_HOURS)
    )) {
      throw fail("invalid_chart_hours");
    }
    const least = rowsFor(this.leastHeight(config, LEAST_TRAITS));
    if (!validRows(config, least) || !validHeight(config, least) || !validListRows(config)) {
      throw new Error(fail("invalid_size", String(least)).message.replace("{pixels}", String(rowsHeight(least))));
    }
    if (config.charger !== this.config?.charger) {
      this.reads++;
      this.charger = void 0;
      this.sessions = void 0;
      this.sessionsFailed = false;
      this.historyOf = void 0;
      this.failed = void 0;
      this.pointed = void 0;
      this.pointedDay = void 0;
      this.chosen = void 0;
      this.openDays = /* @__PURE__ */ new Set();
      this.hasBattery = true;
    }
    if (config.read_only) {
      this.openDays = /* @__PURE__ */ new Set();
    }
    this.config = config;
  }
  // ---- The height ----
  /** In units of 50 px, for a masonry view. */
  getCardSize() {
    const rows = gridRows(this.config ?? {});
    return Math.ceil((this.isLine() ? 56 : rows ? rows * 64 - 8 : this.ownHeight()) / 50);
  }
  /**
   * The chart and the modes need about a phone's section, so the card takes a whole section, and one at the most. Left to itself it has rows
   * by its settings, so it asks for none, which fits the cell to it.
   */
  getGridOptions() {
    const columns = { columns: 12, min_columns: 12, max_columns: 12 };
    if (this.isLine()) {
      return { ...columns, rows: 1, min_rows: 1, max_rows: 1 };
    }
    const rows = gridRows(this.config ?? {});
    return { ...columns, ...rows ? { rows } : {}, min_rows: rowsFor(this.leastHeight(this.config ?? { type: "" }, this.traits())) };
  }
  isLine() {
    return this.config?.layout === "line";
  }
  /** Until the charger is read it is taken to have everything, which most do. */
  traits() {
    const { charger } = this;
    return {
      battery: this.hasBattery,
      forecast: charger?.forecast ?? true,
      counted: charger?.counts_energy ?? true,
      priced: charger ? charger.price_kind !== "none" : true,
      buttons: this.hasButtons()
    };
  }
  leastHeight(config, traits) {
    const list = isHistory(config) && historyView(config, traits.counted) === "list";
    return contentHeight(partHeights(config, traits, false, "least"), list) + (list ? LIST_LEAST : 0);
  }
  /** Whether the history has charges, or may have until it is read. */
  hasSessions() {
    return this.sessions === void 0 ? !this.sessionsFailed : this.shownSessions().length > 0;
  }
  /** Whether the card has the history's days. */
  hasList() {
    return isHistory(this.config) && historyView(this.config, this.traits().counted) === "list" && this.hasSessions();
  }
  /** What the days take in the card, up to `list_rows`. */
  listed() {
    const most = listHeight(this.config ?? {});
    return this.sessions ? Math.min(daysHeight(this.chargeDays(), this.openDays), most) : most;
  }
  /** What the card's parts take, its list included. */
  content() {
    const list = this.hasList();
    return contentHeight(partHeights(this.config ?? { type: "" }, this.traits(), !this.hasSessions()), list) + (list ? this.listed() : 0);
  }
  ownHeight() {
    return wholeRowsFor(this.content());
  }
  /** Whether the card's height is set from outside: rows of the layout tab, or its own `rows` or `height`. */
  held() {
    return !this.isLine() && heightStyle(this.config ?? {}, this.layout) !== "";
  }
  // ---- The card's life ----
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      const now = Date.now();
      if (!this.behind && now - this.askedAt < (this.failed ? RETRY_MS : READ_MS) - 1e3) {
        return;
      }
      this.now = now;
      void this.read();
      if (this.now - this.trendsAt >= TRENDS_MS) {
        void this.readTrends();
      }
    }, RETRY_MS);
    window.addEventListener("pointerdown", this.outside);
    if (this.hasUpdated) {
      this.now = Date.now();
      void this.read();
      void this.readTrends();
      this.requestUpdate();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    window.clearTimeout(this.slideTimer);
    window.removeEventListener("pointerdown", this.outside);
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
    this.resizes?.disconnect();
    this.observed = void 0;
    this.pointed = void 0;
    this.pointedDay = void 0;
    this.pointedFigure = void 0;
    this.sliding = false;
    this.dialog = void 0;
  }
  /** Home Assistant hands over a new `hass` on every state change, most of which the card doesn't show. */
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) {
      return true;
    }
    const before = changed.get("hass");
    return !before || this.language(before) !== this.language() || before.config?.time_zone !== this.hass?.config?.time_zone || before.user?.is_admin !== this.hass?.user?.is_admin || this.followed().some((id) => before.states[id] !== this.hass?.states[id]);
  }
  followed() {
    return [
      ...SHOWN_ENTITIES.flatMap((key) => this.charger?.entities[key] ?? []),
      ...carEntities(this.config).map(({ entity }) => entity)
    ];
  }
  willUpdate(changed) {
    const config = changed.get("config");
    const before = changed.get("hass");
    const told = ["status", "mode", "program"].flatMap((key) => this.charger?.entities[key] ?? []);
    const changedTold = before ? told.filter((id) => before.states[id] !== this.hass?.states[id]) : [];
    if (changed.has("config") && config?.charger !== this.config?.charger || changed.has("hass") && !before || changedTold.some((id) => before?.states[id]?.state !== this.hass?.states[id]?.state)) {
      this.now = Date.now();
      void this.read();
    } else if (changedTold.length) {
      this.behind = true;
    }
    const targets = this.attribute("targets");
    if (targets) {
      this.hasBattery = this.soc() !== void 0 || targets.percent !== void 0;
    }
    const hours = this.trendHours();
    if (this.hass && JSON.stringify([...hours]) !== this.trendsOf) {
      this.pointedFigure = void 0;
      void this.readTrends();
    } else if (before) {
      const news = [...hours.keys()].filter((id) => before.states[id]?.state !== this.hass?.states[id]?.state);
      if (news.length) {
        this.now = Date.now();
        this.trends = new Map(this.trends);
        for (const id of news) {
          this.trends.set(id, [...this.trends.get(id) ?? [], this.latest(id)]);
        }
      }
    }
  }
  updated(changed) {
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card && this.isConnected && card !== this.observed) {
      this.resizes?.disconnect();
      this.resizes?.observe(card, { box: "border-box" });
      this.observed = card;
    }
    markBar(this, this.renderRoot.querySelector(".look-scroll"));
    this.measure();
    if (changed.has("config") && this.charger && isHistory(this.config) && !this.sessions) {
      void this.readSessions();
    }
  }
  /** What follows the card's width: its padding, what the modes show on their one line, and how the line and the legend fit. */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card?.offsetWidth) {
      return;
    }
    this.narrow = card.offsetWidth < NARROW_PX;
    const modes = card.querySelector(".modes");
    if (modes) {
      const room = modes.clientWidth - 6;
      const fits = [...modes.querySelectorAll(".ghost")].find((ghost) => ghost.offsetWidth <= room);
      this.modeForm = fits?.dataset.form ?? "icon";
    }
    if (this.isLine()) {
      const fit = measureLine(card, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
      return;
    }
    const scale = drawnScale(card);
    const plot = card.querySelector(".curve .look-plot");
    const { share, covers } = fitLegend(plot?.querySelector(".look-legend") ?? null, plot, scale);
    this.headroom = share;
    this.covered = covers;
    for (const days of card.querySelectorAll(".days-plot")) {
      fitLegend(days.querySelector(".look-legend"), days, scale);
    }
    const grows = card.querySelector(":scope > .curve, :scope > .history > :is(.days, .day-chart)") !== null;
    const gaps = partHeights(this.config ?? { type: "" }, this.traits(), !this.hasSessions()).length - 1;
    card.style.setProperty("--gap-grows", `${grows ? 0 : gapGrowth(card.offsetHeight - this.content(), gaps)}px`);
    card.style.overflowY = card.offsetHeight < this.leastHeight(this.config ?? { type: "" }, this.traits()) ? "auto" : "";
  }
  // ---- Drawing ----
  render() {
    const { config, charger } = this;
    if (!this.hass || !config) {
      return A;
    }
    const line = this.isLine();
    const height = line ? "height: 56px" : heightStyle(config, this.layout) || `height: ${this.ownHeight()}px`;
    const classes = [
      ...this.narrow ? ["narrow"] : [],
      ...line ? ["line"] : ["look-dims"],
      ...this.held() ? ["held"] : [],
      ...this.sliding ? ["sliding", "look-sliding"] : []
    ];
    return b2`<ha-card class=${classes.join(" ")} style=${height}>
            ${charger ? line ? this.line(charger) : this.whole(charger) : this.without(line)}
        </ha-card>`;
  }
  /** Why there is no charger to show, under what the configuration itself gives the header. Nothing while it is read. */
  without(line) {
    const reason = !this.config?.charger ? problem("setup", this.text("common.no_charger"), { beside: line }) : this.failed === "not_found" ? problem("missing", this.text("common.not_found"), { beside: line }) : this.failed ? problem("unavailable", this.text("common.unavailable"), { beside: line }) : A;
    if (line) {
      return b2`<div class="look-line look-line-inset">${reason}</div>`;
    }
    const title = ownTitle(this.config);
    const disc = iconModeOf(this.config) === "custom" ? this.disc() : A;
    return b2`${title || disc !== A ? b2`<div class="look-header">${disc}<span class="look-title" title=${title || A}>${title}</span></div>` : A}
        ${reason}`;
  }
  whole(charger) {
    const list = slots(charger, this.now, this.zone());
    const charging = this.entity("status")?.state === "charging";
    const battery = this.shows("show_battery") && this.hasBattery;
    return b2`
            ${this.header(charger)} ${battery ? this.battery(charger) : A}
            ${this.shows("show_plan") ? this.plan(charger, charging, battery) : A}
            ${this.shows("show_chart") ? overPrices(this.config, this.traits()) ? this.curve(charger, list) : this.strip(charger, list) : A}
            ${this.shows("show_modes") ? this.modes() : A} ${this.shows("show_settings") ? this.settings(charger) : A}
            ${this.shows("show_car") ? this.car() : A} ${this.shows("show_session") ? this.session(charger, charging) : A}
            ${isHistory(this.config) ? this.history(charger) : A}
            ${this.dialog === "history" ? this.popup(this.text("card.charges"), this.history(charger), this.daysLabel()) : A}
            ${this.dialog === "program" ? this.programDialog(charger) : A}
        `;
  }
  shows(part) {
    return showsPart(this.config, part);
  }
  entity(key) {
    const id = this.charger?.entities[key];
    return id ? this.hass?.states[id] : void 0;
  }
  attribute(key) {
    return this.entity("status")?.attributes[key] ?? void 0;
  }
  soc() {
    const soc = this.attribute("state_of_charge");
    return typeof soc === "number" ? soc : void 0;
  }
  value(key) {
    const entity = this.entity(key);
    if (!entity) {
      return void 0;
    }
    const value = Number.parseFloat(entity.state);
    return Number.isFinite(value) ? value : void 0;
  }
  // ---- The header ----
  said(charger) {
    const status = this.entity("status")?.state ?? "unavailable";
    return sentence(
      {
        status: status === "unknown" ? "unavailable" : status,
        mode: this.modeName(charger),
        leaving: this.leaving(charger).changes,
        reason: this.entity("problem")?.attributes.reason,
        reachable: this.attribute("reachable"),
        limit: this.attribute("limit"),
        target: this.targetText(),
        charger: this.attribute("charger")
      },
      charger,
      this.now,
      (key, values) => this.text(key, values),
      (at) => this.time(at),
      (value, digits) => this.number(value, 0, digits)
    );
  }
  iconButton(icon, label, act, kind = "", pressed) {
    return b2`<button
            type="button"
            class="icon-button ${kind}"
            title=${label}
            aria-label=${label}
            aria-pressed=${pressed ?? A}
            @click=${act}
        >
            <ha-icon .icon=${icon}></ha-icon>
        </button>`;
  }
  hasPower() {
    return this.shows("show_power") && this.entity("enabled") !== void 0;
  }
  hasButtons() {
    return !this.config?.read_only && (this.hasPower() || this.shows("show_history") || this.shows("show_settings") && Array.isArray(this.entity("leaving")?.attributes.options));
  }
  buttons(charger) {
    const off = this.off();
    return b2`<span class="buttons">
            ${this.shows("show_settings") ? this.leavingMenu(charger) : A}
            ${this.hasPower() ? this.iconButton(
      "mdi:power-standby",
      this.text(off ? "card.turn_on" : "card.turn_off"),
      () => void this.call("enabled", "switch", off ? "turn_on" : "turn_off", {}),
      off ? "" : "on",
      !off
    ) : A}
            ${this.shows("show_history") ? this.iconButton("mdi:history", this.text("card.history"), () => void this.openDialog("history")) : A}
        </span>`;
  }
  /** The icon of the status in its colour, or the user's own. Without a status it is the history's, and plain. */
  disc(said) {
    const icon = iconModeOf(this.config) === "custom" ? this.config?.icon?.trim() : said?.icon ?? HISTORY_ICON;
    const color = this.config?.icon_color === false ? void 0 : said?.color;
    return icon ? b2`<div class="look-disc ${said?.blinks ? "blinks" : ""}" style=${color ? `--look-state: ${color}` : A}>
                  <ha-icon .icon=${icon}></ha-icon>
              </div>` : A;
  }
  /** The status is the title, or under one the user has given. With the title hidden the icon and the buttons stay. */
  header(charger) {
    if (!hasHeader(this.config, this.hasButtons())) {
      return A;
    }
    const buttons = this.config?.read_only ? A : this.buttons(charger);
    const own = ownTitle(this.config);
    if (isHistory(this.config)) {
      const title2 = own ?? this.text("card.charges");
      return b2`<div class="look-header">
                ${this.disc()}<span class="look-title" title=${title2}>${title2}</span>${this.daysLabel()}
            </div>`;
    }
    const said = this.said(charger);
    if (own === "") {
      return b2`<div class="look-header">${this.disc(said)}<span class="look-title"></span>${buttons}</div>`;
    }
    const title = own ?? said.title;
    const detail = own ? [said.title, said.detail].filter(Boolean).join(" \xB7 ") : said.detail;
    return b2`<div class="head">
            <div class="look-header">
                ${this.disc(said)}
                <span class="look-title" role=${own ? A : "status"} title=${title}>${title}</span>${buttons}
            </div>
            <div class="look-sub" role=${own ? "status" : A} title=${detail ?? A}>${detail ?? A}</div>
        </div>`;
  }
  /** What is chosen for when the car leaves, and its name when that changes something. */
  leaving(charger) {
    const chosen = this.entity("leaving")?.state;
    const mode = this.entity("mode")?.state;
    const current = mode === "program" ? this.entity("program")?.state : mode;
    const known = chosen !== void 0 && (MODE_ICONS[chosen] !== void 0 || charger.programs.some(({ name }) => name === chosen));
    return { chosen, changes: known && chosen !== current && !this.off() ? this.leavingName(chosen) : void 0 };
  }
  /** The select has keys for all but the programs, which have their names. */
  leavingName(option) {
    return option === "stay" ? this.text("card.leaving_stay") : MODE_ICONS[option] ? this.text(`mode.${option}`) : option;
  }
  leavingMenu(charger) {
    const options = this.entity("leaving")?.attributes.options;
    if (!Array.isArray(options)) {
      return A;
    }
    const { chosen, changes } = this.leaving(charger);
    const label = this.text("card.leaving");
    return b2`<button
                type="button"
                class="icon-button ${changes ? "on" : ""}"
                title=${changes ? `${label} ${changes}` : label}
                aria-label=${label}
                popovertarget="leaving"
            >
                <ha-icon icon="mdi:car-arrow-right"></ha-icon>
            </button>
            <div id="leaving" class="bubble" popover role="group" aria-label=${label} @toggle=${this.placeBubble}>
                <span>${label}</span>
                ${options.map(
      (option) => b2`<button
                            type="button"
                            class=${option === chosen ? "on" : ""}
                            aria-pressed=${option === chosen}
                            popovertarget="leaving"
                            popovertargetaction="hide"
                            @click=${() => this.select("leaving", option)}
                        >
                            ${this.leavingName(option)}
                        </button>`
    )}
            </div>`;
  }
  /** Whether the integration is turned off, when it leaves the charger alone. */
  off() {
    return this.entity("enabled")?.state === "off";
  }
  battery(charger) {
    const soc = this.soc();
    const planned = this.attribute("planned_energy");
    const added = soc !== void 0 && typeof planned === "number" && charger.capacity ? Math.min(100 - soc, planned / charger.capacity * 100) : 0;
    const target = !this.off() && this.attribute("target") === "percent" ? this.attribute("target_amount") : void 0;
    return b2`<div
            class="battery"
            role="meter"
            aria-label=${this.text("card.battery")}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${soc === void 0 ? A : Math.round(soc)}
        >
            <div class="level" style="width: ${soc ?? 0}%"></div>
            <div class="added" style="left: ${soc ?? 0}%; width: ${added}%"></div>
            ${target === void 0 ? A : b2`<div class="mark" style="left: ${target}%"></div>`}
            <div class="figures">
                <b>${soc === void 0 ? DASH : `${this.number(soc, 0)} %`}</b>
                ${target === void 0 ? A : b2`<span style="right: ${target < 60 ? "12px" : `max(12px, calc(${100 - target}% + 8px))`}"
                              >${this.text("card.target", { value: `${this.number(target, 0)} %` })}</span
                          >`}
            </div>
        </div>`;
  }
  /** The line of what is planned, or while charging, of how far it has come. It is there whatever the mode plans. */
  plan(charger, charging, battery) {
    const priced = charger.price_kind !== "none";
    const session = charging && charger.counts_energy ? charger.session : null;
    const ahead = this.attribute("planned_energy");
    const aheadCost = this.attribute("planned_cost");
    const total = session && typeof ahead === "number" ? session.energy + ahead : void 0;
    const name = !session ? this.text("card.plan") : total === void 0 ? `${this.number(session.energy, 1)} kWh` : this.text("card.of", { done: this.number(session.energy, 1), total: this.number(total, 1) });
    const said = [];
    if (session) {
      if (priced && session.cost !== null) {
        said.push(this.text("card.so_far", { cost: this.money(session.cost) }));
        if (typeof aheadCost === "number") {
          said.push(this.text("card.estimate", { cost: this.money(session.cost + aheadCost) }));
        }
      }
    } else if (typeof ahead === "number") {
      said.push(`${this.number(ahead, 1)} kWh`);
      if (priced && typeof aheadCost === "number") {
        said.push(this.text("card.estimate", { cost: this.money(aheadCost) }));
      }
    }
    const value = said.join(", ") || DASH;
    return b2`<div class="plan">
            <div class="plan-line"><span>${name}</span><b title=${value}>${value}</b></div>
            ${battery ? A : b2`<div class="progress"><div style="width: ${session && total ? session.energy / total * 100 : 0}%"></div></div>`}
        </div>`;
  }
  // ---- The line and its dialog ----
  /** The card in one row, which opens the whole card in a dialog. */
  line(charger) {
    const said = this.said(charger);
    const soc = this.shows("show_battery") ? this.soc() : void 0;
    const level = soc === void 0 ? void 0 : `${this.number(soc, 0)} %`;
    const own = ownTitle(this.config);
    const rest = [
      ...own ? [{ long: said.title }] : [],
      ...level ? [{ long: level, short: level, icon: "mdi:battery", title: `${this.text("card.battery")} ${level}` }] : [],
      ...said.brief ? [{ long: said.brief.text, ...said.brief.short ? { short: said.brief.short, icon: "mdi:clock-outline" } : {} }] : []
    ];
    const label = [own, said.title, said.detail].filter(Boolean).join(", ");
    return b2`<div
                class="look-line look-line-inset look-fit-${this.lineFit.rest}"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                title=${label}
                @click=${this.openWhole}
                @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openWhole();
      }
    }}
            >
                ${this.disc(said)}
                <span class="look-line-main">${own || said.title}</span>
                ${lineRest(rest, this.lineFit)}
            </div>
            <dialog
                class="look-dialog"
                aria-label=${charger.name}
                @close=${this.wholeClosed}
                @pointerdown=${closeBeside}
                @click=${closeBeside}
            ></dialog>`;
  }
  /** Opens a dialog over the card, where it stays through scrolls, resizes and its content's changes. */
  openOver(dialog) {
    dialog.showModal();
    this.place();
    this.dialogResizes.observe(dialog);
    window.addEventListener("resize", this.place);
    window.addEventListener("scroll", this.place, true);
  }
  stopFollowing() {
    this.dialogResizes.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- The charts ----
  curve(charger, list) {
    const prices = list.map((slot) => slot.price).filter((price) => price !== void 0);
    const drawn = [...prices, ...this.limits(list)];
    const high = Math.max(0, ...drawn);
    const low = Math.max(0, ...drawn.map((price) => -price));
    const { step, above, below } = priceScale(high, low);
    const legend = this.shows("show_legend") ? this.legend(charger, list) : [];
    const bottom = below * step;
    const clear = legend.length ? (high + bottom) / (1 - Math.min(this.headroom, LEGEND_SHARE)) - bottom : 0;
    const end = Math.max(above * step, clear);
    const span = end + bottom || 1;
    const place = (value) => (end - value) / span * 100;
    const top = step ? Math.floor(end / step + 1e-9) : 0;
    const ticks = Array.from({ length: top + below + 1 }, (_2, index) => (top - index) * step);
    const width = 1e3 / list.length;
    const across = (name, value) => w`<line class=${name} x1=${-BEYOND} x2=${1e3 + BEYOND} y1=${place(value)} y2=${place(value)} />`;
    return b2`<div class="chart curve" style="--chart: ${chartHeight(this.config?.chart_rows ?? DEFAULT_CHART_ROWS)}px">
            ${this.plot(
      charger,
      list,
      w`${ticks.filter((tick) => place(tick) > 0.01 && place(tick) < 99.99).map((tick) => across("grid", tick))}
                ${list.map(
        (slot, index) => slot.price === void 0 ? (
          // Planned without a known price, such as a charge kept for the safe window.
          slot.planned ? w`<rect class="slot planned unpriced" x=${index * width} width=${width} y="0" height="100" />` : A
        ) : w`<rect class="slot ${this.slotClass(slot)}" x=${(index + 0.08) * width} width=${width * 0.84}
                              y=${place(Math.max(slot.price, 0))} height=${Math.max(0.8, place(Math.min(slot.price, 0)) - place(Math.max(slot.price, 0)))} />`
      )}
                ${this.off() ? A : w`<path class="limit" d=${limitPath(list, width, place)} />`}`,
      // Zero goes without saying.
      b2`${this.numbers(step ? ticks.filter((tick) => tick !== 0) : [], step, charger.price_unit ?? "", place, legend.length ? this.covered : 0)}
                ${legend.length ? b2`<div class="look-plate look-legend">${legend}</div>` : A}`
    )}
            ${this.axis(list)}
        </div>`;
  }
  /** A scale's numbers, each under its line, the first with the unit. Those the legend covers are left out. */
  numbers(ticks, step, unit, place, covered = 0) {
    const number2 = (tick) => this.number(tick, decimals(step));
    return b2`<div class="numbers" aria-hidden="true">
            <i class="look-plate" data-room=${numbersRoom(ticks.map(number2), unit)}></i>
            ${ticks.filter((tick) => !covered || place(tick) >= covered * 100).map(
      (tick, index) => b2`<span class="look-plate" style="top: ${`min(${place(tick)}%, 100% - ${NUMBER_HEIGHT + 2 * NUMBER_GAP}px)`}"
                            >${number2(tick)}${index ? A : ` ${unit}`}</span
                        >`
    )}
        </div>`;
  }
  /** The plan as one bar, whose lower half tells the prices by colour when they are known. */
  strip(charger, list) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const left = (at) => `left: ${(at - from) / (to - from) * 100}%`;
    const across = (start, end) => `${left(start)}; width: ${(end - start) / (to - from) * 100}%`;
    const runs2 = [];
    for (const { start, ...slot } of list) {
      const state = this.slotClass({ ...slot, start, limit: void 0 });
      const last = runs2.at(-1);
      if (last?.state === state) {
        last.end = start + SLOT_MS;
      } else {
        runs2.push({ state, start, end: start + SLOT_MS });
      }
    }
    const deadline = this.deadline(from, to);
    const pointed = list.findIndex((slot) => slot.start === this.pointed);
    return b2`<div class="chart strip">
            <div class="frame">
                <div
                    class="strip-bar"
                    role="img"
                    tabindex="0"
                    aria-label=${this.text("card.chart")}
                    @pointerdown=${(event) => this.point(event, list, 0)}
                    @pointermove=${(event) => this.point(event, list, 0)}
                    @pointerleave=${this.unpoint}
                    @keydown=${(event) => this.pointNext(event, list)}
                    @blur=${this.leaveChart}
                >
                    <div class="track ${charger.forecast ? "split" : ""}">
                        ${runs2.map(({ state, start, end }) => b2`<i class="slot ${state}" style=${across(start, end)}></i>`)}
                        ${charger.forecast ? b2`<div class="strip-prices" style="background: ${priceLine(list)}"></div>` : A}
                        ${pointed < 0 ? A : b2`<i class="pointed" style=${across(list[pointed].start, list[pointed].start + SLOT_MS)}></i>`}
                    </div>
                    ${this.now - from > 2 * SLOT_MS && this.now < to ? b2`<i class="moment now" style=${left(this.now)}></i>` : A}
                    ${deadline === void 0 ? A : b2`<i class="moment" style=${left(deadline)}></i>`}
                </div>
                ${pointed < 0 ? A : this.tip(charger, list[pointed], (pointed + 0.5) / list.length)}
            </div>
            ${this.axis(list, deadline)}
        </div>`;
  }
  /** Shows the quarter under the pointer. */
  point(event, list, inset) {
    this.pointed = list[Math.floor(alongBars(event, inset) * list.length)]?.start;
  }
  /** Moves along the quarters with the keys, from the one under way. */
  pointNext(event, list) {
    const at = this.pointed ?? Math.floor(this.now / SLOT_MS) * SLOT_MS;
    const next = alongKeys(
      event,
      list.findIndex((slot) => slot.start === at),
      list.length
    );
    if (next !== void 0) {
      this.pointed = list[next].start;
    }
  }
  /** The price limits in force in the quarters drawn, each once. */
  limits(list) {
    return this.off() ? [] : [...new Set(list.flatMap(({ limit }) => limit ?? []))];
  }
  slotClass(slot) {
    const state = slot.charged ? "charged" : slot.planned ? "planned" : slot.start + SLOT_MS <= this.now ? "past" : "idle";
    return state === "idle" && !this.off() && slot.limit !== void 0 && (slot.price ?? 0) >= slot.limit ? "over" : state;
  }
  /** The quarters' plot, with what is `drawn` behind the lines of the moments and what is `over` them. */
  plot(charger, list, drawn, over = A) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const across = (at) => (at - from) / (to - from) * 1e3;
    const upright = (name, at) => w`<line class=${name} x1=${across(at)} x2=${across(at)} y1="0" y2="100" />`;
    const deadline = this.deadline(from, to);
    const index = list.findIndex((slot) => slot.start === this.pointed);
    const point = (event) => this.point(event, list);
    return b2`<div class="frame">
            <div
                class="look-plot quarters"
                role="img"
                tabindex="0"
                aria-label=${this.text("card.chart")}
                @pointerdown=${point}
                @pointermove=${point}
                @pointerleave=${this.unpoint}
                @keydown=${(event) => this.pointNext(event, list)}
                @blur=${this.leaveChart}
            >
                <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                    ${drawn}
                    ${index < 0 ? A : w`<rect class="pointed" x=${index / list.length * 1e3} width=${1e3 / list.length} y="0" height="100" />`}
                    ${deadline === void 0 ? A : upright("deadline", deadline)}
                    ${this.now - from > 2 * SLOT_MS && this.now < to ? upright("now-line", this.now) : A}
                </svg>
                ${over}
            </div>
            ${index < 0 ? A : this.tip(charger, list[index], (index + 0.5) / list.length)}
        </div>`;
  }
  /** When the next ready-by period ends, when it is drawn. */
  deadline(from, to) {
    const at = this.off() ? NaN : Date.parse(String(this.attribute("ready_by")));
    return at >= from && at <= to ? at : void 0;
  }
  /** A popup's place beside what is pointed at, on the far side from the nearer edge, so it is never cut by the card. */
  beside(across) {
    return across < 0.5 ? `left: ${across * 100 + 2}%` : `right: ${(1 - across) * 100 + 2}%`;
  }
  tip(charger, slot, across) {
    const power = this.attribute("charging_power");
    const energy = slot.planned && typeof power === "number" ? power / 4 : void 0;
    const doing2 = slot.charged ? "charged" : slot.planned ? "charges_now" : "idle";
    return b2`<div class="look-tip tip" style=${this.beside(across)} aria-hidden="true">
            <b>${this.time(slot.start)}–${this.clockText(slot.start + SLOT_MS)}</b>
            ${slot.price === void 0 ? A : b2`<span>${this.number(slot.price, 2)} ${charger.price_unit ?? ""}</span>`}
            <span
                >${this.text(`card.${doing2}`)}${energy === void 0 || slot.charged ? A : ` ${this.number(energy, 2)} kWh`}${energy === void 0 || slot.charged || slot.price === void 0 ? A : `, ${this.money(slot.price * charger.price_scale * energy)}`}</span
            >
        </div>`;
  }
  /** The hours, and a moment marked among them in place of those it would cover. */
  axis(list, mark) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const hours = (to - from) / HOUR_MS2;
    const marked = mark === void 0 ? "" : this.clockText(mark);
    const place = mark === void 0 ? -1 : labelWithin((mark - from) / (to - from), marked);
    const step = [1, 2, 3, 4, 6].find((every) => hours / every <= 7) ?? 12;
    const ticks = [];
    for (let at = hourStart(from + HOUR_MS2 - 1, this.zone()); at < to; at += HOUR_MS2) {
      const hour = Number(clock(at, this.zone()).slice(0, 2));
      const share = (at - from) / (to - from);
      if (hour % step === 0) {
        const label = hour === 0 ? this.format(at, { weekday: "short" }) : this.format(at, { hour: "numeric" });
        if (labelFits(share, label) && (!marked || labelsApart(share, label, place, marked))) {
          ticks.push({ at: share * 100, label });
        }
      }
    }
    return b2`<div class="axis" aria-hidden="true">
            ${ticks.map((tick) => b2`<span style="left: ${tick.at}%">${tick.label}</span>`)}
            ${marked ? b2`<span class="marked" style="left: ${place * 100}%">${marked}</span>` : A}
        </div>`;
  }
  /** What the colours and lines are, the limit as numbers with the unit. */
  legend(charger, list) {
    const unit = charger.price_unit ?? "";
    const limits = this.limits(list);
    const entries = [
      [list.some((slot) => slot.planned), () => b2`<span><i class="mark-box planned"></i>${this.text("card.charges_now")}</span>`],
      [list.some((slot) => slot.charged), () => b2`<span><i class="mark-box charged"></i>${this.text("card.charged")}</span>`],
      [
        limits.length > 0,
        () => b2`<span><i class="dash"></i>${limits.map((limit) => this.number(limit, 0, 2)).join(" / ")} ${unit}</span>`
      ],
      [
        this.deadline(list[0].start, list[list.length - 1].start + SLOT_MS) !== void 0,
        () => b2`<span><i class="stem"></i>${this.text("card.ready_by")}</span>`
      ]
    ];
    return entries.filter(([shown]) => shown).map(([, entry]) => entry());
  }
  ramp(low, high) {
    return b2`<span class="ramp">${low}<i></i>${high}</span>`;
  }
  // ---- The modes and their settings ----
  modes() {
    const entity = this.entity("mode");
    const options = entity?.attributes.options;
    if (!entity || !Array.isArray(options)) {
      return A;
    }
    const label = (mode, form) => b2`
            ${form === "text" ? A : b2`<ha-icon .icon=${MODE_ICONS[mode] ?? "mdi:ev-station"}></ha-icon>`}
            ${form === "icon" ? A : b2`<span>${this.text(`mode.${mode}`)}</span>`}
        `;
    const name = (mode) => this.text(`mode.${mode}`);
    const off = this.off();
    return b2`<div class="modes ${off ? "off" : ""}" role="group" aria-label=${this.text("card.modes")}>
            ${options.map(
      (mode) => b2`<button
                        type="button"
                        ?disabled=${off || Boolean(this.config?.read_only)}
                        class=${mode === entity.state ? "on" : ""}
                        aria-pressed=${mode === entity.state}
                        title=${name(mode)}
                        aria-label=${name(mode)}
                        @click=${() => this.select("mode", mode)}
                    >
                        ${label(mode, this.modeForm)}
                    </button>`
    )}
            ${["both", "text"].map(
      // Unseen, to measure what fits on one line.
      (form) => b2`<div class="ghost" data-form=${form} aria-hidden="true">
                        ${options.map((mode) => b2`<div>${label(mode, form)}</div>`)}
                    </div>`
    )}
        </div>`;
  }
  /** The program in use, or what the mode does. */
  settings(charger) {
    const mode = this.entity("mode")?.state ?? "";
    if (MODE_ICONS[mode] === void 0 || this.off()) {
      return b2`<div class="setting"><span>${MODE_ICONS[mode] === void 0 ? DASH : this.text("short.off")}</span></div>`;
    }
    const program = this.config?.read_only ? this.programNow(charger) : this.following(charger);
    return b2`<div class="setting">
            ${mode === "program" ? program : b2`<span title=${this.text(`short.${mode}`)}>${this.text(`short.${mode}`)}</span>`}
        </div>`;
  }
  program(charger) {
    return charger.programs.find(({ name }) => name === this.entity("program")?.state);
  }
  modeName(charger) {
    const mode = this.entity("mode")?.state ?? "always";
    return (mode === "program" ? this.program(charger)?.name : void 0) ?? this.text(`mode.${mode}`);
  }
  /** The menu of the programs, and buttons that tell what the one in use does and, for an admin, open it for changes. */
  following(charger) {
    const entity = this.entity("program");
    const names = entity?.attributes.options ?? [];
    const label = this.text("card.about_program");
    return b2`${chooser(
      this.text("mode.program"),
      names.map((name) => [name, name]),
      entity?.state ?? "",
      (name) => this.select("program", name)
    )}
            <button type="button" class="icon-button about" title=${label} aria-label=${label} popovertarget="about">
                <ha-icon icon="mdi:information-outline"></ha-icon>
            </button>
            <div id="about" class="bubble" popover @toggle=${this.placeBubble}>${this.about(charger)}</div>
            ${this.hass?.user?.is_admin ? this.iconButton("mdi:pencil-outline", this.text("card.edit_program"), () => void this.openDialog("program"), "edit") : A}`;
  }
  /** What the program does now and next, where there is nothing to press. */
  programNow(charger) {
    const program = this.program(charger);
    const said = program ? outlook(program, this.now, this.zone(), this.words(charger)) : DASH;
    return b2`<span class="outlook" title=${said}>${said}</span>`;
  }
  about(charger) {
    const program = this.program(charger);
    if (!program) {
      return A;
    }
    const words = this.words(charger);
    return b2`<b>${program.name}</b>
            ${program.periods.map(
      (period) => b2`<div><span>${whenText(period, words)}</span>${ruleText(period.rule, words, period.end)}</div>`
    )}
            <div>
                <span>${this.text(program.periods.length ? "program.otherwise" : "program.always_base")}</span
                >${ruleText(program.base, words)}
            </div>`;
  }
  words(charger) {
    return {
      text: (key, values) => this.text(key, values),
      number: (value, digits, most) => this.number(value, digits, most),
      format: (at, options) => this.format(at, options),
      unit: charger.price_unit ?? ""
    };
  }
  targetText() {
    const unit = TARGET_UNITS[this.attribute("target")];
    return unit && `${this.number(this.attribute("target_amount"), 0, 2)} ${unit}`;
  }
  programDialog(charger) {
    return this.dialogFrame(
      b2`<ev-charge-programs
                class="popup-content"
                .charger=${charger}
                .words=${this.words(charger)}
                .targets=${this.attribute("targets") ?? {}}
                .send=${this.send}
                .close=${this.closeDialog}
            ></ev-charge-programs>`,
      this.text("program.list")
    );
  }
  select(key, option) {
    if (option !== this.entity(key)?.state) {
      void this.call(key, "select", "select_option", { option });
    }
  }
  async call(key, domain, service, data) {
    const id = this.charger?.entities[key];
    if (!id) {
      return;
    }
    try {
      await this.hass?.callService?.(domain, service, data, { entity_id: id });
    } catch {
      this.requestUpdate();
    }
  }
  // ---- The figures ----
  tile(name, value) {
    return b2`<div class="tile" title="${name} ${value}">
            <div class="tile-text"><span>${name}</span><b>${value}</b></div>
        </div>`;
  }
  car() {
    const figures = carEntities(this.config);
    if (!figures.length) {
      return A;
    }
    return b2`<div class="tiles">${figures.map((figure, index) => this.figure(figure, index))} ${this.figureTip(figures)}</div>`;
  }
  figure({ entity: id, name: given, chart_hours: hours }, index) {
    const entity = this.hass?.states[id];
    const name = given || entity && (this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || entity.attributes.friendly_name) || id;
    const value = entity ? this.stateText(entity) : DASH;
    const content = b2`<div class="tile-text" title="${name} ${value}"><span>${name}</span><b>${value}</b></div>
            ${hours ? this.trend(id, hours, index) : A}`;
    if (!entity) {
      return b2`<div class="tile">${content}</div>`;
    }
    return b2`<button
            type="button"
            class="tile"
            aria-label="${name} ${value}"
            @pointerdown=${(event) => {
      this.chartTouched = event.pointerType === "touch" && event.target.closest(".mini") !== null;
    }}
            @pointercancel=${() => {
      this.chartTouched = false;
    }}
            @click=${() => {
      if (this.chartTouched) {
        this.chartTouched = false;
      } else {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
      }
    }}
            @keydown=${(event) => this.pointNextReading(event, id, hours, index)}
            @blur=${() => {
      this.pointedFigure = void 0;
    }}
        >
            ${content}
        </button>`;
  }
  /** Moves along a figure's changes with the keys, from the latest one. */
  pointNextReading(event, id, hours, index) {
    if (!hours) {
      return;
    }
    const times = since(this.trends.get(id) ?? [], this.now - hours * HOUR_MS2).map(({ time }) => time);
    const pointed = this.pointedFigure?.index === index ? this.pointedFigure.time : this.now;
    const next = alongKeys(event, times.filter((time) => time <= pointed).length - 1, times.length);
    if (next !== void 0) {
      this.pointedFigure = { index, time: times[next] };
    }
  }
  stateText(entity, value) {
    return this.hass?.formatEntityState?.(entity, value) ?? value ?? entity.state;
  }
  /** The chart beside a figure, over its latest hours. Empty until its entity has had a number. */
  trend(id, hours, index) {
    const to = this.now;
    const from = to - hours * HOUR_MS2;
    const percent = this.hass?.states[id]?.attributes.unit_of_measurement === "%";
    const paths = trendPaths(this.trends.get(id) ?? [], from, to, percent ? [0, 100] : []);
    const x2 = (time) => (time - from) / (to - from) * 1e3;
    const upright = (time, name) => w`<line class=${name} x1=${x2(time)} x2=${x2(time)} y1="0" y2="100" />`;
    const point = (event) => {
      const box = event.currentTarget.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      this.pointedFigure = { index, time: from + share * (to - from) };
    };
    return b2`<div
            class="look-plot mini"
            @pointerdown=${point}
            @pointermove=${point}
            @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.pointedFigure = void 0;
      }
    }}
        >
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                ${[25, 50, 75].map((y3) => w`<line class="grid" x1="0" x2="1000" y1=${y3} y2=${y3} />`)}
                ${midnights(from, to, this.zone()).map((time) => upright(time, "grid"))}
                ${paths ? w`<path class="area" d=${paths.area} /><path class="trend" d=${paths.line} />` : A}
                ${this.pointedFigure?.index === index ? upright(this.pointedFigure.time, "at") : A}
            </svg>
        </div>`;
  }
  /** What the pointed figure was at the moment, over its tile and inside the card. */
  figureTip(figures) {
    const pointed = this.pointedFigure;
    const { entity: id = "", chart_hours: hours = 0 } = (pointed && figures[pointed.index]) ?? {};
    const entity = this.hass?.states[id];
    if (!pointed || !entity) {
      return A;
    }
    const then = valueAt(this.trends.get(id) ?? [], pointed.time);
    const right = pointed.index % 2 === 1 || pointed.index === figures.length - 1;
    const line = Math.floor(pointed.index / 2);
    const lines = Math.ceil(figures.length / 2);
    const share = 1 - (this.now - pointed.time) / (hours * HOUR_MS2);
    const place = right ? `right: ${(1 - share) * 20}%` : `left: ${25 + share * 20}%`;
    return b2`<div class="look-tip tip" style="${place}; bottom: calc(${(lines - line) / lines * 100}% + 2px)" aria-hidden="true">
            <b>${this.format(pointed.time, { weekday: "short", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" })}</b>
            <span>${then === void 0 ? DASH : this.stateText(entity, String(then))}</span>
        </div>`;
  }
  /** The charge under way, or the last one and the month. */
  session(charger, charging) {
    if (!charger.counts_energy) {
      return A;
    }
    const energy = (value, digits = 1) => value === void 0 ? DASH : `${this.number(value, digits)} kWh`;
    const money = (value) => value === void 0 || value === null ? DASH : this.money(value);
    const facts = [];
    if (charging) {
      const { session } = charger;
      const { finish } = runs(charger, this.now);
      const mean = session ? meanPrice([session]) : void 0;
      facts.push(
        ["power", charger.power === null ? DASH : `${this.number(charger.power, 1)} kW`, true],
        ["charged", energy(session?.energy), false],
        ["finish", finish === void 0 ? DASH : this.time(finish), false],
        ["mean_price", mean === void 0 ? DASH : this.unitPrice(charger, mean), true]
      );
    } else {
      const last = charger.last_session;
      facts.push(
        ["last_charge", energy(last?.energy), false],
        ["its_cost", money(last?.cost), true],
        ["month_energy", energy(this.value("month_energy"), 0), false],
        ["month_cost", money(this.value("month_cost")), true]
      );
    }
    const shown = facts.filter(([, , priced]) => charger.price_kind !== "none" || !priced);
    return b2`<div class="tiles">${shown.map(([key, value]) => this.tile(this.text(`card.${key}`), value))}</div>`;
  }
  // ---- The history ----
  days() {
    return this.config?.history_days ?? DEFAULT_HISTORY_DAYS;
  }
  /** Whether a press on a bar shows its day in the totals. */
  choosable() {
    return (this.config?.show_history_totals ?? true) && !this.config?.read_only && historyView(this.config, this.traits().counted) === "chart";
  }
  chosenDay() {
    if (!this.chosen || !this.choosable()) {
      return void 0;
    }
    const days = daily(this.shownSessions(), this.days(), this.now, this.zone());
    return days.at(-1).start === this.chosen.on ? days.find((day) => day.start === this.chosen.day) : void 0;
  }
  choose(day, today) {
    this.chosen = this.chosenDay()?.start === day.start ? void 0 : { day: day.start, on: today.start };
  }
  /** What the totals are of: the days since the history's first, or the one chosen. */
  daysLabel() {
    const chosen = this.chosenDay();
    if (chosen) {
      return b2`<span class="days-label chosen">${this.dayName(chosen)}</span>`;
    }
    const [first] = daily([], this.days(), this.now, this.zone());
    const date = this.format(first.start, { day: "numeric", month: "numeric", timeZone: "UTC" });
    return b2`<span class="days-label">${this.text("card.since", { date })}</span>`;
  }
  dayName(day) {
    return this.format(day.start, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" });
  }
  shownSessions() {
    return recent(this.sessions ?? [], this.days(), this.now, this.zone());
  }
  /** The days that had charges, the latest first. */
  chargeDays() {
    return daily(this.shownSessions(), this.days(), this.now, this.zone()).filter((day) => day.sessions.length).reverse();
  }
  history(charger) {
    if (!this.sessions) {
      return this.sessionsFailed ? nothingToShow("mdi:cloud-off-outline", this.text("card.history_failed")) : b2`<div class="message">${this.text("card.loading")}</div>`;
    }
    const shown = this.shownSessions();
    if (!shown.length) {
      return nothingToShow(HISTORY_ICON, this.text("card.no_sessions"));
    }
    const priced = charger.price_kind !== "none";
    const counted = charger.counts_energy;
    const bars = daily(shown, this.days(), this.now, this.zone());
    const prices = bars.map((day) => day.price).filter((price) => price !== void 0);
    const [low, high] = [Math.min(...prices), Math.max(...prices)];
    const color = (price) => price === void 0 ? "var(--success-color, #43a047)" : priceColor(between(price, low, high));
    const view = historyView(this.config, counted);
    const totalled = this.chosenDay()?.sessions ?? shown;
    const mean = meanPrice(totalled);
    const cost = totalCost(totalled);
    const most = !isHistory(this.config) && this.config?.list_rows ? listHeight(this.config) : void 0;
    const total = (key, value) => b2`<div class="total" title="${this.text(`card.${key}`)} ${value}">
                <span>${this.text(`card.${key}`)}</span><b>${value}</b>
            </div>`;
    return b2`<div class="history">
            ${counted && (this.config?.show_history_totals ?? true) ? b2`<div class="totals">
                          ${total(
      "energy",
      `${this.number(
        totalled.reduce((sum2, session) => sum2 + session.energy, 0),
        1
      )} kWh`
    )}
                          ${priced ? total("cost", cost === void 0 ? DASH : this.money(cost)) : A}
                          ${priced ? total("mean_price", mean === void 0 ? DASH : this.unitPrice(charger, mean)) : A}
                      </div>` : A}
            ${view === "chart" ? this.dayChart(
      charger,
      bars,
      color,
      priced && high > low ? this.ramp(...this.priceEnds(charger, low, high)) : void 0
    ) : A}
            ${view === "list" ? b2`<div class="days look-scroll" style=${most === void 0 ? A : `max-height: ${most}px`}>
                          ${this.chargeDays().map((day) => this.day(charger, day, Math.max(...bars.map((bar) => bar.energy)), color))}
                      </div>` : A}
        </div>`;
  }
  /** The cheapest and the dearest day's price, the unit on the last. */
  priceEnds(charger, low, high) {
    const digits = charger.price_scale < 1 ? 0 : 2;
    const number2 = (price) => this.number(charger.price_unit ? price / charger.price_scale : price, digits);
    return [number2(low), `${number2(high)} ${charger.price_unit ?? `${charger.currency}/kWh`}`];
  }
  /**
   * The days' energy as bars in the colours of their prices, with the day's figures in a popup. Where a press on a bar
   * shows its day in the totals, a touch has no popup.
   */
  dayChart(charger, bars, color, ramp) {
    const most = Math.max(...bars.map((day) => day.energy));
    const { step, above } = priceScale(most, 0);
    const top = above * step || 1;
    const place = (value) => (1 - value / top) * 100;
    const ticks = Array.from({ length: above }, (_2, index2) => (above - index2) * step);
    const choosable = this.choosable();
    const chosen = this.chosenDay()?.start;
    const point = (event) => {
      if (!choosable || event.pointerType !== "touch") {
        this.pointedDay = bars[Math.floor(alongBars(event) * bars.length)]?.start;
      }
    };
    const index = bars.findIndex((day) => day.start === this.pointedDay);
    const stop = this.pointedDay ?? chosen ?? bars.at(-1)?.start;
    const move = (event) => {
      const next = alongKeys(event, index < 0 ? bars.findIndex((day) => day.start === stop) : index, bars.length);
      if (next !== void 0) {
        this.pointedDay = bars[next].start;
        event.currentTarget.querySelectorAll("button.bar")[next]?.focus();
      }
    };
    const date = (day) => this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" });
    const centre = (at) => (at + 0.5) / bars.length;
    const every = Math.ceil(bars.length / 5);
    const labelled = bars.map((day, at) => ({ at, label: date(day) })).filter(({ at, label }) => labelFits(centre(at), label));
    return b2`<div class="chart day-chart">
            <div class="frame">
                <div
                    class="look-plot days-plot"
                    role=${choosable ? "group" : "img"}
                    tabindex=${choosable ? A : "0"}
                    aria-label=${this.text("card.charges")}
                    @keydown=${move}
                    @focusout=${(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        this.pointedDay = void 0;
      }
    }}
                    @pointerdown=${point}
                    @pointermove=${point}
                    @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.pointedDay = void 0;
      }
    }}
                >
                    <div class="field ${ramp ? "under-legend" : ""}">
                        ${ticks.map((tick) => b2`<i class="rule-line" style="top: ${place(tick)}%"></i>`)}
                        <div class="bars">
                            ${bars.map((day) => {
      const bar = b2`<i
                                    style="height: ${day.energy / top * 100}%; background-color: ${color(day.price)}"
                                ></i>`;
      const pointed = day.start === this.pointedDay ? "on" : "";
      return choosable ? b2`<button
                                          class="bar ${pointed}"
                                          tabindex=${day.start === stop ? "0" : "-1"}
                                          aria-label="${this.dayName(day)}, ${this.number(day.energy, 1)} kWh"
                                          aria-pressed=${day.start === chosen}
                                          @click=${() => this.choose(day, bars.at(-1))}
                                      >
                                          ${bar}
                                      </button>` : b2`<div class="bar ${pointed}">${bar}</div>`;
    })}
                        </div>
                        ${this.numbers(ticks, step, "kWh", place)}
                    </div>
                    ${ramp ? b2`<div class="look-plate look-legend">${ramp}</div>` : A}
                </div>
                ${index < 0 ? A : this.dayTip(charger, bars[index], centre(index))}
            </div>
            <div class="axis" aria-hidden="true">
                ${labelled.filter((_2, place2) => (labelled.length - 1 - place2) % every === 0).map(({ at, label }) => b2`<span style="left: ${centre(at) * 100}%">${label}</span>`)}
            </div>
        </div>`;
  }
  dayTip(charger, day, across) {
    const line = (key, value) => b2`<span><span>${this.text(`card.${key}`)}</span><b>${value}</b></span>`;
    return b2`<div class="look-tip tip" style=${this.beside(across)} aria-hidden="true">
            <b>${this.dayName(day)}</b>
            ${line("energy", `${this.number(day.energy, 1)} kWh`)}
            ${charger.price_kind === "none" || day.cost === void 0 ? A : line("cost", this.money(day.cost))}
            ${charger.price_kind === "none" || day.price === void 0 ? A : line("mean_price", this.unitPrice(charger, day.price))}
        </div>`;
  }
  /** A day's line, which opens to its charges. */
  day(charger, day, most, color) {
    const open = this.openDays.has(day.start);
    const counted = charger.counts_energy;
    const money = (cost) => charger.price_kind === "none" ? A : b2`<span class="amount">${cost === null || cost === void 0 ? DASH : this.money(cost)}</span>`;
    const energy = (value) => counted ? b2`<span class="amount">${this.number(value, 1)} kWh</span>` : A;
    const line = b2`<span class="date">${this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span>
            <span class="day-bar"
                >${counted && most > 0 ? b2`<i style="width: ${day.energy / most * 100}%; background-color: ${color(day.price)}"></i>` : A}</span
            >
            ${energy(day.energy)} ${money(day.cost)}`;
    if (this.config?.read_only) {
      return b2`<div class="day"><div class="day-line">${line}</div></div>`;
    }
    return b2`<div class="day ${open ? "open" : ""}">
            <button type="button" class="day-line" aria-expanded=${open} @click=${(event) => this.toggleDay(event, day.start)}>
                ${line}
                <span class="chevron"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
            </button>
            <div class="fold" ?inert=${!open} @transitionend=${this.slid}>
                <div>
                    ${day.sessions.map(
      (session) => b2`<div class="charge">
                                <span class="date"></span>
                                <span class="day-bar"
                                    >${this.clockText(Date.parse(session.start))}–${this.clockText(Date.parse(session.end))}</span
                                >
                                ${energy(session.energy)} ${money(session.cost)}
                                <span class="chevron"></span>
                            </div>`
    )}
                </div>
            </div>
        </div>`;
  }
  toggleDay(event, start) {
    const line = event.currentTarget.closest(".day");
    const open = new Set(this.openDays);
    if (!open.delete(start)) {
      open.add(start);
    }
    this.openDays = open;
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => this.slideEnded(line), SLIDE_MS2);
  }
  slideEnded(line) {
    window.clearTimeout(this.slideTimer);
    this.sliding = false;
    const scroller = line.closest(".days");
    if (scroller && line.classList.contains("open")) {
      revealIn(scroller, line, line);
    }
  }
  // ---- The dialogs ----
  popup(title, content, aside = A) {
    return this.dialogFrame(
      b2`<div class="popup-content">
                <div class="look-header">
                    <span class="look-title">${title}</span>${aside}
                    ${this.iconButton("mdi:close", this.text("card.close"), this.closeDialog, "close")}
                </div>
                ${content}
            </div>`,
      title
    );
  }
  get unsaved() {
    return this.renderRoot.querySelector("ev-charge-programs")?.changed ?? false;
  }
  dialogFrame(content, label) {
    return b2`<dialog
            class="popup"
            aria-label=${label}
            @close=${() => {
      this.stopFollowing();
      this.dialog = void 0;
      this.chosen = void 0;
    }}
            @cancel=${this.keepUnsaved}
            @keydown=${(event) => {
      if (event.key === "Escape") {
        this.keepUnsaved(event);
      }
    }}
            @pointerdown=${closeBeside}
            @click=${(event) => {
      if (!this.unsaved) {
        closeBeside(event);
      }
    }}
        >
            ${content}
        </dialog>`;
  }
  async openDialog(which) {
    this.dialog = which;
    if (which === "history") {
      void this.readSessions();
    }
    await this.updateComplete;
    const dialog = this.renderRoot.querySelector(".popup");
    if (dialog) {
      this.openOver(dialog);
      dialog.querySelector("ev-charge-programs")?.requestUpdate();
    }
  }
  // ---- Texts ----
  format(at, options) {
    return dateFormat(this.language(), { timeZone: this.zone(), ...options }).format(at);
  }
  clockText(at) {
    return this.format(at, { hour: "numeric", minute: "2-digit" });
  }
  /** A moment's clock, with its weekday unless it is within the next 18 hours. */
  time(at) {
    return at - this.now < 18 * HOUR_MS2 ? this.clockText(at) : `${this.clockText(at)} (${this.format(at, { weekday: "short" })})`;
  }
  number(value, digits, most = digits) {
    return numberFormat(this.language(), { minimumFractionDigits: digits, maximumFractionDigits: most }).format(value);
  }
  money(value) {
    try {
      return numberFormat(this.language(), { style: "currency", currency: this.charger.currency }).format(value);
    } catch {
      return `${this.number(value, 2)} ${this.charger.currency}`;
    }
  }
  /** A price in currency per kWh, in the price sensor's unit. */
  unitPrice(charger, price) {
    const hundredths = charger.price_scale < 1;
    return charger.price_unit ? `${this.number(price / charger.price_scale, hundredths ? 1 : 3)} ${charger.price_unit}` : `${this.money(price)}/kWh`;
  }
  zone() {
    return this.hass?.config?.time_zone;
  }
  language(hass = this.hass) {
    return hass?.locale?.language ?? hass?.language ?? browserLanguage();
  }
  text(key, values = {}) {
    return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), translate(this.language(), key));
  }
  // ---- Reading ----
  async read() {
    const hass = this.hass;
    const entry = this.config?.charger;
    if (!hass?.callWS || !entry || !this.isConnected) {
      return;
    }
    const read2 = ++this.reads;
    this.askedAt = Date.now();
    this.behind = false;
    try {
      const charger = await hass.callWS({ type: `${DOMAIN}/charger`, entry_id: entry });
      if (read2 !== this.reads) {
        return;
      }
      this.charger = charger;
      this.failed = void 0;
      const latest = charger.last_session?.start ?? "";
      if ((isHistory(this.config) || this.dialog === "history") && this.historyOf !== latest) {
        void this.readSessions();
      }
    } catch (error) {
      if (read2 !== this.reads) {
        return;
      }
      this.failed = error?.code === "not_found" ? "not_found" : "unavailable";
    }
  }
  /** The hours each entity's line is drawn for, the most of them for one shown many times. */
  trendHours() {
    const hours = /* @__PURE__ */ new Map();
    for (const { entity, chart_hours: its } of this.shows("show_car") ? carEntities(this.config) : []) {
      if (its) {
        hours.set(entity, Math.max(its, hours.get(entity) ?? 0));
      }
    }
    return hours;
  }
  /** An entity's state now, from the moment the recorder has for it too. */
  latest(id) {
    const entity = this.hass?.states[id];
    return entity ? reading(Date.parse(entity.last_changed), entity.state) : reading(this.now, "");
  }
  async readTrends() {
    const hours = this.trendHours();
    const wanted = JSON.stringify([...hours]);
    this.trendsOf = wanted;
    this.trendsAt = Date.now();
    if (!hours.size || !this.hass?.callWS) {
      return;
    }
    const asked = this.trendsAt;
    try {
      const trends = await readTrends(this.hass, hours, asked);
      if (wanted === this.trendsOf && asked === this.trendsAt) {
        for (const [id, readings] of trends) {
          const last = readings.at(-1)?.time ?? 0;
          readings.push(...(this.trends.get(id) ?? [this.latest(id)]).filter((entry) => entry.time > last));
        }
        this.now = Date.now();
        this.trends = trends;
      }
    } catch {
      if (asked === this.trendsAt) {
        this.trendsAt = 0;
      }
    }
  }
  async readSessions() {
    const entry = this.config?.charger;
    const latest = this.charger?.last_session?.start ?? "";
    try {
      const sessions = await this.hass?.callWS?.({ type: `${DOMAIN}/sessions`, entry_id: entry });
      if (entry === this.config?.charger) {
        this.sessions = sessions;
        this.sessionsFailed = false;
        this.historyOf = latest;
      }
    } catch {
      if (entry === this.config?.charger) {
        this.sessionsFailed = true;
      }
    }
  }
  static get styles() {
    return cardStyles;
  }
};
__decorateClass([
  n4({ attribute: false })
], EvChargeCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], EvChargeCard.prototype, "layout", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "config", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "charger", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "sessions", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "failed", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "sessionsFailed", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "now", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "pointed", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "pointedDay", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "chosen", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "pointedFigure", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "openDays", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "trends", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "dialog", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "modeForm", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "headroom", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "covered", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "lineFit", 2);
if (!customElements.get("ev-charge-card")) {
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "ev-charge-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/ev_charge_planner#ev-charge-card",
    preview: true
  });
  customElements.define("ev-charge-card", EvChargeCard);
  console.info(
    `%c  EV-CHARGE-CARD 
%c  ${CARD_VERSION}    `,
    "color: lightblue; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
}
export {
  EvChargeCard
};
