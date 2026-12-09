/*! ev-charge-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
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
  constructor(t3, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e5;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e5) => {
  const o6 = 1 === t3.length ? t3[0] : e5.reduce((e6, s4, o7) => e6 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e5 = "";
  for (const s4 of t4.cssRules) e5 += s4.cssText;
  return r(e5);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i5 = t3;
  switch (s4) {
    case Boolean:
      i5 = null !== t3;
      break;
    case Number:
      i5 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t3);
      } catch (t4) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i5 of s4) this.createProperty(i5, t4[i5]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i5 = this._$Eu(t4, s4);
      void 0 !== i5 && this._$Eh.set(i5, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t3, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i5) {
    this._$AK(t3, i5);
  }
  _$ET(t3, s4) {
    const i5 = this.constructor.elementProperties.get(t3), e5 = this.constructor._$Eu(t3, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t3);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t4 = i5.getPropertyOptions(e5), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i5, e5 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t3]), i5 ?? (i5 = r6.getPropertyOptions(t3)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i5)))) return;
      this.C(t3, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e5 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i5] of t4) {
        const { wrapped: t5 } = i5, e5 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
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
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i5) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t3, i5) => {
  const s4 = t3.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t3[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i6 = t4.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i5, s4 = t3, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t3, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t3?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t3) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i5 = this) {
    t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i5, _$litType$: s4 } = t3, e5 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t4 = new R(e5, this), s5 = t4.u(this.options);
      t4.p(i5), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i5 = C.get(t3.strings);
    return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t3) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i5, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e6 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i5, s4, e5, h3) {
    super(t3, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t3, i5 = this) {
    if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i5, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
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
var r4 = (t3 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t3, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e5, o6) => "object" == typeof o6 ? r4(t3, e5, o6) : ((t4, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t3, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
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
function decimals(step2) {
  if (!(step2 > 0)) {
    return 0;
  }
  const power = Math.floor(Math.log10(step2));
  const half = Math.abs(step2 / 10 ** power - 2.5) < 1e-3 ? 1 : 0;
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
  const prices = new Map(charger.prices.map(([start, price]) => [Date.parse(start), price]));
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
      price: charger.forecast ? prices.get(start) : void 0,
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
var LOOKS = {
  off: ["mdi:power-standby", "secondary-text"],
  charging: ["mdi:lightning-bolt", "success"],
  full: ["mdi:battery-check", "success"],
  target_reached: ["mdi:check", "success"],
  not_responding: ["mdi:alert-circle", "error"],
  blocked: ["mdi:cancel", "error"],
  not_plugged: ["mdi:power-plug-off", "secondary-text"],
  price_too_high: ["mdi:cash-clock", "warning"],
  over_hard_limit: ["mdi:cash-lock", "warning"],
  no_price: ["mdi:database-off", "warning"],
  waiting_for_prices: ["mdi:timer-sand", "warning"],
  target_unavailable: ["mdi:help-circle", "warning"],
  too_late: ["mdi:clock-alert", "warning"]
};
function sentence(said, charger, now, text, time, number) {
  const { pause, next, finish } = runs(charger, now);
  const [icon, color] = LOOKS[said.status] ?? ["mdi:clock-outline", "primary"];
  const starts = next === void 0 ? void 0 : text("sentence.starts", { time: time(next) });
  let title = text(`status.${said.status}`);
  let detail;
  const price = (value) => `${number(value, 2)} ${charger.price_unit ?? ""}`.trim();
  switch (said.status) {
    case "off":
      if (said.charger) {
        detail = said.charger === "charging" && charger.power ? text("charger.charging_power", { power: number(charger.power, 1) }) : text(`charger.${said.charger}`);
      }
      break;
    case "charging":
      if (charger.power) {
        title = text("sentence.charging", { power: number(charger.power, 1) });
      }
      if (finish !== void 0) {
        detail = pause === void 0 ? text("sentence.finish", { time: time(finish) }) : text("sentence.pause", { pause: time(pause), finish: time(finish) });
      }
      break;
    case "price_too_high":
      detail = starts ?? (said.limit === void 0 ? void 0 : text("sentence.limit", { limit: price(said.limit) }));
      break;
    case "over_hard_limit":
      detail = starts ?? (said.hardLimit === void 0 ? void 0 : text("sentence.hard_limit", { limit: price(said.hardLimit) }));
      break;
    case "waiting_for_slot":
      if (charger.forecast) {
        title = text("sentence.cheaper");
      }
      detail = starts;
      break;
    case "waiting_for_prices":
      detail = next === void 0 ? void 0 : text("sentence.latest", { time: time(next) });
      break;
    case "waiting_for_window":
    case "no_price":
      detail = starts;
      break;
    case "blocked":
      detail = said.afterBlocked && said.afterBlocked !== "stay" ? text("sentence.until_leaves") : void 0;
      break;
    case "not_plugged":
      detail = text(`mode.${said.mode}`);
      break;
    case "not_responding":
      detail = said.reason ? text(`reason.${said.reason}`) : void 0;
      break;
  }
  const readyBy = said.mode === "scheduled" && said.schedule === "ready_by";
  if (said.reachable === false && readyBy && !["off", "not_plugged", "full", "target_reached", "not_responding"].includes(said.status)) {
    detail = text("sentence.unreachable");
  }
  return { icon, color, title, detail };
}
function dayNumber(at, zone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  return Math.round(Date.parse(`${parts}T00:00:00Z`) / DAY_MS);
}
var sum = (values) => values.reduce((total, value) => total + value, 0);
function meanPrice(sessions) {
  const priced = sessions.filter((session) => session.cost !== null && session.energy > 0);
  const energy = sum(priced.map((session) => session.energy));
  return energy > 0 ? sum(priced.map((session) => session.cost)) / energy : void 0;
}
function recent(sessions, days, now, zone) {
  const first = dayNumber(now, zone) - days + 1;
  return sessions.filter((session) => dayNumber(Date.parse(session.start), zone) >= first);
}
function daily(sessions, days, now, zone) {
  const today = dayNumber(now, zone);
  return Array.from({ length: days }, (_2, index) => {
    const day = today - days + 1 + index;
    const own = sessions.filter((session) => dayNumber(Date.parse(session.start), zone) === day);
    return { start: day * DAY_MS + 12 * HOUR_MS, energy: sum(own.map((session) => session.energy)), price: meanPrice(own) };
  });
}
function between(price, low, high) {
  return high > low ? (price - low) / (high - low) : 0;
}
function priceScale(high, low) {
  let step2 = niceUp((high + low) / 4);
  const count = (value) => step2 && value > 0 ? Math.ceil(value / step2 - 1e-9) : 0;
  while (count(high) + count(low) > 4) {
    step2 = niceUp(step2 * 1.01);
  }
  return { step: step2, above: count(high), below: count(low) };
}
function priceColor(share) {
  return `color-mix(in oklab, var(--error-color, #db4437) ${Math.round(share * 100)}%, var(--success-color, #43a047))`;
}
function stepped(value, step2, direction, min, max) {
  const places = Math.round(value / step2 * 1e6) / 1e6;
  const next = (direction > 0 ? Math.floor(places) + 1 : Math.ceil(places) - 1) * step2;
  return Math.round(Math.min(max, Math.max(min, next)) * 1e6) / 1e6;
}

// src/const.ts
var CARD_VERSION = "1.0.0";
var DOMAIN = "ev_charge_planner";
var DEFAULT_SCROLL_INDICATOR = "both";

// src/fade.ts
var SCROLL_INDICATORS = ["both", "fade", "scrollbar"];
function validScrollIndicator(config) {
  return config.scroll_indicator === void 0 || config.scroll_indicator === null || SCROLL_INDICATORS.includes(config.scroll_indicator);
}
function scrollIndicator(config, fallback) {
  return config.scroll_indicator ?? fallback;
}
function scrollIndicatorSchema(text) {
  return [
    {
      name: "scroll_indicator",
      selector: {
        select: {
          mode: "dropdown",
          options: SCROLL_INDICATORS.map((value) => ({ value, label: text(`editor.scroll_indicator_${value}`) }))
        }
      }
    }
  ];
}
function scrollIndicatorData(config, fallback) {
  return { ...config, scroll_indicator: scrollIndicator(config, fallback) };
}
function tidyScrollIndicator(config, fallback) {
  const tidied = { ...config };
  if (scrollIndicator(tidied, fallback) === fallback) {
    delete tidied.scroll_indicator;
  }
  return tidied;
}
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
        );
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px));
    }

    .fade-top.fade-bottom {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
            #000 calc(100% - var(--fade-length, 24px)),
            transparent
        );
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
  constructor(host, parts, indicator) {
    this.host = host;
    this.parts = parts;
    this.indicator = indicator;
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
    const indicator = this.indicator();
    const now = new Set(indicator === "scrollbar" ? [] : this.parts());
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
      part.classList.toggle("scroll-hidden", indicator === "fade");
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

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "EV charging",
    description: "What the car's charging does and why, from the EV charge planner integration",
    invalid_configuration: "Invalid configuration.",
    invalid_height: "Invalid height. The heights (height and max_height) must be positive numbers of pixels, and height_mode auto, fixed or max.",
    invalid_row_step: "Invalid rounding. The rounding (row_step) must be full or half.",
    invalid_scroll_indicator: "Invalid scroll_indicator. It must be both, fade or scrollbar.",
    invalid_style: "Invalid style. It must be chart or timeline.",
    invalid_history: "Invalid history. It must be button or card.",
    invalid_history_days: "Invalid history_days. It must be a whole number from 1 to 60.",
    invalid_car_entities: "Invalid car_entities. It must be a list of entities.",
    invalid_chart_hours: "Invalid chart_hours. It must be a number from 1 to 100.",
    no_charger: "Choose the charger in the card's settings",
    not_found: "The charger was not found. It may have been removed, or the integration isn't loaded.",
    unavailable: "The charger's data isn't available right now"
  },
  mode: {
    price: "By price",
    always: "Always on",
    blocked: "Blocked",
    scheduled: "Scheduled"
  },
  status: {
    not_plugged: "Not plugged in",
    not_responding: "Charger not responding",
    full: "Battery full",
    charging: "Charging",
    waiting_for_car: "Waiting for the car to start charging",
    blocked: "Charging blocked",
    price_too_high: "Electricity is too expensive",
    no_price: "Electricity price not known",
    waiting_for_window: "Waiting for the scheduled time",
    waiting_for_slot: "Waiting for the planned time",
    waiting_for_prices: "Waiting for coming prices",
    target_reached: "Target reached",
    target_unavailable: "Target can't be calculated",
    too_late: "Ready-by time has passed",
    unavailable: "Not available",
    off: "Control off",
    over_hard_limit: "Electricity is over the hard price cap"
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
    charging: "Charging at {power} kW",
    finish: "Ready at about {time}",
    pause: "Pauses at {pause}, ready at {finish}",
    starts: "Starts at {time}",
    latest: "Starts at {time} at the latest",
    limit: "The limit is {limit}",
    hard_limit: "The hard cap is {limit}",
    cheaper: "Waiting for cheaper electricity",
    until_leaves: "Until the car leaves the home location",
    unreachable: "Can't reach the target in time"
  },
  card: {
    history: "History",
    charges: "Charges",
    energy: "Energy",
    cost: "Cost",
    mean_price: "Average price",
    color_note: "The colour shows the average price",
    no_sessions: "No charging history",
    close: "Close",
    plan: "Plan",
    so_far: "{cost} so far",
    estimate: "estimate {cost}",
    of: "{done} of {total} kWh",
    target: "Target {value}",
    charges_now: "Charges",
    charged: "Charged",
    idle: "Doesn't charge",
    limit: "Price limit",
    ready_by: "Ready by",
    cheap: "Cheap",
    dear: "Expensive",
    chart: "Charging plan",
    battery: "Battery level",
    power: "Power",
    finish: "Ready",
    last_charge: "Last charge",
    its_cost: "Its cost",
    month_energy: "This month",
    month_cost: "Cost this month",
    price_limit: "Price limit",
    when_leaves: "When the car leaves",
    schedule_ready_by: "Ready by a time",
    schedule_window: "Charge between times",
    time: "Ready by",
    starts: "Starts at",
    ends: "Ends at",
    target_label: "Target",
    target_percent: "Battery level",
    target_energy: "Charged energy",
    target_time: "Charging time",
    afterwards: "Afterwards",
    learning: "Learning the charging power, one charge needed",
    less: "Less",
    more: "More",
    modes: "Charging mode",
    settings: "Settings",
    limits: "Price limits",
    take_into_use: "Use this mode",
    hard_limit: "Hard price cap",
    cap_obeyed: "Obeys it",
    cap_ignored: "Ignores it",
    turn_on: "Turn control on",
    turn_off: "Turn control off"
  },
  info: {
    price: "The car charges when the price of electricity is under {limit}.",
    always: "Charging is always on, whatever the price of electricity.",
    always_changes: "Charging is always on. The mode changes to {mode} when the car leaves the home location.",
    blocked: "Charging is blocked, even when the car is plugged in.",
    blocked_changes: "Charging is blocked. The mode changes to {mode} when the car leaves the home location.",
    window: "The car charges between {start} and {end}, whatever the price of electricity",
    percent: "The car is charged so that the battery level is {target} by {time}",
    percent_cheapest: "The car is charged at the cheapest times so that the battery level is {target} by {time}",
    amount: "The car is charged for {target} in all, so that charging is done by {time}",
    amount_cheapest: "The car is charged at the cheapest times for {target} in all, so that charging is done by {time}",
    then: "{what}, after which the mode changes to {mode}",
    always_capped: "Charging is always on, except when the price of electricity is at or over the hard cap.",
    always_capped_changes: "Charging is always on, except over the hard cap. The mode changes to {mode} when the car leaves the home location.",
    window_capped: "The car charges between {start} and {end} while the price of electricity is under the hard cap",
    never_over_cap: "Never over the hard cap.",
    off: "The charger isn't controlled. The {mode} mode comes back when control is turned on."
  },
  editor: {
    charger: "Charger",
    style: "Layout",
    style_chart: "Plan over prices",
    style_timeline: "Timeline",
    history: "How the history is shown",
    history_button: "Behind a button",
    history_card: "In the card",
    history_days: "Length of the charging history in days",
    car_entities: "Car's figures",
    car_entity: "Entity",
    car_name: "Name",
    car_name_helper: "Leave it empty to use the entity's name",
    car_chart_hours: "Length of the chart in hours",
    car_chart_hours_helper: "Leave it empty to show no chart",
    parts: "Parts shown",
    show_status: "Charging status",
    show_battery: "Battery level",
    show_progress: "Progress while charging",
    show_plan: "Plan's energy and cost",
    show_chart: "Chart",
    show_legend: "Legend",
    show_modes: "Charging modes",
    show_settings: "Mode's settings",
    show_car: "Car's figures",
    show_session: "Charges' figures",
    show_history: "Charging history",
    row_step: "Height's rounding",
    row_step_full: "Whole rows",
    row_step_half: "Half rows",
    scroll_indicator: "Scrolling shown by",
    scroll_indicator_both: "Fade and scrollbar",
    scroll_indicator_fade: "Fade",
    scroll_indicator_scrollbar: "Scrollbar"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Auton lataus",
    description: "Mit\xE4 auton lataus tekee ja miksi, EV charge planner -integraatiosta",
    invalid_configuration: "Virheellinen m\xE4\xE4ritys.",
    invalid_height: "Virheellinen korkeus. Korkeuksien (height ja max_height) on oltava positiivisia lukuja pikselein\xE4, ja korkeustilan (height_mode) auto, fixed tai max.",
    invalid_row_step: "Virheellinen py\xF6ristys. Py\xF6ristyksen (row_step) on oltava full tai half.",
    invalid_scroll_indicator: "Virheellinen scroll_indicator. Sen on oltava both, fade tai scrollbar.",
    invalid_style: "Virheellinen style. Sen on oltava chart tai timeline.",
    invalid_history: "Virheellinen history. Sen on oltava button tai card.",
    invalid_history_days: "Virheellinen history_days. Sen on oltava kokonaisluku v\xE4lilt\xE4 1\u201360.",
    invalid_car_entities: "Virheellinen car_entities. Sen on oltava lista entiteeteist\xE4.",
    invalid_chart_hours: "Virheellinen chart_hours. Sen on oltava luku v\xE4lilt\xE4 1\u2013100.",
    no_charger: "Valitse laturi kortin asetuksista",
    not_found: "Laturia ei l\xF6ytynyt. Se on ehk\xE4 poistettu, tai integraatiota ei ole ladattu.",
    unavailable: "Laturin tiedot eiv\xE4t ole juuri nyt saatavilla"
  },
  mode: {
    price: "Hintaohjattu",
    always: "Aina p\xE4\xE4ll\xE4",
    blocked: "Estetty",
    scheduled: "Ajastettu"
  },
  status: {
    not_plugged: "Auto ei ole kytketty",
    not_responding: "Laturi ei vastaa",
    full: "Akku t\xE4ynn\xE4",
    charging: "Latautuu",
    waiting_for_car: "Odottaa, ett\xE4 auto alkaa latautua",
    blocked: "Lataus estetty",
    price_too_high: "S\xE4hk\xF6 on liian kallista",
    no_price: "S\xE4hk\xF6n hintaa ei tiedet\xE4",
    waiting_for_window: "Odottaa ajastettua aikaa",
    waiting_for_slot: "Odottaa suunniteltua aikaa",
    waiting_for_prices: "Odottaa tulevia hintoja",
    target_reached: "Tavoite saavutettu",
    target_unavailable: "Tavoitetta ei voi laskea",
    too_late: "Tavoitevalmistumisaika on jo ohitettu",
    unavailable: "Ei saatavilla",
    off: "Ohjaus pois p\xE4\xE4lt\xE4",
    over_hard_limit: "S\xE4hk\xF6 on yli hintakaton"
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
    charging: "Latautuu {power} kW:n teholla",
    finish: "Valmis noin klo {time}",
    pause: "Tauko klo {pause}, valmis klo {finish}",
    starts: "Alkaa klo {time}",
    latest: "Alkaa viimeist\xE4\xE4n klo {time}",
    limit: "Raja on {limit}",
    hard_limit: "Hintakatto on {limit}",
    cheaper: "Odottaa halvempaa s\xE4hk\xF6\xE4",
    until_leaves: "Kunnes auto l\xE4htee kotisijainnista",
    unreachable: "Tavoitetta ei saavuteta ajoissa"
  },
  card: {
    history: "Historia",
    charges: "Lataukset",
    energy: "Energia",
    cost: "Hinta",
    mean_price: "Keskihinta",
    color_note: "V\xE4ri kertoo keskihinnan",
    no_sessions: "Ei lataushistoriaa",
    close: "Sulje",
    plan: "Suunnitelma",
    so_far: "{cost} t\xE4h\xE4n asti",
    estimate: "arvio {cost}",
    of: "{done} / {total} kWh",
    target: "Tavoite {value}",
    charges_now: "Lataa",
    charged: "Ladattu",
    idle: "Ei lataa",
    limit: "Hintaraja",
    ready_by: "Valmis",
    cheap: "Halpa",
    dear: "Kallis",
    chart: "Lataussuunnitelma",
    battery: "Akun varaustaso",
    power: "Teho",
    finish: "Valmis",
    last_charge: "Viime lataus",
    its_cost: "Sen hinta",
    month_energy: "T\xE4ss\xE4 kuussa",
    month_cost: "Kulut kuussa",
    price_limit: "Hintaraja",
    when_leaves: "Kun auto l\xE4htee",
    schedule_ready_by: "Valmis tiettyyn aikaan",
    schedule_window: "Lataus tiettyn\xE4 aikana",
    time: "Valmis klo",
    starts: "Alkaa klo",
    ends: "P\xE4\xE4ttyy klo",
    target_label: "Tavoite",
    target_percent: "Varaustaso",
    target_energy: "Ladattu energia",
    target_time: "Latauksen kesto",
    afterwards: "Sen j\xE4lkeen",
    learning: "Oppii lataustehoa, tarvitaan yksi lataus",
    less: "V\xE4hemm\xE4n",
    more: "Enemm\xE4n",
    modes: "Lataustapa",
    settings: "Asetukset",
    limits: "Hintarajat",
    take_into_use: "Ota k\xE4ytt\xF6\xF6n",
    hard_limit: "Ehdoton hintakatto",
    cap_obeyed: "Noudattaa",
    cap_ignored: "Ei koske",
    turn_on: "Ota ohjaus k\xE4ytt\xF6\xF6n",
    turn_off: "Ohjaus pois p\xE4\xE4lt\xE4"
  },
  info: {
    price: "Autoa ladataan, kun s\xE4hk\xF6n hinta on alle {limit}.",
    always: "Lataus on aina p\xE4\xE4ll\xE4, s\xE4hk\xF6n hinnasta riippumatta.",
    always_changes: "Lataus on aina p\xE4\xE4ll\xE4. Lataustavaksi vaihdetaan {mode}, kun auto l\xE4htee kotisijainnista.",
    blocked: "Lataus on estetty, vaikka auto olisi kytketty.",
    blocked_changes: "Lataus on estetty. Lataustavaksi vaihdetaan {mode}, kun auto l\xE4htee kotisijainnista.",
    window: "Autoa ladataan klo {start}\u2013{end} s\xE4hk\xF6n hinnasta riippumatta",
    percent: "Autoa ladataan niin, ett\xE4 akun varaus on {target} klo {time} menness\xE4",
    percent_cheapest: "Autoa ladataan halvimpina ajankohtina niin, ett\xE4 akun varaus on {target} klo {time} menness\xE4",
    amount: "Autoa ladataan yhteens\xE4 {target} niin, ett\xE4 lataus on valmis klo {time} menness\xE4",
    amount_cheapest: "Autoa ladataan halvimpina ajankohtina yhteens\xE4 {target} niin, ett\xE4 lataus on valmis klo {time} menness\xE4",
    then: "{what}, jonka j\xE4lkeen lataustavaksi vaihdetaan {mode}",
    always_capped: "Lataus on aina p\xE4\xE4ll\xE4, paitsi kun s\xE4hk\xF6n hinta on hintakatossa tai sen yli.",
    always_capped_changes: "Lataus on aina p\xE4\xE4ll\xE4, paitsi hintakaton yli. Lataustavaksi vaihdetaan {mode}, kun auto l\xE4htee kotisijainnista.",
    window_capped: "Autoa ladataan klo {start}\u2013{end}, kun s\xE4hk\xF6n hinta on alle hintakaton",
    never_over_cap: "Ei koskaan hintakaton yli.",
    off: "Laturia ei ohjata. Lataustapa {mode} palaa voimaan, kun ohjaus otetaan k\xE4ytt\xF6\xF6n."
  },
  editor: {
    charger: "Laturi",
    style: "Ulkoasu",
    style_chart: "Suunnitelma ja hinnat",
    style_timeline: "Aikajana",
    history: "Lataushistorian n\xE4ytt\xF6tapa",
    history_button: "Painikkeen takana",
    history_card: "Kortissa",
    history_days: "Lataushistorian pituus p\xE4iviss\xE4",
    car_entities: "Auton tiedot",
    car_entity: "Entiteetti",
    car_name: "Nimi",
    car_name_helper: "J\xE4tt\xE4m\xE4ll\xE4 nimen sy\xF6tt\xE4m\xE4tt\xE4, k\xE4ytet\xE4\xE4n entiteetin nime\xE4",
    car_chart_hours: "Kuvaajan pituus tunteina",
    car_chart_hours_helper: "J\xE4tt\xE4m\xE4ll\xE4 pituuden sy\xF6tt\xE4m\xE4tt\xE4, kuvaajaa ei n\xE4ytet\xE4",
    parts: "N\xE4ytett\xE4v\xE4t osat",
    show_status: "Latauksen tila",
    show_battery: "Akun varaustaso",
    show_progress: "Latauksen eteneminen",
    show_plan: "Suunnitelman energia ja hinta",
    show_chart: "Kaavio",
    show_legend: "Selitteet",
    show_modes: "Lataustavat",
    show_settings: "Lataustavan asetukset",
    show_car: "Auton tiedot",
    show_session: "Latausten tiedot",
    show_history: "Lataushistoria",
    row_step: "Korkeuden py\xF6ristys",
    row_step_full: "Kokonaiset rivit",
    row_step_half: "Puolikkaat rivit",
    scroll_indicator: "Vierityksen osoitin",
    scroll_indicator_both: "H\xE4ivytys ja vierityspalkki",
    scroll_indicator_fade: "H\xE4ivytys",
    scroll_indicator_scrollbar: "Vierityspalkki"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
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

// src/height.ts
var HEIGHT_MODES = ["auto", "fixed", "max"];
var pixels = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
function validHeight(config) {
  return (config.height_mode == null || HEIGHT_MODES.includes(config.height_mode)) && pixels(config.height) && pixels(config.max_height);
}
function heightMode(config) {
  return config.height_mode ?? (config.height ? "fixed" : config.max_height ? "max" : "auto");
}
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
function heightStyle(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") {
    return "height: 100%";
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return `height: ${Math.max(config.height, minimum)}px`;
  }
  return mode === "max" && config.max_height ? `max-height: ${Math.max(config.max_height, minimum)}px` : "";
}
function gridMinRows(minimum) {
  return Math.max(1, Math.ceil((minimum + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
}
function heightCardSize(config, content, minimum = 0) {
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return Math.max(1, Math.round(Math.max(config.height, minimum) / 50));
  }
  return mode === "max" && config.max_height ? Math.max(1, Math.min(content, Math.round(Math.max(config.max_height, minimum) / 50))) : content;
}

// src/rows.ts
var ROW_STEPS = ["full", "half"];
var ROW_PX = 64;
var ROW_GAP_PX = 8;
function validRowStep(config) {
  return config.row_step === void 0 || config.row_step === null || ROW_STEPS.includes(config.row_step);
}
var step = (config) => config.row_step === "half" ? ROW_PX / 2 : ROW_PX;
var SLACK_PX = 0.01;
function drawnScale(card) {
  const layout = Number.parseFloat(getComputedStyle(card).width) || 0;
  const drawn = card.getBoundingClientRect().width;
  return layout > 0 && drawn > 0 ? drawn / layout : 1;
}
function filledHeight(content, config, limit = Infinity) {
  return Math.min(Math.max(1, Math.ceil((content - SLACK_PX + ROW_GAP_PX) / step(config))) * step(config) - ROW_GAP_PX, limit);
}
function spareRoom(filled, content) {
  return Math.max(0, Math.floor(filled - content + SLACK_PX));
}
function fillLimit(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout !== "grid" || typeof rows === "number") {
    return 0;
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return 0;
  }
  if (mode !== "max" || !config.max_height) {
    return Infinity;
  }
  const down = Math.floor((config.max_height + ROW_GAP_PX) / step(config)) * step(config) - ROW_GAP_PX;
  return Math.max(down, filledHeight(minimum, config));
}
function filledStyle(config, layout, minimum, filled) {
  const limit = fillLimit(config, layout, minimum);
  if (!limit) {
    return heightStyle(config, layout, minimum);
  }
  return [limit < Infinity && `max-height: ${limit}px`, filled && `min-height: ${filled}px`].filter(Boolean).join("; ");
}
function rowStepSchema(config, text) {
  if (heightMode(config) === "fixed" && config.height) {
    return [];
  }
  return [
    {
      name: "row_step",
      selector: {
        select: { mode: "dropdown", options: ROW_STEPS.map((value) => ({ value, label: text(`editor.row_step_${value}`) })) }
      }
    }
  ];
}
function rowStepData(config) {
  return { ...config, row_step: config.row_step ?? "full" };
}
function tidyRowStep(config) {
  const tidied = { ...config };
  if (tidied.row_step !== "half" || heightMode(tidied) === "fixed" && tidied.height) {
    delete tidied.row_step;
  }
  return tidied;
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

// src/types.ts
var LAYOUTS = ["chart", "timeline"];
var HISTORIES = ["button", "card"];
var DEFAULT_HISTORY_DAYS = 14;
var PARTS = [
  "show_status",
  "show_battery",
  "show_progress",
  "show_plan",
  "show_chart",
  "show_legend",
  "show_modes",
  "show_settings",
  "show_car",
  "show_session",
  "show_history"
];
function carEntities(config) {
  return (config?.car_entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry).filter((entry) => Boolean(entry?.entity));
}

// src/editor.ts
var DEFAULTS = {
  style: "chart",
  history: "card",
  history_days: DEFAULT_HISTORY_DAYS,
  ...Object.fromEntries(PARTS.map((part) => [part, true]))
};
function carField(text) {
  return {
    name: "car_entities",
    selector: {
      object: {
        multiple: true,
        label_field: "entity",
        description_field: "name",
        fields: {
          entity: { label: text("editor.car_entity"), required: true, selector: { entity: {} } },
          // ha-form's computeHelper doesn't reach a field in here.
          name: { label: text("editor.car_name"), description: text("editor.car_name_helper"), selector: { text: {} } },
          chart_hours: {
            label: text("editor.car_chart_hours"),
            description: text("editor.car_chart_hours_helper"),
            selector: { number: { min: 1, max: MAX_TREND_HOURS, mode: "box" } }
          }
        }
      }
    }
  };
}
function schema(config, text) {
  const select = (name, values) => ({
    name,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  });
  return [
    { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
    select("style", LAYOUTS),
    {
      name: "parts",
      type: "expandable",
      flatten: true,
      title: text("editor.parts"),
      schema: PARTS.map((name) => ({ name, selector: { boolean: {} } }))
    },
    ...config.show_car ?? true ? [carField(text)] : [],
    ...config.show_history ?? true ? [select("history", HISTORIES), { name: "history_days", selector: { number: { min: 1, max: 60, mode: "box" } } }] : [],
    ...rowStepSchema(config, text),
    ...scrollIndicatorSchema(text)
  ];
}
var EvChargeCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:ev-charge-card" };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${{
      ...DEFAULTS,
      ...scrollIndicatorData(rowStepData(this.config), DEFAULT_SCROLL_INDICATOR),
      car_entities: carEntities(this.config)
    }}
                .schema=${schema(this.config, (key) => this.text(key))}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  valueChanged(event) {
    const config = tidyScrollIndicator(tidyRowStep(event.detail.value), DEFAULT_SCROLL_INDICATOR);
    if (!config.charger) {
      delete config.charger;
    }
    const entities = carEntities(config).map(
      ({ entity, name, chart_hours }) => name || chart_hours ? { entity, ...name ? { name } : {}, ...chart_hours ? { chart_hours } : {} } : entity
    );
    if (entities.length) {
      config.car_entities = entities;
    } else {
      delete config.car_entities;
    }
    for (const [key, value] of Object.entries(DEFAULTS)) {
      if (config[key] === value || config[key] === void 0 || config[key] === null) {
        delete config[key];
      }
    }
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    const key = `editor.${name}_helper`;
    const helper = translate(this.language(), key);
    return helper === key ? void 0 : helper;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], EvChargeCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], EvChargeCardEditor.prototype, "config", 2);
if (!customElements.get("ev-charge-card-editor")) {
  customElements.define("ev-charge-card-editor", EvChargeCardEditor);
}

// src/plot.ts
var NUMBER_HEIGHT = 15;
var NUMBER_GAP = 3;
var LEGEND_PADDING = 6;
var LEGEND_SHARE = 0.3;
var LABEL_SHARE = 0.013;
var labelFits = (share, label) => Math.min(share, 1 - share) >= label.length * LABEL_SHARE;
var numbersRoom = (numbers, unit) => numbers.map((number) => `${number} ${unit}`).join("\n");
function fitLegend(legend, plot, scale) {
  if (!legend || !plot?.clientHeight) {
    return 0;
  }
  const room = (plot.querySelector("[data-room]")?.offsetWidth ?? 0) + 2 * NUMBER_GAP;
  legend.style.width = "";
  legend.style.maxWidth = `${plot.clientWidth - room - NUMBER_GAP}px`;
  const entries = [...legend.children].map((entry) => entry.getBoundingClientRect());
  const width = Math.max(...entries.map((entry) => entry.right)) - Math.min(...entries.map((entry) => entry.left));
  legend.style.width = `${Math.ceil(width / scale + 2 * LEGEND_PADDING)}px`;
  const share = (legend.offsetHeight + 2 * NUMBER_GAP) / plot.clientHeight;
  return Math.min(Math.round(share * 100) / 100, 1);
}
var plotStyles = i`
    :host {
        --plot-ground: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
        --plot-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        --plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        --plot-radius: 7px;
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
    .numbers span,
    .numbers [data-room] {
        position: absolute;
        left: ${NUMBER_GAP}px;
        margin-top: ${NUMBER_GAP}px;
        padding: 0 4px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: ${NUMBER_HEIGHT}px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, var(--ha-card-background)) 70%, transparent);
    }
    /* A low chart has room for the first number only. */
    @container (max-height: 72px) {
        .numbers span + span {
            display: none;
        }
    }
    /* Over the chart, whose bars end under it. */
    .legend.inside {
        position: absolute;
        /* The gap and the plot's border of 1 px, as the legend is beside the plot rather than in it. */
        top: ${NUMBER_GAP + 1}px;
        right: ${NUMBER_GAP + 1}px;
        max-height: calc(100% - ${2 * NUMBER_GAP}px);
        overflow: hidden;
        box-sizing: border-box;
        min-height: 0;
        display: flex;
        flex-wrap: wrap;
        gap: 0 10px;
        padding: 0 ${LEGEND_PADDING}px;
        border-radius: 3px;
        font-size: 11px;
        line-height: 18px;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, var(--ha-card-background)) 80%, transparent);
        pointer-events: none;
    }
    .legend.inside span {
        display: flex;
        align-items: center;
    }
    .legend.inside i {
        flex: none;
        margin: 0 6px 0 0;
    }
`;

// src/styles.ts
var PADDING = 16;
var GAP = 12;
var CHART_HEIGHT = 124;
var AXIS_HEIGHT = 18;
var MINIMUM_HEIGHT = 136;
var cardStyles = [
  fadeStyles,
  plotStyles,
  i`
        :host {
            --charge-color: var(--ev-charge-color, var(--success-color, #43a047));
            --charged-color: color-mix(in srgb, var(--charge-color) 50%, var(--card-background-color, #fff));
            --idle-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            --past-color: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
        }
        ha-card {
            /* A popup may reach over the card's edge, so nothing is cut. */
            transition: none;
            container-type: inline-size;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
        }
        .content {
            flex: 1 0 auto;
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
            padding: ${PADDING}px;
            box-sizing: border-box;
        }
        .body {
            flex: 1 0 auto;
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
        }
        .held .content {
            flex: 1 1 auto;
            min-height: 0;
        }
        .held .body {
            flex: 1 1 0;
            min-height: 0;
            overflow-y: auto;
            scrollbar-width: thin;
            /* The scrollbar is in the card's padding, so the parts keep their width's right edge. */
            margin-right: -10px;
            padding-right: 10px;
        }
        .part {
            flex: none;
        }
        /* The chart takes the spare room. Without one it is spread between the parts. */
        ha-card:not(.topped) .body:not(:has(.chart)) {
            justify-content: space-between;
        }
        b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        button {
            font: inherit;
            color: inherit;
            cursor: pointer;
        }
        button:focus-visible,
        select:focus-visible,
        input:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }
        .message {
            color: var(--secondary-text-color);
        }
        .header {
            display: flex;
            align-items: center;
            gap: 12px;
            min-height: 44px;
        }
        .header.bare {
            min-height: 36px;
        }
        .name {
            flex: 1;
            min-width: 0;
            font-size: 16px;
            font-weight: 500;
        }
        .disc {
            flex: none;
            width: 44px;
            height: 44px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 18%, transparent);
            --mdc-icon-size: 26px;
        }
        .said {
            flex: 1;
            min-width: 0;
            line-height: 20px;
        }
        .said b {
            display: block;
            font-size: 16px;
        }
        .said span {
            display: block;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .held .said b,
        .held .said span {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .icon-button {
            flex: none;
            width: 36px;
            height: 36px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: none;
            color: var(--secondary-text-color);
            --mdc-icon-size: 22px;
        }
        .icon-button.power.on {
            color: var(--primary-color);
        }
        /* A tap would leave it on. */
        @media (hover: hover) {
            .icon-button:hover,
            .modes button:hover,
            .choice button:hover {
                color: var(--primary-text-color);
            }
            button.fact:hover,
            .stepper button:not(:disabled):hover,
            select:hover,
            input[type="time"]:hover {
                border-color: var(--secondary-text-color);
            }
        }
        .line {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            column-gap: 12px;
            font-size: 13px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .battery {
            position: relative;
            height: 36px;
            border-radius: 8px;
            overflow: hidden;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            background: var(--plot-ground);
        }
        .battery > * {
            position: absolute;
            top: 0;
            bottom: 0;
        }
        .battery .level {
            left: 0;
            background: color-mix(in srgb, var(--charge-color) 55%, transparent);
        }
        .battery .added {
            background: repeating-linear-gradient(45deg, var(--charge-color) 0 5px, transparent 5px 10px);
            opacity: 0.4;
        }
        .battery .mark {
            width: 2px;
            margin-left: -2px;
            background: var(--primary-text-color);
        }
        .battery .figures {
            inset: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 0 12px;
            font-size: 12px;
        }
        .battery .figures span {
            text-shadow: 0 0 3px var(--card-background-color, #fff);
        }
        .battery .figures .away {
            margin-left: auto;
        }
        .battery .figures b {
            font-size: 15px;
        }
        .progress .bar {
            height: 8px;
            margin-bottom: 6px;
            border-radius: 4px;
            overflow: hidden;
            background: var(--plot-grid);
        }
        .progress .bar div {
            height: 100%;
            background: var(--charge-color);
        }
        .chart {
            display: flex;
            flex-direction: column;
            flex: 1 0 ${CHART_HEIGHT + AXIS_HEIGHT}px;
        }
        .chart .frame {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
        }
        .strip .frame {
            display: flex;
            height: 40px;
        }
        .plot {
            position: relative;
            flex: 1 1 0;
            min-width: 0;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: var(--plot-ground);
            cursor: crosshair;
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            display: block;
            border-radius: calc(var(--plot-radius) - 1px);
        }
        /* Side by side without seams. */
        .strip rect {
            shape-rendering: crispEdges;
        }
        .plot line {
            vector-effect: non-scaling-stroke;
        }
        .grid {
            stroke: var(--plot-grid);
        }
        .slot.planned {
            fill: var(--charge-color);
        }
        .slot.charged {
            fill: var(--charged-color);
        }
        .slot.idle {
            fill: var(--idle-color);
        }
        .slot.past {
            fill: var(--past-color);
        }
        .slot.unpriced {
            opacity: 0.35;
        }
        .limit {
            stroke: var(--warning-color, #ffa600);
            stroke-width: 1.5;
            stroke-dasharray: 4 4;
        }
        .limit.cap {
            stroke: var(--error-color, #db4437);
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
        .pointed {
            fill: var(--primary-text-color);
            opacity: 0.16;
        }
        .axis {
            position: relative;
            box-sizing: border-box;
            height: ${AXIS_HEIGHT}px;
            padding-top: 4px;
            font-size: 10.5px;
            line-height: 14px;
            color: var(--secondary-text-color);
            font-variant-numeric: tabular-nums;
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }
        .tip {
            position: absolute;
            top: 4px;
            z-index: 1;
            display: flex;
            flex-direction: column;
            padding: 6px 8px;
            border-radius: 8px;
            background: var(--card-background-color, var(--ha-card-background));
            border: 1px solid var(--divider-color);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            font-size: 11px;
            line-height: 15px;
            color: var(--secondary-text-color);
            pointer-events: none;
            white-space: nowrap;
        }
        .legend {
            display: flex;
            flex-wrap: wrap;
            column-gap: 14px;
            /* Keeps its line when a mode has nothing to tell, so choosing one doesn't move the modes. */
            min-height: 20px;
            font-size: 12px;
            line-height: 20px;
            color: var(--secondary-text-color);
        }
        .legend span {
            display: flex;
            align-items: center;
        }
        .legend i {
            flex: none;
            margin-right: 6px;
        }
        .dot {
            width: 10px;
            height: 10px;
            border-radius: 3px;
        }
        .dot.planned {
            background: var(--charge-color);
        }
        .dot.charged {
            background: var(--charged-color);
        }
        .dash {
            width: 14px;
            border-top: 1.5px dashed var(--warning-color, #ffa600);
        }
        .dash.cap {
            border-top-color: var(--error-color, #db4437);
        }
        .stem {
            height: 10px;
            border-left: 2px solid var(--primary-text-color);
        }
        .legend .ramp i {
            width: 40px;
            height: 8px;
            margin: 0 6px;
            border-radius: 3px;
            background: linear-gradient(to right in oklab, var(--success-color, #43a047), var(--error-color, #db4437));
        }
        .modes {
            position: relative;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--plot-ground);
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
            border: 0;
            border-radius: 8px;
            background: none;
            font-size: 12px;
            /* The icon's height, so both are centred on the same pixels in any font. */
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }
        .modes button.on {
            color: var(--primary-text-color);
            background: color-mix(in srgb, var(--primary-color) 28%, transparent);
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
            display: flex;
            width: 18px;
            height: 18px;
        }
        .settings {
            display: flex;
            align-items: center;
            gap: 4px;
            min-height: 44px;
            padding: 6px 4px 6px 12px;
            box-sizing: border-box;
            border-radius: 10px;
            background: var(--plot-ground);
            font-size: 13px;
            line-height: 18px;
        }
        .explanations {
            flex: 1;
            min-width: 0;
            display: grid;
            align-items: center;
        }
        .explanations > span {
            grid-area: 1 / 1;
        }
        .unseen {
            visibility: hidden;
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
        .row > span:first-child:not(.choice) {
            flex: 1;
            color: var(--secondary-text-color);
        }
        .row + .row {
            border-top: 1px solid var(--plot-grid);
        }
        .note {
            padding-bottom: 10px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .choice {
            display: flex;
            flex: 1;
            flex-wrap: wrap;
            gap: 6px;
        }
        .choice button {
            flex: 1 1 auto;
            padding: 6px 8px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: none;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .choice button.on {
            color: var(--primary-text-color);
            background: color-mix(in srgb, var(--primary-color) 28%, transparent);
        }
        select,
        input[type="time"] {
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
            display: flex;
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
        .stepper b {
            min-width: 64px;
            text-align: center;
            font-variant-numeric: tabular-nums;
        }
        .stepper small {
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .stepper button {
            width: 32px;
            height: 32px;
            padding: 0;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            background: none;
            --mdc-icon-size: 18px;
        }
        .stepper button:disabled {
            opacity: 0.4;
            cursor: default;
        }
        .facts {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .fact {
            position: relative;
            flex: 1 1 64px;
            min-width: 0;
            padding: 6px 8px;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: var(--plot-ground);
            text-align: left;
            font-size: 11px;
            line-height: 15px;
            color: var(--primary-text-color);
        }
        /*
         * As wide as the widest value, at least a long word of an entity's name, and at most half the line, where a longer
         * value is cut. Four are in a line only where they all fit, otherwise two and two.
         */
        .facts.named,
        .facts.four {
            --basis: min(var(--tile, 98px), 50% - 4px);
        }
        .facts.named .fact {
            flex-basis: var(--basis);
        }
        .facts.four .fact {
            flex-basis: clamp(var(--basis), (4 * var(--basis) + 24px - 100%) * 999, 40%);
        }
        .fact b,
        .fact span {
            position: relative;
            display: block;
            overflow: hidden;
        }
        .fact b {
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        .fact span {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow-wrap: anywhere;
        }
        .fact b {
            font-size: 14px;
            line-height: 19px;
            font-variant-numeric: tabular-nums;
        }
        /* The name keeps its room, so the tile stays as it is while a moment is in its place. */
        .fact .covered {
            color: transparent;
        }
        .fact .covered::after {
            content: attr(data-when);
            position: absolute;
            top: 0;
            left: 0;
            white-space: nowrap;
            color: var(--primary-text-color);
        }
        .trend {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            border-radius: calc(var(--plot-radius) - 1px);
        }
        .trend * {
            vector-effect: non-scaling-stroke;
        }
        .trend .area {
            fill: var(--primary-color);
            fill-opacity: 0.1;
        }
        .trend .line {
            fill: none;
            stroke: var(--primary-color);
            stroke-opacity: 0.45;
            stroke-width: 1.5;
            stroke-linejoin: round;
        }
        .trend .at {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 2;
        }
        .history-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            font-size: 16px;
            font-weight: 500;
        }
        .history-title > span:not(.title) {
            font-size: 12px;
            font-weight: 400;
            color: var(--secondary-text-color);
        }
        .history-title .title {
            flex: 1;
        }
        /* Nothing is above it when the other parts are switched off. */
        .ruled:not(:first-child) {
            padding-top: 12px;
            border-top: 1px solid var(--divider-color);
        }
        .day-bars {
            position: relative;
            cursor: crosshair;
            touch-action: pan-y;
            display: flex;
            align-items: flex-end;
            gap: 2px;
            height: 92px;
            padding: 4px 4px 0;
            box-sizing: border-box;
            border: 1px solid var(--plot-border);
            border-radius: var(--plot-radius);
            background: linear-gradient(var(--plot-grid), var(--plot-grid)) 0 50% / 100% 1px no-repeat var(--plot-ground);
        }
        .day {
            flex: 1 1 0;
            height: 100%;
            display: flex;
            align-items: flex-end;
        }
        .day.on {
            background: var(--plot-grid);
        }
        .day div {
            width: 100%;
            border-radius: 3px 3px 0 0;
        }
        .day-axis {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            padding-top: 4px;
            font-size: 10.5px;
            line-height: 14px;
            color: var(--secondary-text-color);
        }
        .sessions {
            display: grid;
            grid-template-columns: auto 1fr auto auto;
            column-gap: 12px;
            font-size: 12px;
            color: var(--secondary-text-color);
            font-variant-numeric: tabular-nums;
        }
        .charge {
            display: grid;
            grid-column: 1 / -1;
            grid-template-columns: subgrid;
            row-gap: 3px;
            padding: 5px 0;
        }
        .amount {
            text-align: right;
            color: var(--primary-text-color);
        }
        .charge i {
            grid-column: 1 / -1;
            height: 4px;
            border-radius: 2px;
        }
        dialog {
            box-sizing: border-box;
            width: min(460px, calc(100vw - 32px));
            max-height: calc(100vh - 32px);
            padding: 0;
            border: 0;
            border-radius: var(--ha-dialog-border-radius, 24px);
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
        }
        dialog::backdrop {
            background: rgba(0, 0, 0, 0.6);
        }
        .take {
            width: 100%;
            margin-top: 12px;
            padding: 8px;
            border: 0;
            border-radius: 8px;
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            font: inherit;
            font-size: 13px;
        }
        .dialog-content {
            display: flex;
            flex-direction: column;
            gap: ${GAP}px;
            padding: 20px;
        }
    `
];

// src/ev-charge-card.ts
var READ_MS = 6e4;
var PENDING_MS = 3e3;
var TRENDS_MS = 6e5;
var LISTED = 30;
var MODE_ICONS = {
  price: "mdi:cash-clock",
  always: "mdi:lightning-bolt",
  blocked: "mdi:cancel",
  scheduled: "mdi:calendar-clock"
};
var TILE_WIDTH = 98;
var TILE_EDGES = 18;
var EvChargeCard = class extends i4 {
  constructor() {
    super();
    this.sessionsFailed = false;
    this.now = Date.now();
    this.trends = /* @__PURE__ */ new Map();
    this.modeForm = "both";
    this.pending = {};
    this.filled = 0;
    this.headroom = 0;
    this.topped = false;
    /** Counts the reads started, so an answer that a later read has overtaken is dropped. */
    this.reads = 0;
    /** The entities and hours the lines were last read for, and when. */
    this.trendsOf = "";
    this.trendsAt = 0;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.outside = (event) => {
      const inside = (name) => event.composedPath().some((target) => target.classList?.contains(name));
      if (this.pointed !== void 0 && !inside("plot")) {
        this.pointed = void 0;
      }
      if (this.pointedDay !== void 0 && !inside("day-bars")) {
        this.pointedDay = void 0;
      }
    };
    this.openLimits = async () => {
      this.dialog = "limits";
      await this.updateComplete;
      this.renderRoot.querySelector("dialog")?.showModal();
    };
    this.openSettings = async () => {
      this.dialog = "settings";
      await this.updateComplete;
      this.renderRoot.querySelector("dialog")?.showModal();
    };
    this.openHistory = async () => {
      this.dialog = "history";
      void this.readSessions();
      await this.updateComplete;
      this.renderRoot.querySelector("dialog")?.showModal();
    };
    this.closeDialog = () => {
      this.renderRoot.querySelector("dialog")?.close();
    };
    new ScrollFade(
      this,
      () => this.held() ? [...this.renderRoot.querySelectorAll(".body")] : [],
      () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR)
    );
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
    const fail = (key) => new Error(translate(browserLanguage(), `common.${key}`));
    if (!config) {
      throw fail("invalid_configuration");
    }
    if (!validHeight(config)) {
      throw fail("invalid_height");
    }
    if (!validRowStep(config)) {
      throw fail("invalid_row_step");
    }
    if (!validScrollIndicator(config)) {
      throw fail("invalid_scroll_indicator");
    }
    if (config.style != null && !LAYOUTS.includes(config.style)) {
      throw fail("invalid_style");
    }
    if (config.history != null && !HISTORIES.includes(config.history)) {
      throw fail("invalid_history");
    }
    if (config.history_days != null && !(Number.isInteger(config.history_days) && config.history_days >= 1 && config.history_days <= 60)) {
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
    if (config.charger !== this.config?.charger) {
      this.reads++;
      this.charger = void 0;
      this.sessions = void 0;
      this.sessionsFailed = false;
      this.historyOf = void 0;
      this.failed = void 0;
      this.pointed = void 0;
      this.pointedDay = void 0;
    }
    this.config = config;
  }
  /** In units of 50 px, for a masonry view. */
  getCardSize() {
    return heightCardSize(this.config ?? {}, 8, MINIMUM_HEIGHT);
  }
  /** The chart and the modes need about a phone's section, so the card takes a whole section. */
  getGridOptions() {
    return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(MINIMUM_HEIGHT) };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      this.now = Date.now();
      void this.read();
      if (this.now - this.trendsAt >= TRENDS_MS) {
        void this.readTrends();
      }
    }, READ_MS);
    window.addEventListener("pointerdown", this.outside);
    if (this.hasUpdated) {
      this.now = Date.now();
      void this.read();
      void this.readTrends();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    window.removeEventListener("pointerdown", this.outside);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    this.pointed = void 0;
    this.pointedDay = void 0;
    this.pointedFigure = void 0;
    this.dialog = void 0;
  }
  /** Home Assistant hands over a new `hass` on every state change, most of which the card doesn't show. */
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) {
      return true;
    }
    const before = changed.get("hass");
    return !before || this.language(before) !== this.language() || before.config?.time_zone !== this.hass?.config?.time_zone || this.followed().some((id) => before.states[id] !== this.hass?.states[id]);
  }
  followed() {
    return [...Object.values(this.charger?.entities ?? {}), ...carEntities(this.config).map(({ entity }) => entity)];
  }
  willUpdate(changed) {
    const config = changed.get("config");
    const before = changed.get("hass");
    const status = this.charger?.entities.status;
    if (changed.has("config") && config?.charger !== this.config?.charger || changed.has("hass") && !before || // The plan is worked out again before the status changes.
    before && status && before.states[status] !== this.hass?.states[status]) {
      this.now = Date.now();
      void this.read();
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
          this.trends.set(id, [...this.trends.get(id) ?? [], reading(this.now, this.hass?.states[id]?.state ?? "")]);
        }
      }
    }
    if (changed.has("hass") && Object.keys(this.pending).length) {
      this.pending = Object.fromEntries(
        Object.entries(this.pending).filter(([id, value]) => Number(this.hass?.states[id]?.state) !== value)
      );
    }
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const message = !this.config.charger ? "no_charger" : !this.charger ? this.failed ?? "" : void 0;
    if (message !== void 0) {
      return b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()}
                ><div class="content">
                    <div class="body"><div class="part message">${message ? this.text(`common.${message}`) : A}</div></div>
                </div></ha-card
            >`;
    }
    return this.card(this.charger);
  }
  card(charger) {
    const battery = this.shows("show_battery") && this.soc() !== void 0;
    const strip = this.config.style === "timeline" || !charger.forecast;
    const list = slots(charger, this.now, this.zone());
    const charging = this.entity("status")?.state === "charging";
    return b2`
            <ha-card class=${this.cardClass()} style=${this.cardStyle()}>
                <div class="content">
                    ${this.header(charger)}
                    <div class="body">
                        ${battery ? this.battery(charger) : A}
                        ${charging && this.shows("show_progress") ? this.progress(charger, battery) : A}
                        ${!charging && this.shows("show_plan") ? this.plan(charger) : A}
                        ${this.shows("show_chart") ? strip ? this.strip(charger, list) : this.curve(charger, list) : A}
                        ${strip && this.shows("show_chart") && this.shows("show_legend") ? b2`<div class="part legend">${this.legend(charger, list, strip)}</div>` : A}
                        ${this.shows("show_modes") ? this.modes() : A}
                        ${this.shows("show_settings") ? this.settings(charger) : A} ${this.shows("show_car") ? this.car() : A}
                        ${this.shows("show_session") ? this.session(charger, charging) : A}
                        ${this.place() === "card" ? b2`<div class="part history-title ruled">${this.text("card.charges")}${this.daysLabel()}</div>
                                      ${this.history(charger)}` : A}
                    </div>
                </div>
                ${this.dialog === "history" ? this.historyDialog(charger) : A}
                ${this.dialog === "settings" ? this.settingsDialog() : A}
                ${this.dialog === "limits" ? this.limitsDialog(charger) : A}
            </ha-card>
        `;
  }
  /** Where the history is, if it is shown. */
  place() {
    return this.shows("show_history") ? this.config?.history ?? "card" : void 0;
  }
  shows(part) {
    return this.config?.[part] ?? true;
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
    const value = this.pending[entity.entity_id] ?? Number.parseFloat(entity.state);
    return Number.isFinite(value) ? value : void 0;
  }
  // The header
  header(charger) {
    const enabled = this.entity("enabled");
    const power = enabled ? b2`<button
                  type="button"
                  class="icon-button power ${this.off() ? "" : "on"}"
                  title=${this.text(this.off() ? "card.turn_on" : "card.turn_off")}
                  aria-label=${this.text(this.off() ? "card.turn_on" : "card.turn_off")}
                  aria-pressed=${!this.off()}
                  @click=${() => void this.call("enabled", "switch", this.off() ? "turn_on" : "turn_off", {})}
              >
                  <ha-icon icon="mdi:power-standby"></ha-icon>
              </button>` : A;
    const history = this.place() === "button" ? b2`<button
                      type="button"
                      class="icon-button"
                      title=${this.text("card.history")}
                      aria-label=${this.text("card.history")}
                      @click=${this.openHistory}
                  >
                      <ha-icon icon="mdi:history"></ha-icon>
                  </button>` : A;
    const limits = this.entity("limit") || this.entity("hard_limit") ? b2`<button
                      type="button"
                      class="icon-button"
                      title=${this.text("card.limits")}
                      aria-label=${this.text("card.limits")}
                      @click=${this.openLimits}
                  >
                      <ha-icon icon="mdi:cog-outline"></ha-icon>
                  </button>` : A;
    const buttons = b2`${power}${limits}${history}`;
    if (!this.shows("show_status")) {
      return power === A && limits === A && history === A ? A : b2`<div class="part header bare"><span class="name">${charger.name}</span>${buttons}</div>`;
    }
    const status = this.entity("status")?.state ?? "unavailable";
    const said = sentence(
      {
        status: status === "unknown" ? "unavailable" : status,
        mode: this.entity("mode")?.state ?? "always",
        schedule: this.entity("schedule")?.state ?? "",
        afterBlocked: this.entity("after_blocked")?.state,
        reason: this.entity("problem")?.attributes.reason,
        reachable: this.attribute("reachable"),
        limit: this.value("limit"),
        hardLimit: this.value("hard_limit"),
        charger: this.attribute("charger")
      },
      charger,
      this.now,
      (key, values) => this.text(key, values),
      (at) => this.time(at),
      (value, digits) => this.number(value, 0, digits)
    );
    return b2`<div class="part header" style="--tone: var(--${said.color}-color)">
            <div class="disc"><ha-icon .icon=${said.icon}></ha-icon></div>
            <div class="said" role="status"><b>${said.title}</b>${said.detail ? b2`<span>${said.detail}</span>` : A}</div>
            ${buttons}
        </div>`;
  }
  /** Whether the integration is turned off, when it leaves the charger alone. */
  off() {
    return this.entity("enabled")?.state === "off";
  }
  battery(charger) {
    const soc = this.soc();
    if (soc === void 0) {
      return A;
    }
    const planned = this.attribute("planned_energy");
    const added = typeof planned === "number" && charger.capacity ? Math.min(100 - soc, planned / charger.capacity * 100) : 0;
    const targeted = !this.off() && this.entity("mode")?.state === "scheduled" && this.entity("schedule")?.state === "ready_by" && this.entity("target")?.state === "percent";
    const target = targeted ? this.value("target_percent") : void 0;
    return b2`<div
            class="part battery"
            role="meter"
            aria-label=${this.text("card.battery")}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${Math.round(soc)}
        >
            <div class="level" style="width: ${soc}%"></div>
            ${added > 0 ? b2`<div class="added" style="left: ${soc}%; width: ${added}%"></div>` : A}
            ${target === void 0 ? A : b2`<div class="mark" style="left: ${target}%"></div>`}
            <div class="figures">
                <b>${this.number(soc, 0)} %</b>
                ${target === void 0 ? A : b2`<span class=${target < 60 ? "away" : ""}>${this.text("card.target", { value: `${this.number(target, 0)} %` })}</span>`}
            </div>
        </div>`;
  }
  progress(charger, battery) {
    const session = charger.session;
    if (!session || !charger.counts_energy) {
      return A;
    }
    const left = this.attribute("planned_energy");
    const total = typeof left === "number" ? session.energy + left : void 0;
    const ahead = this.attribute("planned_cost");
    const cost = session.cost === null || charger.price_kind === "none" ? void 0 : [
      this.text("card.so_far", { cost: this.money(session.cost) }),
      ...typeof ahead === "number" ? [this.text("card.estimate", { cost: this.money(session.cost + ahead) })] : []
    ].join(", ");
    return b2`<div class="part progress">
            ${total && !battery ? b2`<div class="bar"><div style="width: ${session.energy / total * 100}%"></div></div>` : A}
            <div class="line">
                <span
                    >${total ? this.text("card.of", { done: this.number(session.energy, 1), total: this.number(total, 1) }) : `${this.number(session.energy, 1)} kWh`}</span
                >${cost ? b2`<b>${cost}</b>` : A}
            </div>
        </div>`;
  }
  plan(charger) {
    const energy = this.attribute("planned_energy");
    if (typeof energy !== "number") {
      const status = this.entity("status")?.state ?? "";
      const none = ["off", "not_plugged", "full", "unavailable", "unknown", ""].includes(status);
      return none || typeof this.attribute("charging_power") !== "number" ? A : b2`<div class="part line"><span>${this.text("card.plan")}</span><b>–</b></div>`;
    }
    const cost = this.attribute("planned_cost");
    const parts = [`${this.number(energy, 1)} kWh`];
    if (typeof cost === "number" && charger.price_kind !== "none") {
      parts.push(this.text("card.estimate", { cost: this.money(cost) }));
    }
    return b2`<div class="part line"><span>${this.text("card.plan")}</span><b>${parts.join(", ")}</b></div>`;
  }
  // The charts
  curve(charger, list) {
    const prices = list.map((slot) => slot.price).filter((price) => price !== void 0);
    const limit = this.entity("mode")?.state === "price" && !this.off() ? this.value("limit") : void 0;
    const cap = this.capShown() ? this.value("hard_limit") : void 0;
    const drawn = [...prices, ...[limit, cap].filter((value) => value !== void 0)];
    const high = Math.max(0, ...drawn);
    const low = Math.max(0, ...drawn.map((price) => -price));
    const { step: step2, above, below } = priceScale(high, low);
    const legend = this.shows("show_legend") ? this.legend(charger, list, false) : [];
    const bottom = below * step2;
    const clear = legend.length ? (high + bottom) / (1 - Math.min(this.headroom, LEGEND_SHARE)) - bottom : 0;
    const end = Math.max(above * step2, clear);
    const span = end + bottom || 1;
    const place = (value) => (end - value) / span * 100;
    const top = step2 ? Math.floor(end / step2 + 1e-9) : 0;
    const ticks = Array.from({ length: top + below + 1 }, (_2, index) => (top - index) * step2);
    const numbers = step2 ? ticks.filter((tick) => tick !== 0) : [];
    const number = (tick) => this.number(tick, decimals(step2));
    const unit = charger.price_unit ?? "";
    const width = 1e3 / list.length;
    return b2`<div class="part chart">
            <div class="frame">
                ${this.plot(
      charger,
      list,
      w`${ticks.filter((tick) => place(tick) > 0.01 && place(tick) < 99.99).map((tick) => w`<line class="grid" x1="0" x2="1000" y1=${place(tick)} y2=${place(tick)} />`)}
                    ${list.map(
        (slot, index) => slot.price === void 0 ? (
          // Planned without a known price, such as a charge kept for the safe window.
          slot.planned ? w`<rect class="slot planned unpriced" x=${index * width} width=${width} y="0" height="100" />` : A
        ) : w`<rect class="slot ${this.slotClass(slot)}" x=${(index + 0.08) * width} width=${width * 0.84}
                                  y=${place(Math.max(slot.price, 0))} height=${Math.max(0.8, place(Math.min(slot.price, 0)) - place(Math.max(slot.price, 0)))} />`
      )}
                    ${limit === void 0 ? A : w`<line class="limit" x1="0" x2="1000" y1=${place(limit)} y2=${place(limit)} />`}
                    ${cap === void 0 ? A : w`<line class="limit cap" x1="0" x2="1000" y1=${place(cap)} y2=${place(cap)} />`}`,
      b2`<div class="numbers" aria-hidden="true">
                        <i data-room=${numbersRoom(numbers.map(number), unit)}></i>
                        ${numbers.map(
        (tick, index) => b2`<span style="top: ${`min(${place(tick)}%, 100% - ${NUMBER_HEIGHT + 2 * NUMBER_GAP}px)`}"
                                    >${number(tick)}${index ? A : ` ${unit}`}</span
                                >`
      )}
                    </div>`
    )}
                ${legend.length ? b2`<div class="legend inside">${legend}</div>` : A}
            </div>
            ${this.axis(list)}
        </div>`;
  }
  strip(charger, list) {
    const { low, high } = this.priceRange(list);
    const width = 1e3 / list.length;
    const priced = charger.forecast;
    return b2`<div class="part strip">
            <div class="frame">
                ${this.plot(
      charger,
      list,
      list.map(
        (slot, index) => w`${slot.price === void 0 ? A : w`<rect x=${index * width} width=${width} y="0" height="46"
                                          style="fill: ${priceColor(between(slot.price, low, high))}" />`}${slot.planned || slot.charged ? w`<rect class="slot ${this.slotClass(slot)}" x=${index * width} width=${width}
                                          y=${priced ? 56 : 14} height=${priced ? 44 : 72} />` : A}`
      )
    )}
            </div>
            ${this.axis(list)}
        </div>`;
  }
  priceRange(list) {
    const prices = list.map((slot) => slot.price).filter((price) => price !== void 0);
    return { low: Math.min(...prices), high: Math.max(...prices) };
  }
  slotClass(slot) {
    return slot.charged ? "charged" : slot.planned ? "planned" : slot.start + SLOT_MS <= this.now ? "past" : "idle";
  }
  plot(charger, list, drawn, numbers = A) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const across = (at) => (at - from) / (to - from) * 1e3;
    const deadline = this.deadline(from, to);
    const index = list.findIndex((slot) => slot.start === this.pointed);
    return b2`<div
            class="plot"
            role="img"
            aria-label=${this.text("card.chart")}
            @pointerdown=${(event) => this.point(event, list)}
            @pointermove=${(event) => this.point(event, list)}
            @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.pointed = void 0;
      }
    }}
        >
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                ${drawn}
                ${index < 0 ? A : w`<rect class="pointed" x=${index / list.length * 1e3} width=${1e3 / list.length} y="0" height="100" />`}
                ${deadline === void 0 ? A : w`<line class="deadline" x1=${across(deadline)} x2=${across(deadline)} y1="0" y2="100" />`}
                ${this.now - from > 2 * SLOT_MS && this.now < to ? w`<line class="now-line" x1=${across(this.now)} x2=${across(this.now)} y1="0" y2="100" />` : A}
            </svg>
            ${numbers} ${index < 0 ? A : this.tip(charger, list[index], (index + 0.5) / list.length)}
        </div>`;
  }
  /** The hard limit is drawn where it decides: the price-steered and scheduled modes, and always on that obeys it. */
  capShown() {
    const mode = this.entity("mode")?.state;
    const always = mode === "always" && this.entity("always_hard_limit")?.state === "on";
    return !this.off() && this.entity("hard_limit") !== void 0 && (mode === "price" || mode === "scheduled" || always);
  }
  /** The ready-by time, when it is drawn: the next time the clock shows it. */
  deadline(from, to) {
    if (this.off() || this.entity("mode")?.state !== "scheduled" || this.entity("schedule")?.state !== "ready_by") {
      return void 0;
    }
    const at = nextTime(this.entity("ready_by")?.state ?? "", this.now, this.zone());
    return at !== void 0 && at >= from && at <= to ? at : void 0;
  }
  tip(charger, slot, across) {
    const side = across < 0.5 ? `left: ${across * 100 + 2}%` : `right: ${(1 - across) * 100 + 2}%`;
    const power = this.attribute("charging_power");
    const energy = slot.planned && typeof power === "number" ? power / 4 : void 0;
    const doing = slot.charged ? "charged" : slot.planned ? "charges_now" : "idle";
    return b2`<div class="tip" style=${side} aria-hidden="true">
            <b>${this.time(slot.start)}–${this.clockText(slot.start + SLOT_MS)}</b>
            ${slot.price === void 0 ? A : b2`<span>${this.number(slot.price, 2)} ${charger.price_unit ?? ""}</span>`}
            <span
                >${this.text(`card.${doing}`)}${energy === void 0 || slot.charged ? A : ` ${this.number(energy, 2)} kWh`}${energy === void 0 || slot.charged || slot.price === void 0 ? A : `, ${this.money(slot.price * charger.price_scale * energy)}`}</span
            >
        </div>`;
  }
  axis(list) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const hours = (to - from) / HOUR_MS2;
    const step2 = [1, 2, 3, 4, 6].find((every) => hours / every <= 7) ?? 12;
    const ticks = [];
    for (let at = hourStart(from + HOUR_MS2 - 1, this.zone()); at < to; at += HOUR_MS2) {
      const hour = Number(clock(at, this.zone()).slice(0, 2));
      const share = (at - from) / (to - from);
      if (hour % step2 === 0) {
        const label = hour === 0 ? this.format(at, { weekday: "short" }) : this.format(at, { hour: "numeric" });
        if (labelFits(share, label)) {
          ticks.push({ at: share * 100, label });
        }
      }
    }
    return b2`<div class="axis" aria-hidden="true">
            ${ticks.map((tick) => b2`<span style="left: ${tick.at}%">${tick.label}</span>`)}
        </div>`;
  }
  legend(charger, list, strip) {
    const entries = [
      [list.some((slot) => slot.planned), b2`<span><i class="dot planned"></i>${this.text("card.charges_now")}</span>`],
      [list.some((slot) => slot.charged), b2`<span><i class="dot charged"></i>${this.text("card.charged")}</span>`],
      [
        !strip && this.entity("mode")?.state === "price" && charger.forecast && !this.off(),
        b2`<span><i class="dash"></i>${this.text("card.limit")}</span>`
      ],
      [!strip && charger.forecast && this.capShown(), b2`<span><i class="dash cap"></i>${this.text("card.hard_limit")}</span>`],
      [
        this.deadline(list[0].start, list[list.length - 1].start + SLOT_MS) !== void 0,
        b2`<span><i class="stem"></i>${this.text("card.ready_by")}</span>`
      ],
      [
        strip && list.some((slot) => slot.price !== void 0),
        b2`<span class="ramp">${this.text("card.cheap")}<i></i>${this.text("card.dear")}</span>`
      ]
    ];
    return entries.filter(([shown]) => shown).map(([, entry]) => entry);
  }
  point(event, list) {
    const plot = event.currentTarget.getBoundingClientRect();
    this.pointed = list[Math.floor((event.clientX - plot.left) / plot.width * list.length)]?.start;
  }
  // The modes and their settings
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
    return b2`<div class="part modes ${off ? "off" : ""}" role="group" aria-label=${this.text("card.modes")}>
            ${options.map(
      (mode) => b2`<button
                        type="button"
                        ?disabled=${off}
                        class=${mode === entity.state ? "on" : ""}
                        aria-pressed=${mode === entity.state}
                        title=${name(mode)}
                        aria-label=${name(mode)}
                        @click=${() => this.chooseMode(mode)}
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
  /** What the mode does. As high as the longest mode's text, so choosing a mode doesn't move the modes. */
  settings(charger) {
    const entity = this.entity("mode");
    const options = entity?.attributes.options;
    if (!entity || !Array.isArray(options) || !options.includes(entity.state)) {
      return A;
    }
    if (this.off()) {
      return b2`<div class="part settings">
                <div class="explanations">
                    <span class="explanation">${this.text("info.off", { mode: this.text(`mode.${entity.state}`) })}</span>
                </div>
            </div>`;
    }
    const label = this.text("card.settings");
    return b2`<div class="part settings">
            <div class="explanations">
                ${options.map(
      (mode) => mode === entity.state ? b2`<span class="explanation">${this.explanation(mode, charger)}</span>` : b2`<span class="unseen" aria-hidden="true">${this.explanation(mode, charger)}</span>`
    )}
            </div>
            ${this.hasSettings(entity.state) ? b2`<button type="button" class="icon-button gear" title=${label} aria-label=${label} @click=${this.openSettings}>
                          <ha-icon icon="mdi:cog-outline"></ha-icon>
                      </button>` : A}
        </div>`;
  }
  hasSettings(mode) {
    return mode === "scheduled" || this.entity(`after_${mode}`) !== void 0 || mode === "always" && this.entity("always_hard_limit") !== void 0;
  }
  /** What a mode does, with the settings as they are now. */
  explanation(mode, charger) {
    const set = this.entity(`after_${mode}`)?.state ?? "";
    const after = MODE_ICONS[set] === void 0 ? void 0 : this.text(`mode.${set}`);
    const ready = mode === "scheduled" && this.entity("schedule")?.state === "ready_by";
    const never = this.entity("hard_limit") && (mode === "price" || ready) ? ` ${this.text("info.never_over_cap")}` : "";
    if (mode === "scheduled") {
      const what = this.schedule(charger);
      return `${after ? this.text("info.then", { what, mode: after }) : what}.${never}`;
    }
    const limit = this.value("limit");
    const price = limit === void 0 ? "\u2013" : `${this.number(limit, 0, 3)} ${charger.price_unit ?? ""}`.trim();
    const capped = mode === "always" && this.entity("always_hard_limit")?.state === "on" ? "_capped" : "";
    return `${this.text(`info.${mode}${capped}${after ? "_changes" : ""}`, { limit: price, mode: after ?? "" })}${never}`;
  }
  schedule(charger) {
    const clock2 = (key) => this.entityClock(this.entity(key)?.state);
    if (this.entity("schedule")?.state !== "ready_by") {
      const window2 = this.entity("hard_limit") ? "info.window_capped" : "info.window";
      return this.text(window2, { start: clock2("window_start"), end: clock2("window_end") });
    }
    const kind = this.entity("target")?.state === "percent" ? "percent" : "amount";
    return this.text(charger.forecast ? `info.${kind}_cheapest` : `info.${kind}`, {
      target: this.targetText(),
      time: clock2("ready_by")
    });
  }
  fields(mode) {
    if (mode !== "scheduled") {
      const leaves = this.entity(`after_${mode}`) ? b2`<div class="row"><span>${this.text("card.when_leaves")}</span>${this.afterwards(mode)}</div>` : A;
      return b2`${leaves}${mode === "always" ? this.capObeyed() : A}`;
    }
    const ready = this.entity("schedule")?.state === "ready_by";
    return b2`<div class="row">
                <span class="choice" role="group">
                    ${["ready_by", "window"].map(
      (kind) => b2`<button
                                type="button"
                                class=${kind === "ready_by" === ready ? "on" : ""}
                                aria-pressed=${kind === "ready_by" === ready}
                                @click=${() => this.select("schedule", kind)}
                            >
                                ${this.text(`card.schedule_${kind}`)}
                            </button>`
    )}
                </span>
            </div>
            ${ready ? b2`<div class="row"><span>${this.text("card.time")}</span>${this.clockInput("ready_by", "card.time")}</div>
                          ${this.target()}` : b2`<div class="row"><span>${this.text("card.starts")}</span>${this.clockInput("window_start", "card.starts")}</div>
                          <div class="row"><span>${this.text("card.ends")}</span>${this.clockInput("window_end", "card.ends")}</div>`}
            <div class="row"><span>${this.text("card.afterwards")}</span>${this.afterwards("scheduled")}</div>`;
  }
  /** Whether always on obeys the hard limit. */
  capObeyed() {
    const obeys = this.entity("always_hard_limit")?.state;
    if (obeys === void 0) {
      return A;
    }
    return b2`<div class="row">
            <span>${this.text("card.hard_limit")}</span>
            <span class="choice" role="group">
                ${[false, true].map(
      (on) => b2`<button
                            type="button"
                            class=${obeys === "on" === on ? "on" : ""}
                            aria-pressed=${obeys === "on" === on}
                            @click=${() => void this.call("always_hard_limit", "switch", on ? "turn_on" : "turn_off", {})}
                        >
                            ${this.text(on ? "card.cap_obeyed" : "card.cap_ignored")}
                        </button>`
    )}
            </span>
        </div>`;
  }
  settingsDialog() {
    const mode = this.trying ?? this.entity("mode")?.state ?? "";
    const take = this.trying ? b2`<button type="button" class="take" @click=${() => this.takeMode(mode)}>${this.text("card.take_into_use")}</button>` : A;
    return this.hasSettings(mode) ? this.popup(
      this.text(`mode.${mode}`),
      b2`<div>${this.fields(mode)}</div>
                      ${take}`
    ) : A;
  }
  /** A schedule left from last time would start at once, so its settings are shown before it is taken into use. */
  chooseMode(mode) {
    if (mode === "scheduled" && mode !== this.entity("mode")?.state) {
      this.trying = mode;
      void this.openSettings();
      return;
    }
    this.select("mode", mode);
  }
  takeMode(mode) {
    this.select("mode", mode);
    this.closeDialog();
  }
  limitsDialog(charger) {
    const step2 = charger.price_scale < 1 ? 0.5 : 0.01;
    const row = (key, label) => this.entity(key) ? b2`<div class="row"><span>${this.text(label)}</span>${this.stepper(key, step2, charger.price_unit ?? "")}</div>` : A;
    return this.popup(
      this.text("card.limits"),
      b2`<div>${row("limit", "card.price_limit")}${row("hard_limit", "card.hard_limit")}</div>`
    );
  }
  targetText() {
    const kind = this.entity("target")?.state ?? "";
    const value = this.value(`target_${kind}`);
    const unit = { percent: "%", energy: "kWh", time: "h" }[kind];
    return value === void 0 || !unit ? "\u2013" : `${this.number(value, 0, 2)} ${unit}`;
  }
  target() {
    const targets = this.attribute("targets") ?? {};
    const kind = this.entity("target")?.state ?? "";
    const steps = { percent: [5, "%"], energy: [0.5, "kWh"], time: [0.5, "h"] };
    const learning = Object.values(targets).includes("learning");
    return b2`<div class="row">
                <span>${this.text("card.target_label")}</span>
                <span class="select"
                    ><select
                        aria-label=${this.text("card.target_label")}
                        .value=${kind}
                        @change=${(event) => this.select("target", event.target.value)}
                    >
                        ${Object.entries(targets).map(
      ([target, known]) => b2`<option value=${target} ?selected=${target === kind} ?disabled=${known !== "ok"}>
                                    ${this.text(`card.target_${target}`)}
                                </option>`
    )}</select
                    ><ha-icon icon="mdi:chevron-down"></ha-icon
                ></span>
                ${steps[kind] ? this.stepper(`target_${kind}`, ...steps[kind]) : A}
            </div>
            ${learning ? b2`<div class="note">${this.text("card.learning")}</div>` : A}`;
  }
  afterwards(mode) {
    const key = `after_${mode}`;
    const entity = this.entity(key);
    const options = entity?.attributes.options;
    if (!entity || !Array.isArray(options)) {
      return A;
    }
    return b2`<span class="select"
            ><select
                aria-label=${this.text(mode === "scheduled" ? "card.afterwards" : "card.when_leaves")}
                @change=${(event) => this.select(key, event.target.value)}
            >
                ${options.map(
      (option) => b2`<option value=${option} ?selected=${option === entity.state}>
                            ${this.text(`mode.${option === "stay" ? mode : option}`)}
                        </option>`
    )}</select
            ><ha-icon icon="mdi:chevron-down"></ha-icon
        ></span>`;
  }
  clockInput(key, label) {
    return b2`<input
            type="time"
            aria-label=${this.text(label)}
            .value=${this.entity(key)?.state.slice(0, 5) ?? ""}
            @change=${(event) => {
      const value = event.target.value;
      if (value) {
        void this.call(key, "time", "set_value", { time: `${value}:00` });
      }
    }}
        />`;
  }
  stepper(key, step2, unit) {
    const value = this.value(key);
    const attributes = this.entity(key)?.attributes ?? {};
    const min = Number(attributes.min ?? 0);
    const max = Number(attributes.max ?? 1e3);
    const button = (direction) => {
      const label = this.text(direction > 0 ? "card.more" : "card.less");
      return b2`<button
                type="button"
                title=${label}
                aria-label=${label}
                ?disabled=${value === void 0 || (direction > 0 ? value >= max : value <= min)}
                @click=${() => this.setNumber(key, stepped(value, step2, direction, min, max))}
            >
                <ha-icon icon=${direction > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
    };
    return b2`<span class="stepper"
            >${button(-1)}<b>${value === void 0 ? "\u2013" : this.number(value, 0, 3)}<small> ${unit}</small></b
            >${button(1)}</span
        >`;
  }
  setNumber(key, value) {
    const id = this.charger.entities[key];
    this.pending = { ...this.pending, [id]: value };
    window.setTimeout(() => {
      if (this.pending[id] === value) {
        this.pending = Object.fromEntries(Object.entries(this.pending).filter(([other]) => other !== id));
      }
    }, PENDING_MS);
    void this.call(key, "number", "set_value", { value });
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
      this.pending = {};
      this.requestUpdate();
    }
  }
  // The figures
  car() {
    const figures = carEntities(this.config).flatMap(({ entity: id, name, chart_hours }) => {
      const entity = this.hass?.states[id];
      return entity ? [{ entity, given: name, hours: chart_hours }] : [];
    });
    if (!figures.length) {
      return A;
    }
    return b2`<div class="part facts named ${figures.length === 4 ? "four" : ""}">
            ${figures.map(({ entity, given, hours }, index) => {
      const name = given || this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || String(entity.attributes.friendly_name ?? entity.entity_id);
      const value = this.hass?.formatEntityState?.(entity) ?? entity.state;
      const line = hours ? this.trend(entity, hours, index) : void 0;
      if (!line) {
        return b2`<button type="button" class="fact" title="${name} ${value}" @click=${() => this.moreInfo(entity.entity_id)}>
                        <b>${value}</b><span>${name}</span>
                    </button>`;
      }
      const pointed = this.pointedFigure?.index === index ? this.pointedFigure.time : void 0;
      const then = pointed === void 0 ? void 0 : valueAt(line.readings, pointed);
      const shown = pointed === void 0 ? value : then === void 0 ? "\u2013" : this.hass?.formatEntityState?.(entity, String(then)) ?? String(then);
      return b2`<button
                    type="button"
                    class="fact"
                    @click=${() => this.moreInfo(entity.entity_id)}
                    @pointermove=${(event) => this.pointFigure(event, index, line.from, line.to)}
                    @pointerleave=${() => this.pointedFigure = void 0}
                >
                    ${line.drawing}<b>${shown}</b
                    ><span
                        class=${pointed === void 0 ? "" : "covered"}
                        data-when=${pointed === void 0 ? A : this.format(pointed, { weekday: "short", hour: "numeric", minute: "2-digit" })}
                        >${name}</span
                    >
                </button>`;
    })}
        </div>`;
  }
  /** The line behind a figure, when its entity has had a number. */
  trend(entity, hours, index) {
    const readings = this.trends.get(entity.entity_id) ?? [];
    const to = this.now;
    const from = to - hours * HOUR_MS2;
    const paths = trendPaths(readings, from, to, entity.attributes.unit_of_measurement === "%" ? [0, 100] : []);
    if (!paths) {
      return void 0;
    }
    const x2 = (time) => (time - from) / (to - from) * 1e3;
    const upright = (time, name) => w`<line class=${name} x1=${x2(time)} x2=${x2(time)} y1="0" y2="100" />`;
    const drawing = b2`<svg class="trend" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
            ${[25, 50, 75].map((y3) => w`<line class="grid" x1="0" x2="1000" y1=${y3} y2=${y3} />`)}
            ${midnights(from, to, this.zone()).map((time) => upright(time, "grid"))}
            ${w`<path class="area" d=${paths.area} /><path class="line" d=${paths.line} />`}
            ${this.pointedFigure?.index === index ? upright(this.pointedFigure.time, "at") : A}
        </svg>`;
    return { readings, from, to, drawing };
  }
  /** A finger opens the entity's own dialog instead, so only a mouse points. */
  pointFigure(event, index, from, to) {
    if (event.pointerType !== "touch") {
      const box = event.currentTarget.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      this.pointedFigure = { index, time: from + share * (to - from) };
    }
  }
  session(charger, charging) {
    const priced = charger.price_kind !== "none";
    const facts = [];
    if (charging) {
      const session = charger.session;
      const { finish } = runs(charger, this.now);
      const mean = session ? meanPrice([session]) : void 0;
      facts.push(
        ["power", charger.power === null ? void 0 : `${this.number(charger.power, 1)} kW`],
        ["charged", session && charger.counts_energy ? `${this.number(session.energy, 1)} kWh` : void 0],
        ["finish", finish === void 0 ? void 0 : this.time(finish)],
        ["mean_price", priced && mean !== void 0 ? this.unitPrice(charger, mean) : void 0]
      );
    } else {
      const last = charger.last_session;
      const month = this.value("month_energy");
      const cost = this.value("month_cost");
      const counted = charger.counts_energy;
      facts.push(
        ["last_charge", last && counted ? `${this.number(last.energy, 1)} kWh` : void 0],
        ["its_cost", priced && last && last.cost !== null ? this.money(last.cost) : void 0],
        ["month_energy", month === void 0 ? void 0 : `${this.number(month, 0)} kWh`],
        ["month_cost", priced && cost !== void 0 ? this.money(cost) : void 0]
      );
    }
    const shown = facts.filter(([, value]) => value !== void 0);
    return shown.length ? b2`<div class="part facts ${shown.length === 4 ? "four" : ""}">
                  ${shown.map(([key, value]) => b2`<div class="fact" title=${this.text(`card.${key}`)}><b>${value}</b><span>${this.text(`card.${key}`)}</span></div>`)}
              </div>` : A;
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  // The history
  days() {
    return this.config?.history_days ?? DEFAULT_HISTORY_DAYS;
  }
  daysLabel() {
    const days = new Intl.NumberFormat(this.language(), { style: "unit", unit: "day", unitDisplay: "long" }).format(this.days());
    return b2`<span>${days}</span>`;
  }
  history(charger) {
    if (!this.sessions) {
      return this.sessionsFailed ? b2`<div class="part message">${this.text("common.unavailable")}</div>` : A;
    }
    const zone = this.zone();
    const shown = recent(this.sessions, this.days(), this.now, zone);
    if (!shown.length) {
      return b2`<div class="part message">${this.text("card.no_sessions")}</div>`;
    }
    const priced = charger.price_kind !== "none";
    const counted = charger.counts_energy;
    const bars = daily(shown, this.days(), this.now, zone);
    const most = Math.max(...bars.map((day) => day.energy));
    const prices = bars.map((day) => day.price).filter((price) => price !== void 0);
    const [low, high] = [Math.min(...prices), Math.max(...prices)];
    const color = (price) => price === void 0 ? "var(--success-color, #43a047)" : priceColor(between(price, low, high));
    const energy = shown.reduce((total, session) => total + session.energy, 0);
    const costs = shown.filter((session) => session.cost !== null);
    const mean = meanPrice(shown);
    const longest = Math.max(...shown.map((session) => session.energy));
    const facts = [
      ...counted ? [["energy", `${this.number(energy, 1)} kWh`]] : [],
      ...priced && costs.length ? [["cost", this.money(costs.reduce((total, session) => total + session.cost, 0))]] : [],
      ...priced && mean !== void 0 ? [["mean_price", this.unitPrice(charger, mean)]] : []
    ];
    return b2`
            ${facts.length ? b2`<div class="part facts">
                          ${facts.map(([key, value]) => b2`<div class="fact"><b>${value}</b><span>${this.text(`card.${key}`)}</span></div>`)}
                      </div>` : A}
            ${counted && most > 0 ? b2`<div class="part days">
                          <div
                              class="day-bars"
                              @pointerdown=${(event) => this.pointDay(event, bars)}
                              @pointermove=${(event) => this.pointDay(event, bars)}
                              @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.pointedDay = void 0;
      }
    }}
                          >
                              ${bars.map(
      (day) => b2`<div class="day ${day.start === this.pointedDay ? "on" : ""}">
                                          <div style="height: ${day.energy / most * 100}%; background: ${color(day.price)}"></div>
                                      </div>`
    )}
                              ${this.dayTip(charger, bars, priced)}
                          </div>
                          <div class="day-axis">
                              <span>${this.format(bars[0].start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span
                              ><span>${prices.length > 1 && priced ? this.text("card.color_note") : A}</span
                              ><span
                                  >${this.format(bars[bars.length - 1].start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span
                              >
                          </div>
                      </div>` : A}
            <div class="part sessions">
                ${shown.slice(-LISTED).reverse().map(
      (session) => b2`<div class="charge">
                                <b>${this.format(Date.parse(session.start), { day: "numeric", month: "numeric" })}</b>
                                <span>${this.clockText(Date.parse(session.start))}–${this.clockText(Date.parse(session.end))}</span>
                                <span class="amount">${counted ? `${this.number(session.energy, 1)} kWh` : A}</span>
                                <span class="amount">${priced && session.cost !== null ? this.money(session.cost) : A}</span>
                                ${counted && longest > 0 ? b2`<i style="width: ${session.energy / longest * 100}%; background: ${color(meanPrice([session]))}"></i>` : A}
                            </div>`
    )}
            </div>
        `;
  }
  pointDay(event, bars) {
    const box = event.currentTarget.getBoundingClientRect();
    this.pointedDay = bars[Math.floor((event.clientX - box.left) / box.width * bars.length)]?.start;
  }
  dayTip(charger, bars, priced) {
    const index = bars.findIndex((day2) => day2.start === this.pointedDay);
    if (index < 0) {
      return A;
    }
    const day = bars[index];
    const across = (index + 0.5) / bars.length;
    const side = across < 0.5 ? `left: ${across * 100 + 4}%` : `right: ${(1 - across) * 100 + 4}%`;
    return b2`<div class="tip" style=${side} aria-hidden="true">
            <b>${this.format(day.start, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })}</b>
            <span>${this.number(day.energy, 1)} kWh</span>
            ${priced && day.price !== void 0 ? b2`<span>${this.unitPrice(charger, day.price)}</span>` : A}
        </div>`;
  }
  historyDialog(charger) {
    return this.popup(this.text("card.charges"), this.history(charger), this.daysLabel());
  }
  popup(title, content, aside = A) {
    return b2`<dialog
            aria-labelledby="dialog-title"
            @close=${() => {
      this.dialog = void 0;
      this.trying = void 0;
    }}
            @click=${(event) => event.target === event.currentTarget && this.closeDialog()}
        >
            <div class="dialog-content">
                <div class="history-title">
                    <span id="dialog-title" class="title">${title}</span>${aside}
                    <button
                        type="button"
                        class="icon-button"
                        title=${this.text("card.close")}
                        aria-label=${this.text("card.close")}
                        @click=${this.closeDialog}
                    >
                        <ha-icon icon="mdi:close"></ha-icon>
                    </button>
                </div>
                ${content}
            </div>
        </dialog>`;
  }
  // Texts
  format(at, options) {
    return new Intl.DateTimeFormat(this.language(), { timeZone: this.zone(), ...options }).format(at);
  }
  clockText(at) {
    return this.format(at, { hour: "numeric", minute: "2-digit" });
  }
  /** A moment's clock, with its weekday unless it is within the next 18 hours. */
  time(at) {
    return at - this.now < 18 * HOUR_MS2 ? this.clockText(at) : `${this.clockText(at)} (${this.format(at, { weekday: "short" })})`;
  }
  entityClock(value) {
    const at = Date.parse(`2000-01-01T${value}Z`);
    return Number.isNaN(at) ? "\u2013" : this.format(at, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  }
  number(value, digits, most = digits) {
    return new Intl.NumberFormat(this.language(), { minimumFractionDigits: digits, maximumFractionDigits: most }).format(value);
  }
  money(value) {
    try {
      return new Intl.NumberFormat(this.language(), { style: "currency", currency: this.charger.currency }).format(value);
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
  // Reading
  async read() {
    const hass = this.hass;
    const entry = this.config?.charger;
    if (!hass?.callWS || !entry || !this.isConnected) {
      return;
    }
    const read2 = ++this.reads;
    try {
      const charger = await hass.callWS({ type: `${DOMAIN}/charger`, entry_id: entry });
      if (read2 !== this.reads) {
        return;
      }
      this.charger = charger;
      this.failed = void 0;
      const latest = charger.last_session?.start ?? "";
      if ((this.place() === "card" || this.dialog === "history") && this.historyOf !== latest) {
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
          readings.push(...(this.trends.get(id) ?? []).filter((entry) => entry.time > asked));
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
  // The height
  /** Whether the card's height is set from outside: a fixed height, a limit, or rows set in the layout tab. */
  held() {
    return heightStyle(this.config ?? {}, this.layout, MINIMUM_HEIGHT) !== "";
  }
  updated(changed) {
    const card = this.renderRoot.querySelector("ha-card");
    if (card && this.isConnected) {
      this.resizes?.observe(card);
      this.measureSoon();
    }
    if (changed.has("config") && this.charger && this.place() === "card" && !this.sessions) {
      void this.readSessions();
    }
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      if (!this.fitModes()) {
        this.fillRows();
      }
    });
  }
  /** Chooses what the modes show on their one line. Whether it changed, and the card is drawn again. */
  fitModes() {
    const row = this.renderRoot.querySelector(".modes");
    if (!row?.clientWidth) {
      return false;
    }
    const style = getComputedStyle(row);
    const room = row.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
    const fits = [...row.querySelectorAll(".ghost")].find((ghost) => ghost.offsetWidth <= room);
    const form = fits?.dataset.form ?? "icon";
    const changed = form !== this.modeForm;
    this.modeForm = form;
    return changed;
  }
  /** Makes the tiles of a group wide enough for its widest value, which wraps them before it is cut. */
  fitTiles(card, scale) {
    for (const facts of card.querySelectorAll(".facts.named, .facts.four")) {
      if (this.pointedFigure && facts.classList.contains("named")) {
        continue;
      }
      const widths = [...facts.querySelectorAll("b")].map((value) => {
        const range = document.createRange();
        range.selectNodeContents(value);
        return range.getBoundingClientRect().width / scale;
      });
      facts.style.setProperty("--tile", `${Math.max(TILE_WIDTH, Math.ceil(Math.max(...widths)) + TILE_EDGES)}px`);
    }
  }
  /**
   * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
   * with `row_step: half`, so the cards under it stay on the rows. The chart takes the room left over.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const body = card?.querySelector(".body");
    if (!card || !body || !card.clientWidth) {
      return;
    }
    const scale = drawnScale(card);
    this.fitTiles(card, scale);
    this.headroom = fitLegend(card.querySelector(".legend.inside"), card.querySelector(".chart .plot"), scale);
    const parts = [...card.querySelectorAll(".content > .part, .body > .part")];
    const heights = parts.map((part) => {
      if (part.classList.contains("chart")) {
        return CHART_HEIGHT + AXIS_HEIGHT;
      }
      return part.getBoundingClientRect().height / scale;
    });
    const style = getComputedStyle(card);
    const needed = heights.reduce((sum2, height) => sum2 + height, 0) + GAP * Math.max(0, parts.length - 1) + 2 * PADDING + px(style.borderTopWidth) + px(style.borderBottomWidth);
    const limit = fillLimit(this.config ?? {}, this.layout, MINIMUM_HEIGHT);
    if (!limit) {
      this.filled = 0;
      this.topped = spareRoom(card.getBoundingClientRect().height / scale, needed) >= ROW_PX;
      return;
    }
    this.topped = false;
    this.filled = filledHeight(needed, this.config ?? {}, limit);
  }
  cardClass() {
    return [this.topped ? "topped" : "", this.held() ? "held" : ""].filter(Boolean).join(" ");
  }
  cardStyle() {
    return filledStyle(this.config ?? {}, this.layout, MINIMUM_HEIGHT, this.filled);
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
], EvChargeCard.prototype, "pointedFigure", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "trends", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "dialog", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "trying", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "modeForm", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "pending", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "filled", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "headroom", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "topped", 2);
var px = (value) => Number.parseFloat(value) || 0;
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
