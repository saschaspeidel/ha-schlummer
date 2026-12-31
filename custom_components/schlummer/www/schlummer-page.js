/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{b as f,c as D,d as l,e as b,f as A,g as _}from"./chunk-LQBVQYFY.js";import{a as C}from"./chunk-4OULIQVF.js";import{a as n,b as w,c as i,e as s,g as v,h,m as g,n as T}from"./chunk-CLL5QQ3D.js";var x={today:"pageToday",history:"pageHistory",growth:"pageGrowth"},y=7,E=`/config/integrations/integration/${f}`,O=p=>p!==void 0&&p in x,o=class extends b{constructor(){super(...arguments);this.narrow=!1;this.family=[];this.weeksBack=0;this.earlier=null;this.hasFailed=!1;this.request=0;this.follow=e=>{_(e,!0)}}get childDevice(){return this.device}get showsGrowth(){return!0}get needsDetails(){return!0}get showsDayAside(){return!this.narrow}get tab(){let e=this.route?.path.split("/")[2];return O(e)?e:"today"}hassChanged(e){let t=D(e).map(r=>{let a=e.devices[r];return{device:r,name:a?.name_by_user||a?.name||""}}).sort((r,a)=>r.name.localeCompare(a.name));JSON.stringify(t)!==JSON.stringify(this.family)&&(this.family=t,this.chooseChild())}willUpdate(e){e.has("route")&&this.chooseChild()}chooseChild(){let e=this.route?.path.split("/")[1],t=this.family.find(({device:r})=>r===e)??this.family[0];t?.device!==this.device&&(this.device=t?.device,this.showWeek(0),this.changeChild())}pathTo(e,t){return`/${f}/${e??""}/${t}`}week(e){let t=g(e,-y*this.weeksBack);return[g(t,1-y),t]}showWeek(e){this.weeksBack=e,this.earlier=null,this.openDay=null,this.loadWeek()}showDay(e,t){let r=l(e);!t||t>r||t<e.birth_date||(this.showWeek(Math.floor(T(t,r)/y)),this.openDay=t)}async loadWeek(){if(this.request+=1,this.hasFailed=!1,this.weeksBack===0||!this.view?.available)return;let{request:e}=this,[t,r]=this.week(l(this.view));try{let a=await this.hassObject?.connection.sendMessagePromise({type:"schlummer/history",device_id:this.device,first:t,last:r});e===this.request&&(this.earlier=a??null)}catch{e===this.request&&(this.hasFailed=!0)}}receive(e){super.receive(e),this.loadWeek()}render(){let{t:e,view:t,clock:r,tab:a}=this;return i`
      <header class="top">
        <div class="bar">
          <ha-menu-button .hass=${this.hassObject} .narrow=${this.narrow}></ha-menu-button>
          <h1>Schlummer</h1>
          <button class="quiet" popovertarget="menu" aria-label=${e("more")}>
            <ha-icon icon="mdi:dots-vertical" aria-hidden="true"></ha-icon>
          </button>
        </div>
        ${this.device?this.renderTabs():s}
      </header>
      ${this.renderMenu()}
      <main>
        ${this.family.length>1?this.renderChildren():s}
        ${this.device?!t||!r?this.renderMessage(e("loading")):t.available?this.renderChild(t,r,a):this.renderMessage(e("unavailable")):this.renderMessage(e("noChildren"))}
      </main>
    `}renderMessage(e){return i`<ha-card><p class="secondary" role="status">${e}</p></ha-card>`}renderTabs(){let{t:e,tab:t}=this;return i`
      <nav class="tabs" aria-label=${e("areas")}>
        ${Object.keys(x).map(r=>i`
            <a
              href=${this.pathTo(this.device,r)}
              aria-current=${r===t?"page":s}
              @click=${this.follow}
            >
              ${e(x[r])}
            </a>
          `)}
      </nav>
    `}renderChildren(){return i`
      <nav class="children" aria-label=${this.t("children")}>
        ${this.family.map(({device:e,name:t})=>i`
            <a
              href=${this.pathTo(e,this.tab)}
              aria-current=${e===this.device?"page":s}
              @click=${this.follow}
              >${t}</a
            >
          `)}
      </nav>
    `}renderMenu(){let{t:e,view:t}=this,r=(a,d,c)=>i`
      <button class="quiet" popovertarget="menu" popovertargetaction="hide" @click=${c}>
        <ha-icon icon=${a} aria-hidden="true"></ha-icon>${e(d)}
      </button>
    `;return i`
      <div id="menu" popover>
        ${t?.available?[r("mdi:download","export",()=>{this.openExport(t)}),r("mdi:upload","import",()=>{this.openImport()})]:s}
        ${this.hassObject?.user?.is_admin?r("mdi:cog","settings",()=>{A(E,!1)}):s}
      </div>
    `}renderChild(e,t,r){let a=r==="history"&&this.weeksBack>0?this.earlier:e;return i`
      ${e.version==="1.8.0"?s:this.renderOutdated()} ${this.renderError()}
      ${r==="today"?this.renderTodayTab(e,t):r==="history"?this.renderHistoryTab(e,a,t):i`<ha-card>${this.renderGrowth(e,t)}</ha-card>`}
      ${this.renderDialogs(e,a??e,t,e.name)}
    `}renderTodayTab(e,t){let{suggestion:r,wake_up:a}=e;return i`
      <div class="columns">
        <ha-card>
          ${this.renderState(e,t,e.name)} ${this.renderActions(e,t)}
          ${this.renderCaregivers(e)} ${e.sound?this.renderSound(e.sound):s}
        </ha-card>
        <ha-card>
          ${r&&!e.settling?this.renderSuggestion(r,t):s}
          ${a?this.renderWakeUp(a,t):s} ${this.renderToday(e)}
          ${this.renderPhases(e,l(e),t)}
          <div class="center">${this.renderAdd()}</div>
        </ha-card>
      </div>
    `}renderHistoryTab(e,t,r){let{t:a,weeksBack:d}=this,c=l(e),[$,k]=this.week(c),u=t?.days.find(({day:m})=>m===this.openDay)??(this.showsDayAside?t?.days.at(-1):void 0);return i`
      <div class="columns">
        <ha-card>
          <section aria-labelledby="week">
            <div class="week">
              <button
                class="quiet"
                aria-label=${a("earlier")}
                ?disabled=${$<=e.birth_date}
                @click=${()=>{this.showWeek(d+1)}}
              >
                <ha-icon icon="mdi:chevron-left" aria-hidden="true"></ha-icon>
              </button>
              <h2 id="week" aria-live="polite">${r.period($,k)}</h2>
              <button
                class="quiet"
                aria-label=${a("later")}
                ?disabled=${d===0}
                @click=${()=>{this.showWeek(d-1)}}
              >
                <ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
              </button>
            </div>
            ${t?this.renderDays(t,r):i`<p class="secondary" role="status">
                    ${a(this.hasFailed?"failed":"loading")}
                  </p>`}
          </section>
          <div class="row">
            <label>
              ${a("goToDay")}
              <input
                type="date"
                min=${e.birth_date}
                max=${c}
                .value=${this.openDay??k}
                @change=${m=>{this.showDay(e,C(m))}}
              />
            </label>
            ${this.renderAdd()}
          </div>
        </ha-card>
        ${this.showsDayAside&&t&&u?i`
                <ha-card>
                  <h2>${r.longDay(u.day)}</h2>
                  <div>${this.renderDetails(t,u,r)}</div>
                </ha-card>
              `:s}
      </div>
    `}static{this.styles=[...b.styles,w`
      :host {
        /* The page keeps clear of the notch and the status bar itself (handle_safe_area) */
        --schlummer-top: var(--safe-area-inset-top, 0px);
        --schlummer-bottom: var(--safe-area-inset-bottom, 0px);
        --schlummer-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, 0px));
        --schlummer-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, 0px));
        min-height: 100%;
        background: var(--primary-background-color);
      }
      .top {
        position: sticky;
        z-index: 2;
        top: 0;
        padding: var(--schlummer-top) var(--schlummer-right) 0 var(--schlummer-left);
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }
      .bar {
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 8px;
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
        padding: 0 8px;
        overflow-x: auto;
        border-bottom: 1px solid var(--divider-color);
        scrollbar-width: none;
      }
      .tabs a {
        padding: 0 16px;
        border-bottom: 2px solid transparent;
        white-space: nowrap;
      }
      .tabs a[aria-current] {
        border-color: currentColor;
      }
      main {
        display: grid;
        gap: 12px;
        max-width: 1080px;
        margin: 0 auto;
        padding: 16px calc(16px + var(--schlummer-right)) calc(16px + var(--schlummer-bottom))
          calc(16px + var(--schlummer-left));
      }
      :host([narrow]) main {
        padding: 8px calc(8px + var(--schlummer-right)) calc(16px + var(--schlummer-bottom))
          calc(8px + var(--schlummer-left));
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
        inset: calc(var(--schlummer-top) + 4px) calc(var(--schlummer-right) + 8px) auto auto;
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
    `]}};n([v({type:Boolean,reflect:!0})],o.prototype,"narrow",2),n([v({attribute:!1})],o.prototype,"route",2),n([h()],o.prototype,"family",2),n([h()],o.prototype,"weeksBack",2),n([h()],o.prototype,"earlier",2),n([h()],o.prototype,"hasFailed",2);customElements.define("schlummer-page",o);export{o as SchlummerPage};
