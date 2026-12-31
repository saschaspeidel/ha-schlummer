/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
var Mt=Object.defineProperty;var Tt=Object.getOwnPropertyDescriptor;var Xt=(n,t,e,r)=>{for(var s=r>1?void 0:r?Tt(t,e):t,o=n.length-1,i;o>=0;o--)(i=n[o])&&(s=(r?i(t,e,s):i(s))||s);return r&&s&&Mt(t,e,s),s};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var K=globalThis,at=n=>n,k=K.trustedTypes,lt=k?k.createPolicy("lit-html",{createHTML:n=>n}):void 0,mt="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,ft="?"+$,Pt=`<${ft}>`,x=document,D=()=>x.createComment(""),M=n=>n===null||typeof n!="object"&&typeof n!="function",Y=Array.isArray,Ut=n=>Y(n)||typeof n?.[Symbol.iterator]=="function",z=`[ 	
\f\r]`,C=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ct=/-->/g,ht=/>/g,b=RegExp(`>|${z}(?:([^\\s"'>=/]+)(${z}*=${z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ut=/'/g,pt=/"/g,gt=/^(?:script|style|textarea|title)$/i,J=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),ee=J(1),re=J(2),ne=J(3),v=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),dt=new WeakMap,_=x.createTreeWalker(x,129);function yt(n,t){if(!Y(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return lt!==void 0?lt.createHTML(t):t}var Ot=(n,t)=>{let e=n.length-1,r=[],s,o=t===2?"<svg>":t===3?"<math>":"",i=C;for(let l=0;l<e;l++){let a=n[l],c,u,h=-1,d=0;for(;d<a.length&&(i.lastIndex=d,u=i.exec(a),u!==null);)d=i.lastIndex,i===C?u[1]==="!--"?i=ct:u[1]!==void 0?i=ht:u[2]!==void 0?(gt.test(u[2])&&(s=RegExp("</"+u[2],"g")),i=b):u[3]!==void 0&&(i=b):i===b?u[0]===">"?(i=s??C,h=-1):u[1]===void 0?h=-2:(h=i.lastIndex-u[2].length,c=u[1],i=u[3]===void 0?b:u[3]==='"'?pt:ut):i===pt||i===ut?i=b:i===ct||i===ht?i=C:(i=b,s=void 0);let f=i===b&&n[l+1].startsWith("/>")?" ":"";o+=i===C?a+Pt:h>=0?(r.push(c),a.slice(0,h)+mt+a.slice(h)+$+f):a+$+(h===-2?l:f)}return[yt(n,o+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},T=class n{constructor({strings:t,_$litType$:e},r){let s;this.parts=[];let o=0,i=0,l=t.length-1,a=this.parts,[c,u]=Ot(t,e);if(this.el=n.createElement(c,r),_.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=_.nextNode())!==null&&a.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(mt)){let d=u[i++],f=s.getAttribute(h).split($),y=/([.?@])?(.*)/.exec(d);a.push({type:1,index:o,name:y[2],strings:f,ctor:y[1]==="."?G:y[1]==="?"?V:y[1]==="@"?Z:w}),s.removeAttribute(h)}else h.startsWith($)&&(a.push({type:6,index:o}),s.removeAttribute(h));if(gt.test(s.tagName)){let h=s.textContent.split($),d=h.length-1;if(d>0){s.textContent=k?k.emptyScript:"";for(let f=0;f<d;f++)s.append(h[f],D()),_.nextNode(),a.push({type:2,index:++o});s.append(h[d],D())}}}else if(s.nodeType===8)if(s.data===ft)a.push({type:2,index:o});else{let h=-1;for(;(h=s.data.indexOf($,h+1))!==-1;)a.push({type:7,index:o}),h+=$.length-1}o++}}static createElement(t,e){let r=x.createElement("template");return r.innerHTML=t,r}};function S(n,t,e=n,r){if(t===v)return t;let s=r!==void 0?e._$Co?.[r]:e._$Cl,o=M(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(n),s._$AT(n,e,r)),r!==void 0?(e._$Co??=[])[r]=s:e._$Cl=s),s!==void 0&&(t=S(n,s._$AS(n,t.values),s,r)),t}var B=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:r}=this._$AD,s=(t?.creationScope??x).importNode(e,!0);_.currentNode=s;let o=_.nextNode(),i=0,l=0,a=r[0];for(;a!==void 0;){if(i===a.index){let c;a.type===2?c=new P(o,o.nextSibling,this,t):a.type===1?c=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(c=new W(o,this,t)),this._$AV.push(c),a=r[++l]}i!==a?.index&&(o=_.nextNode(),i++)}return _.currentNode=x,s}p(t){let e=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,e),e+=r.strings.length-2):r._$AI(t[e])),e++}},P=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,r,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=S(this,t,e),M(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==v&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ut(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&M(this._$AH)?this._$AA.nextSibling.data=t:this.T(x.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=T.createElement(yt(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new B(s,this),i=o.u(this.options);o.p(e),this.T(i),this._$AH=o}}_$AC(t){let e=dt.get(t.strings);return e===void 0&&dt.set(t.strings,e=new T(t)),e}k(t){Y(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,r,s=0;for(let o of t)s===e.length?e.push(r=new n(this.O(D()),this.O(D()),this,this.options)):r=e[s],r._$AI(o),s++;s<e.length&&(this._$AR(r&&r._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let r=at(t).nextSibling;at(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},w=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,r,s,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=p}_$AI(t,e=this,r,s){let o=this.strings,i=!1;if(o===void 0)t=S(this,t,e,0),i=!M(t)||t!==this._$AH&&t!==v,i&&(this._$AH=t);else{let l=t,a,c;for(t=o[0],a=0;a<o.length-1;a++)c=S(this,l[r+a],e,a),c===v&&(c=this._$AH[a]),i||=!M(c)||c!==this._$AH[a],c===p?t=p:t!==p&&(t+=(c??"")+o[a+1]),this._$AH[a]=c}i&&!s&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},G=class extends w{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},V=class extends w{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},Z=class extends w{constructor(t,e,r,s,o){super(t,e,r,s,o),this.type=5}_$AI(t,e=this){if((t=S(this,t,e,0)??p)===v)return;let r=this._$AH,s=t===p&&r!==p||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,o=t!==p&&(r===p||s);s&&this.element.removeEventListener(this.name,this,r),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},W=class{constructor(t,e,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}};var Nt=K.litHtmlPolyfillSupport;Nt?.(T,P),(K.litHtmlVersions??=[]).push("3.3.3");var $t=(n,t,e)=>{let r=e?.renderBefore??t,s=r._$litPart$;if(s===void 0){let o=e?.renderBefore??null;r._$litPart$=s=new P(t.insertBefore(D(),o),o,void 0,e??{})}return s._$AI(n),s};/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var H=globalThis,I=H.ShadowRoot&&(H.ShadyCSS===void 0||H.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Q=Symbol(),bt=new WeakMap,U=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==Q)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(I&&t===void 0){let r=e!==void 0&&e.length===1;r&&(t=bt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&bt.set(e,t))}return t}toString(){return this.cssText}},_t=n=>new U(typeof n=="string"?n:n+"",void 0,Q),X=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((r,s,o)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[o+1],n[0]);return new U(e,n,Q)},xt=(n,t)=>{if(I)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let r=document.createElement("style"),s=H.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=e.cssText,n.appendChild(r)}},tt=I?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let r of t.cssRules)e+=r.cssText;return _t(e)})(n):n;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:Rt,defineProperty:kt,getOwnPropertyDescriptor:Ht,getOwnPropertyNames:It,getOwnPropertySymbols:Ft,getPrototypeOf:Lt}=Object,F=globalThis,vt=F.trustedTypes,jt=vt?vt.emptyScript:"",qt=F.reactiveElementPolyfillSupport,O=(n,t)=>n,N={toAttribute(n,t){switch(t){case Boolean:n=n?jt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},L=(n,t)=>!Rt(n,t),At={attribute:!0,type:String,converter:N,reflect:!1,useDefault:!1,hasChanged:L};Symbol.metadata??=Symbol("metadata"),F.litPropertyMetadata??=new WeakMap;var g=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=At){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,e);s!==void 0&&kt(this.prototype,t,s)}}static getPropertyDescriptor(t,e,r){let{get:s,set:o}=Ht(this.prototype,t)??{get(){return this[e]},set(i){this[e]=i}};return{get:s,set(i){let l=s?.call(this);o?.call(this,i),this.requestUpdate(t,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??At}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;let t=Lt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){let e=this.properties,r=[...It(e),...Ft(e)];for(let s of r)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[r,s]of e)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[e,r]of this.elementProperties){let s=this._$Eu(e,r);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)e.unshift(tt(s))}else t!==void 0&&e.push(tt(t));return e}static _$Eu(t,e){let r=e.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let r of e.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,r){this._$AK(t,r)}_$ET(t,e){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let o=(r.converter?.toAttribute!==void 0?r.converter:N).toAttribute(e,r.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=r.getPropertyOptions(s),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:N;this._$Em=s;let l=i.fromAttribute(e,o.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(t,e,r,s=!1,o){if(t!==void 0){let i=this.constructor;if(s===!1&&(o=this[t]),r??=i.getPropertyOptions(t),!((r.hasChanged??L)(o,e)||r.useDefault&&r.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,r))))return;this.C(t,e,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:r,reflect:s,wrapped:o},i){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,i??e??this[t]),o!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,o]of r){let{wrapped:i}=o,l=this[s];i!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,o,l)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};g.elementStyles=[],g.shadowRootOptions={mode:"open"},g[O("elementProperties")]=new Map,g[O("finalized")]=new Map,qt?.({ReactiveElement:g}),(F.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var et=globalThis,E=class extends g{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=$t(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return v}};E._$litElement$=!0,E.finalized=!0,et.litElementHydrateSupport?.({LitElement:E});var zt=et.litElementPolyfillSupport;zt?.({LitElement:E});(et.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Bt={attribute:!0,type:String,converter:N,reflect:!1,hasChanged:L},Gt=(n=Bt,t,e)=>{let{kind:r,metadata:s}=e,o=globalThis.litPropertyMetadata.get(s);if(o===void 0&&globalThis.litPropertyMetadata.set(s,o=new Map),r==="setter"&&((n=Object.create(n)).wrapped=!0),o.set(e.name,n),r==="accessor"){let{name:i}=e;return{set(l){let a=t.get.call(this);t.set.call(this,l),this.requestUpdate(i,a,n,!0,l)},init(l){return l!==void 0&&this.C(i,void 0,n,l),l}}}if(r==="setter"){let{name:i}=e;return function(l){let a=this[i];t.call(this,l),this.requestUpdate(i,a,n,!0,l)}}throw Error("Unsupported decorator location: "+r)};function St(n){return(t,e)=>typeof e=="object"?Gt(n,t,e):((r,s,o)=>{let i=s.hasOwnProperty(o);return s.constructor.createProperty(o,r),i?Object.getOwnPropertyDescriptor(s,o):void 0})(n,t,e)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function Ae(n){return St({...n,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var A=(n,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(n,t,e),e);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function Me(n,t){return(e,r,s)=>{let o=i=>i.renderRoot?.querySelector(n)??null;if(t){let{get:i,set:l}=typeof r=="object"?e:s??(()=>{let a=Symbol();return{get(){return this[a]},set(c){this[a]=c}}})();return A(e,r,{get(){let a=i.call(this);return a===void 0&&(a=o(this),(a!==null||this.hasUpdated)&&l.call(this,a)),a}})}return A(e,r,{get(){return o(this)}})}}/**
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
 */function Ke(n){let t=Math.max(0,Math.floor(n/60)),e=Math.floor(t/60),r=t%60;return e===0?`${r}\xA0min`:r===0?`${e}\xA0h`:`${e}\xA0h ${String(r).padStart(2,"0")}\xA0min`}function Ye(n){let t=Math.max(0,Math.floor(n/60));return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}\xA0h`}var wt=class{constructor(t){let e=t.config.time_zone,{language:r,time_format:s}=t.locale;this.parts=new Intl.DateTimeFormat("en-GB",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),this.timeFormat=new Intl.DateTimeFormat(s==="system"?void 0:r,{timeZone:e,hour:"numeric",minute:"2-digit",...s==="12"?{hourCycle:"h12"}:{},...s==="24"?{hourCycle:"h23"}:{}}),this.dayFormat=new Intl.DateTimeFormat(r,{timeZone:"UTC",weekday:"short",day:"numeric"}),this.dateFormat=new Intl.DateTimeFormat(r,{timeZone:"UTC",dateStyle:"medium"}),this.language=r,this.longDayFormat=new Intl.DateTimeFormat(r,{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"})}time(t){return this.timeFormat.format(new Date(t))}day(t){let e=this.dayFormat.formatToParts(new Date(`${t}T00:00:00Z`));return["weekday","day"].map(r=>e.find(s=>s.type===r)?.value.replace(/\.$/,"")).join("\xA0")}longDay(t){return this.longDayFormat.format(new Date(`${t}T00:00:00Z`))}date(t){return this.dateFormat.format(new Date(`${t}T00:00:00Z`))}number(t,e){return t.toLocaleString(this.language,{maximumFractionDigits:e})}count(t,e){return t.toLocaleString(this.language,{style:"unit",unit:e,unitDisplay:"long"})}local(t){let e={};for(let r of this.parts.formatToParts(new Date(t)))e[r.type]=r.value;return`${e.year}-${e.month}-${e.day}T${e.hour}:${e.minute}`}localDay(t){return this.local(t).slice(0,10)}};function Vt(n){return Number(n.slice(11,13))*60+Number(n.slice(14,16))}function Et(n,t){let e=new Date(`${n}T00:00:00Z`);return e.setUTCDate(e.getUTCDate()+t),e.toISOString().slice(0,10)}function rt(n){return Vt(n)/1440}var Xe=X`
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
`;function er(n,t){return n.flatMap(e=>{let r=e[t];return r===null?[]:[{measurement:e,value:r,percentile:e[`${t}_percentile`]}]})}function Ct(n,t,e,r){let s=t>n?(r-e)/(t-n):0;return o=>e+(o-n)*s}function Zt(n,t){let e=(t-n)/6,r=10**Math.floor(Math.log10(e)),s=r*([1,2,5,10].find(l=>l*r>=e)??10),o=Math.ceil(n/s),i=Math.floor(t/s)-o+1;return Array.from({length:i},(l,a)=>Number(((o+a)*s).toFixed(6)))}function R(n,t){let[e=0,r=1,s=1]=n.split("-").map(Number),o=new Date(Date.UTC(e,r+t,0)).getUTCDate();return new Date(Date.UTC(e,r-1+t,Math.min(s,o))).toISOString().slice(0,10)}function rr(n,t){let e=(a,c)=>Math.round((Date.parse(c)-Date.parse(a))/864e5),r=e(n,t);if(r<0)return null;let s=Math.floor(r/31);for(;R(n,s+1)<=t;)s+=1;let o=Math.floor(s/12),i=R(n,o*12),l=e(i,t)/e(i,R(n,(o+1)*12));return{years:o+Math.min(Math.round(l*10),9)/10,months:s,weeks:Math.floor(e(R(n,s),t)/7),days:r}}function Wt(n,t){let e=(Date.parse(t)-Date.parse(n))/864e5/30.4375,r=[1,2,3,6,12,24,36].find(o=>e/o<=6)??60,s=[];for(let o=0;;o+=r){let i=R(n,o);if(i>t)return s;s.push({months:o,day:i})}}var Kt=11;function Yt(n){let t=n.length-1,e=t/2,r=n.map((i,l)=>l).sort((i,l)=>s(i)-s(l));function s(i){return i===e?0:i===0||i===t?1:2}let o=[];for(let i of r){let l=n[i]?.y??0;o.every(a=>Math.abs((n[a]?.y??0)-l)>=Kt)&&o.push(i)}return n.map((i,l)=>({...i,hasLabel:o.includes(l)}))}var Dt=n=>n.map(({x:t,y:e},r)=>`${r===0?"M":"L"}${t.toFixed(1)} ${e.toFixed(1)}`).join("");function nr(n,t,e,r,s,o){let i=t?.[e]??[],l=[...n.map(m=>m.value),...i.flatMap(m=>m.values)],a=Math.min(...l),c=Math.max(...l),u=Math.max((c-a)*.04,.2),h=a-u,d=c+u,f=Ct(Date.parse(r),Date.parse(s),o.left,o.width-o.right),y=m=>f(Date.parse(m)),j=Ct(h,d,o.height-o.bottom,o.top),nt=n.map(m=>({...m,x:y(m.measurement.day),y:j(m.value)}));return{points:nt,line:Dt(nt),curves:Yt((i.length>0?t?.percentiles??[]:[]).map((m,q)=>{let st=i.map(it=>({x:y(it.day),y:j(it.values[q]??0)})),ot=st.at(-1);return{percentile:m,path:Dt(st),x:ot?.x??0,y:ot?.y??0}})),ages:Wt(r,s).map(({months:m,day:q})=>({months:m,x:y(q)})),values:Zt(h,d).map(m=>({value:m,y:j(m)}))}}function ir(n,t){let e=(n.end?Date.parse(n.end):t)-Date.parse(n.start),r=n.interruptions.reduce((s,o)=>s+o.duration,0);return Math.max(0,e/1e3-r)}function ar(n,t,e,r){let s=(i,l)=>{let a=e.local(i),c=e.local(l),u=a.slice(0,10),h=c.slice(0,10);if(u>t||h<t)return null;let d=u<t?0:rt(a),f=h>t?1:rt(c);return u===t?{from:d,to:Math.max(d,f)}:f>d?{from:d,to:f}:null},o=[];for(let i of n){let l=s(Date.parse(i.start),i.end?Date.parse(i.end):r);if(!l)continue;let a=i.interruptions.map(c=>s(Date.parse(c.at),Date.parse(c.at)+c.duration*1e3)).filter(c=>c!==null).map(c=>({from:c.from,to:Math.min(c.to,l.to)})).filter(c=>c.to>c.from);o.push({phase:i,type:i.type,...l,interruptions:a})}return o}var Jt="bed";function lr(n,t){return{type:n.type,start:t.local(n.start),end:n.end?t.local(n.end):"",interruptions:n.interruptions.map(e=>({id:e.id,time:t.local(e.at).slice(11),minutes:String(Math.round(e.duration/60*10)/10)})),location:n.location??"",caregiver:n.caregiver_id??n.caregiver_label??"",note:n.note??""}}function cr(n,t,e){let r={};return n.type!==(t?.type??"")&&n.type&&(r.type=n.type),n.start!==t?.start&&(r.start=n.start),n.end!==(t?.end??"")&&(r.end=n.end||null),n.location!==(t?.location??Jt)&&(r.location=n.location||null),n.note.trim()!==(t?.note??"")&&(r.note=n.note.trim()||null),n.caregiver!==(t?.caregiver??"")&&(r.caregiver=n.caregiver||null),JSON.stringify(n.interruptions)!==JSON.stringify(t?.interruptions??[])&&(r.interruptions=n.interruptions.map(s=>{let o=t?.interruptions.find(c=>c.id===s.id),i=e?.interruptions.find(c=>c.id===s.id),a=e&&n.start===t?.start&&s.time===n.start.slice(11)?e.start:Qt(n.start,s.time);return{...s.id===void 0?{}:{id:s.id},at:i&&o?.time===s.time?i.at:a,duration:i&&o?.minutes===s.minutes?i.duration/60:Number(s.minutes)}})),r}function Qt(n,t){let e=n.slice(0,10);return`${t<n.slice(11,16)?Et(e,1):e}T${t}`}export{Xt as a,X as b,ee as c,re as d,p as e,E as f,St as g,Ae as h,Me as i,Ke as j,Ye as k,wt as l,Et as m,Xe as n,er as o,rr as p,nr as q,ir as r,ar as s,Jt as t,lr as u,cr as v};
