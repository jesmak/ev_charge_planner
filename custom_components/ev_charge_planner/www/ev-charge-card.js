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

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function isTappable(config) {
  return config.tap_action === void 0 || hasAction(config.tap_action) || hasAction(config.hold_action) || hasAction(config.double_tap_action);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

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
    case "waiting_for_window":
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
    brief = void 0;
  } else if (!brief && detail && next !== void 0 && (detail === starts() || detail === starts("latest"))) {
    brief = { text: detail, short: time(next) };
  }
  return {
    icon,
    color: COLORS[color],
    title: text(`status.${said.status}`),
    detail,
    brief: brief ?? (detail ? { text: detail } : void 0)
  };
}
function dayNumber(at, zone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  return Math.round(Date.parse(`${parts}T00:00:00Z`) / DAY_MS);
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
  return sessions.filter((session) => dayNumber(Date.parse(session.start), zone) >= first);
}
function daily(sessions, days, now, zone) {
  const today = dayNumber(now, zone);
  return Array.from({ length: days }, (_2, index) => {
    const day = today - days + 1 + index;
    const own = sessions.filter((session) => dayNumber(Date.parse(session.start), zone) === day);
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
function stepped(value, step, direction, min, max) {
  const places = Math.round(value / step * 1e6) / 1e6;
  const next = (direction > 0 ? Math.floor(places) + 1 : Math.ceil(places) - 1) * step;
  return Math.round(Math.min(max, Math.max(min, next)) * 1e6) / 1e6;
}

// src/const.ts
var CARD_VERSION = "1.0.0";
var DOMAIN = "ev_charge_planner";

// src/editor-parts.ts
function helperOf(text, name) {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper;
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
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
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
    description: "What the car's charging does and why, from the EV charge planner integration",
    invalid_configuration: "Invalid configuration.",
    invalid_history_days: "Invalid history_days. It must be a whole number from 1 to 60.",
    invalid_car_entities: "Invalid car_entities. It must be a list of entities.",
    invalid_chart_hours: "Invalid chart_hours. It must be a number from 1 to 100.",
    no_charger: "Choose the charger in the card's settings",
    not_found: "The charger was not found. It may have been removed, or the integration isn't loaded.",
    unavailable: "The charger's data isn't available right now",
    invalid_option: "Unknown value in {options}",
    invalid_size: "Invalid height. rows must be a whole number of at least {options}, height at least {pixels}, and list_rows a positive whole number."
  },
  mode: {
    price: "By price",
    always: "Always on",
    blocked: "Blocked",
    scheduled: "Scheduled"
  },
  status: {
    not_plugged: "Not plugged in",
    not_responding: "Not responding",
    full: "Battery full",
    charging: "Charging",
    waiting_for_car: "Waiting",
    blocked: "Blocked",
    price_too_high: "Too expensive",
    no_price: "No price",
    waiting_for_window: "Waiting",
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
    until_leaves: "Until the car leaves the home location",
    unreachable: "Can't reach the target in time",
    power: "{power} kW",
    power_finish: "{power} kW, ready at about {time}",
    power_pause: "{power} kW, pauses at {pause}, ready at {time}",
    waiting_for_car: "The car hasn't asked for a charge",
    target_reached: "Target of {target} reached",
    target_unavailable: "The target can't be calculated",
    too_late: "The ready-by time has passed"
  },
  card: {
    history: "History",
    charges: "Charges",
    energy: "Energy",
    cost: "Cost",
    mean_price: "Average price",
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
    take_into_use: "Use this mode",
    turn_on: "Turn control on",
    turn_off: "Turn control off",
    loading: "Loading\u2026",
    stays_scheduled: "Stays scheduled",
    limit_off: "Off",
    limit_on: "On",
    only_under: "Charge only under"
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
    off: "The charger isn't controlled. The {mode} mode comes back when control is turned on.",
    only_under: "It charges only when the price of electricity is under {limit}."
  },
  editor: {
    charger: "Charger",
    history: "How the history is shown",
    history_button: "Behind a button",
    history_card: "In the card",
    history_days: "Length of the charging history in days",
    car_entities: "Car's figures",
    show_status: "Charging status",
    show_battery: "Battery level",
    show_plan: "Energy and cost of the plan and the charge",
    show_chart: "Chart",
    show_legend: "Legend",
    show_modes: "Charging modes",
    show_settings: "Mode's settings",
    show_car: "Car's figures",
    show_session: "Charges' figures",
    show_history: "Charging history",
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    shown: "Details shown",
    chart: "Chart",
    chart_prices: "Plan over prices",
    chart_timeline: "Timeline",
    chart_rows: "Height of the chart, in rows",
    chart_rows_helper: "Rows mean the rows of a sections view",
    list_rows: "Greatest height of the list of days, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls.",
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
    remove: "Remove",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap"
  },
  short: {
    under: "under {limit}",
    any_price: "whatever the price",
    until_leaves: "until the car leaves",
    for_now: "until further notice",
    ready_by: "{target} by {time}",
    window: "from {start} to {end}",
    off: "The charger isn't controlled"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Auton lataus",
    description: "Mit\xE4 auton lataus tekee ja miksi, EV charge planner -integraatiosta",
    invalid_configuration: "Virheellinen m\xE4\xE4ritys.",
    invalid_history_days: "Virheellinen history_days. Sen on oltava kokonaisluku v\xE4lilt\xE4 1\u201360.",
    invalid_car_entities: "Virheellinen car_entities. Sen on oltava lista entiteeteist\xE4.",
    invalid_chart_hours: "Virheellinen chart_hours. Sen on oltava luku v\xE4lilt\xE4 1\u2013100.",
    no_charger: "Valitse laturi kortin asetuksista",
    not_found: "Laturia ei l\xF6ytynyt. Se on ehk\xE4 poistettu, tai integraatiota ei ole ladattu.",
    unavailable: "Laturin tiedot eiv\xE4t ole juuri nyt saatavilla",
    invalid_option: "Tuntematon arvo asetuksessa {options}",
    invalid_size: "Virheellinen korkeus. Arvon rows on oltava kokonaisluku ja v\xE4hint\xE4\xE4n {options}, arvon height v\xE4hint\xE4\xE4n {pixels} ja arvon list_rows positiivinen kokonaisluku."
  },
  mode: {
    price: "Hintaohjattu",
    always: "Aina p\xE4\xE4ll\xE4",
    blocked: "Estetty",
    scheduled: "Ajastettu"
  },
  status: {
    not_plugged: "Ei kytketty",
    not_responding: "Ei vastaa",
    full: "Akku t\xE4ynn\xE4",
    charging: "Latautuu",
    waiting_for_car: "Odottaa",
    blocked: "Estetty",
    price_too_high: "Liian kallista",
    no_price: "Ei hintatietoa",
    waiting_for_window: "Odottaa",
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
    until_leaves: "Kunnes auto l\xE4htee kotisijainnista",
    unreachable: "Tavoitetta ei saavuteta ajoissa",
    power: "{power} kW",
    power_finish: "{power} kW, valmis noin klo {time}",
    power_pause: "{power} kW, tauko klo {pause}, valmis klo {time}",
    waiting_for_car: "Auto ei ole pyyt\xE4nyt latausta",
    target_reached: "Tavoite {target} saavutettu",
    target_unavailable: "Tavoitetta ei voi laskea",
    too_late: "Tavoiteaika on jo ohitettu"
  },
  card: {
    history: "Historia",
    charges: "Lataukset",
    energy: "Energia",
    cost: "Hinta",
    mean_price: "Keskihinta",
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
    take_into_use: "Ota k\xE4ytt\xF6\xF6n",
    turn_on: "Ota ohjaus k\xE4ytt\xF6\xF6n",
    turn_off: "Ohjaus pois p\xE4\xE4lt\xE4",
    loading: "Ladataan\u2026",
    stays_scheduled: "Pysyy ajastettuna",
    limit_off: "Ei k\xE4yt\xF6ss\xE4",
    limit_on: "K\xE4yt\xF6ss\xE4",
    only_under: "Lataa vain alle"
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
    off: "Laturia ei ohjata. Lataustapa {mode} palaa voimaan, kun ohjaus otetaan k\xE4ytt\xF6\xF6n.",
    only_under: "Autoa ladataan vain, kun s\xE4hk\xF6n hinta on alle {limit}."
  },
  editor: {
    charger: "Laturi",
    history: "Lataushistorian n\xE4ytt\xF6tapa",
    history_button: "Painikkeen takana",
    history_card: "Kortissa",
    history_days: "Lataushistorian pituus p\xE4iviss\xE4",
    car_entities: "Auton tiedot",
    show_status: "Latauksen tila",
    show_battery: "Akun varaustaso",
    show_plan: "Suunnitelman ja latauksen energia ja hinta",
    show_chart: "Kaavio",
    show_legend: "Selitteet",
    show_modes: "Lataustavat",
    show_settings: "Lataustavan asetukset",
    show_car: "Auton tiedot",
    show_session: "Latausten tiedot",
    show_history: "Lataushistoria",
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    chart: "Kaavio",
    chart_prices: "Suunnitelma ja hinnat",
    chart_timeline: "Aikajana",
    chart_rows: "Kaavion korkeus rivein\xE4",
    chart_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4",
    list_rows: "P\xE4ivien luettelon suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi luettelo vierii.",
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
    remove: "Poista",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus"
  },
  short: {
    under: "alle {limit}",
    any_price: "s\xE4hk\xF6n hinnasta riippumatta",
    until_leaves: "kunnes auto l\xE4htee",
    for_now: "toistaiseksi",
    ready_by: "{target} klo {time} menness\xE4",
    window: "klo {start}\u2013{end}",
    off: "Laturia ei ohjata"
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

// src/types.ts
var LAYOUTS = ["full", "line"];
var CHARTS = ["prices", "timeline"];
var HISTORIES = ["button", "card"];
var DEFAULT_HISTORY_DAYS = 14;
var MAX_HISTORY_DAYS = 60;
var PARTS = [
  "show_status",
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
function showsPart(config, part) {
  return config?.[part] ?? true;
}
function historyPlace(config) {
  return showsPart(config, "show_history") ? config?.history ?? "card" : void 0;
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
var STRIP = 58;
var STRIP_LEGEND = 18;
var MODES = 42;
var SETTINGS = 28;
var TILE = 48;
var TILE_GAP = 8;
var HISTORY_TITLE = 37;
var TOTALS = 60;
var HISTORY_CHART = 138;
var MESSAGE = 18;
var DAY = 41;
var CHARGE = 24;
var CHARGES_END = 8;
var LIST_LEAST = 2 * DAY;
var GAP_GROWS = 12;
var CHART_ROWS = [1, 2, 3, 4];
var DEFAULT_CHART_ROWS = 2;
var LEAST_TRAITS = { battery: false, forecast: true, counted: false, priced: false };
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
function partHeights(config, traits, empty, fill = "preferred") {
  const shows = (part) => showsPart(config, part);
  const battery = shows("show_battery") && traits.battery;
  const curve = overPrices(config, traits);
  return [
    HEADER + (shows("show_status") ? SUB : 0),
    ...battery ? [BATTERY] : [],
    ...shows("show_plan") ? [PLAN + (battery ? 0 : PROGRESS)] : [],
    ...shows("show_chart") ? curve ? [chartHeight(fill === "least" ? CHART_ROWS[0] : config.chart_rows ?? DEFAULT_CHART_ROWS)] : [STRIP, ...shows("show_legend") ? [STRIP_LEGEND] : []] : [],
    ...shows("show_modes") ? [MODES] : [],
    ...shows("show_settings") ? [SETTINGS] : [],
    ...shows("show_car") ? tiles(carEntities(config).length) : [],
    ...shows("show_session") && traits.counted ? tiles(traits.priced ? 4 : 2) : [],
    ...historyPlace(config) === "card" ? [HISTORY_TITLE, ...empty ? [MESSAGE] : traits.counted ? [TOTALS, HISTORY_CHART] : []] : []
  ];
}
function contentHeight(parts, list) {
  return EDGES + parts.reduce((total, part) => total + part, 0) + PART_GAP * (parts.length - 1 + (list ? 1 : 0));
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
  chart: "prices",
  chart_rows: DEFAULT_CHART_ROWS,
  history: "card",
  history_days: DEFAULT_HISTORY_DAYS
};
var TYPED = ["chart_rows", "history_days", "list_rows"];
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
    const first = [
      layoutField(LAYOUTS, text),
      { name: "charger", required: true, selector: { config_entry: { integration: DOMAIN } } },
      shownField(
        PARTS.filter((part) => part !== "show_legend" || shows("show_chart")),
        (part) => text(`editor.${part}`)
      ),
      ...shows("show_chart") ? [
        dropdown("chart", CHARTS, text),
        ...config.chart === "timeline" ? [] : [number("chart_rows", CHART_ROWS[0], CHART_ROWS[CHART_ROWS.length - 1])]
      ] : []
    ];
    const last = [
      ...shows("show_history") ? [dropdown("history", HISTORIES, text), number("history_days", 1, MAX_HISTORY_DAYS)] : [],
      ...historyPlace(config) === "card" ? listRowsField(heightStyle(config, "grid") !== "") : [],
      ...shows("show_car") && this.figures().length ? [interactionsSection()] : []
    ];
    return b2`${this.form(first, this.data(), (value) => this.changed(value))} ${shows("show_car") ? this.car() : A}
        ${last.length ? this.form(last, this.data(), (value) => this.changed(value)) : A}`;
  }
  form(schema, data, changed) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => helperOf((key) => this.text(key), entry.name)}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed({ ...event.detail.value });
    }}
        ></ha-form>`;
  }
  /** The defaults are shown in the form but left out of the configuration. */
  data() {
    return { ...DEFAULTS, ...this.config, shown: PARTS.filter((part) => showsPart(this.config, part)) };
  }
  changed({ shown, ...value }) {
    const ticked = shown;
    const offered = PARTS.filter((part) => part !== "show_legend" || showsPart(this.config, "show_chart"));
    for (const part of ticked ? offered : []) {
      value[part] = ticked.includes(part) ? void 0 : false;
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
        --look-before-bar: max(6px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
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
       card's inside and its content sits below the middle. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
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
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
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
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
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
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const height = dialog.offsetHeight;
  const top = box.top + height <= window.innerHeight - DIALOG_EDGE_PX ? box.top : box.bottom - height;
  dialog.style.top = `${Math.max(top, DIALOG_EDGE_PX)}px`;
}

// src/plot.ts
var NUMBER_HEIGHT = 15;
var NUMBER_GAP = 3;
var LEGEND_PADDING = 5;
var LEGEND_SHARE = 0.3;
var PLOT_SIDE = 4;
var INSET = PLOT_SIDE + 1;
function alongBars(event) {
  const plot = event.currentTarget.getBoundingClientRect();
  return Math.min(Math.max((event.clientX - plot.left - INSET) / (plot.width - 2 * INSET), 0), 1 - 1e-6);
}
var LABEL_SHARE = 0.013;
var labelFits = (share, label) => Math.min(share, 1 - share) >= label.length * LABEL_SHARE;
var numbersRoom = (numbers, unit) => numbers.map((number2) => `${number2} ${unit}`).join("\n");
function fitLegend(legend, plot, scale, beside = false) {
  if (!legend || !plot?.clientHeight) {
    return { share: 0, reaches: false };
  }
  const room = (plot.querySelector("[data-room]")?.offsetWidth ?? 0) + 2 * NUMBER_GAP;
  legend.style.width = "";
  legend.style.maxWidth = beside ? `${plot.clientWidth - room - NUMBER_GAP}px` : "";
  const entries = [...legend.children].map((entry) => entry.getBoundingClientRect());
  const width = Math.max(...entries.map((entry) => entry.right)) - Math.min(...entries.map((entry) => entry.left));
  legend.style.width = `${Math.ceil(width / scale + 2 * LEGEND_PADDING)}px`;
  const share = (legend.offsetHeight + 2 * NUMBER_GAP) / plot.clientHeight;
  return { share: Math.min(Math.round(share * 100) / 100, 1), reaches: legend.offsetLeft < room };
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

// src/styles.ts
var cardStyles = [
  lookHeader,
  lookScroll,
  lookLine,
  lookPlot,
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
        input:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }
        .message {
            font-size: 13px;
            line-height: ${MESSAGE}px;
            color: var(--secondary-text-color);
        }
        ha-card.line > .message {
            padding: 18px 12px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .look-line {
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
            justify-content: space-between;
            gap: 10px;
            padding: 0 12px;
            font-size: 12px;
            white-space: nowrap;
        }
        .battery .figures span {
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

        /* The charts. The plan's takes the room the rows leave over, unless a list does. */
        .curve {
            flex: 1 1 var(--chart);
            min-height: 52px;
        }
        .strip {
            flex: 1 0 ${STRIP}px;
        }
        ha-card.listed > .chart {
            flex-grow: 0;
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
        /* Side by side without seams. */
        .strip rect {
            shape-rendering: crispEdges;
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
        }
        .slot.charged {
            fill: var(--charged-color);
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
        .pointed {
            fill: var(--primary-text-color);
            opacity: 0.16;
        }
        .strip-legend {
            display: flex;
            gap: 10px;
            height: 18px;
            overflow: hidden;
            white-space: nowrap;
            font-size: 11px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .strip-legend > span {
            display: flex;
            align-items: center;
        }
        .look-legend i,
        .strip-legend i {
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
            /* From the modes' tray, whose corners would cut into a text at its edge. */
            padding-inline-start: 10px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .gear {
            margin-inline-end: -6px;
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
        .history-title {
            display: flex;
            align-items: center;
            gap: 12px;
            padding-top: 12px;
            border-top: 1px solid var(--divider-color);
        }
        .days-label {
            flex: none;
            font-size: 12px;
            color: var(--secondary-text-color);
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
        .day-chart {
            height: ${HISTORY_CHART}px;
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
        }
        .bar.on {
            background: var(--charge-lit);
        }
        .bar div {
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
        .day + .day {
            border-top: 1px solid var(--divider-color);
        }
        .day > button,
        .charge {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            text-align: start;
            font-variant-numeric: tabular-nums;
        }
        .day > button {
            position: relative;
            height: 40px;
            font-size: 13px;
            color: var(--primary-text-color);
        }
        .day > button::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        .day > button:focus-visible {
            outline: none;
        }
        .day > button:focus-visible::after {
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
        .day.open .chevron ha-icon {
            transform: rotate(90deg);
        }
        .fold {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows var(--charge-fold);
        }
        .day.open .fold {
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
            max-height: calc(100dvh - 16px);
            padding: 0;
            overflow: hidden;
            border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
            border-radius: var(--ha-card-border-radius, 12px);
            background: var(--ha-dialog-surface-background, var(--card-background-color, #fff));
            color: var(--primary-text-color);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
            animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
        }
        .popup[open] {
            display: flex;
        }
        .popup::backdrop {
            background: rgba(0, 0, 0, 0.2);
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
        .explanation {
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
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
        .row + .row {
            border-top: 1px solid var(--charge-track);
        }
        .note {
            padding-bottom: 10px;
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        .segments {
            display: flex;
            height: 28px;
            box-sizing: border-box;
            border: 1px solid var(--divider-color);
            border-radius: 14px;
            overflow: hidden;
        }
        .row .segments {
            flex: 0 1 190px;
        }
        .segment {
            flex: 1 1 0;
            min-width: 0;
            padding: 0 6px;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .segment span {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .segment.on {
            color: var(--primary-color);
            font-weight: 500;
            background: color-mix(in srgb, var(--primary-color) 14%, transparent);
        }
        /* Inside the control, which clips. An outer ring would lose its sides. */
        .segment:focus-visible {
            outline-offset: -2px;
            border-radius: 14px;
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
            align-self: flex-end;
            height: 32px;
            padding: 0 16px;
            border-radius: 999px;
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            font-size: 13px;
        }

        /* A tap would leave it on. */
        @media (hover: hover) {
            .icon-button:hover {
                color: var(--primary-text-color);
                background: var(--charge-lit);
            }
            .modes button:not(.on):not(:disabled):hover,
            .segment:not(.on):hover {
                color: var(--primary-text-color);
            }
            button.tile:hover,
            .day > button:hover::after {
                background: var(--charge-lit);
            }
            .day > button:hover .chevron {
                color: var(--primary-text-color);
            }
            .stepper button:not(:disabled):hover,
            select:hover,
            input[type="time"]:hover {
                border-color: var(--secondary-text-color);
            }
            .take:hover {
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
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 40%, transparent) transparent;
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

// src/ev-charge-card.ts
var READ_MS = 6e4;
var RETRY_MS = 1e4;
var PENDING_MS = 3e3;
var TRENDS_MS = 6e5;
var NARROW_PX = 400;
var SLIDE_MS = 1e3;
var BEYOND = 100;
var DASH = "\u2013";
var OWN_OPTIONS = ["layout", "rows", "height", "grid_options", "layout_options"];
var MODE_ICONS = {
  price: "mdi:cash-clock",
  always: "mdi:lightning-bolt",
  blocked: "mdi:cancel",
  scheduled: "mdi:calendar-clock"
};
var EvChargeCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.sessionsFailed = false;
    this.now = Date.now();
    this.openDays = /* @__PURE__ */ new Set();
    this.sliding = false;
    this.trends = /* @__PURE__ */ new Map();
    this.modeForm = "both";
    this.pending = {};
    this.headroom = 0;
    this.narrow = false;
    this.lineFit = { rest: "words", label: true };
    /** Counts the reads started, so an answer that a later read has overtaken is dropped. */
    this.reads = 0;
    this.askedAt = 0;
    /** The entities and hours the charts were last read for, and when. */
    this.trendsOf = "";
    this.trendsAt = 0;
    /** Whether the charger has a battery level, kept through a moment its status can't be read. */
    this.hasBattery = true;
    this.gestures = /* @__PURE__ */ new Map();
    /** Set while a touch on a figure's chart shows its popup, so the touch isn't also a tap on the figure. */
    this.chartTouched = false;
    // Measured at once, not in the next frame, so a resized card is never painted half settled.
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.outside = (event) => {
      const inside = (name) => event.composedPath().some((target) => target instanceof Element && target.matches(name) && this.renderRoot.contains(target));
      if (this.pointed !== void 0 && !inside(".quarters")) {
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
    /** A tap on the backdrop, outside the dialog's box, closes it. */
    this.wholeClicked = (event) => {
      const dialog = event.currentTarget;
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      if (event.target === dialog && outside) {
        dialog.close();
      }
    };
    this.slid = (event) => {
      if (event.propertyName === "grid-template-rows" && event.target === event.currentTarget) {
        this.slideEnded(event.currentTarget.closest(".day"));
      }
    };
    this.closeDialog = () => {
      this.renderRoot.querySelector(".popup")?.close();
    };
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
      ...known(config.chart, CHARTS) ? [] : ["chart"],
      ...known(config.chart_rows, CHART_ROWS) ? [] : ["chart_rows"],
      ...known(config.history, HISTORIES) ? [] : ["history"]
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
      this.openDays = /* @__PURE__ */ new Set();
      this.hasBattery = true;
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
   * The chart and the modes need about a phone's section, so the card takes a whole section. Left to itself it has rows
   * by its settings, so it asks for none, which fits the cell to it.
   */
  getGridOptions() {
    const columns = { columns: 12, min_columns: 12 };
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
      priced: charger ? charger.price_kind !== "none" : true
    };
  }
  leastHeight(config, traits) {
    const list = historyPlace(config) === "card";
    return contentHeight(partHeights(config, traits, false, "least"), list) + (list ? LIST_LEAST : 0);
  }
  /** Whether the history in the card has days to list, or may have until it is read. */
  hasList() {
    return historyPlace(this.config) === "card" && (this.sessions === void 0 ? !this.sessionsFailed : this.shownSessions().length > 0);
  }
  /** What the days take in the card, up to `list_rows`. */
  listed() {
    const most = listHeight(this.config ?? {});
    return this.sessions ? Math.min(daysHeight(this.chargeDays(), this.openDays), most) : most;
  }
  /** What the card's parts take, its list included. */
  content() {
    const list = this.hasList();
    const empty = historyPlace(this.config) === "card" && !list;
    return contentHeight(partHeights(this.config ?? { type: "" }, this.traits(), empty), list) + (list ? this.listed() : 0);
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
      if (now - this.askedAt < (this.failed ? RETRY_MS : READ_MS) - 1e3) {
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
    this.gestures.forEach((gestures) => gestures.dispose());
    this.gestures.clear();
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
    if (changed.has("config") && this.charger && historyPlace(this.config) === "card" && !this.sessions) {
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
    const scale = card.getBoundingClientRect().width / card.offsetWidth;
    const plot = card.querySelector(".curve .look-plot");
    this.headroom = fitLegend(plot?.querySelector(".look-legend") ?? null, plot, scale, true).share;
    for (const days of card.querySelectorAll(".days-plot")) {
      fitLegend(days.querySelector(".look-legend"), days, scale);
    }
    const grows = card.querySelector(":scope > .chart, :scope > .history .days") !== null;
    const gaps = partHeights(this.config ?? { type: "" }, this.traits(), !this.hasList()).length - 1;
    card.style.setProperty("--gap-grows", `${grows ? 0 : gapGrowth(card.offsetHeight - this.content(), gaps)}px`);
    card.style.overflowY = card.offsetHeight < this.leastHeight(this.config ?? { type: "" }, this.traits()) ? "auto" : "";
  }
  // ---- Drawing ----
  render() {
    const { config, charger } = this;
    if (!this.hass || !config) {
      return A;
    }
    const message = !config.charger ? "no_charger" : charger ? void 0 : this.failed ?? "";
    const line = this.isLine();
    const height = line ? "height: 56px" : heightStyle(config, this.layout) || `height: ${this.ownHeight()}px`;
    const classes = [
      ...this.narrow ? ["narrow"] : [],
      ...line ? ["line"] : [],
      ...this.held() ? ["held"] : [],
      ...this.hasList() ? ["listed"] : [],
      ...this.sliding ? ["sliding", "look-sliding"] : []
    ];
    return b2`<ha-card class=${classes.join(" ")} style=${height}>
            ${charger && message === void 0 ? line ? this.line(charger) : this.whole(charger) : b2`<div class="message">${message ? this.text(`common.${message}`) : A}</div>`}
        </ha-card>`;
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
            ${historyPlace(this.config) === "card" ? b2`<div class="history-title"><span class="look-title">${this.text("card.charges")}</span>${this.daysLabel()}</div>
                          ${this.history(charger)}` : A}
            ${this.dialog === "history" ? this.popup(this.text("card.charges"), this.history(charger), this.daysLabel()) : A}
            ${this.dialog === "settings" ? this.settingsDialog(charger) : A}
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
    const value = this.pending[entity.entity_id] ?? Number.parseFloat(entity.state);
    return Number.isFinite(value) ? value : void 0;
  }
  // ---- The header ----
  said(charger) {
    const status = this.entity("status")?.state ?? "unavailable";
    return sentence(
      {
        status: status === "unknown" ? "unavailable" : status,
        mode: this.entity("mode")?.state ?? "always",
        schedule: this.entity("schedule")?.state ?? "",
        afterBlocked: this.entity("after_blocked")?.state,
        reason: this.entity("problem")?.attributes.reason,
        reachable: this.attribute("reachable"),
        limit: this.limit(),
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
  header(charger) {
    const off = this.off();
    const buttons = b2`<span class="buttons">
            ${this.entity("enabled") ? this.iconButton(
      "mdi:power-standby",
      this.text(off ? "card.turn_on" : "card.turn_off"),
      () => void this.call("enabled", "switch", off ? "turn_on" : "turn_off", {}),
      off ? "" : "on",
      !off
    ) : A}
            ${historyPlace(this.config) === "button" ? this.iconButton("mdi:history", this.text("card.history"), () => void this.openDialog("history")) : A}
        </span>`;
    if (!this.shows("show_status")) {
      return b2`<div class="look-header"><span class="look-title" title=${charger.name}>${charger.name}</span>${buttons}</div>`;
    }
    const said = this.said(charger);
    return b2`<div class="head" style="--look-state: ${said.color}">
            <div class="look-header">
                <div class="look-disc"><ha-icon .icon=${said.icon}></ha-icon></div>
                <span class="look-title" role="status" title=${said.title}>${said.title}</span>${buttons}
            </div>
            <div class="look-sub" title=${said.detail ?? A}>${said.detail ?? A}</div>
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
    const targeted = !this.off() && this.entity("mode")?.state === "scheduled" && this.entity("schedule")?.state === "ready_by" && this.entity("target")?.state === "percent";
    const target = targeted ? this.value("target_percent") : void 0;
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
                ${target === void 0 ? A : b2`<span>${this.text("card.target", { value: `${this.number(target, 0)} %` })}</span>`}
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
    const rest = [
      ...level ? [{ long: level, short: level, icon: "mdi:battery", title: `${this.text("card.battery")} ${level}` }] : [],
      ...said.brief ? [{ long: said.brief.text, ...said.brief.short ? { short: said.brief.short, icon: "mdi:clock-outline" } : {} }] : []
    ];
    const label = [said.title, said.detail].filter(Boolean).join(", ");
    return b2`<div
                class="look-line look-line-inset look-fit-${this.lineFit.rest}"
                style="--look-state: ${said.color}"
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
                <div class="look-disc"><ha-icon .icon=${said.icon}></ha-icon></div>
                <span class="look-line-main">${said.title}</span>
                ${lineRest(rest, this.lineFit)}
            </div>
            <dialog class="look-dialog" aria-label=${charger.name} @close=${this.wholeClosed} @click=${this.wholeClicked}></dialog>`;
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
    const limit = this.limit();
    const drawn = limit === void 0 ? prices : [...prices, limit];
    const high = Math.max(0, ...drawn);
    const low = Math.max(0, ...drawn.map((price) => -price));
    const { step, above, below } = priceScale(high, low);
    const legend = this.shows("show_legend") ? this.legend(charger, list, false) : [];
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
        ) : w`<rect class="slot ${this.slotClass(slot, limit)}" x=${(index + 0.08) * width} width=${width * 0.84}
                              y=${place(Math.max(slot.price, 0))} height=${Math.max(0.8, place(Math.min(slot.price, 0)) - place(Math.max(slot.price, 0)))} />`
      )}
                ${limit !== void 0 ? across("limit", limit) : A}`,
      // Zero goes without saying.
      b2`${this.numbers(step ? ticks.filter((tick) => tick !== 0) : [], step, charger.price_unit ?? "", place)}
                ${legend.length ? b2`<div class="look-plate look-legend">${legend}</div>` : A}`
    )}
            ${this.axis(list)}
        </div>`;
  }
  /** A scale's numbers, each under its line, the first with the unit. */
  numbers(ticks, step, unit, place) {
    const number2 = (tick) => this.number(tick, decimals(step));
    return b2`<div class="numbers" aria-hidden="true">
            <i class="look-plate" data-room=${numbersRoom(ticks.map(number2), unit)}></i>
            ${ticks.map(
      (tick, index) => b2`<span class="look-plate" style="top: ${`min(${place(tick)}%, 100% - ${NUMBER_HEIGHT + 2 * NUMBER_GAP}px)`}"
                        >${number2(tick)}${index ? A : ` ${unit}`}</span
                    >`
    )}
        </div>`;
  }
  strip(charger, list) {
    const { low, high } = this.priceRange(list);
    const width = 1e3 / list.length;
    const priced = charger.forecast;
    return b2`<div class="chart strip">
                ${this.plot(
      charger,
      list,
      list.map(
        (slot, index) => w`${slot.price === void 0 ? A : w`<rect x=${index * width} width=${width} y="0" height="46"
                                          style="fill: ${priceColor(between(slot.price, low, high))}" />`}${slot.planned || slot.charged ? w`<rect class="slot ${this.slotClass(slot)}" x=${index * width} width=${width}
                                          y=${priced ? 56 : 14} height=${priced ? 44 : 72} />` : A}`
      )
    )}
                ${this.axis(list)}
            </div>
            ${this.shows("show_legend") ? b2`<div class="strip-legend">${this.legend(charger, list, true)}</div>` : A}`;
  }
  priceRange(list) {
    const prices = list.map((slot) => slot.price).filter((price) => price !== void 0);
    return { low: Math.min(...prices), high: Math.max(...prices) };
  }
  slotClass(slot, limit = Infinity) {
    const state = slot.charged ? "charged" : slot.planned ? "planned" : slot.start + SLOT_MS <= this.now ? "past" : "idle";
    return state === "idle" && (slot.price ?? 0) >= limit ? "over" : state;
  }
  /** The quarters' plot, with what is `drawn` behind the lines of the moments and what is `over` them. */
  plot(charger, list, drawn, over = A) {
    const from = list[0].start;
    const to = list[list.length - 1].start + SLOT_MS;
    const across = (at) => (at - from) / (to - from) * 1e3;
    const upright = (name, at) => w`<line class=${name} x1=${across(at)} x2=${across(at)} y1="0" y2="100" />`;
    const deadline = this.deadline(from, to);
    const index = list.findIndex((slot) => slot.start === this.pointed);
    const point = (event) => this.pointed = list[Math.floor(alongBars(event) * list.length)]?.start;
    return b2`<div class="frame">
            <div
                class="look-plot quarters"
                role="img"
                aria-label=${this.text("card.chart")}
                @pointerdown=${point}
                @pointermove=${point}
                @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.pointed = void 0;
      }
    }}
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
  /** Whether the scheduled mode has a price limit. */
  limited() {
    return this.entity("schedule_limit_on")?.state === "on";
  }
  /** The price limit of the mode in use, if it has one. The mode charges only under it. */
  limit() {
    const mode = this.off() ? void 0 : this.entity("mode")?.state;
    return mode === "price" ? this.value("limit") : mode === "scheduled" && this.limited() ? this.value("schedule_limit") : void 0;
  }
  /** The ready-by time, when it is drawn: the next time the clock shows it. */
  deadline(from, to) {
    if (this.off() || this.entity("mode")?.state !== "scheduled" || this.entity("schedule")?.state !== "ready_by") {
      return void 0;
    }
    const at = nextTime(this.entity("ready_by")?.state ?? "", this.now, this.zone());
    return at !== void 0 && at >= from && at <= to ? at : void 0;
  }
  /** A popup's place beside what is pointed at, on the far side from the nearer edge, so it is never cut by the card. */
  beside(across) {
    return across < 0.5 ? `left: ${across * 100 + 2}%` : `right: ${(1 - across) * 100 + 2}%`;
  }
  tip(charger, slot, across) {
    const power = this.attribute("charging_power");
    const energy = slot.planned && typeof power === "number" ? power / 4 : void 0;
    const doing = slot.charged ? "charged" : slot.planned ? "charges_now" : "idle";
    return b2`<div class="look-tip tip" style=${this.beside(across)} aria-hidden="true">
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
    const step = [1, 2, 3, 4, 6].find((every) => hours / every <= 7) ?? 12;
    const ticks = [];
    for (let at = hourStart(from + HOUR_MS2 - 1, this.zone()); at < to; at += HOUR_MS2) {
      const hour = Number(clock(at, this.zone()).slice(0, 2));
      const share = (at - from) / (to - from);
      if (hour % step === 0) {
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
  /** What the colours and lines are, the limit and the prices as numbers with the unit. */
  legend(charger, list, strip) {
    const unit = charger.price_unit ?? "";
    const limit = strip ? void 0 : this.limit();
    const { low, high } = this.priceRange(list);
    const entries = [
      [list.some((slot) => slot.planned), () => b2`<span><i class="mark-box planned"></i>${this.text("card.charges_now")}</span>`],
      [list.some((slot) => slot.charged), () => b2`<span><i class="mark-box charged"></i>${this.text("card.charged")}</span>`],
      [limit !== void 0, () => b2`<span><i class="dash"></i>${this.number(limit, 0, 2)} ${unit}</span>`],
      [
        this.deadline(list[0].start, list[list.length - 1].start + SLOT_MS) !== void 0,
        () => b2`<span><i class="stem"></i>${this.text("card.ready_by")}</span>`
      ],
      [strip && high > low, () => this.ramp(this.number(low, 0), `${this.number(high, 0)} ${unit}`)]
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
  /** What the mode does in a few words, with the whole text as the tooltip and in the mode's dialog. */
  settings(charger) {
    const mode = this.entity("mode")?.state ?? "";
    if (MODE_ICONS[mode] === void 0) {
      return b2`<div class="setting"><span>${DASH}</span></div>`;
    }
    if (this.off()) {
      return b2`<div class="setting">
                <span title=${this.text("info.off", { mode: this.text(`mode.${mode}`) })}>${this.text("short.off")}</span>
            </div>`;
    }
    return b2`<div class="setting">
            <span title=${this.explanation(mode, charger)}>${this.summary(mode, charger)}</span>
            ${this.hasSettings(mode) ? this.iconButton("mdi:cog-outline", this.text("card.settings"), () => void this.openDialog("settings"), "gear") : A}
        </div>`;
  }
  hasSettings(mode) {
    return mode === "scheduled" || this.entity(`after_${mode}`) !== void 0 || mode === "price" && this.entity("limit") !== void 0;
  }
  priceText(charger, value) {
    return value === void 0 ? DASH : `${this.number(value, 0, 3)} ${charger.price_unit ?? ""}`.trim();
  }
  entityTime(key) {
    return this.entityClock(this.entity(key)?.state);
  }
  /** What a mode does, in as few words as tell its settings. */
  summary(mode, charger) {
    const under = (limit) => this.text("short.under", { limit: this.priceText(charger, limit) });
    const limited = this.limited() ? under(this.value("schedule_limit")) : "";
    const leaves = MODE_ICONS[this.entity(`after_${mode}`)?.state ?? ""] === void 0 ? "" : this.text("short.until_leaves");
    const join = (...parts) => {
      const said = parts.filter(Boolean).join(", ");
      return said.charAt(0).toUpperCase() + said.slice(1);
    };
    switch (mode) {
      case "price":
        return join(under(this.value("limit")));
      case "always":
        return join(this.text("short.any_price"), leaves);
      case "blocked":
        return join(leaves || this.text("short.for_now"));
      default:
        return this.entity("schedule")?.state === "ready_by" ? join(this.text("short.ready_by", { target: this.targetText() ?? DASH, time: this.entityTime("ready_by") }), limited) : join(
          this.text("short.window", { start: this.entityTime("window_start"), end: this.entityTime("window_end") }),
          limited
        );
    }
  }
  /** What a mode does, with the settings as they are now. */
  explanation(mode, charger) {
    const set = this.entity(`after_${mode}`)?.state ?? "";
    const after = MODE_ICONS[set] === void 0 ? void 0 : this.text(`mode.${set}`);
    if (mode === "scheduled") {
      const what = this.schedule(charger);
      const limit2 = this.priceText(charger, this.value("schedule_limit"));
      return `${after ? this.text("info.then", { what, mode: after }) : what}.${this.limited() ? ` ${this.text("info.only_under", { limit: limit2 })}` : ""}`;
    }
    const limit = this.priceText(charger, this.value("limit"));
    return this.text(`info.${mode}${after ? "_changes" : ""}`, { limit, mode: after ?? "" });
  }
  schedule(charger) {
    if (this.entity("schedule")?.state !== "ready_by") {
      return this.text("info.window", { start: this.entityTime("window_start"), end: this.entityTime("window_end") });
    }
    const kind = this.entity("target")?.state === "percent" ? "percent" : "amount";
    return this.text(charger.forecast ? `info.${kind}_cheapest` : `info.${kind}`, {
      target: this.targetText() ?? DASH,
      time: this.entityTime("ready_by")
    });
  }
  /** The segmented control of a setting that has two choices. */
  choice(options) {
    return b2`<span class="segments" role="group">
            ${options.map(
      ([label, on, act]) => b2`<button type="button" class="segment ${on ? "on" : ""}" aria-pressed=${on} title=${label} @click=${act}>
                        <span>${label}</span>
                    </button>`
    )}
        </span>`;
  }
  fields(mode, charger) {
    if (mode !== "scheduled") {
      const leaves = this.entity(`after_${mode}`) ? b2`<div class="row"><span>${this.text("card.when_leaves")}</span>${this.afterwards(mode)}</div>` : A;
      return b2`<div>${mode === "price" ? this.priceRow("limit", "card.price_limit", charger) : A}${leaves}</div>`;
    }
    const ready = this.entity("schedule")?.state === "ready_by";
    return b2`${this.choice(
      ["ready_by", "window"].map((kind) => [
        this.text(`card.schedule_${kind}`),
        kind === "ready_by" === ready,
        () => this.select("schedule", kind)
      ])
    )}
            <div>
                ${ready ? b2`<div class="row"><span>${this.text("card.time")}</span>${this.clockInput("ready_by", "card.time")}</div>
                              ${this.target()}` : b2`<div class="row">
                                  <span>${this.text("card.starts")}</span>${this.clockInput("window_start", "card.starts")}
                              </div>
                              <div class="row"><span>${this.text("card.ends")}</span>${this.clockInput("window_end", "card.ends")}</div>`}
                ${this.scheduleLimit(charger)}
                <div class="row"><span>${this.text("card.afterwards")}</span>${this.afterwards("scheduled")}</div>
            </div>`;
  }
  /** The schedule's price limit, off or on with its price. */
  scheduleLimit(charger) {
    if (!this.entity("schedule_limit_on")) {
      return A;
    }
    const limited = this.limited();
    return b2`<div class="row">
                <span>${this.text("card.price_limit")}</span>
                ${this.choice(
      [false, true].map((on) => [
        this.text(on ? "card.limit_on" : "card.limit_off"),
        limited === on,
        () => void this.call("schedule_limit_on", "switch", on ? "turn_on" : "turn_off", {})
      ])
    )}
            </div>
            ${limited ? this.priceRow("schedule_limit", "card.only_under", charger) : A}`;
  }
  settingsDialog(charger) {
    const mode = this.trying ?? this.entity("mode")?.state ?? "";
    return this.hasSettings(mode) ? this.popup(
      this.text(`mode.${mode}`),
      b2`<div class="explanation">${this.explanation(mode, charger)}</div>
                      ${this.fields(mode, charger)}
                      ${this.trying ? b2`<button type="button" class="take" @click=${() => this.takeMode(mode)}>
                                    ${this.text("card.take_into_use")}
                                </button>` : A}`
    ) : A;
  }
  /** A schedule left from last time would start at once, so its settings are shown before it is taken into use. */
  chooseMode(mode) {
    if (mode === "scheduled" && mode !== this.entity("mode")?.state) {
      this.trying = mode;
      void this.openDialog("settings");
      return;
    }
    this.select("mode", mode);
  }
  takeMode(mode) {
    this.select("mode", mode);
    this.closeDialog();
  }
  priceRow(key, label, charger) {
    const step = charger.price_scale < 1 ? 0.5 : 0.01;
    return b2`<div class="row"><span>${this.text(label)}</span>${this.stepper(key, step, charger.price_unit ?? "")}</div>`;
  }
  targetText() {
    const kind = this.entity("target")?.state ?? "";
    const value = this.value(`target_${kind}`);
    const unit = { percent: "%", energy: "kWh", time: "h" }[kind];
    return value === void 0 || !unit ? void 0 : `${this.number(value, 0, 2)} ${unit}`;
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
                            ${this.text(option !== "stay" ? `mode.${option}` : mode === "scheduled" ? "card.stays_scheduled" : `mode.${mode}`)}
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
  stepper(key, step, unit) {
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
                @click=${() => this.setNumber(key, stepped(value, step, direction, min, max))}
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
    const content = b2`<div class="tile-text"><span>${name}</span><b>${value}</b></div>
            ${hours ? this.trend(id, hours, index) : A}`;
    if (!entity || !isTappable(this.config ?? {})) {
      return b2`<div class="tile" title="${name} ${value}">${content}</div>`;
    }
    const gestures = this.gesturesFor(id);
    return b2`<button
            type="button"
            class="tile"
            aria-label="${name} ${value}"
            @pointerdown=${(event) => {
      this.chartTouched = event.pointerType === "touch" && event.target.closest(".mini") !== null;
      if (!this.chartTouched) {
        gestures.pointerDown(event);
      }
    }}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => {
      this.chartTouched = false;
      gestures.pointerUp();
    }}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => {
      if (this.chartTouched) {
        this.chartTouched = false;
      } else {
        gestures.click();
      }
    }}
        >
            ${content}
        </button>`;
  }
  stateText(entity, value) {
    return this.hass?.formatEntityState?.(entity, value) ?? value ?? entity.state;
  }
  gesturesFor(entity) {
    let detector = this.gestures.get(entity);
    if (!detector) {
      detector = new GestureDetector(
        () => this.config,
        (gesture) => this.act(entity, gesture)
      );
      this.gestures.set(entity, detector);
    }
    return detector;
  }
  act(entity, gesture) {
    const { tap_action, hold_action, double_tap_action } = this.config ?? {};
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
        bubbles: true,
        composed: true
      })
    );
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
  daysLabel() {
    const days = new Intl.NumberFormat(this.language(), { style: "unit", unit: "day", unitDisplay: "long" }).format(this.days());
    return b2`<span class="days-label">${days}</span>`;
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
      return b2`<div class="message">${this.text(this.sessionsFailed ? "common.unavailable" : "card.loading")}</div>`;
    }
    const shown = this.shownSessions();
    if (!shown.length) {
      return b2`<div class="message">${this.text("card.no_sessions")}</div>`;
    }
    const priced = charger.price_kind !== "none";
    const counted = charger.counts_energy;
    const bars = daily(shown, this.days(), this.now, this.zone());
    const prices = bars.map((day) => day.price).filter((price) => price !== void 0);
    const [low, high] = [Math.min(...prices), Math.max(...prices)];
    const color = (price) => price === void 0 ? "var(--success-color, #43a047)" : priceColor(between(price, low, high));
    const mean = meanPrice(shown);
    const cost = totalCost(shown);
    const total = (key, value) => b2`<div class="total"><span>${this.text(`card.${key}`)}</span><b>${value}</b></div>`;
    return b2`<div class="history">
            ${counted ? b2`<div class="totals">
                              ${total(
      "energy",
      `${this.number(
        shown.reduce((sum2, session) => sum2 + session.energy, 0),
        1
      )} kWh`
    )}
                              ${priced ? total("cost", cost === void 0 ? DASH : this.money(cost)) : A}
                              ${priced ? total("mean_price", mean === void 0 ? DASH : this.unitPrice(charger, mean)) : A}
                          </div>
                          ${this.dayChart(charger, bars, color, priced && high > low ? this.ramp(...this.priceEnds(charger, low, high)) : void 0)}` : A}
            <div class="days look-scroll">
                ${this.chargeDays().map((day) => this.day(charger, day, Math.max(...bars.map((bar) => bar.energy)), color))}
            </div>
        </div>`;
  }
  /** The cheapest and the dearest day's price, the unit on the last. */
  priceEnds(charger, low, high) {
    const digits = charger.price_scale < 1 ? 0 : 2;
    const number2 = (price) => this.number(charger.price_unit ? price / charger.price_scale : price, digits);
    return [number2(low), `${number2(high)} ${charger.price_unit ?? `${charger.currency}/kWh`}`];
  }
  /** The days' energy as bars in the colours of their prices, with the day's figures in a popup. */
  dayChart(charger, bars, color, ramp) {
    const most = Math.max(...bars.map((day) => day.energy));
    const { step, above } = priceScale(most, 0);
    const top = above * step || 1;
    const place = (value) => (1 - value / top) * 100;
    const ticks = Array.from({ length: above }, (_2, index2) => (above - index2) * step);
    const point = (event) => this.pointedDay = bars[Math.floor(alongBars(event) * bars.length)]?.start;
    const index = bars.findIndex((day) => day.start === this.pointedDay);
    const date = (day) => this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" });
    const centre = (at) => (at + 0.5) / bars.length;
    const every = Math.ceil(bars.length / 5);
    const labelled = bars.map((day, at) => ({ at, label: date(day) })).filter(({ at, label }) => labelFits(centre(at), label));
    return b2`<div class="chart day-chart">
            <div class="frame">
                <div
                    class="look-plot days-plot"
                    role="img"
                    aria-label=${this.text("card.charges")}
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
                            ${bars.map(
      (day) => b2`<div class="bar ${day.start === this.pointedDay ? "on" : ""}">
                                        <div style="height: ${day.energy / top * 100}%; background-color: ${color(day.price)}"></div>
                                    </div>`
    )}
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
            <b>${this.format(day.start, { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" })}</b>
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
    return b2`<div class="day ${open ? "open" : ""}">
            <button type="button" aria-expanded=${open} @click=${(event) => this.toggleDay(event, day.start)}>
                <span class="date">${this.format(day.start, { day: "numeric", month: "numeric", timeZone: "UTC" })}</span>
                <span class="day-bar"
                    >${counted && most > 0 ? b2`<i style="width: ${day.energy / most * 100}%; background-color: ${color(day.price)}"></i>` : A}</span
                >
                ${energy(day.energy)} ${money(day.cost)}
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
    this.slideTimer = window.setTimeout(() => this.slideEnded(line), SLIDE_MS);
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
    return b2`<dialog
            class="popup"
            aria-labelledby="dialog-title"
            @close=${() => {
      this.stopFollowing();
      this.dialog = void 0;
      this.trying = void 0;
    }}
            @click=${(event) => event.target === event.currentTarget && this.closeDialog()}
        >
            <div class="popup-content">
                <div class="look-header">
                    <span id="dialog-title" class="look-title">${title}</span>${aside}
                    ${this.iconButton("mdi:close", this.text("card.close"), this.closeDialog, "close")}
                </div>
                ${content}
            </div>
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
    }
  }
  // ---- Texts ----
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
  // ---- Reading ----
  async read() {
    const hass = this.hass;
    const entry = this.config?.charger;
    if (!hass?.callWS || !entry || !this.isConnected) {
      return;
    }
    const read2 = ++this.reads;
    this.askedAt = Date.now();
    try {
      const charger = await hass.callWS({ type: `${DOMAIN}/charger`, entry_id: entry });
      if (read2 !== this.reads) {
        return;
      }
      this.charger = charger;
      this.failed = void 0;
      const latest = charger.last_session?.start ?? "";
      if ((historyPlace(this.config) === "card" || this.dialog === "history") && this.historyOf !== latest) {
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
], EvChargeCard.prototype, "trying", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "modeForm", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "pending", 2);
__decorateClass([
  r5()
], EvChargeCard.prototype, "headroom", 2);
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
