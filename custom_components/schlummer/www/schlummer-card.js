/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{a,b as h,c as p,e as _}from"./chunk-3LLFA7PA.js";import{a as f,c as n,e as o,h as m}from"./chunk-24QUDMCO.js";var c="schlummer-card",y="https://github.com/saschaspeidel/ha-schlummer",d={show_age:"configAge",show_actions:"configActions",show_caregiver:"configCaregiver",show_sound:"configSound",show_suggestion:"configSuggestion",show_today:"configToday",show_history:"configHistory",show_growth:"configGrowth",show_export:"configExport"},r=class extends _{static getStubConfig(t){let[e]=p(t);return e?{device_id:e}:{}}static getConfigForm(){let t=a(document.querySelector("home-assistant")?.hass?.language??navigator.language),e={device_id:"configChild",name:"configName",...d};return{schema:[{name:"device_id",required:!0,selector:{device:{filter:{integration:h}}}},{name:"name",selector:{text:{}}},{name:"",type:"expandable",flatten:!0,title:t("configSections"),schema:Object.keys(d).map(s=>({name:s,default:!0,selector:{boolean:{}}}))}],computeLabel:s=>{let i=e[s.name];return i&&t(i)}}}setConfig(t){if(t.device_id!==void 0&&typeof t.device_id!="string")throw new Error("device_id must be the ID of a Schlummer device");for(let s of Object.keys(d))if(t[s]!==void 0&&typeof t[s]!="boolean")throw new Error(`${s} must be true or false`);let e=t.device_id!==this.config?.device_id;this.config=t,e&&this.changeChild()}getCardSize(){return 4+(this.shows("show_history")?5:0)+(this.shows("show_growth")?7:0)}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}get childDevice(){return this.config?.device_id}get showsGrowth(){return this.shows("show_growth")}get needsDetails(){return this.showsGrowth||this.shows("show_history")||this.shows("show_export")}shows(t){return this.config?.[t]!==!1}render(){let{t,view:e,clock:s}=this;if(!this.config?.device_id)return this.renderMessage(t("selectChild"));if(!e||!s)return this.renderMessage(t("loading"));if(!e.available)return this.renderMessage(t("unavailable"));let i=this.config.name||e.name,{suggestion:u,wake_up:l}=e,w=this.shows("show_suggestion");return n`
      <ha-card>
        ${e.version==="1.6.0"?o:this.renderOutdated()}
        ${this.renderState(e,s,i,this.shows("show_age"))}
        ${this.shows("show_actions")?this.renderActions(e,s):o}
        ${this.renderError()}
        ${this.shows("show_caregiver")?this.renderCaregivers(e):o}
        ${this.shows("show_sound")&&e.sound?this.renderSound(e.sound):o}
        ${w&&u?this.renderSuggestion(u,s):o}
        ${w&&l?this.renderWakeUp(l,s):o}
        ${this.shows("show_today")?this.renderToday(e):o}
        ${this.shows("show_history")?this.renderHistory(e,s):o}
        ${this.showsGrowth?this.renderGrowth(e,s):o}
        ${this.shows("show_export")?this.renderFiles(e):o}
      </ha-card>
      ${this.needsDetails?this.renderDialogs(e,e,s,i):o}
    `}renderMessage(t){return n`<ha-card><p class="secondary" role="status">${t}</p></ha-card>`}};f([m()],r.prototype,"config",2);customElements.define(c,r);var C=a(navigator.language),v=window;v.customCards??=[];v.customCards.push({type:c,name:"Schlummer",description:C("cardDescription"),preview:!0,documentationURL:y,getEntitySuggestion:(g,t)=>{let e=g.entities[t];return e?.platform!==h||!e.device_id?null:{config:{type:`custom:${c}`,device_id:e.device_id}}}});export{r as SchlummerCard};
