/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{b as y,c as A,d as c,e as x}from"./chunk-3LLFA7PA.js";import{a as D}from"./chunk-OJ6JOL3I.js";import{a as n,b as T,c as a,e as o,g as v,h as l,m as f,n as C}from"./chunk-24QUDMCO.js";var u={today:{label:"pageToday",icon:"mdi:sleep"},history:{label:"pageHistory",icon:"mdi:chart-timeline"},growth:{label:"pageGrowth",icon:"mdi:human-male-height"}},$=7,M=`/config/integrations/integration/${y}`,O=d=>d!==void 0&&d in u;function E(d,m){m?window.history.replaceState(null,"",d):window.history.pushState(null,"",d),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:m}}))}var s=class extends x{constructor(){super(...arguments);this.narrow=!1;this.family=[];this.weeksBack=0;this.earlier=null;this.hasFailed=!1;this.request=0;this.follow=e=>{e.ctrlKey||e.metaKey||e.shiftKey||(e.preventDefault(),E(e.currentTarget.pathname,!0))}}get childDevice(){return this.device}get showsGrowth(){return!0}get needsDetails(){return!0}get showsDayAside(){return!this.narrow}get tab(){let e=this.route?.path.split("/")[2];return O(e)?e:"today"}hassChanged(e){let t=A(e).map(r=>{let i=e.devices[r];return{device:r,name:i?.name_by_user||i?.name||""}}).sort((r,i)=>r.name.localeCompare(i.name));JSON.stringify(t)!==JSON.stringify(this.family)&&(this.family=t,this.chooseChild())}willUpdate(e){e.has("route")&&this.chooseChild()}chooseChild(){let e=this.route?.path.split("/")[1],t=this.family.find(({device:r})=>r===e)??this.family[0];t?.device!==this.device&&(this.device=t?.device,this.showWeek(0),this.changeChild())}pathTo(e,t){return`/${y}/${e??""}/${t}`}week(e){let t=f(e,-$*this.weeksBack);return[f(t,1-$),t]}showWeek(e){this.weeksBack=e,this.earlier=null,this.openDay=null,this.loadWeek()}showDay(e,t){let r=c(e);!t||t>r||t<e.birth_date||(this.showWeek(Math.floor(C(t,r)/$)),this.openDay=t)}async loadWeek(){if(this.request+=1,this.hasFailed=!1,this.weeksBack===0||!this.view?.available)return;let{request:e}=this,[t,r]=this.week(c(this.view));try{let i=await this.hassObject?.connection.sendMessagePromise({type:"schlummer/history",device_id:this.device,first:t,last:r});e===this.request&&(this.earlier=i??null)}catch{e===this.request&&(this.hasFailed=!0)}}receive(e){super.receive(e),this.loadWeek()}render(){let{t:e,view:t,clock:r,tab:i}=this;return a`
      <div class="bar">
        <ha-menu-button .hass=${this.hassObject} .narrow=${this.narrow}></ha-menu-button>
        <h1>Schlummer</h1>
        ${this.device?this.renderTabs():o}
        <button class="quiet" popovertarget="menu" aria-label=${e("more")}>
          <ha-icon icon="mdi:dots-vertical" aria-hidden="true"></ha-icon>
        </button>
      </div>
      ${this.renderMenu()}
      <main>
        ${this.family.length>1?this.renderChildren():o}
        ${this.device?!t||!r?this.renderMessage(e("loading")):t.available?this.renderChild(t,r,i):this.renderMessage(e("unavailable")):this.renderMessage(e("noChildren"))}
      </main>
    `}renderMessage(e){return a`<ha-card><p class="secondary" role="status">${e}</p></ha-card>`}renderTabs(){let{t:e,tab:t}=this;return a`
      <nav class="tabs" aria-label=${e("areas")}>
        ${Object.keys(u).map(r=>a`
            <a
              href=${this.pathTo(this.device,r)}
              aria-current=${r===t?"page":o}
              @click=${this.follow}
            >
              <ha-icon icon=${u[r].icon} aria-hidden="true"></ha-icon>
              ${e(u[r].label)}
            </a>
          `)}
      </nav>
    `}renderChildren(){return a`
      <nav class="children" aria-label=${this.t("children")}>
        ${this.family.map(({device:e,name:t})=>a`
            <a
              href=${this.pathTo(e,this.tab)}
              aria-current=${e===this.device?"page":o}
              @click=${this.follow}
              >${t}</a
            >
          `)}
      </nav>
    `}renderMenu(){let{t:e,view:t}=this,r=(i,h,p)=>a`
      <button class="quiet" popovertarget="menu" popovertargetaction="hide" @click=${p}>
        <ha-icon icon=${i} aria-hidden="true"></ha-icon>${e(h)}
      </button>
    `;return a`
      <div id="menu" popover>
        ${t?.available?[r("mdi:download","export",()=>{this.openExport(t)}),r("mdi:upload","import",()=>{this.openImport()})]:o}
        ${this.hassObject?.user?.is_admin?r("mdi:cog","settings",()=>{E(M,!1)}):o}
      </div>
    `}renderChild(e,t,r){let i=r==="history"&&this.weeksBack>0?this.earlier:e;return a`
      ${e.version==="1.6.0"?o:this.renderOutdated()} ${this.renderError()}
      ${r==="today"?this.renderTodayTab(e,t):r==="history"?this.renderHistoryTab(e,i,t):a`<ha-card>${this.renderGrowth(e,t)}</ha-card>`}
      ${this.renderDialogs(e,i??e,t,e.name)}
    `}renderTodayTab(e,t){let{suggestion:r,wake_up:i}=e;return a`
      <div class="columns">
        <ha-card>
          ${this.renderState(e,t,e.name)} ${this.renderActions(e,t)}
          ${this.renderCaregivers(e)} ${e.sound?this.renderSound(e.sound):o}
        </ha-card>
        <ha-card>
          ${r?this.renderSuggestion(r,t):o}
          ${i?this.renderWakeUp(i,t):o} ${this.renderToday(e)}
          ${this.renderPhases(e,c(e),t)}
          <div class="center">${this.renderAdd()}</div>
        </ha-card>
      </div>
    `}renderHistoryTab(e,t,r){let{t:i,weeksBack:h}=this,p=c(e),[w,k]=this.week(p),g=t?.days.find(({day:b})=>b===this.openDay)??(this.showsDayAside?t?.days.at(-1):void 0);return a`
      <div class="columns">
        <ha-card>
          <section aria-labelledby="week">
            <div class="week">
              <button
                class="quiet"
                aria-label=${i("earlier")}
                ?disabled=${w<=e.birth_date}
                @click=${()=>{this.showWeek(h+1)}}
              >
                <ha-icon icon="mdi:chevron-left" aria-hidden="true"></ha-icon>
              </button>
              <h2 id="week" aria-live="polite">${r.period(w,k)}</h2>
              <button
                class="quiet"
                aria-label=${i("later")}
                ?disabled=${h===0}
                @click=${()=>{this.showWeek(h-1)}}
              >
                <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
              </button>
            </div>
            ${t?this.renderDays(t,r):a`<p class="secondary" role="status">
                    ${i(this.hasFailed?"failed":"loading")}
                  </p>`}
          </section>
          <div class="row">
            <label>
              ${i("goToDay")}
              <input
                type="date"
                min=${e.birth_date}
                max=${p}
                .value=${this.openDay??k}
                @change=${b=>{this.showDay(e,D(b))}}
              />
            </label>
            ${this.renderAdd()}
          </div>
        </ha-card>
        ${this.showsDayAside&&t&&g?a`
                <ha-card>
                  <h2>${r.longDay(g.day)}</h2>
                  <div>${this.renderDetails(t,g,r)}</div>
                </ha-card>
              `:o}
      </div>
    `}static{this.styles=[...x.styles,T`
      :host {
        min-height: 100%;
        background: var(--primary-background-color);
      }
      .bar {
        position: sticky;
        z-index: 2;
        top: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 8px;
        border-bottom: var(--app-header-border-bottom, none);
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }
      h1 {
        flex: 1;
        margin: 0;
        font-size: 20px;
        font-weight: 400;
      }
      a {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 44px;
        color: inherit;
        font-weight: 500;
        text-decoration: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .tabs {
        display: flex;
        align-self: stretch;
      }
      .tabs a {
        padding: 0 16px;
        border-bottom: 2px solid transparent;
      }
      .tabs a[aria-current] {
        border-color: currentColor;
      }
      /* Within reach of the thumb, as in the settings of Home Assistant */
      :host([narrow]) .tabs {
        position: fixed;
        right: 0;
        bottom: 0;
        left: 0;
        padding-bottom: var(--safe-area-inset-bottom, 0px);
        border-top: 1px solid var(--schlummer-line);
        background: var(--card-background-color, #fff);
        color: var(--secondary-text-color);
      }
      :host([narrow]) .tabs a {
        flex: 1;
        flex-direction: column;
        gap: 2px;
        min-height: 60px;
        padding: 0;
        border: 0;
        font-size: 12px;
      }
      :host([narrow]) .tabs a[aria-current] {
        color: var(--primary-text-color);
        box-shadow: inset 0 3px var(--primary-color);
      }
      main {
        display: grid;
        gap: 12px;
        max-width: 1080px;
        margin: 0 auto;
        padding: 16px;
      }
      :host([narrow]) main {
        padding: 8px 8px calc(80px + var(--safe-area-inset-bottom, 0px));
      }
      .children {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .children a {
        padding: 8px 18px;
        border: 1px solid transparent;
        border-radius: 22px;
        background: var(--schlummer-soft);
      }
      .children a[aria-current] {
        border-color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 22%, transparent);
      }
      .columns {
        display: grid;
        align-items: start;
        gap: 12px;
      }
      :host(:not([narrow])) .columns {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      ha-card h2 {
        color: inherit;
      }
      .center {
        text-align: center;
      }
      .week {
        display: grid;
        grid-template-columns: 44px 1fr 44px;
        align-items: center;
        text-align: center;
      }
      .week button {
        padding: 0;
      }
      button:disabled {
        opacity: 0.35;
        cursor: default;
      }
      label {
        display: grid;
        gap: 4px;
        color: var(--secondary-text-color);
        font-size: 12px;
      }
      input {
        min-height: 44px;
        padding: 8px 12px;
        border: 1px solid var(--schlummer-line);
        border-radius: 10px;
        background: var(--card-background-color, #fff);
        color: var(--primary-text-color);
        color-scheme: light;
        font: inherit;
        font-size: 16px;
        /* Safari on the iPhone makes it wider than its content otherwise */
        appearance: none;
      }
      :host([dark]) input {
        color-scheme: dark;
      }
      #menu {
        inset: calc(var(--safe-area-inset-top, 0px) + 4px) 8px auto auto;
        margin: 0;
        padding: 8px 0;
        border: 1px solid var(--schlummer-line);
        border-radius: 12px;
        background: var(--card-background-color, #fff);
        color: inherit;
        box-shadow: 0 4px 16px rgb(0 0 0 / 30%);
      }
      #menu:popover-open {
        display: grid;
      }
      #menu button {
        justify-content: flex-start;
        padding: 8px 20px;
        border-radius: 0;
      }
    `]}};n([v({type:Boolean,reflect:!0})],s.prototype,"narrow",2),n([v({attribute:!1})],s.prototype,"route",2),n([l()],s.prototype,"family",2),n([l()],s.prototype,"weeksBack",2),n([l()],s.prototype,"earlier",2),n([l()],s.prototype,"hasFailed",2);customElements.define("schlummer-page",s);export{s as SchlummerPage};
