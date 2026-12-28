/*! Schlummer card. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
var st=Object.defineProperty;var ot=Object.getOwnPropertyDescriptor;var h=(s,i,e,t)=>{for(var n=t>1?void 0:t?ot(i,e):i,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=(t?o(i,e,n):o(n))||n);return t&&n&&st(i,e,n),n};/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ie=globalThis,ne=ie.ShadowRoot&&(ie.ShadyCSS===void 0||ie.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,he=Symbol(),Oe=new WeakMap,G=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==he)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(ne&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=Oe.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Oe.set(e,i))}return i}toString(){return this.cssText}},Ne=s=>new G(typeof s=="string"?s:s+"",void 0,he),k=(s,...i)=>{let e=s.length===1?s[0]:i.reduce((t,n,r)=>t+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new G(e,s,he)},Le=(s,i)=>{if(ne)s.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),n=ie.litNonce;n!==void 0&&t.setAttribute("nonce",n),t.textContent=e.cssText,s.appendChild(t)}},pe=ne?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return Ne(e)})(s):s;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:at,defineProperty:lt,getOwnPropertyDescriptor:dt,getOwnPropertyNames:ct,getOwnPropertySymbols:ut,getPrototypeOf:ht}=Object,re=globalThis,Ie=re.trustedTypes,pt=Ie?Ie.emptyScript:"",mt=re.reactiveElementPolyfillSupport,W=(s,i)=>s,Q={toAttribute(s,i){switch(i){case Boolean:s=s?pt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let e=s;switch(i){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},se=(s,i)=>!at(s,i),Re={attribute:!0,type:String,converter:Q,reflect:!1,useDefault:!1,hasChanged:se};Symbol.metadata??=Symbol("metadata"),re.litPropertyMetadata??=new WeakMap;var D=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Re){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),n=this.getPropertyDescriptor(i,t,e);n!==void 0&&lt(this.prototype,i,n)}}static getPropertyDescriptor(i,e,t){let{get:n,set:r}=dt(this.prototype,i)??{get(){return this[e]},set(o){this[e]=o}};return{get:n,set(o){let a=n?.call(this);r?.call(this,o),this.requestUpdate(i,a,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Re}static _$Ei(){if(this.hasOwnProperty(W("elementProperties")))return;let i=ht(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(W("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(W("properties"))){let e=this.properties,t=[...ct(e),...ut(e)];for(let n of t)this.createProperty(n,e[n])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,n]of e)this.elementProperties.set(t,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let n of t)e.unshift(pe(n))}else i!==void 0&&e.push(pe(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Le(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),n=this.constructor._$Eu(i,t);if(n!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:Q).toAttribute(e,t.type);this._$Em=i,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(i,e){let t=this.constructor,n=t._$Eh.get(i);if(n!==void 0&&this._$Em!==n){let r=t.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Q;this._$Em=n;let a=o.fromAttribute(e,r.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(i,e,t,n=!1,r){if(i!==void 0){let o=this.constructor;if(n===!1&&(r=this[i]),t??=o.getPropertyOptions(i),!((t.hasChanged??se)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:n,wrapped:r},o){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??e??this[i]),r!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),n===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[n,r]of t){let{wrapped:o}=r,a=this[n];o!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,r,a)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};D.elementStyles=[],D.shadowRootOptions={mode:"open"},D[W("elementProperties")]=new Map,D[W("finalized")]=new Map,mt?.({ReactiveElement:D}),(re.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var $e=globalThis,Ue=s=>s,oe=$e.trustedTypes,He=oe?oe.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ke="$lit$",M=`lit$${Math.random().toFixed(9).slice(2)}$`,Ve="?"+M,gt=`<${Ve}>`,I=document,J=()=>I.createComment(""),Y=s=>s===null||typeof s!="object"&&typeof s!="function",we=Array.isArray,ft=s=>we(s)||typeof s?.[Symbol.iterator]=="function",me=`[ 	
\f\r]`,Z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ze=/-->/g,je=/>/g,N=RegExp(`>|${me}(?:([^\\s"'>=/]+)(${me}*=${me}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),qe=/'/g,Fe=/"/g,Ge=/^(?:script|style|textarea|title)$/i,xe=s=>(i,...e)=>({_$litType$:s,strings:i,values:e}),d=xe(1),C=xe(2),Qt=xe(3),R=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Be=new WeakMap,L=I.createTreeWalker(I,129);function We(s,i){if(!we(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return He!==void 0?He.createHTML(i):i}var vt=(s,i)=>{let e=s.length-1,t=[],n,r=i===2?"<svg>":i===3?"<math>":"",o=Z;for(let a=0;a<e;a++){let l=s[a],c,u,m=-1,v=0;for(;v<l.length&&(o.lastIndex=v,u=o.exec(l),u!==null);)v=o.lastIndex,o===Z?u[1]==="!--"?o=ze:u[1]!==void 0?o=je:u[2]!==void 0?(Ge.test(u[2])&&(n=RegExp("</"+u[2],"g")),o=N):u[3]!==void 0&&(o=N):o===N?u[0]===">"?(o=n??Z,m=-1):u[1]===void 0?m=-2:(m=o.lastIndex-u[2].length,c=u[1],o=u[3]===void 0?N:u[3]==='"'?Fe:qe):o===Fe||o===qe?o=N:o===ze||o===je?o=Z:(o=N,n=void 0);let w=o===N&&s[a+1].startsWith("/>")?" ":"";r+=o===Z?l+gt:m>=0?(t.push(c),l.slice(0,m)+Ke+l.slice(m)+M+w):l+M+(m===-2?a:w)}return[We(s,r+(s[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},X=class s{constructor({strings:i,_$litType$:e},t){let n;this.parts=[];let r=0,o=0,a=i.length-1,l=this.parts,[c,u]=vt(i,e);if(this.el=s.createElement(c,t),L.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(n=L.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(let m of n.getAttributeNames())if(m.endsWith(Ke)){let v=u[o++],w=n.getAttribute(m).split(M),A=/([.?@])?(.*)/.exec(v);l.push({type:1,index:r,name:A[2],strings:w,ctor:A[1]==="."?fe:A[1]==="?"?ve:A[1]==="@"?ye:q}),n.removeAttribute(m)}else m.startsWith(M)&&(l.push({type:6,index:r}),n.removeAttribute(m));if(Ge.test(n.tagName)){let m=n.textContent.split(M),v=m.length-1;if(v>0){n.textContent=oe?oe.emptyScript:"";for(let w=0;w<v;w++)n.append(m[w],J()),L.nextNode(),l.push({type:2,index:++r});n.append(m[v],J())}}}else if(n.nodeType===8)if(n.data===Ve)l.push({type:2,index:r});else{let m=-1;for(;(m=n.data.indexOf(M,m+1))!==-1;)l.push({type:7,index:r}),m+=M.length-1}r++}}static createElement(i,e){let t=I.createElement("template");return t.innerHTML=i,t}};function j(s,i,e=s,t){if(i===R)return i;let n=t!==void 0?e._$Co?.[t]:e._$Cl,r=Y(i)?void 0:i._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=n:e._$Cl=n),n!==void 0&&(i=j(s,n._$AS(s,i.values),n,t)),i}var ge=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,n=(i?.creationScope??I).importNode(e,!0);L.currentNode=n;let r=L.nextNode(),o=0,a=0,l=t[0];for(;l!==void 0;){if(o===l.index){let c;l.type===2?c=new ee(r,r.nextSibling,this,i):l.type===1?c=new l.ctor(r,l.name,l.strings,this,i):l.type===6&&(c=new be(r,this,i)),this._$AV.push(c),l=t[++a]}o!==l?.index&&(r=L.nextNode(),o++)}return L.currentNode=I,n}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},ee=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=j(this,i,e),Y(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==R&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):ft(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&Y(this._$AH)?this._$AA.nextSibling.data=i:this.T(I.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,n=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=X.createElement(We(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===n)this._$AH.p(e);else{let r=new ge(n,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(i){let e=Be.get(i.strings);return e===void 0&&Be.set(i.strings,e=new X(i)),e}k(i){we(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,n=0;for(let r of i)n===e.length?e.push(t=new s(this.O(J()),this.O(J()),this,this.options)):t=e[n],t._$AI(r),n++;n<e.length&&(this._$AR(t&&t._$AB.nextSibling,n),e.length=n)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=Ue(i).nextSibling;Ue(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,n,r){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=n,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,n){let r=this.strings,o=!1;if(r===void 0)i=j(this,i,e,0),o=!Y(i)||i!==this._$AH&&i!==R,o&&(this._$AH=i);else{let a=i,l,c;for(i=r[0],l=0;l<r.length-1;l++)c=j(this,a[t+l],e,l),c===R&&(c=this._$AH[l]),o||=!Y(c)||c!==this._$AH[l],c===p?i=p:i!==p&&(i+=(c??"")+r[l+1]),this._$AH[l]=c}o&&!n&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},fe=class extends q{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},ve=class extends q{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},ye=class extends q{constructor(i,e,t,n,r){super(i,e,t,n,r),this.type=5}_$AI(i,e=this){if((i=j(this,i,e,0)??p)===R)return;let t=this._$AH,n=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,r=i!==p&&(t===p||n);n&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},be=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){j(this,i)}};var yt=$e.litHtmlPolyfillSupport;yt?.(X,ee),($e.litHtmlVersions??=[]).push("3.3.3");var Qe=(s,i,e)=>{let t=e?.renderBefore??i,n=t._$litPart$;if(n===void 0){let r=e?.renderBefore??null;t._$litPart$=n=new ee(i.insertBefore(J(),r),r,void 0,e??{})}return n._$AI(s),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var _e=globalThis,x=class extends D{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Qe(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};x._$litElement$=!0,x.finalized=!0,_e.litElementHydrateSupport?.({LitElement:x});var bt=_e.litElementPolyfillSupport;bt?.({LitElement:x});(_e.litElementVersions??=[]).push("4.2.2");/**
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
 */var $t={attribute:!0,type:String,converter:Q,reflect:!1,hasChanged:se},wt=(s=$t,i,e)=>{let{kind:t,metadata:n}=e,r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),t==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(e.name,s),t==="accessor"){let{name:o}=e;return{set(a){let l=i.get.call(this);i.set.call(this,a),this.requestUpdate(o,l,s,!0,a)},init(a){return a!==void 0&&this.C(o,void 0,s,a),a}}}if(t==="setter"){let{name:o}=e;return function(a){let l=this[o];i.call(this,a),this.requestUpdate(o,l,s,!0,a)}}throw Error("Unsupported decorator location: "+t)};function f(s){return(i,e)=>typeof e=="object"?wt(s,i,e):((t,n,r)=>{let o=n.hasOwnProperty(r);return n.constructor.createProperty(r,t),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,i,e)}/**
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
 */var U=(s,i,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof i!="object"&&Object.defineProperty(s,i,e),e);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function P(s,i){return(e,t,n)=>{let r=o=>o.renderRoot?.querySelector(s)??null;if(i){let{get:o,set:a}=typeof t=="object"?e:n??(()=>{let l=Symbol();return{get(){return this[l]},set(c){this[l]=c}}})();return U(e,t,{get(){let l=o.call(this);return l===void 0&&(l=r(this),(l!==null||this.hasUpdated)&&a.call(this,l)),l}})}return U(e,t,{get(){return r(this)}})}}/**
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
 */var b=class extends x{constructor(){super(...arguments);this.dark=!1;this.entry=null;this.isOpen=!1;this.error=null;this.confirmDelete=!1;this.busy=!1}async show(e){this.setEntry(e),this.isOpen=!0,await this.updateComplete,this.dialog.showModal()}setEntry(e){this.entry=e,this.error=null,this.confirmDelete=!1,e&&this.load(e)}close(){this.dialog.close()}closed(){this.isOpen=!1,this.entry=null}submit(e){e.preventDefault(),this.busy||this.save()}async send(e,t){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1,this.error===null&&this.close())}render(){let{entry:e}=this;return d`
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
    `}};h([f({attribute:!1})],b.prototype,"t",2),h([f({attribute:!1})],b.prototype,"run",2),h([f({attribute:!1})],b.prototype,"latest",2),h([f({type:Boolean,reflect:!0})],b.prototype,"dark",2),h([g()],b.prototype,"entry",2),h([g()],b.prototype,"isOpen",2),h([g()],b.prototype,"error",2),h([g()],b.prototype,"confirmDelete",2),h([g()],b.prototype,"busy",2),h([P("dialog")],b.prototype,"dialog",2);function _(s){return s.target.value}var F=k`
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
`;var E=k`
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
`;function O(s){let i=Math.max(0,Math.floor(s/60)),e=Math.floor(i/60),t=i%60;return e===0?`${t}\xA0min`:t===0?`${e}\xA0h`:`${e}\xA0h ${String(t).padStart(2,"0")}\xA0min`}function H(s){let i=Math.max(0,Math.floor(s/60));return`${Math.floor(i/60)}:${String(i%60).padStart(2,"0")}\xA0h`}var ae=class{constructor(i){let e=i.config.time_zone,{language:t,time_format:n}=i.locale;this.parts=new Intl.DateTimeFormat("en-GB",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),this.timeFormat=new Intl.DateTimeFormat(n==="system"?void 0:t,{timeZone:e,hour:"numeric",minute:"2-digit",...n==="12"?{hourCycle:"h12"}:{},...n==="24"?{hourCycle:"h23"}:{}}),this.dayFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",weekday:"short",day:"numeric"}),this.dateFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",dateStyle:"medium"}),this.language=t,this.longDayFormat=new Intl.DateTimeFormat(t,{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"})}time(i){return this.timeFormat.format(new Date(i))}day(i){let e=this.dayFormat.formatToParts(new Date(`${i}T00:00:00Z`));return["weekday","day"].map(t=>e.find(n=>n.type===t)?.value.replace(/\.$/,"")).join("\xA0")}longDay(i){return this.longDayFormat.format(new Date(`${i}T00:00:00Z`))}date(i){return this.dateFormat.format(new Date(`${i}T00:00:00Z`))}number(i,e){return i.toLocaleString(this.language,{maximumFractionDigits:e})}local(i){let e={};for(let t of this.parts.formatToParts(new Date(i)))e[t.type]=t.value;return`${e.year}-${e.month}-${e.day}T${e.hour}:${e.minute}`}localDay(i){return this.local(i).slice(0,10)}};function xt(s){return Number(s.slice(11,13))*60+Number(s.slice(14,16))}function le(s,i){let e=new Date(`${s}T00:00:00Z`);return e.setUTCDate(e.getUTCDate()+i),e.toISOString().slice(0,10)}function Se(s){return xt(s)/1440}var _t=90,T=class extends x{constructor(){super(...arguments);this.dark=!1;this.first="";this.last="";this.error=null}open(e){this.first=le(e,1-_t),this.last=e,this.error=null,this.dialog.showModal()}async submit(e){if(e.preventDefault(),!this.first||!this.last||this.last<this.first){this.error=this.t("invalidPeriod");return}this.error=null,await this.download(this.first,this.last)?this.dialog.close():this.error=this.t("failed")}render(){let{t:e}=this;return d`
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
              @change=${t=>{this.first=_(t)}}
            />
          </label>
          <label>
            ${e("lastDay")}
            <input
              type="date"
              name="last"
              .value=${this.last}
              @change=${t=>{this.last=_(t)}}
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
    `}static{this.styles=[E,F]}};h([f({attribute:!1})],T.prototype,"t",2),h([f({attribute:!1})],T.prototype,"download",2),h([f({type:Boolean,reflect:!0})],T.prototype,"dark",2),h([g()],T.prototype,"first",2),h([g()],T.prototype,"last",2),h([g()],T.prototype,"error",2),h([P("dialog")],T.prototype,"dialog",2);customElements.define("schlummer-export-dialog",T);function ke(s,i){return s.flatMap(e=>{let t=e[i];return t===null?[]:[{measurement:e,value:t,percentile:e[`${i}_percentile`]}]})}function Ze(s,i,e,t){let n=i>s?(t-e)/(i-s):0;return r=>e+(r-s)*n}function St(s,i){let e=(i-s)/6,t=10**Math.floor(Math.log10(e)),n=t*([1,2,5,10].find(a=>a*t>=e)??10),r=Math.ceil(s/n),o=Math.floor(i/n)-r+1;return Array.from({length:o},(a,l)=>Number(((r+l)*n).toFixed(6)))}function kt(s,i){let[e=0,t=1,n=1]=s.split("-").map(Number),r=new Date(Date.UTC(e,t+i,0)).getUTCDate();return new Date(Date.UTC(e,t-1+i,Math.min(n,r))).toISOString().slice(0,10)}function Ct(s,i){let e=(Date.parse(i)-Date.parse(s))/864e5/30.4375,t=[1,2,3,6,12,24,36].find(r=>e/r<=6)??60,n=[];for(let r=0;;r+=t){let o=kt(s,r);if(o>i)return n;n.push({months:r,day:o})}}var At=11;function Et(s){let i=s.length-1,e=i/2,t=s.map((o,a)=>a).sort((o,a)=>n(o)-n(a));function n(o){return o===e?0:o===0||o===i?1:2}let r=[];for(let o of t){let a=s[o]?.y??0;r.every(l=>Math.abs((s[l]?.y??0)-a)>=At)&&r.push(o)}return s.map((o,a)=>({...o,hasLabel:r.includes(a)}))}var Je=s=>s.map(({x:i,y:e},t)=>`${t===0?"M":"L"}${i.toFixed(1)} ${e.toFixed(1)}`).join("");function Ye(s,i,e,t,n,r){let o=i?.[e]??[],a=[...s.map(y=>y.value),...o.flatMap(y=>y.values)],l=Math.min(...a),c=Math.max(...a),u=Math.max((c-l)*.04,.2),m=l-u,v=c+u,w=Ze(Date.parse(t),Date.parse(n),r.left,r.width-r.right),A=y=>w(Date.parse(y)),ce=Ze(m,v,r.height-r.bottom,r.top),Te=s.map(y=>({...y,x:A(y.measurement.day),y:ce(y.value)}));return{points:Te,line:Je(Te),curves:Et((o.length>0?i?.percentiles??[]:[]).map((y,ue)=>{let De=o.map(Pe=>({x:A(Pe.day),y:ce(Pe.values[ue]??0)})),Me=De.at(-1);return{percentile:y,path:Je(De),x:Me?.x??0,y:Me?.y??0}})),ages:Ct(t,n).map(({months:y,day:ue})=>({months:y,x:A(ue)})),values:St(m,v).map(y=>({value:y,y:ce(y)}))}}var Tt={weight:"kg",height:"cm"},Dt={weight:2,height:1},Mt=220,Pt={left:30,right:34,top:8,bottom:22},S=class extends x{constructor(){super(...arguments);this.today="";this.curves=null;this.dark=!1;this.kind="weight";this.selected=null;this.showsList=!1;this.width=340;this.observer=new ResizeObserver(([e])=>{e&&e.contentRect.width>0&&(this.width=Math.round(e.contentRect.width))})}connectedCallback(){super.connectedCallback(),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.observer.disconnect()}render(){let{t:e,view:t}=this;return d`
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
    `}renderCourse(e){let{t,clock:n,kind:r}=this,o=ke(e,r),a=o.at(-1);if(!a)return d`<p class="secondary">${t("noMeasurements")}</p>`;let l={...Pt,width:this.width,height:Mt},c=Ye(o,this.curves,r,this.view.birth_date,this.today,l),u=o.find(m=>m.measurement.id===this.selected)??a;return d`
      <p class="shown" aria-live="off">
        <strong>${this.format(r,u.value)}</strong>
        ${u.percentile===null?p:d`<span>${this.rank(u.percentile)}</span>`}
        <span class="secondary">${n.date(u.measurement.day)}</span>
      </p>
      ${this.renderChart(c,l,u.measurement.id)}
    `}renderChart(e,t,n){let{t:r,kind:o}=this,a=t.width-t.right,l=t.height-t.bottom,c=e.points.find(u=>u.measurement.id===this.selected);return d`
      <svg
        role="img"
        aria-label=${r(o==="weight"?"weightChart":"heightChart")}
        width=${t.width}
        height=${t.height}
        @pointermove=${u=>this.select(u,e)}
        @pointerdown=${u=>this.select(u,e)}
        @pointerleave=${()=>{this.selected=null}}
      >
        ${e.values.map(({value:u,y:m})=>C`
            <line class="grid" x1=${t.left} x2=${a} y1=${m} y2=${m} />
            <text x=${t.left-6} y=${m} dy="0.35em" text-anchor="end">
              ${this.clock.number(u,1)}
            </text>`)}
        ${e.ages.map(({months:u,x:m})=>C`
            <text x=${m} y=${l+16} text-anchor="middle">${u}</text>`)}
        ${e.curves.map(({percentile:u,path:m,x:v,y:w,hasLabel:A})=>C`
            <path class=${u===50?"curve median":"curve"} d=${m} />
            ${A?C`<text x=${v+8} y=${w} dy="0.35em">P${u}</text>`:p}`)}
        ${c?C`<line class="marker" x1=${c.x} x2=${c.x} y1=${t.top} y2=${l} />`:p}
        <path class="line" d=${e.line} />
        ${e.points.map(({measurement:u,x:m,y:v})=>C`
            <circle cx=${m} cy=${v} r=${u.id===n?6:4} />`)}
      </svg>
    `}select(e,t){let n=e.currentTarget.getBoundingClientRect().left,r=e.clientX-n,o=l=>Math.abs(l.x-r),a=t.points.reduce((l,c)=>o(c)<o(l)?c:l);this.selected=a.measurement.id}format(e,t){return`${this.clock.number(t,Dt[e])}\xA0${Tt[e]}`}rank(e){let t=e<1?"< 1":e>99?"> 99":Math.round(e);return this.t("percentile",{value:t})}renderMeasurement(e){let{t,clock:n}=this,r=n.date(e.day),o=["weight","height"].flatMap(a=>{let[l]=ke([e],a);if(!l)return[];let c=l.percentile===null?"":` (${this.rank(l.percentile)})`;return[`${this.format(a,l.value)}${c}`]});return d`
      <li>
        <div>
          <strong>${r}</strong>
          <p class="secondary">${o.join(" \xB7 ")}</p>
        </div>
        <button class="quiet" aria-label=${`${t("edit")}: ${r}`} @click=${()=>this.edit(e)}>
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}static{this.styles=[E,k`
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
    `]}};h([f({attribute:!1})],S.prototype,"t",2),h([f({attribute:!1})],S.prototype,"clock",2),h([f({attribute:!1})],S.prototype,"view",2),h([f({attribute:!1})],S.prototype,"today",2),h([f({attribute:!1})],S.prototype,"curves",2),h([f({attribute:!1})],S.prototype,"edit",2),h([f({type:Boolean,reflect:!0})],S.prototype,"dark",2),h([g()],S.prototype,"kind",2),h([g()],S.prototype,"selected",2),h([g()],S.prototype,"showsList",2),h([g()],S.prototype,"width",2);customElements.define("schlummer-growth",S);var Ot={asleep:"Asleep",awake:"Awake",noData:"No sleep recorded yet",since:"since {time}",net:"{duration} net",sleepStarted:"Fell asleep",sleepEnded:"Got up",interruption:"Interruption",addInterruption:"Add interruption",interruptionCount:"{count} interruptions",interruptionCountOne:"1 interruption",lastInterruption:"Interruption at {time}",undo:"Undo",minutes:"{count} min",minutesLong:"{count} minutes",caregiver:"Caregiver",nobody:"Nobody",sound:"Sound",startSound:"Start for {duration}",stopSound:"Stop",soundRemaining:"{duration} left",soundStopping:"Stops as soon as the player can be reached",timer:"Timer",nextSleep:"Next sleep",in:"in {duration}",now:"now",overdue:"{duration} overdue",around:"around {time}",between:"Possible from {from} to {to}",bedtime:"Bedtime around {time}",guidance:"Guide values, not medical advice",today:"Today",timeAwake:"Awake",naps:"Naps",nightSleep:"Night sleep",interruptions:"Interruptions",history:"Last 7 days",add:"Add sleep",nap:"Nap",night:"Night",daySummary:"Night {night}, {count} naps {naps}",daySummaryOne:"Night {night}, 1 nap {naps}",noSleep:"No sleep recorded",edit:"Edit",editSleep:"Edit sleep",ongoing:"ongoing",type:"Type",automatic:"Automatic",start:"Start",end:"End",endHelp:"Leave empty while the child is still asleep",time:"Time",duration:"Duration in minutes",remove:"Remove",location:"Place",noLocation:"Not specified",bed:"Bed",stroller:"Stroller",car:"Car",carrier:"Carrier",other:"Other",note:"Note",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete",deleteQuestion:"Delete this sleep for good?",changedMeanwhile:"Somebody else changed this entry while you were editing it.",deletedMeanwhile:"Somebody else deleted this entry.",loadNew:"Load new values",invalidTime:"Enter a valid start.",invalidDuration:"Every interruption needs a time and a duration of 1 to 1440 minutes.",growth:"Weight and height",weight:"Weight",height:"Height",addMeasurement:"Add measurement",editMeasurement:"Edit measurement",noMeasurements:"No measurements yet",allMeasurements:"All measurements ({count})",day:"Day",percentile:"percentile {value}",weightChart:"Weight by age in months. The list below has all values.",heightChart:"Height by age in months. The list below has all values.",percentileHelp:"By age in months, with the percentiles P3, P15, P50, P85 and P97. P50 means that half of all children are at or below this value (WHO Child Growth Standards, up to 5 years).",noSex:"By age in months. For WHO percentiles, set the sex in the settings of the child.",invalidMeasurement:"Enter a day and valid numbers.",deleteMeasurementQuestion:"Delete this measurement for good?",export:"Export as CSV",exportHelp:"Sleep and measurements of a period, for a spreadsheet or the pediatrician. The file contains notes and names of caregivers.",firstDay:"First day",lastDay:"Last day",download:"Download",invalidPeriod:"The last day has to be after the first day.",failed:"That did not work. Check the connection to Home Assistant and try again.",selectChild:"Select a child in the settings of this card.",unavailable:"Schlummer is not running, or this child does not exist anymore.",loading:"Loading \u2026",outdated:"This card is outdated. Reload the page.",reload:"Reload",cardDescription:"Record a child's sleep and see when the next one is due",configChild:"Child",configName:"Name (optional)",configSections:"Sections",configActions:"Buttons",configCaregiver:"Caregiver",configSound:"Sound",configSuggestion:"Next sleep",configToday:"Today's values",configHistory:"Last 7 days",configGrowth:"Weight and height",configExport:"CSV export"},Nt={asleep:"Schl\xE4ft",awake:"Wach",noData:"Noch kein Schlaf erfasst",since:"seit {time}",net:"{duration} netto",sleepStarted:"Eingeschlafen",sleepEnded:"Aufgestanden",interruption:"Unterbrechung",addInterruption:"Unterbrechung hinzuf\xFCgen",interruptionCount:"{count} Unterbrechungen",interruptionCountOne:"1 Unterbrechung",lastInterruption:"Unterbrechung um {time}",undo:"R\xFCckg\xE4ngig",minutes:"{count} min",minutesLong:"{count} Minuten",caregiver:"Bezugsperson",nobody:"Niemand",sound:"Einschlafger\xE4usch",startSound:"F\xFCr {duration} starten",stopSound:"Stoppen",soundRemaining:"Noch {duration}",soundStopping:"Stoppt, sobald der Player erreichbar ist",timer:"Timer",nextSleep:"N\xE4chster Schlaf",in:"in {duration}",now:"jetzt",overdue:"seit {duration} f\xE4llig",around:"gegen {time}",between:"M\xF6glich von {from} bis {to}",bedtime:"Bettzeit gegen {time}",guidance:"Orientierungswerte, kein medizinischer Rat",today:"Heute",timeAwake:"Wachzeit",naps:"Nickerchen",nightSleep:"Nachtschlaf",interruptions:"Unterbrechungen",history:"Letzte 7 Tage",add:"Schlaf nachtragen",nap:"Nickerchen",night:"Nacht",daySummary:"Nacht {night}, {count} Nickerchen {naps}",daySummaryOne:"Nacht {night}, 1 Nickerchen {naps}",noSleep:"Kein Schlaf erfasst",edit:"Bearbeiten",editSleep:"Schlaf bearbeiten",ongoing:"l\xE4uft",type:"Art",automatic:"Automatisch",start:"Beginn",end:"Ende",endHelp:"Leer lassen, solange das Kind noch schl\xE4ft",time:"Uhrzeit",duration:"Dauer in Minuten",remove:"Entfernen",location:"Ort",noLocation:"Keine Angabe",bed:"Bett",stroller:"Kinderwagen",car:"Auto",carrier:"Trage",other:"Anderer Ort",note:"Notiz",save:"Speichern",cancel:"Abbrechen",close:"Schlie\xDFen",delete:"L\xF6schen",deleteQuestion:"Diesen Schlaf endg\xFCltig l\xF6schen?",changedMeanwhile:"Jemand anderes hat diesen Eintrag ge\xE4ndert, w\xE4hrend du ihn bearbeitet hast.",deletedMeanwhile:"Jemand anderes hat diesen Eintrag gel\xF6scht.",loadNew:"Neue Werte laden",invalidTime:"Gib einen g\xFCltigen Beginn ein.",invalidDuration:"Jede Unterbrechung braucht eine Uhrzeit und eine Dauer von 1 bis 1440 Minuten.",growth:"Gewicht und Gr\xF6\xDFe",weight:"Gewicht",height:"Gr\xF6\xDFe",addMeasurement:"Messwert erfassen",editMeasurement:"Messwert bearbeiten",noMeasurements:"Noch keine Messwerte",allMeasurements:"Alle Messwerte ({count})",day:"Tag",percentile:"Perzentil {value}",weightChart:"Gewicht nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",heightChart:"Gr\xF6\xDFe nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",percentileHelp:"Nach Alter in Monaten, mit den Perzentilen P3, P15, P50, P85 und P97. P50 hei\xDFt: Die H\xE4lfte aller Kinder liegt bei oder unter diesem Wert (WHO-Wachstumsstandards, bis 5 Jahre).",noSex:"Nach Alter in Monaten. F\xFCr WHO-Perzentilen gib in den Einstellungen des Kindes das Geschlecht an.",invalidMeasurement:"Gib einen Tag und g\xFCltige Zahlen ein.",deleteMeasurementQuestion:"Diesen Messwert endg\xFCltig l\xF6schen?",export:"Als CSV exportieren",exportHelp:"Schlaf und Messwerte eines Zeitraums, f\xFCr eine Tabellenkalkulation oder die Kinderarztpraxis. Die Datei enth\xE4lt Notizen und Namen von Bezugspersonen.",firstDay:"Erster Tag",lastDay:"Letzter Tag",download:"Herunterladen",invalidPeriod:"Der letzte Tag muss nach dem ersten Tag liegen.",failed:"Das hat nicht geklappt. Pr\xFCfe die Verbindung zu Home Assistant und versuche es noch einmal.",selectChild:"W\xE4hle in den Einstellungen dieser Karte ein Kind aus.",unavailable:"Schlummer l\xE4uft gerade nicht, oder dieses Kind gibt es nicht mehr.",loading:"Wird geladen \u2026",outdated:"Diese Karte ist veraltet. Lade die Seite neu.",reload:"Neu laden",cardDescription:"Schlaf eines Kindes erfassen und sehen, wann der n\xE4chste ansteht",configChild:"Kind",configName:"Name (optional)",configSections:"Bereiche",configActions:"Schaltfl\xE4chen",configCaregiver:"Bezugsperson",configSound:"Einschlafger\xE4usch",configSuggestion:"N\xE4chster Schlaf",configToday:"Tageswerte",configHistory:"Letzte 7 Tage",configGrowth:"Gewicht und Gr\xF6\xDFe",configExport:"CSV-Export"};function te(s){let i=s.toLowerCase().startsWith("de")?Nt:Ot;return(e,t={})=>i[e].replace(/\{(\w+)\}/g,(n,r)=>String(t[r]??n))}function Xe(s){return s===""?null:Number(s)}var B=class extends b{constructor(){super(...arguments);this.birthDate="";this.today="";this.draft={day:"",weight:"",height:""};this.deleteQuestion="deleteMeasurementQuestion"}async open(e){this.draft={day:this.today,weight:"",height:""},await this.show(e)}load(e){this.draft={day:e.day,weight:String(e.weight??""),height:String(e.height??"")}}set(e){this.draft={...this.draft,...e}}async save(){let{entry:e}=this,{day:t,weight:n,height:r}=this.draft,o=[...this.renderRoot.querySelectorAll("input")];if(!t||o.some(l=>l.validity.badInput)){this.error=this.t("invalidMeasurement");return}let a={day:t,weight:Xe(n),height:Xe(r)};await this.send(e?"update_measurement":"create_measurement",e?{measurement_id:e.id,revision:e.revision,...a}:a)}async deleteEntry(e){await this.send("delete_measurement",{measurement_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:n}=this;return d`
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
          @change=${r=>this.set({day:_(r)})}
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
                @input=${o=>this.set({[r]:_(o)})}
              />
            </label>
          `)}
      </div>
    `}static{this.styles=[E,F,k`
      .values {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
    `]}};h([f({attribute:!1})],B.prototype,"birthDate",2),h([f({attribute:!1})],B.prototype,"today",2),h([g()],B.prototype,"draft",2);customElements.define("schlummer-measurement-dialog",B);function Ce(s,i){let e=(s.end?Date.parse(s.end):i)-Date.parse(s.start),t=s.interruptions.reduce((n,r)=>n+r.duration,0);return Math.max(0,e/1e3-t)}function et(s,i,e,t){let n=(o,a)=>{let l=e.local(o),c=e.local(a),u=l.slice(0,10),m=c.slice(0,10);if(u>i||m<i)return null;let v=u<i?0:Se(l),w=m>i?1:Se(c);return w>v?{from:v,to:w}:null},r=[];for(let o of s){let a=n(Date.parse(o.start),o.end?Date.parse(o.end):t);if(!a)continue;let l=o.interruptions.map(c=>n(Date.parse(c.at),Date.parse(c.at)+c.duration*1e3)).filter(c=>c!==null).map(c=>({from:c.from,to:Math.min(c.to,a.to)})).filter(c=>c.to>c.from);r.push({phase:o,type:o.type,...a,interruptions:l})}return r}function tt(s,i){return{type:s.type,start:i.local(s.start),end:s.end?i.local(s.end):"",interruptions:s.interruptions.map(e=>({id:e.id,time:i.local(e.at).slice(11),minutes:String(Math.round(e.duration/60*10)/10)})),location:s.location??"",caregiver:s.caregiver_id??s.caregiver_label??"",note:s.note??""}}function it(s,i,e){let t={};return s.type!==(i?.type??"")&&s.type&&(t.type=s.type),s.start!==i?.start&&(t.start=s.start),s.end!==(i?.end??"")&&(t.end=s.end||null),s.location!==(i?.location??"")&&(t.location=s.location||null),s.note.trim()!==(i?.note??"")&&(t.note=s.note.trim()||null),s.caregiver!==(i?.caregiver??"")&&(t.caregiver=s.caregiver||null),JSON.stringify(s.interruptions)!==JSON.stringify(i?.interruptions??[])&&(t.interruptions=s.interruptions.map(n=>{let r=i?.interruptions.find(c=>c.id===n.id),o=e?.interruptions.find(c=>c.id===n.id),l=e&&s.start===i?.start&&n.time===s.start.slice(11)?e.start:Lt(s.start,n.time);return{...n.id===void 0?{}:{id:n.id},at:o&&r?.time===n.time?o.at:l,duration:o&&r?.minutes===n.minutes?o.duration/60:Number(n.minutes)}})),t}function Lt(s,i){let e=s.slice(0,10);return`${i<s.slice(11,16)?le(e,1):e}T${i}`}var nt=["bed","stroller","car","carrier","other"];var z=class extends b{constructor(){super(...arguments);this.caregivers=[];this.interruptionMinutes=5;this.original=null;this.deleteQuestion="deleteQuestion"}async open(e,t,n){this.original=null,this.draft={type:"",start:this.clock.local(t-3600*1e3),end:this.clock.local(t),interruptions:[],location:"",caregiver:n??"",note:""},await this.show(e)}load(e){this.draft=tt(e,this.clock),this.original=structuredClone(this.draft)}set(e){this.draft={...this.draft,...e}}setInterruption(e,t){this.set({interruptions:this.draft.interruptions.map((n,r)=>r===e?{...n,...t}:n)})}addInterruption(){let e=this.draft.start.slice(11,16),t=String(this.interruptionMinutes);this.set({interruptions:[...this.draft.interruptions,{time:e,minutes:t}]})}async save(){let{draft:e,original:t,entry:n}=this;if(!e.start){this.error=this.t("invalidTime");return}let r=a=>a.time!==""&&Number(a.minutes)>0&&Number(a.minutes)<=1440;if(!e.interruptions.every(r)){this.error=this.t("invalidDuration");return}let o=it(e,t,n);if(n&&Object.keys(o).length===0){this.close();return}await this.send(n?"update_sleep":"create_sleep",n?{sleep_id:n.id,revision:n.revision,...o}:o)}async deleteEntry(e){await this.send("delete_sleep",{sleep_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:n}=this;return d`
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
          @change=${r=>this.set({start:_(r)})}
        />
      </label>
      <label>
        ${t("end")}
        <input
          type="datetime-local"
          name="end"
          aria-describedby="end-help"
          .value=${n.end}
          @change=${r=>this.set({end:_(r)})}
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
        <select name="location" @change=${r=>this.set({location:_(r)})}>
          <option value="" ?selected=${n.location===""}>${t("noLocation")}</option>
          ${nt.map(r=>d`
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
          @change=${r=>this.set({caregiver:_(r)})}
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
          @input=${r=>this.set({note:_(r)})}
        ></textarea>
      </label>
    `}renderInterruption(e,t){let{t:n}=this;return d`
      <div class="interruption">
        <label>
          ${n("time")}
          <input
            type="time"
            .value=${e.time}
            @change=${r=>this.setInterruption(t,{time:_(r)})}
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
            @input=${r=>this.setInterruption(t,{minutes:_(r)})}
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
    `}selectableCaregivers(e){let t=e?.caregiver_id??e?.caregiver_label;return!e||!t||this.caregivers.some(n=>n.id===t)?this.caregivers:[...this.caregivers,{id:t,label:e.caregiver_label??t}]}static{this.styles=[E,F,k`
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
    `]}};h([f({attribute:!1})],z.prototype,"clock",2),h([f({attribute:!1})],z.prototype,"caregivers",2),h([f({attribute:!1})],z.prototype,"interruptionMinutes",2),h([g()],z.prototype,"draft",2);customElements.define("schlummer-sleep-dialog",z);var Ee="schlummer-card",V="schlummer",Rt="https://github.com/saschaspeidel/ha-schlummer",Ut=1e4,Ht=5e3,zt=[5,10,15,30,45],jt=[15,30,60,90],Ae={show_actions:"configActions",show_caregiver:"configCaregiver",show_sound:"configSound",show_suggestion:"configSuggestion",show_today:"configToday",show_history:"configHistory",show_growth:"configGrowth",show_export:"configExport"};function qt(s){let i=Object.values(s.entities).map(e=>e?.platform===V?e.device_id:void 0);return[...new Set(i.filter(e=>e!==void 0))]}function de(s){return s.days.at(-1)?.day??s.now.slice(0,10)}var $=class extends x{constructor(){super(...arguments);this.error=null;this.openDay=null;this.editedId=null;this.editedMeasurement=null;this.curves=null;this.now=Date.now();this.dark=!1;this.t=te("en");this.clockOffset=0;this.busy=!1;this.curvesDay=null;this.subscription=0;this.tick=()=>{document.hidden||(this.now=Date.now()+this.clockOffset)};this.subscribe=()=>{this.stopSubscription(),this.curvesDay=null;let e=this.config?.device_id;if(!this.isConnected||!this.hassObject||!e)return;let t=this.subscription,n=()=>t===this.subscription;this.hassObject.connection.subscribeMessage(r=>{n()&&this.receive(r)},{type:"schlummer/subscribe",device_id:e},{resubscribe:!1}).then(r=>{n()?this.unsubscribe=r:r().catch(()=>{})}).catch(()=>{n()&&(this.view??={available:!1},this.retryTimer=window.setTimeout(this.subscribe,Ht))})};this.run=async(e,t)=>{let n=this.hassObject;try{return await n?.callService(V,e,{device_id:this.config?.device_id,...t},void 0,!1),null}catch(r){return this.reason(r.translation_key)}};this.editMeasurement=e=>{this.editedMeasurement=e?.id??null,this.measurementDialog.open(e)};this.download=async(e,t)=>{try{let n=`/api/schlummer/export/${this.config?.device_id}?first=${e}&last=${t}`,r=await this.hassObject?.connection.sendMessagePromise({type:"auth/sign_path",path:n,expires:30});if(!r)return!1;let o=document.createElement("a");return o.href=r.path,o.download="",document.body.append(o),o.click(),o.remove(),!0}catch{return!1}}}static getStubConfig(e){let[t]=qt(e);return t?{device_id:t}:{}}static getConfigForm(){let e=te(document.querySelector("home-assistant")?.hass?.language??navigator.language),t={device_id:"configChild",name:"configName",...Ae};return{schema:[{name:"device_id",required:!0,selector:{device:{filter:{integration:V}}}},{name:"name",selector:{text:{}}},{name:"",type:"expandable",flatten:!0,title:e("configSections"),schema:Object.keys(Ae).map(n=>({name:n,default:!0,selector:{boolean:{}}}))}],computeLabel:n=>{let r=t[n.name];return r&&e(r)}}}setConfig(e){if(e.device_id!==void 0&&typeof e.device_id!="string")throw new Error("device_id must be the ID of a Schlummer device");for(let n of Object.keys(Ae))if(e[n]!==void 0&&typeof e[n]!="boolean")throw new Error(`${n} must be true or false`);let t=e.device_id!==this.config?.device_id;this.config=e,t&&(this.view=void 0,this.curves=null,this.chosenCaregiver=void 0,this.openDay=null,this.error=null,this.subscribe())}getCardSize(){return 4+(this.shows("show_history")?5:0)+(this.shows("show_growth")?7:0)}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}set hass(e){let t=this.hassObject;this.hassObject=e,this.dark=e.themes.darkMode,(e.locale!==t?.locale||e.config.time_zone!==t.config.time_zone)&&(this.clock=new ae(e),this.requestUpdate()),e.language!==t?.language&&(this.t=te(e.language),e.loadBackendTranslation("exceptions",V),this.requestUpdate()),e.connection!==t?.connection&&(t?.connection.removeEventListener("ready",this.subscribe),this.isConnected&&e.connection.addEventListener("ready",this.subscribe),this.subscribe())}connectedCallback(){super.connectedCallback(),this.hassObject?.connection.addEventListener("ready",this.subscribe),this.timer=window.setInterval(this.tick,Ut),document.addEventListener("visibilitychange",this.tick),this.tick(),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.hassObject?.connection.removeEventListener("ready",this.subscribe),window.clearInterval(this.timer),document.removeEventListener("visibilitychange",this.tick),this.stopSubscription()}stopSubscription(){this.subscription+=1,window.clearTimeout(this.retryTimer),this.unsubscribe?.().catch(()=>{}),this.unsubscribe=void 0}receive(e){e.available?(this.clockOffset=Date.parse(e.now)-Date.now(),this.now=Date.parse(e.now),e.current&&(this.chosenCaregiver=void 0),this.loadCurves(e)):this.curvesDay=null,this.view=e}async loadCurves(e){e.percentiles||(this.curves=null);let{subscription:t}=this,n=de(e);if(!(!(e.percentiles&&e.measurements.length>0&&this.shows("show_growth"))||this.curvesDay===n)){this.curvesDay=n;try{let o=await this.hassObject?.connection.sendMessagePromise({type:"schlummer/growth_curves",device_id:this.config?.device_id});t===this.subscription&&(this.curves=o??null)}catch{t===this.subscription&&(this.curvesDay=null)}}}reason(e){return e&&this.hassObject?.localize(`component.${V}.exceptions.${e}.message`)||this.t("failed")}async tap(e,t={}){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1)}startSleep(){let e=this.chosenCaregiver;this.tap("start_sleep",e===void 0?{}:{caregiver:e})}setDuration(e,t,n){this.tap("update_sleep",{sleep_id:e.id,revision:e.revision,interruptions:e.interruptions.map(r=>({id:r.id,at:r.at,duration:r.id===t?n:r.duration/60}))})}chooseCaregiver(e,t){if(!e.current){this.chosenCaregiver=t;return}this.tap("update_sleep",{sleep_id:e.current.id,revision:e.current.revision,caregiver:t})}openDialog(e){this.editedId=e?.id??null;let t=this.view?.available?this.view.preselected_caregiver:null;this.dialog.open(e,this.now,t)}shows(e){return this.config?.[e]!==!1}render(){let{t:e,view:t,clock:n}=this;return this.config?.device_id?!t||!n?this.renderMessage(e("loading")):t.available?d`
      <ha-card>
        ${t.version==="1.0.0"?p:this.renderOutdated()}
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
        ${this.shows("show_today")?this.renderToday(t):p}
        ${this.shows("show_history")?this.renderHistory(t,n):p}
        ${this.shows("show_growth")?d`
                <schlummer-growth
                  .t=${e}
                  .clock=${n}
                  .view=${t}
                  .today=${de(t)}
                  .curves=${this.curves}
                  .edit=${this.editMeasurement}
                  .dark=${this.dark}
                ></schlummer-growth>
              `:p}
        ${this.shows("show_export")?d`
                <button class="quiet" @click=${()=>this.exportDialog.open(de(t))}>
                  <ha-icon icon="mdi:download" aria-hidden="true"></ha-icon>${e("export")}
                </button>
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
        .today=${de(t)}
        .latest=${t.measurements.find(r=>r.id===this.editedMeasurement)}
        .dark=${this.dark}
      ></schlummer-measurement-dialog>
      <schlummer-export-dialog
        .t=${e}
        .download=${this.download}
        .dark=${this.dark}
      ></schlummer-export-dialog>
    `:this.renderMessage(e("unavailable")):this.renderMessage(e("selectChild"))}renderMessage(e){return d`<ha-card><p class="secondary" role="status">${e}</p></ha-card>`}renderOutdated(){return d`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${()=>window.location.reload()}>${this.t("reload")}</button>
      </div>
    `}renderState(e,t){let{t:n,now:r}=this,{current:o,since:a}=e,l=o?.interruptions.length??0;return d`
      <header>
        <h2>${this.config?.name||e.name}</h2>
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
                  · ${n("net",{duration:O(Ce(o,r))})} ·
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
    `}renderLastInterruption(e,t,n){let{t:r}=this,o=e.interruptions.find(u=>u.id===t);if(!o)return p;let a=o.duration/60,l=[...new Set([...zt,a])].sort((u,m)=>u-m),c=r("lastInterruption",{time:n.time(o.at)});return d`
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
        <div class="chips">
          ${l.map(u=>d`
              <button
                aria-pressed=${u===a}
                aria-label=${r("minutesLong",{count:u})}
                @click=${()=>{u!==a&&this.setDuration(e,t,u)}}
              >
                ${r("minutes",{count:Math.round(u*10)/10})}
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
    `}renderSound(e){let{t}=this,n=d`<h3 id="sound">${t("sound")}</h3>`;if(!e.ends_at){let a=O(e.minutes*60);return d`
        <section aria-labelledby="sound">
          ${n}
          <button @click=${()=>this.tap("start_sound")}>
            <ha-icon icon="mdi:music-note" aria-hidden="true"></ha-icon>
            ${t("startSound",{duration:a})}
          </button>
          ${e.error&&!this.error?d`<p class="secondary" role="status">${this.reason(e.error)}</p>`:p}
        </section>
      `}let r=(Date.parse(e.ends_at)-this.now)/1e3,o=O(r+60-1);return d`
      <section aria-labelledby="sound">
        <div class="row">
          <div>
            ${n}
            <p>${r>0?t("soundRemaining",{duration:o}):t("soundStopping")}</p>
          </div>
          <button class="stop" @click=${()=>this.tap("stop_sound")}>
            <ha-icon icon="mdi:stop" aria-hidden="true"></ha-icon>${t("stopSound")}
          </button>
        </div>
        <div class="chips" role="group" aria-label=${t("timer")}>
          ${jt.map(a=>d`
              <button
                aria-label=${`${t("timer")}: ${t("minutesLong",{count:a})}`}
                @click=${()=>this.tap("start_sound",{duration:a})}
              >
                ${t("minutes",{count:a})}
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
        <p class="secondary small">${n("guidance")}</p>
      </section>
    `}renderToday(e){let{t}=this,n=e.days.at(-1);if(!n)return p;let r=e.sleeps.filter(a=>a.day===n.day).reduce((a,l)=>a+l.interruptions.length,0),o=[["timeAwake",n.awake===null?"\u2013":H(n.awake)],["naps",String(n.naps),n.naps?H(n.nap_sleep):void 0],["nightSleep",n.night?H(n.night.net_sleep):"\u2013"],["interruptions",String(r)]];return d`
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
    `}renderDay(e,t,n){let{t:r,now:o}=this,a=this.openDay===t.day,l=et(e.sleeps,t.day,n,o),c=(t.night?.net_sleep??0)+t.nap_sleep,u=c>0?r(t.naps===1?"daySummaryOne":"daySummary",{night:t.night?H(t.night.net_sleep):"\u2013",count:t.naps,naps:t.naps?H(t.nap_sleep):""}).trim():r("noSleep");return d`
      <li>
        <button
          class="day quiet"
          aria-expanded=${a}
          aria-label=${`${n.longDay(t.day)}: ${u}`}
          @click=${()=>{this.openDay=a?null:t.day}}
        >
          <span>${n.day(t.day)}</span>
          ${this.renderTimeline(l,n)}
          <span class="total">${c>0?H(c):"\u2013"}</span>
        </button>
        ${a?d`
                <div class="details">
                  <p class="secondary">${u}</p>
                  <ul>
                    ${l.map(({phase:m})=>this.renderPhase(m,n))}
                  </ul>
                </div>
              `:p}
      </li>
    `}renderTimeline(e,t){let n=r=>`${(r*100).toFixed(2)}%`;return d`
      <svg class="timeline" aria-hidden="true">
        ${[.25,.5,.75].map(r=>C`<line x1=${n(r)} x2=${n(r)} y1="0" y2="100%" />`)}
        ${e.map(r=>C`
            <g>
              <title>${this.describe(r.phase,t)}</title>
              <rect class=${r.type} x=${n(r.from)} y="3" height="14" rx="3"
                width=${n(r.to-r.from)} />
              ${r.interruptions.map(o=>C`
                  <rect class="gap" x=${n(o.from)} y="3" height="14"
                    width=${n(o.to-o.from)} />`)}
            </g>`)}
      </svg>
    `}describe(e,t){let n=e.end?t.time(e.end):this.t("ongoing");return`${this.t(e.type)} ${t.time(e.start)} \u2013 ${n}`}renderPhase(e,t){let{t:n}=this,r=e.interruptions.length,o=[n("net",{duration:O(Ce(e,this.now))}),r===0?null:r===1?n("interruptionCountOne"):n("interruptionCount",{count:r}),e.location&&n(e.location),e.caregiver_label].filter(Boolean),a=this.describe(e,t);return d`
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
    `}static{this.styles=[E,k`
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
    `]}};h([g()],$.prototype,"config",2),h([g()],$.prototype,"view",2),h([g()],$.prototype,"error",2),h([g()],$.prototype,"chosenCaregiver",2),h([g()],$.prototype,"openDay",2),h([g()],$.prototype,"editedId",2),h([g()],$.prototype,"editedMeasurement",2),h([g()],$.prototype,"curves",2),h([g()],$.prototype,"now",2),h([f({type:Boolean,reflect:!0})],$.prototype,"dark",2),h([P("schlummer-sleep-dialog")],$.prototype,"dialog",2),h([P("schlummer-measurement-dialog")],$.prototype,"measurementDialog",2),h([P("schlummer-export-dialog")],$.prototype,"exportDialog",2);customElements.define(Ee,$);var Ft=te(navigator.language),rt=window;rt.customCards??=[];rt.customCards.push({type:Ee,name:"Schlummer",description:Ft("cardDescription"),preview:!0,documentationURL:Rt,getEntitySuggestion:(s,i)=>{let e=s.entities[i];return e?.platform!==V||!e.device_id?null:{config:{type:`custom:${Ee}`,device_id:e.device_id}}}});export{$ as SchlummerCard};
