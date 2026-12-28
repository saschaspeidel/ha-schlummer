/*! Schlummer card. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
var je=Object.defineProperty;var qe=Object.getOwnPropertyDescriptor;var m=(s,t,e,i)=>{for(var n=i>1?void 0:i?qe(t,e):t,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=(i?o(t,e,n):o(n))||n);return i&&n&&je(t,e,n),n};/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var W=globalThis,J=W.ShadowRoot&&(W.ShadyCSS===void 0||W.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ie=Symbol(),ye=new WeakMap,R=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(J&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=ye.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ye.set(e,t))}return t}toString(){return this.cssText}},$e=s=>new R(typeof s=="string"?s:s+"",void 0,ie),A=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,n,r)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new R(e,s,ie)},xe=(s,t)=>{if(J)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),n=W.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=e.cssText,s.appendChild(i)}},ne=J?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return $e(e)})(s):s;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:Be,defineProperty:Fe,getOwnPropertyDescriptor:Ve,getOwnPropertyNames:Ke,getOwnPropertySymbols:We,getPrototypeOf:Je}=Object,Z=globalThis,_e=Z.trustedTypes,Ze=_e?_e.emptyScript:"",Ge=Z.reactiveElementPolyfillSupport,L=(s,t)=>s,H={toAttribute(s,t){switch(t){case Boolean:s=s?Ze:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},G=(s,t)=>!Be(s,t),we={attribute:!0,type:String,converter:H,reflect:!1,useDefault:!1,hasChanged:G};Symbol.metadata??=Symbol("metadata"),Z.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=we){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(t,i,e);n!==void 0&&Fe(this.prototype,t,n)}}static getPropertyDescriptor(t,e,i){let{get:n,set:r}=Ve(this.prototype,t)??{get(){return this[e]},set(o){this[e]=o}};return{get:n,set(o){let a=n?.call(this);r?.call(this,o),this.requestUpdate(t,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??we}static _$Ei(){if(this.hasOwnProperty(L("elementProperties")))return;let t=Je(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(L("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(L("properties"))){let e=this.properties,i=[...Ke(e),...We(e)];for(let n of i)this.createProperty(n,e[n])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,n]of e)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let n=this._$Eu(e,i);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let n of i)e.unshift(ne(n))}else t!==void 0&&e.push(ne(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xe(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(n!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:H).toAttribute(e,i.type);this._$Em=t,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(t,e){let i=this.constructor,n=i._$Eh.get(t);if(n!==void 0&&this._$Em!==n){let r=i.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:H;this._$Em=n;let a=o.fromAttribute(e,r.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(t,e,i,n=!1,r){if(t!==void 0){let o=this.constructor;if(n===!1&&(r=this[t]),i??=o.getPropertyOptions(t),!((i.hasChanged??G)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:n,wrapped:r},o){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??e??this[t]),r!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),n===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,r]of i){let{wrapped:o}=r,a=this[n];o!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,r,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[L("elementProperties")]=new Map,_[L("finalized")]=new Map,Ge?.({ReactiveElement:_}),(Z.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var de=globalThis,Se=s=>s,Q=de.trustedTypes,Ae=Q?Q.createPolicy("lit-html",{createHTML:s=>s}):void 0,Pe="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,Oe="?"+w,Qe=`<${Oe}>`,k=document,j=()=>k.createComment(""),q=s=>s===null||typeof s!="object"&&typeof s!="function",ue=Array.isArray,Ye=s=>ue(s)||typeof s?.[Symbol.iterator]=="function",re=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ce=/-->/g,Ee=/>/g,C=RegExp(`>|${re}(?:([^\\s"'>=/]+)(${re}*=${re}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ke=/'/g,Te=/"/g,Ne=/^(?:script|style|textarea|title)$/i,pe=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),u=pe(1),Y=pe(2),xt=pe(3),T=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),De=new WeakMap,E=k.createTreeWalker(k,129);function Me(s,t){if(!ue(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ae!==void 0?Ae.createHTML(t):t}var Xe=(s,t)=>{let e=s.length-1,i=[],n,r=t===2?"<svg>":t===3?"<math>":"",o=z;for(let a=0;a<e;a++){let l=s[a],c,p,h=-1,v=0;for(;v<l.length&&(o.lastIndex=v,p=o.exec(l),p!==null);)v=o.lastIndex,o===z?p[1]==="!--"?o=Ce:p[1]!==void 0?o=Ee:p[2]!==void 0?(Ne.test(p[2])&&(n=RegExp("</"+p[2],"g")),o=C):p[3]!==void 0&&(o=C):o===C?p[0]===">"?(o=n??z,h=-1):p[1]===void 0?h=-2:(h=o.lastIndex-p[2].length,c=p[1],o=p[3]===void 0?C:p[3]==='"'?Te:ke):o===Te||o===ke?o=C:o===Ce||o===Ee?o=z:(o=C,n=void 0);let $=o===C&&s[a+1].startsWith("/>")?" ":"";r+=o===z?l+Qe:h>=0?(i.push(c),l.slice(0,h)+Pe+l.slice(h)+w+$):l+w+(h===-2?a:$)}return[Me(s,r+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},B=class s{constructor({strings:t,_$litType$:e},i){let n;this.parts=[];let r=0,o=0,a=t.length-1,l=this.parts,[c,p]=Xe(t,e);if(this.el=s.createElement(c,i),E.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(n=E.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(let h of n.getAttributeNames())if(h.endsWith(Pe)){let v=p[o++],$=n.getAttribute(h).split(w),K=/([.?@])?(.*)/.exec(v);l.push({type:1,index:r,name:K[2],strings:$,ctor:K[1]==="."?oe:K[1]==="?"?ae:K[1]==="@"?le:M}),n.removeAttribute(h)}else h.startsWith(w)&&(l.push({type:6,index:r}),n.removeAttribute(h));if(Ne.test(n.tagName)){let h=n.textContent.split(w),v=h.length-1;if(v>0){n.textContent=Q?Q.emptyScript:"";for(let $=0;$<v;$++)n.append(h[$],j()),E.nextNode(),l.push({type:2,index:++r});n.append(h[v],j())}}}else if(n.nodeType===8)if(n.data===Oe)l.push({type:2,index:r});else{let h=-1;for(;(h=n.data.indexOf(w,h+1))!==-1;)l.push({type:7,index:r}),h+=w.length-1}r++}}static createElement(t,e){let i=k.createElement("template");return i.innerHTML=t,i}};function N(s,t,e=s,i){if(t===T)return t;let n=i!==void 0?e._$Co?.[i]:e._$Cl,r=q(t)?void 0:t._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=n:e._$Cl=n),n!==void 0&&(t=N(s,n._$AS(s,t.values),n,i)),t}var se=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,n=(t?.creationScope??k).importNode(e,!0);E.currentNode=n;let r=E.nextNode(),o=0,a=0,l=i[0];for(;l!==void 0;){if(o===l.index){let c;l.type===2?c=new F(r,r.nextSibling,this,t):l.type===1?c=new l.ctor(r,l.name,l.strings,this,t):l.type===6&&(c=new ce(r,this,t)),this._$AV.push(c),l=i[++a]}o!==l?.index&&(r=E.nextNode(),o++)}return E.currentNode=k,n}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},F=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=N(this,t,e),q(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==T&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ye(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&q(this._$AH)?this._$AA.nextSibling.data=t:this.T(k.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=B.createElement(Me(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new se(n,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(t){let e=De.get(t.strings);return e===void 0&&De.set(t.strings,e=new B(t)),e}k(t){ue(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,n=0;for(let r of t)n===e.length?e.push(i=new s(this.O(j()),this.O(j()),this,this.options)):i=e[n],i._$AI(r),n++;n<e.length&&(this._$AR(i&&i._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Se(t).nextSibling;Se(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},M=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,n,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(t,e=this,i,n){let r=this.strings,o=!1;if(r===void 0)t=N(this,t,e,0),o=!q(t)||t!==this._$AH&&t!==T,o&&(this._$AH=t);else{let a=t,l,c;for(t=r[0],l=0;l<r.length-1;l++)c=N(this,a[i+l],e,l),c===T&&(c=this._$AH[l]),o||=!q(c)||c!==this._$AH[l],c===d?t=d:t!==d&&(t+=(c??"")+r[l+1]),this._$AH[l]=c}o&&!n&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},oe=class extends M{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},ae=class extends M{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},le=class extends M{constructor(t,e,i,n,r){super(t,e,i,n,r),this.type=5}_$AI(t,e=this){if((t=N(this,t,e,0)??d)===T)return;let i=this._$AH,n=t===d&&i!==d||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==d&&(i===d||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ce=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){N(this,t)}};var et=de.litHtmlPolyfillSupport;et?.(B,F),(de.litHtmlVersions??=[]).push("3.3.3");var Ue=(s,t,e)=>{let i=e?.renderBefore??t,n=i._$litPart$;if(n===void 0){let r=e?.renderBefore??null;i._$litPart$=n=new F(t.insertBefore(j(),r),r,void 0,e??{})}return n._$AI(s),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var he=globalThis,x=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ue(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return T}};x._$litElement$=!0,x.finalized=!0,he.litElementHydrateSupport?.({LitElement:x});var tt=he.litElementPolyfillSupport;tt?.({LitElement:x});(he.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var it={attribute:!0,type:String,converter:H,reflect:!1,hasChanged:G},nt=(s=it,t,e)=>{let{kind:i,metadata:n}=e,r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(e.name,s),i==="accessor"){let{name:o}=e;return{set(a){let l=t.get.call(this);t.set.call(this,a),this.requestUpdate(o,l,s,!0,a)},init(a){return a!==void 0&&this.C(o,void 0,s,a),a}}}if(i==="setter"){let{name:o}=e;return function(a){let l=this[o];t.call(this,a),this.requestUpdate(o,l,s,!0,a)}}throw Error("Unsupported decorator location: "+i)};function b(s){return(t,e)=>typeof e=="object"?nt(s,t,e):((i,n,r)=>{let o=n.hasOwnProperty(r);return n.constructor.createProperty(r,i),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,t,e)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function f(s){return b({...s,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var D=(s,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(s,t,e),e);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function X(s,t){return(e,i,n)=>{let r=o=>o.renderRoot?.querySelector(s)??null;if(t){let{get:o,set:a}=typeof i=="object"?e:n??(()=>{let l=Symbol();return{get(){return this[l]},set(c){this[l]=c}}})();return D(e,i,{get(){let l=o.call(this);return l===void 0&&(l=r(this),(l!==null||this.hasUpdated)&&a.call(this,l)),l}})}return D(e,i,{get(){return r(this)}})}}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function S(s){let t=Math.max(0,Math.floor(s/60)),e=Math.floor(t/60),i=t%60;return e===0?`${i}\xA0min`:i===0?`${e}\xA0h`:`${e}\xA0h ${String(i).padStart(2,"0")}\xA0min`}function P(s){let t=Math.max(0,Math.floor(s/60));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}\xA0h`}var ee=class{constructor(t){let e=t.config.time_zone,{language:i,time_format:n}=t.locale;this.parts=new Intl.DateTimeFormat("en-GB",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),this.timeFormat=new Intl.DateTimeFormat(n==="system"?void 0:i,{timeZone:e,hour:"numeric",minute:"2-digit",...n==="12"?{hourCycle:"h12"}:{},...n==="24"?{hourCycle:"h23"}:{}}),this.dayFormat=new Intl.DateTimeFormat(i,{timeZone:"UTC",weekday:"short",day:"numeric"}),this.longDayFormat=new Intl.DateTimeFormat(i,{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"})}time(t){return this.timeFormat.format(new Date(t))}day(t){let e=this.dayFormat.formatToParts(new Date(`${t}T00:00:00Z`));return["weekday","day"].map(i=>e.find(n=>n.type===i)?.value.replace(/\.$/,"")).join("\xA0")}longDay(t){return this.longDayFormat.format(new Date(`${t}T00:00:00Z`))}local(t){let e={};for(let i of this.parts.formatToParts(new Date(t)))e[i.type]=i.value;return`${e.year}-${e.month}-${e.day}T${e.hour}:${e.minute}`}localDay(t){return this.local(t).slice(0,10)}};function rt(s){return Number(s.slice(11,13))*60+Number(s.slice(14,16))}function Ie(s,t){let e=new Date(`${s}T00:00:00Z`);return e.setUTCDate(e.getUTCDate()+t),e.toISOString().slice(0,10)}function me(s){return rt(s)/1440}function ge(s,t){let e=(s.end?Date.parse(s.end):t)-Date.parse(s.start),i=s.interruptions.reduce((n,r)=>n+r.duration,0);return Math.max(0,e/1e3-i)}function Re(s,t,e,i){let n=(o,a)=>{let l=e.local(o),c=e.local(a),p=l.slice(0,10),h=c.slice(0,10);if(p>t||h<t)return null;let v=p<t?0:me(l),$=h>t?1:me(c);return $>v?{from:v,to:$}:null},r=[];for(let o of s){let a=n(Date.parse(o.start),o.end?Date.parse(o.end):i);if(!a)continue;let l=o.interruptions.map(c=>n(Date.parse(c.at),Date.parse(c.at)+c.duration*1e3)).filter(c=>c!==null).map(c=>({from:c.from,to:Math.min(c.to,a.to)})).filter(c=>c.to>c.from);r.push({phase:o,type:o.type,...a,interruptions:l})}return r}function fe(s,t){return{type:s.type,start:t.local(s.start),end:s.end?t.local(s.end):"",interruptions:s.interruptions.map(e=>({id:e.id,time:t.local(e.at).slice(11),minutes:String(Math.round(e.duration/60*10)/10)})),location:s.location??"",caregiver:s.caregiver_id??s.caregiver_label??"",note:s.note??""}}function Le(s,t,e){let i={};return s.type!==(t?.type??"")&&s.type&&(i.type=s.type),s.start!==t?.start&&(i.start=s.start),s.end!==(t?.end??"")&&(i.end=s.end||null),s.location!==(t?.location??"")&&(i.location=s.location||null),s.note.trim()!==(t?.note??"")&&(i.note=s.note.trim()||null),s.caregiver!==(t?.caregiver??"")&&(i.caregiver=s.caregiver||null),JSON.stringify(s.interruptions)!==JSON.stringify(t?.interruptions??[])&&(i.interruptions=s.interruptions.map(n=>{let r=t?.interruptions.find(c=>c.id===n.id),o=e?.interruptions.find(c=>c.id===n.id),l=e&&s.start===t?.start&&n.time===s.start.slice(11)?e.start:st(s.start,n.time);return{...n.id===void 0?{}:{id:n.id},at:o&&r?.time===n.time?o.at:l,duration:o&&r?.minutes===n.minutes?o.duration/60:Number(n.minutes)}})),i}function st(s,t){let e=s.slice(0,10);return`${t<s.slice(11,16)?Ie(e,1):e}T${t}`}var te=A`
  :host {
    /* The two kinds of sleep. Checked for color blindness and contrast. */
    --schlummer-night: #257de0;
    --schlummer-nap: #f47230;
    --schlummer-line: var(--divider-color, #e0e0e0);
    --schlummer-soft: color-mix(in srgb, var(--primary-text-color, #191919) 7%, transparent);
    color: var(--primary-text-color);
    font-size: 14px;
    line-height: 1.4;
  }
  :host([dark]) {
    --schlummer-night: #338ced;
    --schlummer-nap: #e76624;
  }
  * {
    box-sizing: border-box;
  }
  h2,
  h3,
  p,
  ul {
    margin: 0;
    padding: 0;
  }
  ul {
    list-style: none;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid transparent;
    border-radius: 12px;
    background: var(--schlummer-soft);
    color: inherit;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  button.primary {
    /* Darker than the theme color, for more contrast and less light at night */
    background: color-mix(in srgb, var(--primary-color) 75%, #000);
    color: var(--text-primary-color, #fff);
  }
  button.quiet {
    background: none;
  }
  button.danger {
    background: none;
    border-color: var(--error-color);
  }
  button:active {
    opacity: 0.7;
  }
  @media (hover: hover) {
    button:hover {
      box-shadow: inset 0 0 0 100px
        color-mix(in srgb, var(--primary-text-color, #191919) 6%, transparent);
    }
  }
  :focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  ha-icon {
    flex: none;
    --mdc-icon-size: 22px;
  }
  .secondary {
    color: var(--secondary-text-color);
  }
  .alert {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-left: 4px solid var(--error-color);
    border-radius: 8px;
    background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
  }
  .alert span {
    flex: 1 1 180px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chips button {
    padding: 8px 16px;
    border-radius: 22px;
  }
  .chips button[aria-pressed="true"] {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 22%, transparent);
  }
`;var He=["bed","stroller","car","carrier","other"];var g=class extends x{constructor(){super(...arguments);this.caregivers=[];this.interruptionMinutes=5;this.dark=!1;this.phase=null;this.draft=null;this.error=null;this.confirmDelete=!1;this.busy=!1;this.original=null}async open(e,i,n){this.phase=e,this.load(e?fe(e,this.clock):{type:"",start:this.clock.local(i-3600*1e3),end:this.clock.local(i),interruptions:[],location:"",caregiver:n??"",note:""}),await this.updateComplete,this.dialog.showModal()}load(e){this.draft=e,this.original=this.phase?structuredClone(e):null,this.error=null,this.confirmDelete=!1}close(){this.dialog.close()}closed(){this.draft=null,this.phase=null,this.dispatchEvent(new CustomEvent("closed"))}reloadPhase(){this.latest&&(this.phase=this.latest,this.load(fe(this.latest,this.clock)))}set(e){this.draft&&(this.draft={...this.draft,...e})}setInterruption(e,i){this.set({interruptions:(this.draft?.interruptions??[]).map((n,r)=>r===e?{...n,...i}:n)})}addInterruption(){if(!this.draft)return;let e=this.draft.start.slice(11,16),i=String(this.interruptionMinutes);this.set({interruptions:[...this.draft.interruptions,{time:e,minutes:i}]})}async save(e){e.preventDefault();let{draft:i,original:n,phase:r}=this;if(!i||this.busy)return;if(!i.start){this.error=this.t("invalidTime");return}let o=l=>l.time!==""&&Number(l.minutes)>0&&Number(l.minutes)<=1440;if(!i.interruptions.every(o)){this.error=this.t("invalidDuration");return}let a=Le(i,n,r);if(r&&Object.keys(a).length===0){this.close();return}await this.send(r?"update_sleep":"create_sleep",r?{sleep_id:r.id,revision:r.revision,...a}:a)}async deletePhase(){this.phase&&await this.send("delete_sleep",{sleep_id:this.phase.id,revision:this.phase.revision})}async send(e,i){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,i),this.busy=!1,this.error===null&&this.close())}render(){let{draft:e,phase:i}=this;return u`
      <dialog aria-labelledby="title" @close=${this.closed}>
        ${e?this.renderForm(e,i):d}
      </dialog>
    `}renderForm(e,i){let{t:n}=this;return u`
      <form novalidate @submit=${this.save}>
        <h2 id="title">${n(i?"editSleep":"add")}</h2>
        ${this.renderConflict(i)}
        <fieldset>
          <legend>${n("type")}</legend>
          <div class="chips">
            ${(i?["nap","night"]:["","nap","night"]).map(r=>u`
                <button
                  type="button"
                  aria-pressed=${e.type===r}
                  @click=${()=>this.set({type:r})}
                >
                  ${n(r||"automatic")}
                </button>
              `)}
          </div>
        </fieldset>
        <label>
          ${n("start")}
          <input
            type="datetime-local"
            name="start"
            required
            .value=${e.start}
            @change=${r=>this.set({start:O(r)})}
          />
        </label>
        <label>
          ${n("end")}
          <input
            type="datetime-local"
            name="end"
            aria-describedby="end-help"
            .value=${e.end}
            @change=${r=>this.set({end:O(r)})}
          />
          <small id="end-help" class="secondary">${n("endHelp")}</small>
        </label>
        <fieldset>
          <legend>${n("interruptions")}</legend>
          ${e.interruptions.map((r,o)=>this.renderInterruption(r,o))}
          <button type="button" @click=${this.addInterruption}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${n("addInterruption")}
          </button>
        </fieldset>
        <label>
          ${n("location")}
          <select
            name="location"
            @change=${r=>this.set({location:O(r)})}
          >
            <option value="" ?selected=${e.location===""}>${n("noLocation")}</option>
            ${He.map(r=>u`
                <option value=${r} ?selected=${e.location===r}>
                  ${n(r)}
                </option>
              `)}
          </select>
        </label>
        <label>
          ${n("caregiver")}
          <select
            name="caregiver"
            @change=${r=>this.set({caregiver:O(r)})}
          >
            <option value="" ?selected=${e.caregiver===""}>${n("nobody")}</option>
            ${this.selectableCaregivers(i).map(({id:r,label:o})=>u`
                <option value=${r} ?selected=${e.caregiver===r}>${o}</option>
              `)}
          </select>
        </label>
        <label>
          ${n("note")}
          <textarea
            name="note"
            rows="2"
            maxlength="1000"
            .value=${e.note}
            @input=${r=>this.set({note:O(r)})}
          ></textarea>
        </label>
        ${this.error?u`<div class="alert" role="alert">${this.error}</div>`:d}
        ${this.confirmDelete?this.renderDeleteQuestion():this.renderButtons(i)}
      </form>
    `}renderInterruption(e,i){let{t:n}=this;return u`
      <div class="interruption">
        <label>
          ${n("time")}
          <input
            type="time"
            .value=${e.time}
            @change=${r=>this.setInterruption(i,{time:O(r)})}
          />
        </label>
        <label>
          ${n("duration")}
          <input
            type="number"
            inputmode="decimal"
            min="1"
            max="1440"
            .value=${e.minutes}
            @input=${r=>this.setInterruption(i,{minutes:O(r)})}
          />
        </label>
        <button
          type="button"
          class="quiet"
          aria-label=${`${n("remove")}: ${n("interruption")} ${e.time}`}
          @click=${()=>this.set({interruptions:this.draft?.interruptions.filter((r,o)=>o!==i)??[]})}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `}renderConflict(e){if(!e||this.busy||this.latest?.revision===e.revision)return d;let i=this.latest?"changedMeanwhile":"deletedMeanwhile";return u`
      <div class="alert" role="alert">
        <span>${this.t(i)}</span>
        ${this.latest?u`<button type="button" @click=${this.reloadPhase}>${this.t("loadNew")}</button>`:d}
      </div>
    `}renderButtons(e){let{t:i}=this;return u`
      <div class="buttons">
        ${e?u`
                <button type="button" class="danger" @click=${this.askToDelete}>
                  ${i("delete")}
                </button>
              `:d}
        <span class="space"></span>
        <button type="button" class="quiet" @click=${this.close}>${i("cancel")}</button>
        <button class="primary">${i("save")}</button>
      </div>
    `}async askToDelete(){this.confirmDelete=!0,await this.updateComplete,this.renderRoot.querySelector("#keep")?.focus()}renderDeleteQuestion(){let{t:e}=this;return u`
      <div class="alert" role="alertdialog" aria-labelledby="question">
        <span id="question">${e("deleteQuestion")}</span>
        <button
          id="keep"
          type="button"
          @click=${()=>{this.confirmDelete=!1}}
        >
          ${e("cancel")}
        </button>
        <button type="button" class="danger" @click=${this.deletePhase}>${e("delete")}</button>
      </div>
    `}selectableCaregivers(e){let i=e?.caregiver_id??e?.caregiver_label;return!e||!i||this.caregivers.some(n=>n.id===i)?this.caregivers:[...this.caregivers,{id:i,label:e.caregiver_label??i}]}static{this.styles=[te,A`
      dialog {
        width: min(480px, 100vw);
        max-width: none;
        max-height: min(92dvh, 900px);
        margin: auto;
        padding: 0;
        border: none;
        border-radius: 20px;
        background: var(--ha-card-background, var(--card-background-color, #fff));
        color: inherit;
        overscroll-behavior: contain;
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 60%);
      }
      /* On a phone, the dialog sits at the bottom, within reach of the thumb */
      @media (max-width: 500px) {
        dialog {
          margin-bottom: 0;
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
        }
      }
      form {
        display: grid;
        gap: 16px;
        padding: 20px 20px calc(20px + env(safe-area-inset-bottom));
      }
      h2 {
        font-size: 20px;
        font-weight: 500;
      }
      fieldset {
        display: grid;
        gap: 8px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: none;
      }
      legend {
        padding: 0 0 6px;
      }
      label {
        display: grid;
        gap: 6px;
        min-width: 0;
      }
      input,
      select,
      textarea {
        width: 100%;
        min-width: 0;
        min-height: 48px;
        padding: 10px 12px;
        border: 1px solid var(--secondary-text-color, #888);
        border-radius: 10px;
        background: var(--schlummer-soft);
        color: inherit;
        color-scheme: light;
        /* iOS zooms into fields with smaller text */
        font: inherit;
        font-size: 16px;
      }
      :host([dark]) :is(input, select, textarea) {
        color-scheme: dark;
      }
      option {
        background: var(--card-background-color, #fff);
        color: var(--primary-text-color, #000);
      }
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
      /* Always in reach, however long the form is */
      .buttons {
        position: sticky;
        bottom: 0;
        display: flex;
        gap: 8px;
        margin: 0 -20px calc(-20px - env(safe-area-inset-bottom));
        padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
        border-top: 1px solid var(--schlummer-line);
        background: var(--ha-card-background, var(--card-background-color, #fff));
      }
      .space {
        flex: 1;
      }
    `]}};m([b({attribute:!1})],g.prototype,"t",2),m([b({attribute:!1})],g.prototype,"clock",2),m([b({attribute:!1})],g.prototype,"run",2),m([b({attribute:!1})],g.prototype,"caregivers",2),m([b({attribute:!1})],g.prototype,"latest",2),m([b({attribute:!1})],g.prototype,"interruptionMinutes",2),m([b({type:Boolean,reflect:!0})],g.prototype,"dark",2),m([f()],g.prototype,"phase",2),m([f()],g.prototype,"draft",2),m([f()],g.prototype,"error",2),m([f()],g.prototype,"confirmDelete",2),m([f()],g.prototype,"busy",2),m([X("dialog")],g.prototype,"dialog",2);function O(s){return s.target.value}customElements.define("schlummer-sleep-dialog",g);var at={asleep:"Asleep",awake:"Awake",noData:"No sleep recorded yet",since:"since {time}",net:"{duration} net",sleepStarted:"Fell asleep",sleepEnded:"Got up",interruption:"Interruption",addInterruption:"Add interruption",interruptionCount:"{count} interruptions",interruptionCountOne:"1 interruption",lastInterruption:"Interruption at {time}",undo:"Undo",minutes:"{count} min",minutesLong:"{count} minutes",caregiver:"Caregiver",nobody:"Nobody",sound:"Sound",startSound:"Start for {duration}",stopSound:"Stop",soundRemaining:"{duration} left",soundStopping:"Stops as soon as the player can be reached",timer:"Timer",nextSleep:"Next sleep",in:"in {duration}",now:"now",overdue:"{duration} overdue",around:"around {time}",between:"Possible from {from} to {to}",bedtime:"Bedtime around {time}",guidance:"Guide values, not medical advice",today:"Today",timeAwake:"Awake",naps:"Naps",nightSleep:"Night sleep",interruptions:"Interruptions",history:"Last 7 days",add:"Add sleep",nap:"Nap",night:"Night",daySummary:"Night {night}, {count} naps {naps}",daySummaryOne:"Night {night}, 1 nap {naps}",noSleep:"No sleep recorded",edit:"Edit",editSleep:"Edit sleep",ongoing:"ongoing",type:"Type",automatic:"Automatic",start:"Start",end:"End",endHelp:"Leave empty while the child is still asleep",time:"Time",duration:"Duration in minutes",remove:"Remove",location:"Place",noLocation:"Not specified",bed:"Bed",stroller:"Stroller",car:"Car",carrier:"Carrier",other:"Other",note:"Note",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete",deleteQuestion:"Delete this sleep for good?",changedMeanwhile:"Somebody else changed this entry while you were editing it.",deletedMeanwhile:"Somebody else deleted this entry.",loadNew:"Load new values",invalidTime:"Enter a valid start.",invalidDuration:"Every interruption needs a time and a duration of 1 to 1440 minutes.",failed:"That did not work. Check the connection to Home Assistant and try again.",selectChild:"Select a child in the settings of this card.",unavailable:"Schlummer is not running, or this child does not exist anymore.",loading:"Loading \u2026",outdated:"This card is outdated. Reload the page.",reload:"Reload",cardDescription:"Record a child's sleep and see when the next one is due",configChild:"Child",configName:"Name (optional)",configSections:"Sections",configActions:"Buttons",configCaregiver:"Caregiver",configSound:"Sound",configSuggestion:"Next sleep",configToday:"Today's values",configHistory:"Last 7 days"},lt={asleep:"Schl\xE4ft",awake:"Wach",noData:"Noch kein Schlaf erfasst",since:"seit {time}",net:"{duration} netto",sleepStarted:"Eingeschlafen",sleepEnded:"Aufgestanden",interruption:"Unterbrechung",addInterruption:"Unterbrechung hinzuf\xFCgen",interruptionCount:"{count} Unterbrechungen",interruptionCountOne:"1 Unterbrechung",lastInterruption:"Unterbrechung um {time}",undo:"R\xFCckg\xE4ngig",minutes:"{count} min",minutesLong:"{count} Minuten",caregiver:"Bezugsperson",nobody:"Niemand",sound:"Einschlafger\xE4usch",startSound:"F\xFCr {duration} starten",stopSound:"Stoppen",soundRemaining:"Noch {duration}",soundStopping:"Stoppt, sobald der Player erreichbar ist",timer:"Timer",nextSleep:"N\xE4chster Schlaf",in:"in {duration}",now:"jetzt",overdue:"seit {duration} f\xE4llig",around:"gegen {time}",between:"M\xF6glich von {from} bis {to}",bedtime:"Bettzeit gegen {time}",guidance:"Orientierungswerte, kein medizinischer Rat",today:"Heute",timeAwake:"Wachzeit",naps:"Nickerchen",nightSleep:"Nachtschlaf",interruptions:"Unterbrechungen",history:"Letzte 7 Tage",add:"Schlaf nachtragen",nap:"Nickerchen",night:"Nacht",daySummary:"Nacht {night}, {count} Nickerchen {naps}",daySummaryOne:"Nacht {night}, 1 Nickerchen {naps}",noSleep:"Kein Schlaf erfasst",edit:"Bearbeiten",editSleep:"Schlaf bearbeiten",ongoing:"l\xE4uft",type:"Art",automatic:"Automatisch",start:"Beginn",end:"Ende",endHelp:"Leer lassen, solange das Kind noch schl\xE4ft",time:"Uhrzeit",duration:"Dauer in Minuten",remove:"Entfernen",location:"Ort",noLocation:"Keine Angabe",bed:"Bett",stroller:"Kinderwagen",car:"Auto",carrier:"Trage",other:"Anderer Ort",note:"Notiz",save:"Speichern",cancel:"Abbrechen",close:"Schlie\xDFen",delete:"L\xF6schen",deleteQuestion:"Diesen Schlaf endg\xFCltig l\xF6schen?",changedMeanwhile:"Jemand anderes hat diesen Eintrag ge\xE4ndert, w\xE4hrend du ihn bearbeitet hast.",deletedMeanwhile:"Jemand anderes hat diesen Eintrag gel\xF6scht.",loadNew:"Neue Werte laden",invalidTime:"Gib einen g\xFCltigen Beginn ein.",invalidDuration:"Jede Unterbrechung braucht eine Uhrzeit und eine Dauer von 1 bis 1440 Minuten.",failed:"Das hat nicht geklappt. Pr\xFCfe die Verbindung zu Home Assistant und versuche es noch einmal.",selectChild:"W\xE4hle in den Einstellungen dieser Karte ein Kind aus.",unavailable:"Schlummer l\xE4uft gerade nicht, oder dieses Kind gibt es nicht mehr.",loading:"Wird geladen \u2026",outdated:"Diese Karte ist veraltet. Lade die Seite neu.",reload:"Neu laden",cardDescription:"Schlaf eines Kindes erfassen und sehen, wann der n\xE4chste ansteht",configChild:"Kind",configName:"Name (optional)",configSections:"Bereiche",configActions:"Schaltfl\xE4chen",configCaregiver:"Bezugsperson",configSound:"Einschlafger\xE4usch",configSuggestion:"N\xE4chster Schlaf",configToday:"Tageswerte",configHistory:"Letzte 7 Tage"};function V(s){let t=s.toLowerCase().startsWith("de")?lt:at;return(e,i={})=>t[e].replace(/\{(\w+)\}/g,(n,r)=>String(i[r]??n))}var be="schlummer-card",I="schlummer",ct="https://github.com/saschaspeidel/ha-schlummer",dt=1e4,ut=5e3,pt=[5,10,15,30,45],ht=[15,30,60,90],ve={show_actions:"configActions",show_caregiver:"configCaregiver",show_sound:"configSound",show_suggestion:"configSuggestion",show_today:"configToday",show_history:"configHistory"};function mt(s){let t=Object.values(s.entities).map(e=>e?.platform===I?e.device_id:void 0);return[...new Set(t.filter(e=>e!==void 0))]}var y=class extends x{constructor(){super(...arguments);this.error=null;this.openDay=null;this.editedId=null;this.now=Date.now();this.dark=!1;this.t=V("en");this.clockOffset=0;this.busy=!1;this.subscription=0;this.tick=()=>{document.hidden||(this.now=Date.now()+this.clockOffset)};this.subscribe=()=>{this.stopSubscription();let e=this.config?.device_id;if(!this.isConnected||!this.hassObject||!e)return;let i=this.subscription,n=()=>i===this.subscription;this.hassObject.connection.subscribeMessage(r=>{n()&&this.receive(r)},{type:"schlummer/subscribe",device_id:e},{resubscribe:!1}).then(r=>{n()?this.unsubscribe=r:r().catch(()=>{})}).catch(()=>{n()&&(this.view??={available:!1},this.retryTimer=window.setTimeout(this.subscribe,ut))})};this.run=async(e,i)=>{let n=this.hassObject;try{return await n?.callService(I,e,{device_id:this.config?.device_id,...i},void 0,!1),null}catch(r){return this.reason(r.translation_key)}}}static getStubConfig(e){let[i]=mt(e);return i?{device_id:i}:{}}static getConfigForm(){let e=V(document.querySelector("home-assistant")?.hass?.language??navigator.language),i={device_id:"configChild",name:"configName",...ve};return{schema:[{name:"device_id",required:!0,selector:{device:{filter:{integration:I}}}},{name:"name",selector:{text:{}}},{name:"",type:"expandable",flatten:!0,title:e("configSections"),schema:Object.keys(ve).map(n=>({name:n,default:!0,selector:{boolean:{}}}))}],computeLabel:n=>{let r=i[n.name];return r&&e(r)}}}setConfig(e){if(e.device_id!==void 0&&typeof e.device_id!="string")throw new Error("device_id must be the ID of a Schlummer device");for(let n of Object.keys(ve))if(e[n]!==void 0&&typeof e[n]!="boolean")throw new Error(`${n} must be true or false`);let i=e.device_id!==this.config?.device_id;this.config=e,i&&(this.view=void 0,this.chosenCaregiver=void 0,this.openDay=null,this.error=null,this.subscribe())}getCardSize(){return this.shows("show_history")?9:4}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}set hass(e){let i=this.hassObject;this.hassObject=e,this.dark=e.themes.darkMode,(e.locale!==i?.locale||e.config.time_zone!==i.config.time_zone)&&(this.clock=new ee(e),this.requestUpdate()),e.language!==i?.language&&(this.t=V(e.language),e.loadBackendTranslation("exceptions",I),this.requestUpdate()),e.connection!==i?.connection&&(i?.connection.removeEventListener("ready",this.subscribe),this.isConnected&&e.connection.addEventListener("ready",this.subscribe),this.subscribe())}connectedCallback(){super.connectedCallback(),this.hassObject?.connection.addEventListener("ready",this.subscribe),this.timer=window.setInterval(this.tick,dt),document.addEventListener("visibilitychange",this.tick),this.tick(),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.hassObject?.connection.removeEventListener("ready",this.subscribe),window.clearInterval(this.timer),document.removeEventListener("visibilitychange",this.tick),this.stopSubscription()}stopSubscription(){this.subscription+=1,window.clearTimeout(this.retryTimer),this.unsubscribe?.().catch(()=>{}),this.unsubscribe=void 0}receive(e){e.available&&(this.clockOffset=Date.parse(e.now)-Date.now(),this.now=Date.parse(e.now),e.current&&(this.chosenCaregiver=void 0)),this.view=e}reason(e){return e&&this.hassObject?.localize(`component.${I}.exceptions.${e}.message`)||this.t("failed")}async tap(e,i={}){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,i),this.busy=!1)}startSleep(){let e=this.chosenCaregiver;this.tap("start_sleep",e===void 0?{}:{caregiver:e})}setDuration(e,i,n){this.tap("update_sleep",{sleep_id:e.id,revision:e.revision,interruptions:e.interruptions.map(r=>({id:r.id,at:r.at,duration:r.id===i?n:r.duration/60}))})}chooseCaregiver(e,i){if(!e.current){this.chosenCaregiver=i;return}this.tap("update_sleep",{sleep_id:e.current.id,revision:e.current.revision,caregiver:i})}openDialog(e){this.editedId=e?.id??null;let i=this.view?.available?this.view.preselected_caregiver:null;this.dialog.open(e,this.now,i)}shows(e){return this.config?.[e]!==!1}render(){let{t:e,view:i,clock:n}=this;return this.config?.device_id?!i||!n?this.renderMessage(e("loading")):i.available?u`
      <ha-card>
        ${i.version==="0.2.0"?d:this.renderOutdated()}
        ${this.renderState(i,n)}
        ${this.shows("show_actions")?this.renderActions(i,n):d}
        ${this.error?u`
                <div class="alert" role="alert">
                  <span>${this.error}</span>
                  <button
                    class="quiet"
                    aria-label=${e("close")}
                    @click=${()=>{this.error=null}}
                  >
                    <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
                  </button>
                </div>
              `:d}
        ${this.shows("show_caregiver")?this.renderCaregivers(i):d}
        ${this.shows("show_sound")&&i.sound?this.renderSound(i.sound):d}
        ${this.shows("show_suggestion")&&i.suggestion?this.renderSuggestion(i.suggestion,n):d}
        ${this.shows("show_today")?this.renderToday(i):d}
        ${this.shows("show_history")?this.renderHistory(i,n):d}
      </ha-card>
      <schlummer-sleep-dialog
        .t=${e}
        .clock=${n}
        .run=${this.run}
        .caregivers=${i.caregivers}
        .interruptionMinutes=${i.interruption_minutes}
        .latest=${i.sleeps.find(r=>r.id===this.editedId)}
        .dark=${this.dark}
      ></schlummer-sleep-dialog>
    `:this.renderMessage(e("unavailable")):this.renderMessage(e("selectChild"))}renderMessage(e){return u`<ha-card><p class="secondary" role="status">${e}</p></ha-card>`}renderOutdated(){return u`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${()=>window.location.reload()}>${this.t("reload")}</button>
      </div>
    `}renderState(e,i){let{t:n,now:r}=this,{current:o,since:a}=e,l=o?.interruptions.length??0;return u`
      <header>
        <h2>${this.config?.name||e.name}</h2>
        <div class="state">
          <ha-icon
            icon=${o?"mdi:sleep":"mdi:white-balance-sunny"}
            aria-hidden="true"
          ></ha-icon>
          <span class="name" role="status">${n(o?"asleep":"awake")}</span>
          ${a?u`<span class="time">${S((r-Date.parse(a))/1e3)}</span>`:d}
        </div>
        <p class="secondary">
          ${a?n("since",{time:i.time(a)}):n("noData")}
          ${o&&l>0?u`
                  · ${n("net",{duration:S(ge(o,r))})} ·
                  ${l===1?n("interruptionCountOne"):n("interruptionCount",{count:l})}
                `:d}
        </p>
      </header>
    `}renderActions(e,i){let{t:n}=this,{current:r}=e;if(!r)return u`
        <button class="big primary" @click=${this.startSleep}>
          <ha-icon icon="mdi:sleep" aria-hidden="true"></ha-icon>${n("sleepStarted")}
        </button>
      `;let o=r.interruptions.at(-1);return u`
      <div class="pair">
        <button class="big" @click=${()=>this.tap("add_interruption")}>
          <ha-icon icon="mdi:bell-sleep-outline" aria-hidden="true"></ha-icon>${n("interruption")}
        </button>
        <button class="big primary" @click=${()=>this.tap("end_sleep")}>
          <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>${n("sleepEnded")}
        </button>
      </div>
      ${o?this.renderLastInterruption(r,o.id,i):d}
    `}renderLastInterruption(e,i,n){let{t:r}=this,o=e.interruptions.find(p=>p.id===i);if(!o)return d;let a=o.duration/60,l=[...new Set([...pt,a])].sort((p,h)=>p-h),c=r("lastInterruption",{time:n.time(o.at)});return u`
      <section class="last" aria-label=${c}>
        <div class="row">
          <h3>${c}</h3>
          <button
            class="quiet"
            @click=${()=>this.tap("undo_interruption",{interruption_id:i})}
          >
            <ha-icon icon="mdi:undo" aria-hidden="true"></ha-icon>${r("undo")}
          </button>
        </div>
        <div class="chips">
          ${l.map(p=>u`
              <button
                aria-pressed=${p===a}
                aria-label=${r("minutesLong",{count:p})}
                @click=${()=>{p!==a&&this.setDuration(e,i,p)}}
              >
                ${r("minutes",{count:Math.round(p*10)/10})}
              </button>
            `)}
        </div>
      </section>
    `}renderCaregivers(e){let{t:i}=this;if(e.caregivers.length===0)return d;let{current:n}=e,r=n?n.caregiver_id:this.chosenCaregiver===void 0?e.preselected_caregiver:this.chosenCaregiver;return u`
      <section aria-labelledby="caregiver">
        <h3 id="caregiver">${i("caregiver")}</h3>
        <div class="chips">
          ${e.caregivers.map(({id:o,label:a})=>u`
              <button
                aria-pressed=${o===r}
                @click=${()=>this.chooseCaregiver(e,o===r?null:o)}
              >
                ${a}
              </button>
            `)}
        </div>
      </section>
    `}renderSound(e){let{t:i}=this,n=u`<h3 id="sound">${i("sound")}</h3>`;if(!e.ends_at){let a=S(e.minutes*60);return u`
        <section aria-labelledby="sound">
          ${n}
          <button @click=${()=>this.tap("start_sound")}>
            <ha-icon icon="mdi:music-note" aria-hidden="true"></ha-icon>
            ${i("startSound",{duration:a})}
          </button>
          ${e.error&&!this.error?u`<p class="secondary" role="status">${this.reason(e.error)}</p>`:d}
        </section>
      `}let r=(Date.parse(e.ends_at)-this.now)/1e3,o=S(r+60-1);return u`
      <section aria-labelledby="sound">
        <div class="row">
          <div>
            ${n}
            <p>${r>0?i("soundRemaining",{duration:o}):i("soundStopping")}</p>
          </div>
          <button class="stop" @click=${()=>this.tap("stop_sound")}>
            <ha-icon icon="mdi:stop" aria-hidden="true"></ha-icon>${i("stopSound")}
          </button>
        </div>
        <div class="chips" role="group" aria-label=${i("timer")}>
          ${ht.map(a=>u`
              <button
                aria-label=${`${i("timer")}: ${i("minutesLong",{count:a})}`}
                @click=${()=>this.tap("start_sound",{duration:a})}
              >
                ${i("minutes",{count:a})}
              </button>
            `)}
        </div>
      </section>
    `}renderSuggestion(e,i){let{t:n,now:r}=this,o=(Date.parse(e.suggested)-r)/1e3,a=o>=60?n("in",{duration:S(o)}):o>-60?n("now"):n("overdue",{duration:S(-o)});return u`
      <section aria-labelledby="next">
        <h3 id="next">${n("nextSleep")}</h3>
        <p class="next">
          <strong>${n(e.type)} ${a}</strong>
          <span class="secondary">${n("around",{time:i.time(e.suggested)})}</span>
        </p>
        <p class="secondary">
          ${n("between",{from:i.time(e.earliest),to:i.time(e.latest)})}
          ${e.bedtime&&e.type==="nap"?u`· ${n("bedtime",{time:i.time(e.bedtime)})}`:d}
        </p>
        <p class="secondary small">${n("guidance")}</p>
      </section>
    `}renderToday(e){let{t:i}=this,n=e.days.at(-1);if(!n)return d;let r=e.sleeps.filter(a=>a.day===n.day).reduce((a,l)=>a+l.interruptions.length,0),o=[["timeAwake",n.awake===null?"\u2013":P(n.awake)],["naps",String(n.naps),n.naps?P(n.nap_sleep):void 0],["nightSleep",n.night?P(n.night.net_sleep):"\u2013"],["interruptions",String(r)]];return u`
      <section aria-labelledby="today">
        <h3 id="today">${i("today")}</h3>
        <dl>
          ${o.map(([a,l,c])=>u`
              <div>
                <dt>${i(a)}</dt>
                <dd>${l}${c?u` <small>${c}</small>`:d}</dd>
              </div>
            `)}
        </dl>
      </section>
    `}renderHistory(e,i){let{t:n}=this;return u`
      <section aria-labelledby="history">
        <div class="row">
          <h3 id="history">${n("history")}</h3>
          <button class="quiet" @click=${()=>this.openDialog(null)}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${n("add")}
          </button>
        </div>
        <div class="legend secondary" aria-hidden="true">
          <span><i class="night"></i>${n("night")}</span>
          <span><i class="nap"></i>${n("nap")}</span>
          <span><i class="gap"></i>${n("interruption")}</span>
        </div>
        <div class="axis secondary" aria-hidden="true">
          ${[0,6,12,18,24].map(r=>u`<span>${r}</span>`)}
        </div>
        <ul>
          ${[...e.days].reverse().map(r=>this.renderDay(e,r,i))}
        </ul>
      </section>
    `}renderDay(e,i,n){let{t:r,now:o}=this,a=this.openDay===i.day,l=Re(e.sleeps,i.day,n,o),c=(i.night?.net_sleep??0)+i.nap_sleep,p=c>0?r(i.naps===1?"daySummaryOne":"daySummary",{night:i.night?P(i.night.net_sleep):"\u2013",count:i.naps,naps:i.naps?P(i.nap_sleep):""}).trim():r("noSleep");return u`
      <li>
        <button
          class="day quiet"
          aria-expanded=${a}
          aria-label=${`${n.longDay(i.day)}: ${p}`}
          @click=${()=>{this.openDay=a?null:i.day}}
        >
          <span>${n.day(i.day)}</span>
          ${this.renderTimeline(l,n)}
          <span class="total">${c>0?P(c):"\u2013"}</span>
        </button>
        ${a?u`
                <div class="details">
                  <p class="secondary">${p}</p>
                  <ul>
                    ${l.map(({phase:h})=>this.renderPhase(h,n))}
                  </ul>
                </div>
              `:d}
      </li>
    `}renderTimeline(e,i){let n=r=>`${(r*100).toFixed(2)}%`;return u`
      <svg class="timeline" aria-hidden="true">
        ${[.25,.5,.75].map(r=>Y`<line x1=${n(r)} x2=${n(r)} y1="0" y2="100%" />`)}
        ${e.map(r=>Y`
            <g>
              <title>${this.describe(r.phase,i)}</title>
              <rect class=${r.type} x=${n(r.from)} y="3" height="14" rx="3"
                width=${n(r.to-r.from)} />
              ${r.interruptions.map(o=>Y`
                  <rect class="gap" x=${n(o.from)} y="3" height="14"
                    width=${n(o.to-o.from)} />`)}
            </g>`)}
      </svg>
    `}describe(e,i){let n=e.end?i.time(e.end):this.t("ongoing");return`${this.t(e.type)} ${i.time(e.start)} \u2013 ${n}`}renderPhase(e,i){let{t:n}=this,r=e.interruptions.length,o=[n("net",{duration:S(ge(e,this.now))}),r===0?null:r===1?n("interruptionCountOne"):n("interruptionCount",{count:r}),e.location&&n(e.location),e.caregiver_label].filter(Boolean),a=this.describe(e,i);return u`
      <li class="phase">
        <i class=${e.type} aria-hidden="true"></i>
        <div>
          <strong>${a}</strong>
          <p class="secondary">${o.join(" \xB7 ")}</p>
          ${e.note?u`<p class="note">${e.note}</p>`:d}
        </div>
        <button
          class="quiet"
          aria-label=${`${n("edit")}: ${a}`}
          @click=${()=>this.openDialog(e)}
        >
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}static{this.styles=[te,A`
      :host {
        display: block;
      }
      ha-card {
        display: grid;
        gap: 20px;
        padding: 16px;
        container-type: inline-size;
      }
      h2 {
        color: var(--secondary-text-color);
        font-size: 16px;
        font-weight: 500;
      }
      h3 {
        font-size: 14px;
        font-weight: 500;
      }
      section {
        display: grid;
        gap: 8px;
        min-width: 0;
      }
      .state {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 10px;
        margin: 4px 0;
        font-size: 28px;
        line-height: 1.2;
      }
      .state ha-icon {
        --mdc-icon-size: 28px;
      }
      .state .name {
        font-weight: 600;
      }
      button.big {
        width: 100%;
        min-height: 76px;
        border-radius: 18px;
        font-size: 18px;
      }
      .big ha-icon {
        --mdc-icon-size: 28px;
      }
      .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      /* Icon above the text, so long words fit on a phone */
      .pair .big {
        flex-direction: column;
        gap: 4px;
        min-height: 92px;
        padding: 8px 4px;
        font-size: 17px;
      }
      .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .row button.quiet {
        margin-right: -10px;
      }
      .next {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px 10px;
      }
      .next strong {
        font-size: 20px;
        font-weight: 600;
      }
      .small {
        font-size: 12px;
      }
      dl {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin: 0;
      }
      @container (min-width: 440px) {
        dl {
          grid-template-columns: repeat(4, 1fr);
        }
      }
      dt {
        color: var(--secondary-text-color);
        font-size: 13px;
      }
      dd {
        margin: 0;
        font-size: 20px;
        font-weight: 500;
      }
      dd small {
        color: var(--secondary-text-color);
        font-size: 14px;
        font-weight: 400;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 16px;
        font-size: 12px;
      }
      .legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      i {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 3px;
      }
      i.night {
        background: var(--schlummer-night);
      }
      i.nap {
        background: var(--schlummer-nap);
      }
      i.gap {
        border: 1px solid var(--secondary-text-color);
      }
      .axis,
      .day {
        display: grid;
        grid-template-columns: 46px minmax(0, 1fr) 58px;
        gap: 8px;
      }
      /* The labels stand below the lines of the timeline */
      .axis {
        display: flex;
        justify-content: space-between;
        gap: 0;
        margin: 0 58px 0 46px;
        font-size: 11px;
      }
      .axis span {
        width: 16px;
        text-align: center;
      }
      button.day {
        width: 100%;
        padding: 0;
        border-radius: 6px;
        font-weight: 400;
        text-align: left;
      }
      .total {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .timeline {
        display: block;
        width: 100%;
        height: 20px;
        border-radius: 4px;
        background: var(--schlummer-soft);
      }
      .timeline line {
        stroke: var(--schlummer-line);
      }
      .timeline .night {
        fill: var(--schlummer-night);
      }
      .timeline .nap {
        fill: var(--schlummer-nap);
      }
      .timeline .gap {
        fill: var(--ha-card-background, var(--card-background-color, #fff));
      }
      .details {
        display: grid;
        gap: 8px;
        padding: 4px 0 12px;
        border-bottom: 1px solid var(--schlummer-line);
      }
      .phase {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 52px;
        padding: 4px 0;
      }
      .phase div {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .phase strong {
        font-weight: 500;
      }
      .phase button {
        width: 44px;
        padding: 0;
      }
      .note {
        white-space: pre-line;
      }
    `]}};m([f()],y.prototype,"config",2),m([f()],y.prototype,"view",2),m([f()],y.prototype,"error",2),m([f()],y.prototype,"chosenCaregiver",2),m([f()],y.prototype,"openDay",2),m([f()],y.prototype,"editedId",2),m([f()],y.prototype,"now",2),m([b({type:Boolean,reflect:!0})],y.prototype,"dark",2),m([X("schlummer-sleep-dialog")],y.prototype,"dialog",2);customElements.define(be,y);var gt=V(navigator.language),ze=window;ze.customCards??=[];ze.customCards.push({type:be,name:"Schlummer",description:gt("cardDescription"),preview:!0,documentationURL:ct,getEntitySuggestion:(s,t)=>{let e=s.entities[t];return e?.platform!==I||!e.device_id?null:{config:{type:`custom:${be}`,device_id:e.device_id}}}});export{y as SchlummerCard};
