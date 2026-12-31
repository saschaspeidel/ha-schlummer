/*! Schlummer card. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
var dt=Object.defineProperty;var ct=Object.getOwnPropertyDescriptor;var u=(s,i,e,t)=>{for(var n=t>1?void 0:t?ct(i,e):i,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=(t?o(i,e,n):o(n))||n);return t&&n&&dt(i,e,n),n};/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var se=globalThis,oe=se.ShadowRoot&&(se.ShadyCSS===void 0||se.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,me=Symbol(),Re=new WeakMap,G=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==me)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(oe&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Re.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Re.set(e,i))}return i}toString(){return this.cssText}},Ie=s=>new G(typeof s=="string"?s:s+"",void 0,me),_=(s,...i)=>{let e=s.length===1?s[0]:i.reduce((t,n,r)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new G(e,s,me)},He=(s,i)=>{if(oe)s.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),n=se.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,s.appendChild(t)}},ge=oe?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return Ie(e)})(s):s;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:ut,defineProperty:pt,getOwnPropertyDescriptor:ht,getOwnPropertyNames:mt,getOwnPropertySymbols:gt,getPrototypeOf:ft}=Object,ae=globalThis,Ue=ae.trustedTypes,vt=Ue?Ue.emptyScript:"",yt=ae.reactiveElementPolyfillSupport,Q=(s,i)=>s,Z={toAttribute(s,i){switch(i){case Boolean:s=s?vt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let e=s;switch(i){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},le=(s,i)=>!ut(s,i),ze={attribute:!0,type:String,converter:Z,reflect:!1,useDefault:!1,hasChanged:le};Symbol.metadata??=Symbol("metadata"),ae.litPropertyMetadata??=new WeakMap;var P=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=ze){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(i,t,e);n!==void 0&&pt(this.prototype,i,n)}}static getPropertyDescriptor(i,e,t){let{get:n,set:r}=ht(this.prototype,i)??{get(){return this[e]},set(o){this[e]=o}};return{get:n,set(o){let a=n?.call(this);r?.call(this,o),this.requestUpdate(i,a,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??ze}static _$Ei(){if(this.hasOwnProperty(Q("elementProperties")))return;let i=ft(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(Q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Q("properties"))){let e=this.properties,t=[...mt(e),...gt(e)];for(let n of t)this.createProperty(n,e[n])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let n of t)e.unshift(ge(n))}else i!==void 0&&e.push(ge(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return He(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,t);if(n!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:Z).toAttribute(e,t.type);this._$Em=i,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(i,e){let t=this.constructor,n=t._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let r=t.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Z;this._$Em=n;let a=o.fromAttribute(e,r.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(i,e,t,n=!1,r){if(i!==void 0){let o=this.constructor;if(n===!1&&(r=this[i]),t??=o.getPropertyOptions(i),!((t.hasChanged??le)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:n,wrapped:r},o){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??e??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,r]of t){let{wrapped:o}=r,a=this[n];o!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,r,a)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};P.elementStyles=[],P.shadowRootOptions={mode:"open"},P[Q("elementProperties")]=new Map,P[Q("finalized")]=new Map,yt?.({ReactiveElement:P}),(ae.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var xe=globalThis,Fe=s=>s,de=xe.trustedTypes,je=de?de.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ge="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Qe="?"+N,bt=`<${Qe}>`,H=document,Y=()=>H.createComment(""),X=s=>s===null||typeof s!="object"&&typeof s!="function",_e=Array.isArray,$t=s=>_e(s)||typeof s?.[Symbol.iterator]=="function",fe=`[ 	
\f\r]`,J=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,qe=/-->/g,Be=/>/g,R=RegExp(`>|${fe}(?:([^\\s"'>=/]+)(${fe}*=${fe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ve=/'/g,We=/"/g,Ze=/^(?:script|style|textarea|title)$/i,Se=s=>(i,...e)=>({_$litType$:s,strings:i,values:e}),d=Se(1),T=Se(2),ei=Se(3),U=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Ke=new WeakMap,I=H.createTreeWalker(H,129);function Je(s,i){if(!_e(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return je!==void 0?je.createHTML(i):i}var wt=(s,i)=>{let e=s.length-1,t=[],n,r=i===2?"<svg>":i===3?"<math>":"",o=J;for(let a=0;a<e;a++){let l=s[a],c,h,m=-1,v=0;for(;v<l.length&&(o.lastIndex=v,h=o.exec(l),h!==null);)v=o.lastIndex,o===J?h[1]==="!--"?o=qe:h[1]!==void 0?o=Be:h[2]!==void 0?(Ze.test(h[2])&&(n=RegExp("</"+h[2],"g")),o=R):h[3]!==void 0&&(o=R):o===R?h[0]===">"?(o=n??J,m=-1):h[1]===void 0?m=-2:(m=o.lastIndex-h[2].length,c=h[1],o=h[3]===void 0?R:h[3]==='"'?We:Ve):o===We||o===Ve?o=R:o===qe||o===Be?o=J:(o=R,n=void 0);let b=o===R&&s[a+1].startsWith("/>")?" ":"";r+=o===J?l+bt:m>=0?(t.push(c),l.slice(0,m)+Ge+l.slice(m)+N+b):l+N+(m===-2?a:b)}return[Je(s,r+(s[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},ee=class s{constructor({strings:i,_$litType$:e},t){let n;this.parts=[];let r=0,o=0,a=i.length-1,l=this.parts,[c,h]=wt(i,e);if(this.el=s.createElement(c,t),I.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(n=I.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(let m of n.getAttributeNames())if(m.endsWith(Ge)){let v=h[o++],b=n.getAttribute(m).split(N),M=/([.?@])?(.*)/.exec(v);l.push({type:1,index:r,name:M[2],strings:b,ctor:M[1]==="."?ye:M[1]==="?"?be:M[1]==="@"?$e:V}),n.removeAttribute(m)}else m.startsWith(N)&&(l.push({type:6,index:r}),n.removeAttribute(m));if(Ze.test(n.tagName)){let m=n.textContent.split(N),v=m.length-1;if(v>0){n.textContent=de?de.emptyScript:"";for(let b=0;b<v;b++)n.append(m[b],Y()),I.nextNode(),l.push({type:2,index:++r});n.append(m[v],Y())}}}else if(n.nodeType===8)if(n.data===Qe)l.push({type:2,index:r});else{let m=-1;for(;(m=n.data.indexOf(N,m+1))!==-1;)l.push({type:7,index:r}),m+=N.length-1}r++}}static createElement(i,e){let t=H.createElement("template");return t.innerHTML=i,t}};function B(s,i,e=s,t){if(i===U)return i;let n=t!==void 0?e._$Co?.[t]:e._$Cl,r=X(i)?void 0:i._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(i=B(s,n._$AS(s,i.values),n,t)),i}var ve=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,n=(i?.creationScope??H).importNode(e,!0);I.currentNode=n;let r=I.nextNode(),o=0,a=0,l=t[0];for(;l!==void 0;){if(o===l.index){let c;l.type===2?c=new te(r,r.nextSibling,this,i):l.type===1?c=new l.ctor(r,l.name,l.strings,this,i):l.type===6&&(c=new we(r,this,i)),this._$AV.push(c),l=t[++a]}o!==l?.index&&(r=I.nextNode(),o++)}return I.currentNode=H,n}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},te=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=B(this,i,e),X(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==U&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):$t(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&X(this._$AH)?this._$AA.nextSibling.data=i:this.T(H.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,n=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=ee.createElement(Je(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new ve(n,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(i){let e=Ke.get(i.strings);return e===void 0&&Ke.set(i.strings,e=new ee(i)),e}k(i){_e(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let r of i)n===e.length?e.push(t=new s(this.O(Y()),this.O(Y()),this,this.options)):t=e[n],t._$AI(r),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=Fe(i).nextSibling;Fe(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},V=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=n,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,n){let r=this.strings,o=!1;if(r===void 0)i=B(this,i,e,0),o=!X(i)||i!==this._$AH&&i!==U,o&&(this._$AH=i);else{let a=i,l,c;for(i=r[0],l=0;l<r.length-1;l++)c=B(this,a[t+l],e,l),c===U&&(c=this._$AH[l]),o||=!X(c)||c!==this._$AH[l],c===p?i=p:i!==p&&(i+=(c??"")+r[l+1]),this._$AH[l]=c}o&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},ye=class extends V{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},be=class extends V{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},$e=class extends V{constructor(i,e,t,n,r){super(i,e,t,n,r),this.type=5}_$AI(i,e=this){if((i=B(this,i,e,0)??p)===U)return;let t=this._$AH,n=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,r=i!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},we=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){B(this,i)}};var xt=xe.litHtmlPolyfillSupport;xt?.(ee,te),(xe.litHtmlVersions??=[]).push("3.3.3");var Ye=(s,i,e)=>{let t=e?.renderBefore??i,n=t._$litPart$;if(n===void 0){let r=e?.renderBefore??null;t._$litPart$=n=new te(i.insertBefore(Y(),r),r,void 0,e??{})}return n._$AI(s),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ke=globalThis,w=class extends P{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ye(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};w._$litElement$=!0,w.finalized=!0,ke.litElementHydrateSupport?.({LitElement:w});var _t=ke.litElementPolyfillSupport;_t?.({LitElement:w});(ke.litElementVersions??=[]).push("4.2.2");/**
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
 */var St={attribute:!0,type:String,converter:Z,reflect:!1,hasChanged:le},kt=(s=St,i,e)=>{let{kind:t,metadata:n}=e,r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),t==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(e.name,s),t==="accessor"){let{name:o}=e;return{set(a){let l=i.get.call(this);i.set.call(this,a),this.requestUpdate(o,l,s,!0,a)},init(a){return a!==void 0&&this.C(o,void 0,s,a),a}}}if(t==="setter"){let{name:o}=e;return function(a){let l=this[o];i.call(this,a),this.requestUpdate(o,l,s,!0,a)}}throw Error("Unsupported decorator location: "+t)};function f(s){return(i,e)=>typeof e=="object"?kt(s,i,e):((t,n,r)=>{let o=n.hasOwnProperty(r);return n.constructor.createProperty(r,t),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,i,e)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function g(s){return f({...s,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var z=(s,i,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof i!="object"&&Object.defineProperty(s,i,e),e);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function C(s,i){return(e,t,n)=>{let r=o=>o.renderRoot?.querySelector(s)??null;if(i){let{get:o,set:a}=typeof t=="object"?e:n??(()=>{let l=Symbol();return{get(){return this[l]},set(c){this[l]=c}}})();return z(e,t,{get(){let l=o.call(this);return l===void 0&&(l=r(this),(l!==null||this.hasUpdated)&&a.call(this,l)),l}})}return z(e,t,{get(){return r(this)}})}}/**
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
 */var x=class extends w{constructor(){super(...arguments);this.dark=!1;this.entry=null;this.isOpen=!1;this.error=null;this.confirmDelete=!1;this.busy=!1}async show(e){this.setEntry(e),this.isOpen=!0,await this.updateComplete,this.dialog.showModal()}setEntry(e){this.entry=e,this.error=null,this.confirmDelete=!1,e&&this.load(e)}close(){this.dialog.close()}closed(){this.isOpen=!1,this.entry=null}submit(e){e.preventDefault(),this.busy||this.save()}async send(e,t){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1,this.error===null&&this.close())}render(){let{entry:e}=this;return d`
      <dialog aria-labelledby="title" @close=${this.closed}>
        ${this.isOpen?d`
                <form novalidate @submit=${this.submit}>
                  ${this.renderConflict(e)} ${this.renderFields(e)}
                  ${this.error?d`<div class="alert" role="alert">${this.error}</div>`:p}
                  ${e&&this.confirmDelete?this.renderDeleteQuestion(e):this.renderButtons(e)}
                </form>
              `:p}
      </dialog>
    `}renderConflict(e){let{latest:t}=this;return!e||this.busy||t?.revision===e.revision?p:d`
      <div class="alert" role="alert">
        <span>${this.t(t?"changedMeanwhile":"deletedMeanwhile")}</span>
        ${t?d`
                <button type="button" @click=${()=>this.setEntry(t)}>
                  ${this.t("loadNew")}
                </button>
              `:p}
      </div>
    `}renderButtons(e){let{t}=this;return d`
      <div class="buttons">
        ${e?d`
                <button type="button" class="danger" @click=${this.askToDelete}>
                  ${t("delete")}
                </button>
              `:p}
        <span class="space"></span>
        <button type="button" class="quiet" @click=${this.close}>${t("cancel")}</button>
        <button class="primary">${t("save")}</button>
      </div>
    `}async askToDelete(){this.confirmDelete=!0,await this.updateComplete,this.renderRoot.querySelector("#keep")?.focus()}renderDeleteQuestion(e){let{t}=this;return d`
      <div class="alert" role="alertdialog" aria-labelledby="question">
        <span id="question">${t(this.deleteQuestion)}</span>
        <button
          id="keep"
          type="button"
          @click=${()=>{this.confirmDelete=!1}}
        >
          ${t("cancel")}
        </button>
        <button type="button" class="danger" @click=${()=>this.deleteEntry(e)}>
          ${t("delete")}
        </button>
      </div>
    `}};u([f({attribute:!1})],x.prototype,"t",2),u([f({attribute:!1})],x.prototype,"run",2),u([f({attribute:!1})],x.prototype,"latest",2),u([f({type:Boolean,reflect:!0})],x.prototype,"dark",2),u([g()],x.prototype,"entry",2),u([g()],x.prototype,"isOpen",2),u([g()],x.prototype,"error",2),u([g()],x.prototype,"confirmDelete",2),u([g()],x.prototype,"busy",2),u([C("dialog")],x.prototype,"dialog",2);function k(s){return s.target.value}var L=_`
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
  /* iOS adds the padding to the width of these fields and makes them higher, unless its
     own look is turned off. The value would also be centered. */
  input:is([type="date"], [type="time"], [type="datetime-local"]) {
    -webkit-appearance: none;
    appearance: none;
    max-width: 100%;
    text-align: left;
  }
  input::-webkit-date-and-time-value {
    min-height: 1.4em;
    text-align: left;
  }
  :host([dark]) :is(input, select, textarea) {
    color-scheme: dark;
  }
  option {
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color, #000);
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
`;var E=_`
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
  h3 {
    font-size: 14px;
    font-weight: 500;
  }
  section {
    display: grid;
    gap: 8px;
    min-width: 0;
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
  .small {
    font-size: 12px;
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
`;function O(s){let i=Math.max(0,Math.floor(s/60)),e=Math.floor(i/60),t=i%60;return e===0?`${t}\xA0min`:t===0?`${e}\xA0h`:`${e}\xA0h ${String(t).padStart(2,"0")}\xA0min`}function F(s){let i=Math.max(0,Math.floor(s/60));return`${Math.floor(i/60)}:${String(i%60).padStart(2,"0")}\xA0h`}var ce=class{constructor(i){let e=i.config.time_zone,{language:t,time_format:n}=i.locale;this.parts=new Intl.DateTimeFormat("en-GB",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),this.timeFormat=new Intl.DateTimeFormat(n==="system"?void 0:t,{timeZone:e,hour:"numeric",minute:"2-digit",...n==="12"?{hourCycle:"h12"}:{},...n==="24"?{hourCycle:"h23"}:{}}),this.dayFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",weekday:"short",day:"numeric"}),this.dateFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",dateStyle:"medium"}),this.language=t,this.longDayFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"})}time(i){return this.timeFormat.format(new Date(i))}day(i){let e=this.dayFormat.formatToParts(new Date(`${i}T00:00:00Z`));return["weekday","day"].map(t=>e.find(n=>n.type===t)?.value.replace(/\.$/,"")).join("\xA0")}longDay(i){return this.longDayFormat.format(new Date(`${i}T00:00:00Z`))}date(i){return this.dateFormat.format(new Date(`${i}T00:00:00Z`))}number(i,e){return i.toLocaleString(this.language,{maximumFractionDigits:e})}count(i,e){return i.toLocaleString(this.language,{style:"unit",unit:e,unitDisplay:"long"})}local(i){let e={};for(let t of this.parts.formatToParts(new Date(i)))e[t.type]=t.value;return`${e.year}-${e.month}-${e.day}T${e.hour}:${e.minute}`}localDay(i){return this.local(i).slice(0,10)}};function At(s){return Number(s.slice(11,13))*60+Number(s.slice(14,16))}function ue(s,i){let e=new Date(`${s}T00:00:00Z`);return e.setUTCDate(e.getUTCDate()+i),e.toISOString().slice(0,10)}function Ae(s){return At(s)/1440}var Ct=90,D=class extends w{constructor(){super(...arguments);this.dark=!1;this.first="";this.last="";this.error=null}open(e){this.first=ue(e,1-Ct),this.last=e,this.error=null,this.dialog.showModal()}async submit(e){if(e.preventDefault(),!this.first||!this.last||this.last<this.first){this.error=this.t("invalidPeriod");return}this.error=null,await this.download(this.first,this.last)?this.dialog.close():this.error=this.t("failed")}render(){let{t:e}=this;return d`
      <dialog aria-labelledby="title">
        <form novalidate @submit=${this.submit}>
          <h2 id="title">${e("export")}</h2>
          <p class="secondary">${e("exportHelp")}</p>
          <label>
            ${e("firstDay")}
            <input
              type="date"
              name="first"
              .value=${this.first}
              @change=${t=>{this.first=k(t)}}
            />
          </label>
          <label>
            ${e("lastDay")}
            <input
              type="date"
              name="last"
              .value=${this.last}
              @change=${t=>{this.last=k(t)}}
            />
          </label>
          ${this.error?d`<div class="alert" role="alert">${this.error}</div>`:p}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${()=>this.dialog.close()}>
              ${e("cancel")}
            </button>
            <button class="primary">${e("download")}</button>
          </div>
        </form>
      </dialog>
    `}static{this.styles=[E,L]}};u([f({attribute:!1})],D.prototype,"t",2),u([f({attribute:!1})],D.prototype,"download",2),u([f({type:Boolean,reflect:!0})],D.prototype,"dark",2),u([g()],D.prototype,"first",2),u([g()],D.prototype,"last",2),u([g()],D.prototype,"error",2),u([C("dialog")],D.prototype,"dialog",2);customElements.define("schlummer-export-dialog",D);function Ce(s,i){return s.flatMap(e=>{let t=e[i];return t===null?[]:[{measurement:e,value:t,percentile:e[`${i}_percentile`]}]})}function Xe(s,i,e,t){let n=i>s?(t-e)/(i-s):0;return r=>e+(r-s)*n}function Et(s,i){let e=(i-s)/6,t=10**Math.floor(Math.log10(e)),n=t*([1,2,5,10].find(a=>a*t>=e)??10),r=Math.ceil(s/n),o=Math.floor(i/n)-r+1;return Array.from({length:o},(a,l)=>Number(((r+l)*n).toFixed(6)))}function ie(s,i){let[e=0,t=1,n=1]=s.split("-").map(Number),r=new Date(Date.UTC(e,t+i,0)).getUTCDate();return new Date(Date.UTC(e,t-1+i,Math.min(n,r))).toISOString().slice(0,10)}function tt(s,i){let e=(l,c)=>Math.round((Date.parse(c)-Date.parse(l))/864e5),t=e(s,i);if(t<0)return null;let n=Math.floor(t/31);for(;ie(s,n+1)<=i;)n+=1;let r=Math.floor(n/12),o=ie(s,r*12),a=e(o,i)/e(o,ie(s,(r+1)*12));return{years:r+Math.min(Math.round(a*10),9)/10,months:n,weeks:Math.floor(e(ie(s,n),i)/7),days:t}}function Tt(s,i){let e=(Date.parse(i)-Date.parse(s))/864e5/30.4375,t=[1,2,3,6,12,24,36].find(r=>e/r<=6)??60,n=[];for(let r=0;;r+=t){let o=ie(s,r);if(o>i)return n;n.push({months:r,day:o})}}var Mt=11;function Dt(s){let i=s.length-1,e=i/2,t=s.map((o,a)=>a).sort((o,a)=>n(o)-n(a));function n(o){return o===e?0:o===0||o===i?1:2}let r=[];for(let o of t){let a=s[o]?.y??0;r.every(l=>Math.abs((s[l]?.y??0)-a)>=Mt)&&r.push(o)}return s.map((o,a)=>({...o,hasLabel:r.includes(a)}))}var et=s=>s.map(({x:i,y:e},t)=>`${t===0?"M":"L"}${i.toFixed(1)} ${e.toFixed(1)}`).join("");function it(s,i,e,t,n,r){let o=i?.[e]??[],a=[...s.map($=>$.value),...o.flatMap($=>$.values)],l=Math.min(...a),c=Math.max(...a),h=Math.max((c-l)*.04,.2),m=l-h,v=c+h,b=Xe(Date.parse(t),Date.parse(n),r.left,r.width-r.right),M=$=>b(Date.parse($)),pe=Xe(m,v,r.height-r.bottom,r.top),Pe=s.map($=>({...$,x:M($.measurement.day),y:pe($.value)}));return{points:Pe,line:et(Pe),curves:Dt((o.length>0?i?.percentiles??[]:[]).map(($,he)=>{let Oe=o.map(Le=>({x:M(Le.day),y:pe(Le.values[he]??0)})),Ne=Oe.at(-1);return{percentile:$,path:et(Oe),x:Ne?.x??0,y:Ne?.y??0}})),ages:Tt(t,n).map(({months:$,day:he})=>({months:$,x:M(he)})),values:Et(m,v).map($=>({value:$,y:pe($)}))}}var Pt={weight:"kg",height:"cm"},Ot={weight:2,height:1},Nt=220,Lt={left:30,right:34,top:8,bottom:22},A=class extends w{constructor(){super(...arguments);this.today="";this.curves=null;this.dark=!1;this.kind="weight";this.selected=null;this.showsList=!1;this.width=340;this.observer=new ResizeObserver(([e])=>{e&&e.contentRect.width>0&&(this.width=Math.round(e.contentRect.width))})}connectedCallback(){super.connectedCallback(),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.observer.disconnect()}render(){let{t:e,view:t}=this;return d`
      <section aria-labelledby="growth">
        <div class="row">
          <h3 id="growth">${e("growth")}</h3>
          <button class="quiet" @click=${()=>this.edit(null)}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${e("addMeasurement")}
          </button>
        </div>
        ${t.measurements.length===0?d`<p class="secondary">${e("noMeasurements")}</p>`:this.renderContent(t.measurements)}
      </section>
    `}renderContent(e){let{t,showsList:n}=this;return d`
      <div class="chips" role="group" aria-label=${t("growth")}>
        ${["weight","height"].map(r=>d`
            <button
              aria-pressed=${r===this.kind}
              @click=${()=>{this.kind=r,this.selected=null}}
            >
              ${t(r)}
            </button>
          `)}
      </div>
      ${this.renderCourse(e)}
      <p class="secondary small">${t(this.view.percentiles?"percentileHelp":"noSex")}</p>
      <button
        class="quiet list"
        aria-expanded=${n}
        @click=${()=>{this.showsList=!n}}
      >
        <ha-icon icon=${n?"mdi:chevron-up":"mdi:chevron-down"} aria-hidden="true">
        </ha-icon>
        ${t("allMeasurements",{count:e.length})}
      </button>
      ${n?d`
              <ul>
                ${[...e].reverse().map(r=>this.renderMeasurement(r))}
              </ul>
            `:p}
    `}renderCourse(e){let{t,clock:n,kind:r}=this,o=Ce(e,r),a=o.at(-1);if(!a)return d`<p class="secondary">${t("noMeasurements")}</p>`;let l={...Lt,width:this.width,height:Nt},c=it(o,this.curves,r,this.view.birth_date,this.today,l),h=o.find(m=>m.measurement.id===this.selected)??a;return d`
      <p class="shown" aria-live="off">
        <strong>${this.format(r,h.value)}</strong>
        ${h.percentile===null?p:d`<span>${this.rank(h.percentile)}</span>`}
        <span class="secondary">${n.date(h.measurement.day)}</span>
      </p>
      ${this.renderChart(c,l,h.measurement.id)}
    `}renderChart(e,t,n){let{t:r,kind:o}=this,a=t.width-t.right,l=t.height-t.bottom,c=e.points.find(h=>h.measurement.id===this.selected);return d`
      <svg
        role="img"
        aria-label=${r(o==="weight"?"weightChart":"heightChart")}
        width=${t.width}
        height=${t.height}
        @pointermove=${h=>this.select(h,e)}
        @pointerdown=${h=>this.select(h,e)}
        @pointerleave=${()=>{this.selected=null}}
      >
        ${e.values.map(({value:h,y:m})=>T`
            <line class="grid" x1=${t.left} x2=${a} y1=${m} y2=${m} />
            <text x=${t.left-6} y=${m} dy="0.35em" text-anchor="end">
              ${this.clock.number(h,1)}
            </text>`)}
        ${e.ages.map(({months:h,x:m})=>T`
            <text x=${m} y=${l+16} text-anchor="middle">${h}</text>`)}
        ${e.curves.map(({percentile:h,path:m,x:v,y:b,hasLabel:M})=>T`
            <path class=${h===50?"curve median":"curve"} d=${m} />
            ${M?T`<text x=${v+8} y=${b} dy="0.35em">P${h}</text>`:p}`)}
        ${c?T`<line class="marker" x1=${c.x} x2=${c.x} y1=${t.top} y2=${l} />`:p}
        <path class="line" d=${e.line} />
        ${e.points.map(({measurement:h,x:m,y:v})=>T`
            <circle cx=${m} cy=${v} r=${h.id===n?6:4} />`)}
      </svg>
    `}select(e,t){let n=e.currentTarget.getBoundingClientRect().left,r=e.clientX-n,o=l=>Math.abs(l.x-r),a=t.points.reduce((l,c)=>o(c)<o(l)?c:l);this.selected=a.measurement.id}format(e,t){return`${this.clock.number(t,Ot[e])}\xA0${Pt[e]}`}rank(e){let t=e<1?"< 1":e>99?"> 99":Math.round(e);return this.t("percentile",{value:t})}renderMeasurement(e){let{t,clock:n}=this,r=n.date(e.day),o=["weight","height"].flatMap(a=>{let[l]=Ce([e],a);if(!l)return[];let c=l.percentile===null?"":` (${this.rank(l.percentile)})`;return[`${this.format(a,l.value)}${c}`]});return d`
      <li>
        <div>
          <strong>${r}</strong>
          <p class="secondary">${o.join(" \xB7 ")}</p>
        </div>
        <button class="quiet" aria-label=${`${t("edit")}: ${r}`} @click=${()=>this.edit(e)}>
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}static{this.styles=[E,_`
      :host {
        display: block;
        min-width: 0;
      }
      .shown {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px 10px;
      }
      .shown strong {
        font-size: 20px;
        font-weight: 600;
      }
      svg {
        display: block;
        max-width: 100%;
        /* Swiping up and down still scrolls the page */
        touch-action: pan-y;
      }
      text {
        fill: var(--secondary-text-color);
        font-size: 11px;
        font-variant-numeric: tabular-nums;
      }
      .grid {
        stroke: var(--schlummer-line);
      }
      .curve {
        fill: none;
        stroke: var(--secondary-text-color);
        stroke-width: 1px;
        opacity: 0.7;
      }
      .curve.median {
        stroke-width: 2px;
      }
      .marker {
        stroke: var(--secondary-text-color);
      }
      .line {
        fill: none;
        stroke: var(--schlummer-night);
        stroke-width: 2px;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      circle {
        fill: var(--schlummer-night);
        stroke: var(--ha-card-background, var(--card-background-color, #fff));
        stroke-width: 2px;
      }
      button.list {
        justify-self: start;
        margin-left: -14px;
      }
      li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 52px;
      }
      li strong {
        font-weight: 500;
      }
      li button {
        width: 44px;
        padding: 0;
      }
    `]}};u([f({attribute:!1})],A.prototype,"t",2),u([f({attribute:!1})],A.prototype,"clock",2),u([f({attribute:!1})],A.prototype,"view",2),u([f({attribute:!1})],A.prototype,"today",2),u([f({attribute:!1})],A.prototype,"curves",2),u([f({attribute:!1})],A.prototype,"edit",2),u([f({type:Boolean,reflect:!0})],A.prototype,"dark",2),u([g()],A.prototype,"kind",2),u([g()],A.prototype,"selected",2),u([g()],A.prototype,"showsList",2),u([g()],A.prototype,"width",2);customElements.define("schlummer-growth",A);var S=class extends w{constructor(){super(...arguments);this.child="";this.dark=!1;this.file=null;this.result=null;this.isDone=!1;this.busy=!1;this.error=null}open(){this.reset(),this.input&&(this.input.value=""),this.dialog.showModal()}reset(){this.file=null,this.result=null,this.isDone=!1,this.error=null}async choose(e){let t=e.target.files?.[0];this.reset(),t&&(this.file=t,await this.transfer(t,!0))}async submit(e){e.preventDefault(),this.file&&this.canImport&&await this.transfer(this.file,!1)}async transfer(e,t){if(this.busy)return;this.busy=!0,this.error=null;let n=await this.send(e,t);if(this.busy=!1,e===this.file){if(typeof n=="string"){this.error=n;return}this.result=n,this.isDone=!t}}get canImport(){let{result:e}=this;return!this.busy&&!this.isDone&&!!e&&e.sleeps+e.measurements>0}render(){let{t:e}=this;return d`
      <dialog aria-labelledby="title">
        <form novalidate @submit=${this.submit}>
          <h2 id="title">${e("import")}</h2>
          <p class="secondary">${e("importHelp",{name:this.child})}</p>
          <label>
            ${e("file")}
            <input
              type="file"
              accept=".csv,text/csv"
              ?disabled=${this.busy||this.isDone}
              @change=${this.choose}
            />
          </label>
          <div role="status">
            ${this.busy?d`<p>${e("loading")}</p>`:p}
            ${this.result?this.renderResult(this.result):p}
          </div>
          ${this.error?d`<div class="alert" role="alert">${this.error}</div>`:p}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${()=>this.dialog.close()}>
              ${e(this.isDone?"close":"cancel")}
            </button>
            ${this.isDone?p:d`<button class="primary" ?disabled=${!this.canImport}>
                    ${e("importNow")}
                  </button>`}
          </div>
        </form>
      </dialog>
    `}renderResult(e){let{t}=this,n=[["importSleeps",e.sleeps],["importMeasurements",e.measurements],["importKnown",e.known],["importSkipped",e.skipped]];return d`
      <p><strong>${t(this.isDone?"importDone":"importPreview")}</strong></p>
      <ul>
        ${n.map(([r,o])=>d`<li>${t(r,{count:o})}</li>`)}
      </ul>
      ${e.problems.length>0?d`
              <details>
                <summary>${t("importProblems")}</summary>
                <ul>
                  ${e.problems.map(({line:r,key:o})=>d`
                      <li>${t("importLine",{line:r})}: ${this.reason(o)}</li>
                    `)}
                </ul>
                ${e.skipped>e.problems.length?d`<p>
                        ${t("importMore",{count:e.skipped-e.problems.length})}
                      </p>`:p}
              </details>
            `:p}
    `}static{this.styles=[E,L,_`
      li {
        padding: 2px 0;
      }
      summary {
        min-height: 44px;
        padding: 12px 0;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.5;
        cursor: default;
      }
    `]}};u([f({attribute:!1})],S.prototype,"t",2),u([f({attribute:!1})],S.prototype,"send",2),u([f({attribute:!1})],S.prototype,"reason",2),u([f({attribute:!1})],S.prototype,"child",2),u([f({type:Boolean,reflect:!0})],S.prototype,"dark",2),u([g()],S.prototype,"file",2),u([g()],S.prototype,"result",2),u([g()],S.prototype,"isDone",2),u([g()],S.prototype,"busy",2),u([g()],S.prototype,"error",2),u([C("dialog")],S.prototype,"dialog",2),u([C("input")],S.prototype,"input",2);customElements.define("schlummer-import-dialog",S);var Rt={asleep:"Asleep",awake:"Awake",noData:"No sleep recorded yet",since:"since {time}",net:"{duration} net",sleepStarted:"Fell asleep",sleepEnded:"Got up",interruption:"Interruption",addInterruption:"Add interruption",interruptionCount:"{count} interruptions",interruptionCountOne:"1 interruption",lastInterruption:"Interruption at {time}",undo:"Undo",minutes:"{count} min",minutesLong:"{count} minutes",caregiver:"Caregiver",nobody:"Nobody",sound:"Sound",startSound:"Start for {duration}",stopSound:"Stop",soundRemaining:"{duration} left",soundStopping:"Stops as soon as the player can be reached",timer:"Timer",nextSleep:"Next sleep",in:"in {duration}",now:"now",overdue:"{duration} overdue",around:"around {time}",originally:"originally {time}",wakeUp:"Waking up",anyTime:"Any time now",between:"Possible from {from} to {to}",bedtime:"Bedtime around {time}",basis_habits:"Based on the last 14 days, not medical advice",basis_own:"Based on your own wake window, not medical advice",basis_age:"Guide values for the age, not medical advice",today:"Today",timeAwake:"Awake",naps:"Naps",nightSleep:"Night sleep",interruptions:"Interruptions",history:"Last 7 days",add:"Add sleep",nap:"Nap",night:"Night",daySummary:"Night {night}, {count} naps {naps}",daySummaryOne:"Night {night}, 1 nap {naps}",noSleep:"No sleep recorded",edit:"Edit",editSleep:"Edit sleep",ongoing:"ongoing",type:"Type",automatic:"Automatic",start:"Start",end:"End",endHelp:"Leave empty while the child is still asleep",time:"Time",duration:"Duration in minutes",remove:"Remove",location:"Place",noLocation:"Not specified",bed:"Bed",stroller:"Stroller",car:"Car",carrier:"Carrier",other:"Other",note:"Note",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete",deleteQuestion:"Delete this sleep for good?",changedMeanwhile:"Somebody else changed this entry while you were editing it.",deletedMeanwhile:"Somebody else deleted this entry.",loadNew:"Load new values",invalidTime:"Enter a valid start.",invalidDuration:"Every interruption needs a time and a duration of 1 to 1440 minutes.",growth:"Weight and height",weight:"Weight",height:"Height",addMeasurement:"Add measurement",editMeasurement:"Edit measurement",noMeasurements:"No measurements yet",allMeasurements:"All measurements ({count})",day:"Day",percentile:"percentile {value}",weightChart:"Weight by age in months. The list below has all values.",heightChart:"Height by age in months. The list below has all values.",percentileHelp:"By age in months, with the percentiles P3, P15, P50, P85 and P97. P50 means that half of all children are at or below this value (WHO Child Growth Standards, up to 5 years).",noSex:"By age in months. For WHO percentiles, set the sex in the settings of the child.",invalidMeasurement:"Enter a day and valid numbers.",deleteMeasurementQuestion:"Delete this measurement for good?",export:"Export as CSV",exportHelp:"Sleep and measurements of a period, for a spreadsheet or the pediatrician. The file contains notes and names of caregivers.",firstDay:"First day",lastDay:"Last day",download:"Download",invalidPeriod:"The last day has to be after the first day.",import:"Import CSV",importHelp:"Adds sleep and measurements to {name}, from a file in the format of the export. Existing entries stay as they are. An import cannot be undone in one step, so create a backup of Home Assistant before.",file:"CSV file",importNow:"Import",importPreview:"Will be imported:",importDone:"Imported:",importSleeps:"Sleep phases: {count}",importMeasurements:"Measurements: {count}",importKnown:"Already recorded: {count}",importSkipped:"Skipped because of problems: {count}",importProblems:"Show problems",importLine:"Line {line}",importMore:"And {count} more",failed:"That did not work. Check the connection to Home Assistant and try again.",selectChild:"Select a child in the settings of this card.",unavailable:"Schlummer is not running, or this child does not exist anymore.",loading:"Loading \u2026",outdated:"This card is outdated. Reload the page.",reload:"Reload",cardDescription:"Record a child's sleep and see when the next one is due",configChild:"Child",configName:"Name (optional)",configSections:"Sections",configActions:"Buttons",configCaregiver:"Caregiver",configSound:"Sound",configSuggestion:"Next sleep",configToday:"Today's values",configAge:"Age",configHistory:"Last 7 days",configGrowth:"Weight and height",configExport:"CSV export and import"},It={asleep:"Schl\xE4ft",awake:"Wach",noData:"Noch kein Schlaf erfasst",since:"seit {time}",net:"{duration} netto",sleepStarted:"Eingeschlafen",sleepEnded:"Aufgestanden",interruption:"Unterbrechung",addInterruption:"Unterbrechung hinzuf\xFCgen",interruptionCount:"{count} Unterbrechungen",interruptionCountOne:"1 Unterbrechung",lastInterruption:"Unterbrechung um {time}",undo:"R\xFCckg\xE4ngig",minutes:"{count} min",minutesLong:"{count} Minuten",caregiver:"Bezugsperson",nobody:"Niemand",sound:"Einschlafger\xE4usch",startSound:"F\xFCr {duration} starten",stopSound:"Stoppen",soundRemaining:"Noch {duration}",soundStopping:"Stoppt, sobald der Player erreichbar ist",timer:"Timer",nextSleep:"N\xE4chster Schlaf",in:"in {duration}",now:"jetzt",overdue:"seit {duration} f\xE4llig",around:"gegen {time}",originally:"urspr\xFCnglich {time}",wakeUp:"Aufwachen",anyTime:"Jederzeit",between:"M\xF6glich von {from} bis {to}",bedtime:"Bettzeit gegen {time}",basis_habits:"Aus den letzten 14 Tagen, kein medizinischer Rat",basis_own:"Aus deinem eigenen Wachfenster, kein medizinischer Rat",basis_age:"Richtwerte f\xFCr das Alter, kein medizinischer Rat",today:"Heute",timeAwake:"Wachzeit",naps:"Nickerchen",nightSleep:"Nachtschlaf",interruptions:"Unterbrechungen",history:"Letzte 7 Tage",add:"Schlaf nachtragen",nap:"Nickerchen",night:"Nacht",daySummary:"Nacht {night}, {count} Nickerchen {naps}",daySummaryOne:"Nacht {night}, 1 Nickerchen {naps}",noSleep:"Kein Schlaf erfasst",edit:"Bearbeiten",editSleep:"Schlaf bearbeiten",ongoing:"l\xE4uft",type:"Art",automatic:"Automatisch",start:"Beginn",end:"Ende",endHelp:"Leer lassen, solange das Kind noch schl\xE4ft",time:"Uhrzeit",duration:"Dauer in Minuten",remove:"Entfernen",location:"Ort",noLocation:"Keine Angabe",bed:"Bett",stroller:"Kinderwagen",car:"Auto",carrier:"Trage",other:"Anderer Ort",note:"Notiz",save:"Speichern",cancel:"Abbrechen",close:"Schlie\xDFen",delete:"L\xF6schen",deleteQuestion:"Diesen Schlaf endg\xFCltig l\xF6schen?",changedMeanwhile:"Jemand anderes hat diesen Eintrag ge\xE4ndert, w\xE4hrend du ihn bearbeitet hast.",deletedMeanwhile:"Jemand anderes hat diesen Eintrag gel\xF6scht.",loadNew:"Neue Werte laden",invalidTime:"Gib einen g\xFCltigen Beginn ein.",invalidDuration:"Jede Unterbrechung braucht eine Uhrzeit und eine Dauer von 1 bis 1440 Minuten.",growth:"Gewicht und Gr\xF6\xDFe",weight:"Gewicht",height:"Gr\xF6\xDFe",addMeasurement:"Messwert erfassen",editMeasurement:"Messwert bearbeiten",noMeasurements:"Noch keine Messwerte",allMeasurements:"Alle Messwerte ({count})",day:"Tag",percentile:"Perzentil {value}",weightChart:"Gewicht nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",heightChart:"Gr\xF6\xDFe nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",percentileHelp:"Nach Alter in Monaten, mit den Perzentilen P3, P15, P50, P85 und P97. P50 hei\xDFt: Die H\xE4lfte aller Kinder liegt bei oder unter diesem Wert (WHO-Wachstumsstandards, bis 5 Jahre).",noSex:"Nach Alter in Monaten. F\xFCr WHO-Perzentilen gib in den Einstellungen des Kindes das Geschlecht an.",invalidMeasurement:"Gib einen Tag und g\xFCltige Zahlen ein.",deleteMeasurementQuestion:"Diesen Messwert endg\xFCltig l\xF6schen?",export:"Als CSV exportieren",exportHelp:"Schlaf und Messwerte eines Zeitraums, f\xFCr eine Tabellenkalkulation oder die Kinderarztpraxis. Die Datei enth\xE4lt Notizen und Namen von Bezugspersonen.",firstDay:"Erster Tag",lastDay:"Letzter Tag",download:"Herunterladen",invalidPeriod:"Der letzte Tag muss nach dem ersten Tag liegen.",import:"CSV importieren",importHelp:"Erg\xE4nzt Schlaf und Messwerte bei {name}, aus einer Datei im Format des Exports. Vorhandene Eintr\xE4ge bleiben unver\xE4ndert. Ein Import l\xE4sst sich nicht in einem Schritt r\xFCckg\xE4ngig machen, lege deshalb vorher ein Backup von Home Assistant an.",file:"CSV-Datei",importNow:"Importieren",importPreview:"Wird importiert:",importDone:"Importiert:",importSleeps:"Schlafphasen: {count}",importMeasurements:"Messwerte: {count}",importKnown:"Schon erfasst: {count}",importSkipped:"Wegen Problemen ausgelassen: {count}",importProblems:"Probleme anzeigen",importLine:"Zeile {line}",importMore:"Und {count} weitere",failed:"Das hat nicht geklappt. Pr\xFCfe die Verbindung zu Home Assistant und versuche es noch einmal.",selectChild:"W\xE4hle in den Einstellungen dieser Karte ein Kind aus.",unavailable:"Schlummer l\xE4uft gerade nicht, oder dieses Kind gibt es nicht mehr.",loading:"Wird geladen \u2026",outdated:"Diese Karte ist veraltet. Lade die Seite neu.",reload:"Neu laden",cardDescription:"Schlaf eines Kindes erfassen und sehen, wann der n\xE4chste ansteht",configChild:"Kind",configName:"Name (optional)",configSections:"Bereiche",configActions:"Schaltfl\xE4chen",configCaregiver:"Bezugsperson",configSound:"Einschlafger\xE4usch",configSuggestion:"N\xE4chster Schlaf",configToday:"Tageswerte",configAge:"Alter",configHistory:"Letzte 7 Tage",configGrowth:"Gewicht und Gr\xF6\xDFe",configExport:"CSV-Export und -Import"};function ne(s){let i=s.toLowerCase().startsWith("de")?It:Rt;return(e,t={})=>i[e].replace(/\{(\w+)\}/g,(n,r)=>String(t[r]??n))}function nt(s){return s===""?null:Number(s)}var W=class extends x{constructor(){super(...arguments);this.birthDate="";this.today="";this.draft={day:"",weight:"",height:""};this.deleteQuestion="deleteMeasurementQuestion"}async open(e){this.draft={day:this.today,weight:"",height:""},await this.show(e)}load(e){this.draft={day:e.day,weight:String(e.weight??""),height:String(e.height??"")}}set(e){this.draft={...this.draft,...e}}async save(){let{entry:e}=this,{day:t,weight:n,height:r}=this.draft,o=[...this.renderRoot.querySelectorAll("input")];if(!t||o.some(l=>l.validity.badInput)){this.error=this.t("invalidMeasurement");return}let a={day:t,weight:nt(n),height:nt(r)};await this.send(e?"update_measurement":"create_measurement",e?{measurement_id:e.id,revision:e.revision,...a}:a)}async deleteEntry(e){await this.send("delete_measurement",{measurement_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:n}=this;return d`
      <h2 id="title">${t(e?"editMeasurement":"addMeasurement")}</h2>
      <label>
        ${t("day")}
        <input
          type="date"
          name="day"
          required
          min=${this.birthDate}
          max=${this.today}
          .value=${n.day}
          @change=${r=>this.set({day:k(r)})}
        />
      </label>
      <div class="values">
        ${["weight","height"].map(r=>d`
            <label>
              ${t(r)} (${r==="weight"?"kg":"cm"})
              <input
                type="number"
                inputmode="decimal"
                step="any"
                name=${r}
                .value=${n[r]}
                @input=${o=>this.set({[r]:k(o)})}
              />
            </label>
          `)}
      </div>
    `}static{this.styles=[E,L,_`
      .values {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
    `]}};u([f({attribute:!1})],W.prototype,"birthDate",2),u([f({attribute:!1})],W.prototype,"today",2),u([g()],W.prototype,"draft",2);customElements.define("schlummer-measurement-dialog",W);function Ee(s,i){let e=(s.end?Date.parse(s.end):i)-Date.parse(s.start),t=s.interruptions.reduce((n,r)=>n+r.duration,0);return Math.max(0,e/1e3-t)}function rt(s,i,e,t){let n=(o,a)=>{let l=e.local(o),c=e.local(a),h=l.slice(0,10),m=c.slice(0,10);if(h>i||m<i)return null;let v=h<i?0:Ae(l),b=m>i?1:Ae(c);return h===i?{from:v,to:Math.max(v,b)}:b>v?{from:v,to:b}:null},r=[];for(let o of s){let a=n(Date.parse(o.start),o.end?Date.parse(o.end):t);if(!a)continue;let l=o.interruptions.map(c=>n(Date.parse(c.at),Date.parse(c.at)+c.duration*1e3)).filter(c=>c!==null).map(c=>({from:c.from,to:Math.min(c.to,a.to)})).filter(c=>c.to>c.from);r.push({phase:o,type:o.type,...a,interruptions:l})}return r}var Te="bed";function st(s,i){return{type:s.type,start:i.local(s.start),end:s.end?i.local(s.end):"",interruptions:s.interruptions.map(e=>({id:e.id,time:i.local(e.at).slice(11),minutes:String(Math.round(e.duration/60*10)/10)})),location:s.location??"",caregiver:s.caregiver_id??s.caregiver_label??"",note:s.note??""}}function ot(s,i,e){let t={};return s.type!==(i?.type??"")&&s.type&&(t.type=s.type),s.start!==i?.start&&(t.start=s.start),s.end!==(i?.end??"")&&(t.end=s.end||null),s.location!==(i?.location??Te)&&(t.location=s.location||null),s.note.trim()!==(i?.note??"")&&(t.note=s.note.trim()||null),s.caregiver!==(i?.caregiver??"")&&(t.caregiver=s.caregiver||null),JSON.stringify(s.interruptions)!==JSON.stringify(i?.interruptions??[])&&(t.interruptions=s.interruptions.map(n=>{let r=i?.interruptions.find(c=>c.id===n.id),o=e?.interruptions.find(c=>c.id===n.id),l=e&&s.start===i?.start&&n.time===s.start.slice(11)?e.start:Ht(s.start,n.time);return{...n.id===void 0?{}:{id:n.id},at:o&&r?.time===n.time?o.at:l,duration:o&&r?.minutes===n.minutes?o.duration/60:Number(n.minutes)}})),t}function Ht(s,i){let e=s.slice(0,10);return`${i<s.slice(11,16)?ue(e,1):e}T${i}`}var at=["bed","stroller","car","carrier","other"];var j=class extends x{constructor(){super(...arguments);this.caregivers=[];this.interruptionMinutes=5;this.original=null;this.deleteQuestion="deleteQuestion"}async open(e,t,n){this.original=null,this.draft={type:"",start:this.clock.local(t-3600*1e3),end:this.clock.local(t),interruptions:[],location:Te,caregiver:n??"",note:""},await this.show(e)}load(e){this.draft=st(e,this.clock),this.original=structuredClone(this.draft)}set(e){this.draft={...this.draft,...e}}setInterruption(e,t){this.set({interruptions:this.draft.interruptions.map((n,r)=>r===e?{...n,...t}:n)})}addInterruption(){let e=this.draft.start.slice(11,16),t=String(this.interruptionMinutes);this.set({interruptions:[...this.draft.interruptions,{time:e,minutes:t}]})}async save(){let{draft:e,original:t,entry:n}=this;if(!e.start){this.error=this.t("invalidTime");return}let r=a=>a.time!==""&&Number(a.minutes)>0&&Number(a.minutes)<=1440;if(!e.interruptions.every(r)){this.error=this.t("invalidDuration");return}let o=ot(e,t,n);if(n&&Object.keys(o).length===0){this.close();return}await this.send(n?"update_sleep":"create_sleep",n?{sleep_id:n.id,revision:n.revision,...o}:o)}async deleteEntry(e){await this.send("delete_sleep",{sleep_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:n}=this;return d`
      <h2 id="title">${t(e?"editSleep":"add")}</h2>
      <fieldset>
        <legend>${t("type")}</legend>
        <div class="chips">
          ${(e?["nap","night"]:["","nap","night"]).map(r=>d`
              <button
                type="button"
                aria-pressed=${n.type===r}
                @click=${()=>this.set({type:r})}
              >
                ${t(r||"automatic")}
              </button>
            `)}
        </div>
      </fieldset>
      <label>
        ${t("start")}
        <input
          type="datetime-local"
          name="start"
          required
          .value=${n.start}
          @change=${r=>this.set({start:k(r)})}
        />
      </label>
      <label>
        ${t("end")}
        <input
          type="datetime-local"
          name="end"
          aria-describedby="end-help"
          .value=${n.end}
          @change=${r=>this.set({end:k(r)})}
        />
        <small id="end-help" class="secondary">${t("endHelp")}</small>
      </label>
      <fieldset>
        <legend>${t("interruptions")}</legend>
        ${n.interruptions.map((r,o)=>this.renderInterruption(r,o))}
        <button type="button" @click=${this.addInterruption}>
          <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("addInterruption")}
        </button>
      </fieldset>
      <label>
        ${t("location")}
        <select name="location" @change=${r=>this.set({location:k(r)})}>
          <option value="" ?selected=${n.location===""}>${t("noLocation")}</option>
          ${at.map(r=>d`
              <option value=${r} ?selected=${n.location===r}>
                ${t(r)}
              </option>
            `)}
        </select>
      </label>
      <label>
        ${t("caregiver")}
        <select
          name="caregiver"
          @change=${r=>this.set({caregiver:k(r)})}
        >
          <option value="" ?selected=${n.caregiver===""}>${t("nobody")}</option>
          ${this.selectableCaregivers(e).map(({id:r,label:o})=>d`
              <option value=${r} ?selected=${n.caregiver===r}>${o}</option>
            `)}
        </select>
      </label>
      <label>
        ${t("note")}
        <textarea
          name="note"
          rows="2"
          maxlength="1000"
          .value=${n.note}
          @input=${r=>this.set({note:k(r)})}
        ></textarea>
      </label>
    `}renderInterruption(e,t){let{t:n}=this;return d`
      <div class="interruption">
        <label>
          ${n("time")}
          <input
            type="time"
            .value=${e.time}
            @change=${r=>this.setInterruption(t,{time:k(r)})}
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
            @input=${r=>this.setInterruption(t,{minutes:k(r)})}
          />
        </label>
        <button
          type="button"
          class="quiet"
          aria-label=${`${n("remove")}: ${n("interruption")} ${e.time}`}
          @click=${()=>this.set({interruptions:this.draft.interruptions.filter((r,o)=>o!==t)})}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `}selectableCaregivers(e){let t=e?.caregiver_id??e?.caregiver_label;return!e||!t||this.caregivers.some(n=>n.id===t)?this.caregivers:[...this.caregivers,{id:t,label:e.caregiver_label??t}]}static{this.styles=[E,L,_`
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
    `]}};u([f({attribute:!1})],j.prototype,"clock",2),u([f({attribute:!1})],j.prototype,"caregivers",2),u([f({attribute:!1})],j.prototype,"interruptionMinutes",2),u([g()],j.prototype,"draft",2);customElements.define("schlummer-sleep-dialog",j);var De="schlummer-card",zt=.01,K="schlummer",Ft="https://github.com/saschaspeidel/ha-schlummer",jt=1e4,qt=5e3,Bt=5*6e4,Vt=[1,2,3,4,5,6,7,8,9,10],Wt=[15,30,60,90],Me={show_age:"configAge",show_actions:"configActions",show_caregiver:"configCaregiver",show_sound:"configSound",show_suggestion:"configSuggestion",show_today:"configToday",show_history:"configHistory",show_growth:"configGrowth",show_export:"configExport"};function Kt(s){let i=Object.values(s.entities).map(e=>e?.platform===K?e.device_id:void 0);return[...new Set(i.filter(e=>e!==void 0))]}function re(s){return s.days.at(-1)?.day??s.now.slice(0,10)}var y=class extends w{constructor(){super(...arguments);this.error=null;this.openDay=null;this.editedId=null;this.editedMeasurement=null;this.curves=null;this.now=Date.now();this.dark=!1;this.t=ne("en");this.clockOffset=0;this.busy=!1;this.curvesDay=null;this.subscription=0;this.tick=()=>{document.hidden||(this.now=Date.now()+this.clockOffset)};this.subscribe=()=>{this.stopSubscription(),this.curvesDay=null;let e=this.config?.device_id;if(!this.isConnected||!this.hassObject||!e)return;let t=this.subscription,n=()=>t===this.subscription;this.hassObject.connection.subscribeMessage(r=>{n()&&this.receive(r)},{type:"schlummer/subscribe",device_id:e},{resubscribe:!1}).then(r=>{n()?this.unsubscribe=r:r().catch(()=>{})}).catch(()=>{n()&&(this.view??={available:!1},this.retryTimer=window.setTimeout(this.subscribe,qt))})};this.reason=e=>e&&this.hassObject?.localize(`component.${K}.exceptions.${e}.message`)||this.t("failed");this.run=async(e,t)=>{let n=this.hassObject;try{return await n?.callService(K,e,{device_id:this.config?.device_id,...t},void 0,!1),null}catch(r){return this.reason(r.translation_key)}};this.editMeasurement=e=>{this.editedMeasurement=e?.id??null,this.measurementDialog.open(e)};this.download=async(e,t)=>{try{let n=`/api/schlummer/export/${this.config?.device_id}?first=${e}&last=${t}`,r=await this.hassObject?.connection.sendMessagePromise({type:"auth/sign_path",path:n,expires:30});if(!r)return!1;let o=document.createElement("a");return o.href=r.path,o.download="",document.body.append(o),o.click(),o.remove(),!0}catch{return!1}};this.sendFile=async(e,t)=>{try{let n=`/api/schlummer/import/${this.config?.device_id}${t?"?preview=1":""}`,r=await this.hassObject?.fetchWithAuth(n,{method:"POST",body:e});return r?r.ok?await r.json():this.reason((await r.json()).key):this.reason(null)}catch{return this.reason(null)}}}static getStubConfig(e){let[t]=Kt(e);return t?{device_id:t}:{}}static getConfigForm(){let e=ne(document.querySelector("home-assistant")?.hass?.language??navigator.language),t={device_id:"configChild",name:"configName",...Me};return{schema:[{name:"device_id",required:!0,selector:{device:{filter:{integration:K}}}},{name:"name",selector:{text:{}}},{name:"",type:"expandable",flatten:!0,title:e("configSections"),schema:Object.keys(Me).map(n=>({name:n,default:!0,selector:{boolean:{}}}))}],computeLabel:n=>{let r=t[n.name];return r&&e(r)}}}setConfig(e){if(e.device_id!==void 0&&typeof e.device_id!="string")throw new Error("device_id must be the ID of a Schlummer device");for(let n of Object.keys(Me))if(e[n]!==void 0&&typeof e[n]!="boolean")throw new Error(`${n} must be true or false`);let t=e.device_id!==this.config?.device_id;this.config=e,t&&(this.view=void 0,this.curves=null,this.chosenCaregiver=void 0,this.openDay=null,this.error=null,this.subscribe())}getCardSize(){return 4+(this.shows("show_history")?5:0)+(this.shows("show_growth")?7:0)}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}set hass(e){let t=this.hassObject;this.hassObject=e,this.dark=e.themes.darkMode,(e.locale!==t?.locale||e.config.time_zone!==t.config.time_zone)&&(this.clock=new ce(e),this.requestUpdate()),e.language!==t?.language&&(this.t=ne(e.language),e.loadBackendTranslation("exceptions",K),this.requestUpdate()),e.connection!==t?.connection&&(t?.connection.removeEventListener("ready",this.subscribe),this.isConnected&&e.connection.addEventListener("ready",this.subscribe),this.subscribe())}connectedCallback(){super.connectedCallback(),this.hassObject?.connection.addEventListener("ready",this.subscribe),this.timer=window.setInterval(this.tick,jt),document.addEventListener("visibilitychange",this.tick),this.tick(),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.hassObject?.connection.removeEventListener("ready",this.subscribe),window.clearInterval(this.timer),document.removeEventListener("visibilitychange",this.tick),this.stopSubscription()}stopSubscription(){this.subscription+=1,window.clearTimeout(this.retryTimer),this.unsubscribe?.().catch(()=>{}),this.unsubscribe=void 0}receive(e){e.available?(this.clockOffset=Date.parse(e.now)-Date.now(),this.now=Date.parse(e.now),e.current&&(this.chosenCaregiver=void 0),this.loadCurves(e)):this.curvesDay=null,this.view=e}async loadCurves(e){e.percentiles||(this.curves=null);let{subscription:t}=this,n=re(e);if(!(!(e.percentiles&&e.measurements.length>0&&this.shows("show_growth"))||this.curvesDay===n)){this.curvesDay=n;try{let o=await this.hassObject?.connection.sendMessagePromise({type:"schlummer/growth_curves",device_id:this.config?.device_id});t===this.subscription&&(this.curves=o??null)}catch{t===this.subscription&&(this.curvesDay=null)}}}async tap(e,t={}){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1)}startSleep(){let e=this.chosenCaregiver;this.tap("start_sleep",e===void 0?{}:{caregiver:e})}setDuration(e,t,n){this.tap("update_sleep",{sleep_id:e.id,revision:e.revision,interruptions:e.interruptions.map(r=>({id:r.id,at:r.at,duration:r.id===t?n:r.duration/60}))})}chooseCaregiver(e,t){if(!e.current){this.chosenCaregiver=t;return}this.tap("update_sleep",{sleep_id:e.current.id,revision:e.current.revision,caregiver:t})}openDialog(e){this.editedId=e?.id??null;let t=this.view?.available?this.view.preselected_caregiver:null;this.dialog.open(e,this.now,t)}shows(e){return this.config?.[e]!==!1}render(){let{t:e,view:t,clock:n}=this;return this.config?.device_id?!t||!n?this.renderMessage(e("loading")):t.available?d`
      <ha-card>
        ${t.version==="1.5.0"?p:this.renderOutdated()}
        ${this.renderState(t,n)}
        ${this.shows("show_actions")?this.renderActions(t,n):p}
        ${this.error?d`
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
              `:p}
        ${this.shows("show_caregiver")?this.renderCaregivers(t):p}
        ${this.shows("show_sound")&&t.sound?this.renderSound(t.sound):p}
        ${this.shows("show_suggestion")&&t.suggestion?this.renderSuggestion(t.suggestion,n):p}
        ${this.shows("show_suggestion")&&t.wake_up?this.renderWakeUp(t.wake_up,n):p}
        ${this.shows("show_today")?this.renderToday(t):p}
        ${this.shows("show_history")?this.renderHistory(t,n):p}
        ${this.shows("show_growth")?d`
                <schlummer-growth
                  .t=${e}
                  .clock=${n}
                  .view=${t}
                  .today=${re(t)}
                  .curves=${this.curves}
                  .edit=${this.editMeasurement}
                  .dark=${this.dark}
                ></schlummer-growth>
              `:p}
        ${this.shows("show_export")?d`
                <div class="files">
                  <button class="quiet" @click=${()=>this.exportDialog.open(re(t))}>
                    <ha-icon icon="mdi:download" aria-hidden="true"></ha-icon>${e("export")}
                  </button>
                  <button class="quiet" @click=${()=>this.importDialog.open()}>
                    <ha-icon icon="mdi:upload" aria-hidden="true"></ha-icon>${e("import")}
                  </button>
                </div>
              `:p}
      </ha-card>
      <schlummer-sleep-dialog
        .t=${e}
        .clock=${n}
        .run=${this.run}
        .caregivers=${t.caregivers}
        .interruptionMinutes=${t.interruption_minutes}
        .latest=${t.sleeps.find(r=>r.id===this.editedId)}
        .dark=${this.dark}
      ></schlummer-sleep-dialog>
      <schlummer-measurement-dialog
        .t=${e}
        .run=${this.run}
        .birthDate=${t.birth_date}
        .today=${re(t)}
        .latest=${t.measurements.find(r=>r.id===this.editedMeasurement)}
        .dark=${this.dark}
      ></schlummer-measurement-dialog>
      <schlummer-export-dialog
        .t=${e}
        .download=${this.download}
        .dark=${this.dark}
      ></schlummer-export-dialog>
      <schlummer-import-dialog
        .t=${e}
        .send=${this.sendFile}
        .reason=${this.reason}
        .child=${this.config.name||t.name}
        .dark=${this.dark}
      ></schlummer-import-dialog>
    `:this.renderMessage(e("unavailable")):this.renderMessage(e("selectChild"))}renderMessage(e){return d`<ha-card><p class="secondary" role="status">${e}</p></ha-card>`}renderOutdated(){return d`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${()=>window.location.reload()}>${this.t("reload")}</button>
      </div>
    `}renderAge(e,t){let n=tt(e.birth_date,re(e));if(!n)return p;let{years:r,months:o,weeks:a,days:l}=n,c=[o>0?t.count(o,"month"):"",a>0?t.count(a,"week"):"",l<7?t.count(l,"day"):""].filter(Boolean);return d`
      <p class="secondary age">
        ${r>=1?`${t.count(r,"year")} \xB7 `:""}${c.join(", ")}
      </p>
    `}renderState(e,t){let{t:n,now:r}=this,{current:o,since:a}=e,l=o?.interruptions.length??0;return d`
      <header>
        <h2>${this.config?.name||e.name}</h2>
        ${this.shows("show_age")?this.renderAge(e,t):p}
        <div class="state">
          <ha-icon
            icon=${o?"mdi:sleep":"mdi:white-balance-sunny"}
            aria-hidden="true"
          ></ha-icon>
          <span class="name" role="status">${n(o?"asleep":"awake")}</span>
          ${a?d`<span class="time">${O((r-Date.parse(a))/1e3)}</span>`:p}
        </div>
        <p class="secondary">
          ${a?n("since",{time:t.time(a)}):n("noData")}
          ${o&&l>0?d`
                  · ${n("net",{duration:O(Ee(o,r))})} ·
                  ${l===1?n("interruptionCountOne"):n("interruptionCount",{count:l})}
                `:p}
        </p>
      </header>
    `}renderActions(e,t){let{t:n}=this,{current:r}=e;if(!r)return d`
        <button class="big primary" @click=${this.startSleep}>
          <ha-icon icon="mdi:sleep" aria-hidden="true"></ha-icon>${n("sleepStarted")}
        </button>
      `;let o=r.interruptions.at(-1);return d`
      <div class="pair">
        <button class="big" @click=${()=>this.tap("add_interruption")}>
          <ha-icon icon="mdi:bell-sleep-outline" aria-hidden="true"></ha-icon>${n("interruption")}
        </button>
        <button class="big primary" @click=${()=>this.tap("end_sleep")}>
          <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>${n("sleepEnded")}
        </button>
      </div>
      ${o?this.renderLastInterruption(r,o.id,t):p}
    `}renderLastInterruption(e,t,n){let{t:r}=this,o=e.interruptions.find(h=>h.id===t);if(!o)return p;let a=o.duration/60,l=[...new Set([...Vt,a])].sort((h,m)=>h-m),c=r("lastInterruption",{time:n.time(o.at)});return d`
      <section class="last" aria-label=${c}>
        <div class="row">
          <h3>${c}</h3>
          <button
            class="quiet"
            @click=${()=>this.tap("undo_interruption",{interruption_id:t})}
          >
            <ha-icon icon="mdi:undo" aria-hidden="true"></ha-icon>${r("undo")}
          </button>
        </div>
        <p class="secondary" aria-hidden="true">${r("duration")}</p>
        <div class="chips minutes">
          ${l.map(h=>d`
              <button
                aria-pressed=${h===a}
                aria-label=${r("minutesLong",{count:h})}
                @click=${()=>{h!==a&&this.setDuration(e,t,h)}}
              >
                ${(Math.round(h*10)/10).toLocaleString(this.hass?.locale.language)}
              </button>
            `)}
        </div>
      </section>
    `}renderCaregivers(e){let{t}=this;if(e.caregivers.length===0)return p;let{current:n}=e,r=n?n.caregiver_id:this.chosenCaregiver===void 0?e.preselected_caregiver:this.chosenCaregiver;return d`
      <section aria-labelledby="caregiver">
        <h3 id="caregiver">${t("caregiver")}</h3>
        <div class="chips">
          ${e.caregivers.map(({id:o,label:a})=>d`
              <button
                aria-pressed=${o===r}
                @click=${()=>this.chooseCaregiver(e,o===r?null:o)}
              >
                ${a}
              </button>
            `)}
        </div>
      </section>
    `}renderSound(e){let{t}=this,n=d`<h3 id="sound">${t("sound")}</h3>`,r=e.error&&!this.error?d`<p class="secondary" role="status">${this.reason(e.error)}</p>`:p;if(!e.ends_at){let l=O(e.minutes*60);return d`
        <section aria-labelledby="sound">
          ${n}
          <button @click=${()=>this.tap("start_sound")}>
            <ha-icon icon="mdi:music-note" aria-hidden="true"></ha-icon>
            ${t("startSound",{duration:l})}
          </button>
          ${r}
        </section>
      `}let o=(Date.parse(e.ends_at)-this.now)/1e3,a=O(o+60-1);return d`
      <section aria-labelledby="sound">
        <div class="row">
          <div>
            ${n}
            <p>${o>0?t("soundRemaining",{duration:a}):t("soundStopping")}</p>
          </div>
          <button class="stop" @click=${()=>this.tap("stop_sound")}>
            <ha-icon icon="mdi:stop" aria-hidden="true"></ha-icon>${t("stopSound")}
          </button>
        </div>
        ${r}
        <div class="chips" role="group" aria-label=${t("timer")}>
          ${Wt.map(l=>d`
              <button
                aria-label=${`${t("timer")}: ${t("minutesLong",{count:l})}`}
                @click=${()=>this.tap("start_sound",{duration:l})}
              >
                ${t("minutes",{count:l})}
              </button>
            `)}
        </div>
      </section>
    `}renderSuggestion(e,t){let{t:n,now:r}=this,o=(Date.parse(e.suggested)-r)/1e3,a=o>=60?n("in",{duration:O(o)}):o>-60?n("now"):n("overdue",{duration:O(-o)});return d`
      <section aria-labelledby="next">
        <h3 id="next">${n("nextSleep")}</h3>
        <p class="next">
          <strong>${n(e.type)} ${a}</strong>
          <span class="secondary">${n("around",{time:t.time(e.suggested)})}</span>
        </p>
        <p class="secondary">
          ${n("between",{from:t.time(e.earliest),to:t.time(e.latest)})}
          ${e.bedtime&&e.type==="nap"?d`· ${n("bedtime",{time:t.time(e.bedtime)})}`:p}
        </p>
        <p class="secondary small">${n(`basis_${e.basis}`)}</p>
      </section>
    `}renderWakeUp(e,t){let{t:n}=this,r=Date.parse(e.expected),o=(r-this.now)/1e3,a=Math.abs(r-Date.parse(e.original))>=Bt;return d`
      <section aria-labelledby="wake">
        <h3 id="wake">${n("wakeUp")}</h3>
        <p class="next">
          <strong>
            ${o>=60?n("in",{duration:O(o)}):n("anyTime")}
          </strong>
          <span class="secondary">${n("around",{time:t.time(e.expected)})}</span>
        </p>
        ${a?d`<p class="secondary">
                ${n("originally",{time:t.time(e.original)})}
              </p>`:p}
        <p class="secondary">
          ${n("between",{from:t.time(e.earliest),to:t.time(e.latest)})}
        </p>
        <p class="secondary small">${n("basis_habits")}</p>
      </section>
    `}renderToday(e){let{t}=this,n=e.days.at(-1);if(!n)return p;let r=e.sleeps.filter(a=>a.day===n.day).reduce((a,l)=>a+l.interruptions.length,0),o=[["timeAwake",n.awake===null?"\u2013":F(n.awake)],["naps",String(n.naps),n.naps?F(n.nap_sleep):void 0],["nightSleep",n.night?F(n.night.net_sleep):"\u2013"],["interruptions",String(r)]];return d`
      <section aria-labelledby="today">
        <h3 id="today">${t("today")}</h3>
        <dl>
          ${o.map(([a,l,c])=>d`
              <div>
                <dt>${t(a)}</dt>
                <dd>${l}${c?d` <small>${c}</small>`:p}</dd>
              </div>
            `)}
        </dl>
      </section>
    `}renderHistory(e,t){let{t:n}=this;return d`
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
          ${[0,6,12,18,24].map(r=>d`<span>${r}</span>`)}
        </div>
        <ul>
          ${[...e.days].reverse().map(r=>this.renderDay(e,r,t))}
        </ul>
      </section>
    `}renderDay(e,t,n){let{t:r,now:o}=this,a=this.openDay===t.day,l=rt(e.sleeps,t.day,n,o),c=(t.night?.net_sleep??0)+t.nap_sleep,h=c>0?r(t.naps===1?"daySummaryOne":"daySummary",{night:t.night?F(t.night.net_sleep):"\u2013",count:t.naps,naps:t.naps?F(t.nap_sleep):""}).trim():r("noSleep");return d`
      <li>
        <button
          class="day quiet"
          aria-expanded=${a}
          aria-label=${`${n.longDay(t.day)}: ${h}`}
          @click=${()=>{this.openDay=a?null:t.day}}
        >
          <span>${n.day(t.day)}</span>
          ${this.renderTimeline(l,n)}
          <span class="total">${c>0?F(c):"\u2013"}</span>
        </button>
        ${a?d`
                <div class="details">
                  <p class="secondary">${h}</p>
                  <ul>
                    ${l.map(({phase:m})=>this.renderPhase(m,n))}
                  </ul>
                </div>
              `:p}
      </li>
    `}renderTimeline(e,t){let n=o=>`${(o*100).toFixed(2)}%`,r=({from:o,to:a})=>{let l=Math.max(a-o,zt);return{x:n(Math.min(o,1-l)),width:n(l)}};return d`
      <svg class="timeline" aria-hidden="true">
        ${[.25,.5,.75].map(o=>T`<line x1=${n(o)} x2=${n(o)} y1="0" y2="100%" />`)}
        ${e.map(o=>{let{x:a,width:l}=r(o);return T`
            <g>
              <title>${this.describe(o.phase,t)}</title>
              <rect class=${o.type} x=${a} y="3" height="14" rx="3" width=${l} />
              ${o.interruptions.map(c=>T`
                  <rect class="gap" x=${n(c.from)} y="3" height="14"
                    width=${n(c.to-c.from)} />`)}
            </g>`})}
      </svg>
    `}describe(e,t){let n=e.end?t.time(e.end):this.t("ongoing");return`${this.t(e.type)} ${t.time(e.start)} \u2013 ${n}`}renderPhase(e,t){let{t:n}=this,r=e.interruptions.length,o=[n("net",{duration:O(Ee(e,this.now))}),r===0?null:r===1?n("interruptionCountOne"):n("interruptionCount",{count:r}),e.location&&n(e.location),e.caregiver_label].filter(Boolean),a=this.describe(e,t);return d`
      <li class="phase">
        <i class=${e.type} aria-hidden="true"></i>
        <div>
          <strong>${a}</strong>
          <p class="secondary">${o.join(" \xB7 ")}</p>
          ${e.note?d`<p class="note">${e.note}</p>`:p}
        </div>
        <button
          class="quiet"
          aria-label=${`${n("edit")}: ${a}`}
          @click=${()=>this.openDialog(e)}
        >
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}static{this.styles=[E,_`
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
      /* Two rows for 1 to 10 */
      .minutes {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
      }
      .minutes button {
        padding: 8px 0;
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
      .files {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0 8px;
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
    `]}};u([g()],y.prototype,"config",2),u([g()],y.prototype,"view",2),u([g()],y.prototype,"error",2),u([g()],y.prototype,"chosenCaregiver",2),u([g()],y.prototype,"openDay",2),u([g()],y.prototype,"editedId",2),u([g()],y.prototype,"editedMeasurement",2),u([g()],y.prototype,"curves",2),u([g()],y.prototype,"now",2),u([f({type:Boolean,reflect:!0})],y.prototype,"dark",2),u([C("schlummer-sleep-dialog")],y.prototype,"dialog",2),u([C("schlummer-measurement-dialog")],y.prototype,"measurementDialog",2),u([C("schlummer-export-dialog")],y.prototype,"exportDialog",2),u([C("schlummer-import-dialog")],y.prototype,"importDialog",2);customElements.define(De,y);var Gt=ne(navigator.language),lt=window;lt.customCards??=[];lt.customCards.push({type:De,name:"Schlummer",description:Gt("cardDescription"),preview:!0,documentationURL:Ft,getEntitySuggestion:(s,i)=>{let e=s.entities[i];return e?.platform!==K||!e.device_id?null:{config:{type:`custom:${De}`,device_id:e.device_id}}}});export{y as SchlummerCard};
