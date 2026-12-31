/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{a as h,b as r,c as y,e as c,g as C}from"./chunk-LQBVQYFY.js";import{a as p,b as _,c as n,e as o,h as v}from"./chunk-CLL5QQ3D.js";var g="schlummer-card",$="schlummer-page",S="https://github.com/saschaspeidel/ha-schlummer",d={show_age:"configAge",show_actions:"configActions",show_caregiver:"configCaregiver",show_sound:"configSound",show_suggestion:"configSuggestion",show_today:"configToday",show_history:"configHistory",show_growth:"configGrowth",show_export:"configExport"},l={show_age:!1,show_actions:!0,show_caregiver:!1,show_sound:!1,show_suggestion:!0,show_today:!1,show_history:!1,show_growth:!1,show_export:!1},a=class extends c{static getStubConfig(t){let[e]=y(t);return e?{device_id:e,...l}:{...l}}static getConfigForm(){let t=h(document.querySelector("home-assistant")?.hass?.language??navigator.language),e={device_id:"configChild",name:"configName",...d};return{schema:[{name:"device_id",required:!0,selector:{device:{filter:{integration:r}}}},{name:"name",selector:{text:{}}},{name:"",type:"expandable",flatten:!0,title:t("configSections"),schema:Object.keys(d).map(s=>({name:s,default:!0,selector:{boolean:{}}}))}],computeLabel:s=>{let i=e[s.name];return i&&t(i)}}}setConfig(t){if(t.device_id!==void 0&&typeof t.device_id!="string")throw new Error("device_id must be the ID of a Schlummer device");for(let s of Object.keys(d))if(t[s]!==void 0&&typeof t[s]!="boolean")throw new Error(`${s} must be true or false`);let e=t.device_id!==this.config?.device_id;this.config=t,e&&this.changeChild()}getCardSize(){return 4+(this.shows("show_history")?5:0)+(this.shows("show_growth")?7:0)}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}get childDevice(){return this.config?.device_id}get showsGrowth(){return this.shows("show_growth")}get needsDetails(){return this.showsGrowth||this.shows("show_history")||this.shows("show_export")}shows(t){return this.config?.[t]!==!1}static{this.styles=[...c.styles,_`
      /* Large enough for a finger, without moving what is around it */
      .page {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        margin: -12px 0;
        color: inherit;
        text-decoration: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .page ha-icon {
        --mdc-icon-size: 20px;
      }
    `]}render(){let{t,view:e,clock:s}=this;if(!this.config?.device_id)return this.renderMessage(t("selectChild"));if(!e||!s)return this.renderMessage(t("loading"));if(!e.available)return this.renderMessage(t("unavailable"));let i=this.config.name||e.name,{suggestion:f,wake_up:w}=e,m=this.shows("show_suggestion");return n`
      <ha-card>
        ${e.version==="1.8.0"?o:this.renderOutdated()}
        ${this.renderState(e,s,this.renderName(i),this.shows("show_age"))}
        ${this.shows("show_actions")?this.renderActions(e,s):o}
        ${this.renderError()}
        ${this.shows("show_caregiver")?this.renderCaregivers(e):o}
        ${this.shows("show_sound")&&e.sound?this.renderSound(e.sound):o}
        ${m&&f&&!e.settling?this.renderSuggestion(f,s):o}
        ${m&&w?this.renderWakeUp(w,s):o}
        ${this.shows("show_today")?this.renderToday(e):o}
        ${this.shows("show_history")?this.renderHistory(e,s):o}
        ${this.showsGrowth?this.renderGrowth(e,s):o}
        ${this.shows("show_export")?this.renderFiles(e):o}
      </ha-card>
      ${this.needsDetails?this.renderDialogs(e,e,s,i):o}
    `}renderName(t){return this.hassObject?.panels?.[r]?.config?._panel_custom?.name!==$?t:n`
      <a
        class="page"
        href=${`/${r}/${this.config?.device_id??""}/today`}
        @click=${s=>{C(s,!1)}}
        >${t}<ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon
      ></a>
    `}renderMessage(t){return n`<ha-card><p class="secondary" role="status">${t}</p></ha-card>`}};p([v()],a.prototype,"config",2);customElements.define(g,a);var x=h(navigator.language),b=window;b.customCards??=[];b.customCards.push({type:g,name:"Schlummer",description:x("cardDescription"),preview:!0,documentationURL:S,getEntitySuggestion:(u,t)=>{let e=u.entities[t];return e?.platform!==r||!e.device_id?null:{config:{type:`custom:${g}`,device_id:e.device_id,...l}}}});export{a as SchlummerCard};
