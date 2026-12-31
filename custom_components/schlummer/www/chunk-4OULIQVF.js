/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{a as s,b as $,c as n,d as P,e as u,f as k,g as a,h as l,i as _,m as L,o as w,p as R,r as O,u as I,v as q,w as H}from"./chunk-CLL5QQ3D.js";var h=class extends k{constructor(){super(...arguments);this.dark=!1;this.entry=null;this.isOpen=!1;this.error=null;this.confirmDelete=!1;this.busy=!1}async show(e){this.setEntry(e),this.isOpen=!0,await this.updateComplete,this.dialog.showModal()}setEntry(e){this.entry=e,this.error=null,this.confirmDelete=!1,e&&this.load(e)}close(){this.dialog.close()}closed(){this.isOpen=!1,this.entry=null}submit(e){e.preventDefault(),this.busy||this.save()}async send(e,t){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1,this.error===null&&this.close())}render(){let{entry:e}=this;return n`
      <dialog aria-labelledby="title" @close=${this.closed}>
        ${this.isOpen?n`
                <form novalidate @submit=${this.submit}>
                  ${this.renderConflict(e)} ${this.renderFields(e)}
                  ${this.error?n`<div class="alert" role="alert">${this.error}</div>`:u}
                  ${e&&this.confirmDelete?this.renderDeleteQuestion(e):this.renderButtons(e)}
                </form>
              `:u}
      </dialog>
    `}renderConflict(e){let{latest:t}=this;return!e||this.busy||t?.revision===e.revision?u:n`
      <div class="alert" role="alert">
        <span>${this.t(t?"changedMeanwhile":"deletedMeanwhile")}</span>
        ${t?n`
                <button type="button" @click=${()=>this.setEntry(t)}>
                  ${this.t("loadNew")}
                </button>
              `:u}
      </div>
    `}renderButtons(e){let{t}=this;return n`
      <div class="buttons">
        ${e?n`
                <button type="button" class="danger" @click=${this.askToDelete}>
                  ${t("delete")}
                </button>
              `:u}
        <span class="space"></span>
        <button type="button" class="quiet" @click=${this.close}>${t("cancel")}</button>
        <button class="primary">${t("save")}</button>
      </div>
    `}async askToDelete(){this.confirmDelete=!0,await this.updateComplete,this.renderRoot.querySelector("#keep")?.focus()}renderDeleteQuestion(e){let{t}=this;return n`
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
    `}};s([a({attribute:!1})],h.prototype,"t",2),s([a({attribute:!1})],h.prototype,"run",2),s([a({attribute:!1})],h.prototype,"latest",2),s([a({type:Boolean,reflect:!0})],h.prototype,"dark",2),s([l()],h.prototype,"entry",2),s([l()],h.prototype,"isOpen",2),s([l()],h.prototype,"error",2),s([l()],h.prototype,"confirmDelete",2),s([l()],h.prototype,"busy",2),s([_("dialog")],h.prototype,"dialog",2);function m(f){return f.target.value}var T=$`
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
`;var B=90,x=class extends k{constructor(){super(...arguments);this.dark=!1;this.first="";this.last="";this.error=null}open(e){this.first=L(e,1-B),this.last=e,this.error=null,this.dialog.showModal()}async submit(e){if(e.preventDefault(),!this.first||!this.last||this.last<this.first){this.error=this.t("invalidPeriod");return}this.error=null,await this.download(this.first,this.last)?this.dialog.close():this.error=this.t("failed")}render(){let{t:e}=this;return n`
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
              @change=${t=>{this.first=m(t)}}
            />
          </label>
          <label>
            ${e("lastDay")}
            <input
              type="date"
              name="last"
              .value=${this.last}
              @change=${t=>{this.last=m(t)}}
            />
          </label>
          ${this.error?n`<div class="alert" role="alert">${this.error}</div>`:u}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${()=>this.dialog.close()}>
              ${e("cancel")}
            </button>
            <button class="primary">${e("download")}</button>
          </div>
        </form>
      </dialog>
    `}static{this.styles=[w,T]}};s([a({attribute:!1})],x.prototype,"t",2),s([a({attribute:!1})],x.prototype,"download",2),s([a({type:Boolean,reflect:!0})],x.prototype,"dark",2),s([l()],x.prototype,"first",2),s([l()],x.prototype,"last",2),s([l()],x.prototype,"error",2),s([_("dialog")],x.prototype,"dialog",2);customElements.define("schlummer-export-dialog",x);var K={weight:"kg",height:"cm"},z={weight:2,height:1},Q=220,V={left:30,right:34,top:8,bottom:22},v=class extends k{constructor(){super(...arguments);this.today="";this.curves=null;this.dark=!1;this.kind="weight";this.selected=null;this.showsList=!1;this.width=340;this.observer=new ResizeObserver(([e])=>{e&&e.contentRect.width>0&&(this.width=Math.round(e.contentRect.width))})}connectedCallback(){super.connectedCallback(),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this.observer.disconnect()}render(){let{t:e,view:t}=this;return n`
      <section aria-labelledby="growth">
        <div class="row">
          <h3 id="growth">${e("growth")}</h3>
          <button class="quiet" @click=${()=>this.edit(null)}>
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${e("addMeasurement")}
          </button>
        </div>
        ${t.measurements.length===0?n`<p class="secondary">${e("noMeasurements")}</p>`:this.renderContent(t.measurements)}
      </section>
    `}renderContent(e){let{t,showsList:r}=this;return n`
      <div class="chips" role="group" aria-label=${t("growth")}>
        ${["weight","height"].map(i=>n`
            <button
              aria-pressed=${i===this.kind}
              @click=${()=>{this.kind=i,this.selected=null}}
            >
              ${t(i)}
            </button>
          `)}
      </div>
      ${this.renderCourse(e)}
      <p class="secondary small">${t(this.view.percentiles?"percentileHelp":"noSex")}</p>
      <button
        class="quiet list"
        aria-expanded=${r}
        @click=${()=>{this.showsList=!r}}
      >
        <ha-icon icon=${r?"mdi:chevron-up":"mdi:chevron-down"} aria-hidden="true">
        </ha-icon>
        ${t("allMeasurements",{count:e.length})}
      </button>
      ${r?n`
              <ul>
                ${[...e].reverse().map(i=>this.renderMeasurement(i))}
              </ul>
            `:u}
    `}renderCourse(e){let{t,clock:r,kind:i}=this,o=R(e,i),c=o.at(-1);if(!c)return n`<p class="secondary">${t("noMeasurements")}</p>`;let p={...V,width:this.width,height:Q},y=O(o,this.curves,i,this.view.birth_date,this.today,p),d=o.find(b=>b.measurement.id===this.selected)??c;return n`
      <p class="shown" aria-live="off">
        <strong>${this.format(i,d.value)}</strong>
        ${d.percentile===null?u:n`<span>${this.rank(d.percentile)}</span>`}
        <span class="secondary">${r.date(d.measurement.day)}</span>
      </p>
      ${this.renderChart(y,p,d.measurement.id)}
    `}renderChart(e,t,r){let{t:i,kind:o}=this,c=t.width-t.right,p=t.height-t.bottom,y=e.points.find(d=>d.measurement.id===this.selected);return n`
      <svg
        role="img"
        aria-label=${i(o==="weight"?"weightChart":"heightChart")}
        width=${t.width}
        height=${t.height}
        @pointermove=${d=>this.select(d,e)}
        @pointerdown=${d=>this.select(d,e)}
        @pointerleave=${()=>{this.selected=null}}
      >
        ${e.values.map(({value:d,y:b})=>P`
            <line class="grid" x1=${t.left} x2=${c} y1=${b} y2=${b} />
            <text x=${t.left-6} y=${b} dy="0.35em" text-anchor="end">
              ${this.clock.number(d,1)}
            </text>`)}
        ${e.ages.map(({months:d,x:b})=>P`
            <text x=${b} y=${p+16} text-anchor="middle">${d}</text>`)}
        ${e.curves.map(({percentile:d,path:b,x:C,y:A,hasLabel:F})=>P`
            <path class=${d===50?"curve median":"curve"} d=${b} />
            ${F?P`<text x=${C+8} y=${A} dy="0.35em">P${d}</text>`:u}`)}
        ${y?P`<line class="marker" x1=${y.x} x2=${y.x} y1=${t.top} y2=${p} />`:u}
        <path class="line" d=${e.line} />
        ${e.points.map(({measurement:d,x:b,y:C})=>P`
            <circle cx=${b} cy=${C} r=${d.id===r?6:4} />`)}
      </svg>
    `}select(e,t){let r=e.currentTarget.getBoundingClientRect().left,i=e.clientX-r,o=p=>Math.abs(p.x-i),c=t.points.reduce((p,y)=>o(y)<o(p)?y:p);this.selected=c.measurement.id}format(e,t){return`${this.clock.number(t,z[e])}\xA0${K[e]}`}rank(e){let t=e<1?"< 1":e>99?"> 99":Math.round(e);return this.t("percentile",{value:t})}renderMeasurement(e){let{t,clock:r}=this,i=r.date(e.day),o=["weight","height"].flatMap(c=>{let[p]=R([e],c);if(!p)return[];let y=p.percentile===null?"":` (${this.rank(p.percentile)})`;return[`${this.format(c,p.value)}${y}`]});return n`
      <li>
        <div>
          <strong>${i}</strong>
          <p class="secondary">${o.join(" \xB7 ")}</p>
        </div>
        <button class="quiet" aria-label=${`${t("edit")}: ${i}`} @click=${()=>this.edit(e)}>
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}static{this.styles=[w,$`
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
    `]}};s([a({attribute:!1})],v.prototype,"t",2),s([a({attribute:!1})],v.prototype,"clock",2),s([a({attribute:!1})],v.prototype,"view",2),s([a({attribute:!1})],v.prototype,"today",2),s([a({attribute:!1})],v.prototype,"curves",2),s([a({attribute:!1})],v.prototype,"edit",2),s([a({type:Boolean,reflect:!0})],v.prototype,"dark",2),s([l()],v.prototype,"kind",2),s([l()],v.prototype,"selected",2),s([l()],v.prototype,"showsList",2),s([l()],v.prototype,"width",2);customElements.define("schlummer-growth",v);var g=class extends k{constructor(){super(...arguments);this.child="";this.dark=!1;this.file=null;this.result=null;this.isDone=!1;this.busy=!1;this.error=null}open(){this.reset(),this.input&&(this.input.value=""),this.dialog.showModal()}reset(){this.file=null,this.result=null,this.isDone=!1,this.error=null}async choose(e){let t=e.target.files?.[0];this.reset(),t&&(this.file=t,await this.transfer(t,!0))}async submit(e){e.preventDefault(),this.file&&this.canImport&&await this.transfer(this.file,!1)}async transfer(e,t){if(this.busy)return;this.busy=!0,this.error=null;let r=await this.send(e,t);if(this.busy=!1,e===this.file){if(typeof r=="string"){this.error=r;return}this.result=r,this.isDone=!t}}get canImport(){let{result:e}=this;return!this.busy&&!this.isDone&&!!e&&e.sleeps+e.measurements>0}render(){let{t:e}=this;return n`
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
            ${this.busy?n`<p>${e("loading")}</p>`:u}
            ${this.result?this.renderResult(this.result):u}
          </div>
          ${this.error?n`<div class="alert" role="alert">${this.error}</div>`:u}
          <div class="buttons">
            <span class="space"></span>
            <button type="button" class="quiet" @click=${()=>this.dialog.close()}>
              ${e(this.isDone?"close":"cancel")}
            </button>
            ${this.isDone?u:n`<button class="primary" ?disabled=${!this.canImport}>
                    ${e("importNow")}
                  </button>`}
          </div>
        </form>
      </dialog>
    `}renderResult(e){let{t}=this,r=[["importSleeps",e.sleeps],["importMeasurements",e.measurements],["importKnown",e.known],["importSkipped",e.skipped]];return n`
      <p><strong>${t(this.isDone?"importDone":"importPreview")}</strong></p>
      <ul>
        ${r.map(([i,o])=>n`<li>${t(i,{count:o})}</li>`)}
      </ul>
      ${e.problems.length>0?n`
              <details>
                <summary>${t("importProblems")}</summary>
                <ul>
                  ${e.problems.map(({line:i,key:o})=>n`
                      <li>${t("importLine",{line:i})}: ${this.reason(o)}</li>
                    `)}
                </ul>
                ${e.skipped>e.problems.length?n`<p>
                        ${t("importMore",{count:e.skipped-e.problems.length})}
                      </p>`:u}
              </details>
            `:u}
    `}static{this.styles=[w,T,$`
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
    `]}};s([a({attribute:!1})],g.prototype,"t",2),s([a({attribute:!1})],g.prototype,"send",2),s([a({attribute:!1})],g.prototype,"reason",2),s([a({attribute:!1})],g.prototype,"child",2),s([a({type:Boolean,reflect:!0})],g.prototype,"dark",2),s([l()],g.prototype,"file",2),s([l()],g.prototype,"result",2),s([l()],g.prototype,"isDone",2),s([l()],g.prototype,"busy",2),s([l()],g.prototype,"error",2),s([_("dialog")],g.prototype,"dialog",2),s([_("input")],g.prototype,"input",2);customElements.define("schlummer-import-dialog",g);function D(f){return f===""?null:Number(f)}var M=class extends h{constructor(){super(...arguments);this.birthDate="";this.today="";this.draft={day:"",weight:"",height:""};this.deleteQuestion="deleteMeasurementQuestion"}async open(e){this.draft={day:this.today,weight:"",height:""},await this.show(e)}load(e){this.draft={day:e.day,weight:String(e.weight??""),height:String(e.height??"")}}set(e){this.draft={...this.draft,...e}}async save(){let{entry:e}=this,{day:t,weight:r,height:i}=this.draft,o=[...this.renderRoot.querySelectorAll("input")];if(!t||o.some(p=>p.validity.badInput)){this.error=this.t("invalidMeasurement");return}let c={day:t,weight:D(r),height:D(i)};await this.send(e?"update_measurement":"create_measurement",e?{measurement_id:e.id,revision:e.revision,...c}:c)}async deleteEntry(e){await this.send("delete_measurement",{measurement_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:r}=this;return n`
      <h2 id="title">${t(e?"editMeasurement":"addMeasurement")}</h2>
      <label>
        ${t("day")}
        <input
          type="date"
          name="day"
          required
          min=${this.birthDate}
          max=${this.today}
          .value=${r.day}
          @change=${i=>this.set({day:m(i)})}
        />
      </label>
      <div class="values">
        ${["weight","height"].map(i=>n`
            <label>
              ${t(i)} (${i==="weight"?"kg":"cm"})
              <input
                type="number"
                inputmode="decimal"
                step="any"
                name=${i}
                .value=${r[i]}
                @input=${o=>this.set({[i]:m(o)})}
              />
            </label>
          `)}
      </div>
    `}static{this.styles=[w,T,$`
      .values {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
    `]}};s([a({attribute:!1})],M.prototype,"birthDate",2),s([a({attribute:!1})],M.prototype,"today",2),s([l()],M.prototype,"draft",2);customElements.define("schlummer-measurement-dialog",M);var N=["bed","stroller","car","carrier","other"];var E=class extends h{constructor(){super(...arguments);this.caregivers=[];this.interruptionMinutes=5;this.original=null;this.deleteQuestion="deleteQuestion"}async open(e,t,r){this.original=null,this.draft={type:"",start:this.clock.local(t-3600*1e3),end:this.clock.local(t),laidDown:"",interruptions:[],location:I,caregiver:r??"",note:""},await this.show(e)}load(e){this.draft=q(e,this.clock),this.original=structuredClone(this.draft)}set(e){this.draft={...this.draft,...e}}setInterruption(e,t){this.set({interruptions:this.draft.interruptions.map((r,i)=>i===e?{...r,...t}:r)})}addInterruption(){let e=this.draft.start.slice(11,16),t=String(this.interruptionMinutes);this.set({interruptions:[...this.draft.interruptions,{time:e,minutes:t}]})}async save(){let{draft:e,original:t,entry:r}=this;if(!e.start){this.error=this.t("invalidTime");return}let i=c=>c.time!==""&&Number(c.minutes)>0&&Number(c.minutes)<=1440;if(!e.interruptions.every(i)){this.error=this.t("invalidDuration");return}let o=H(e,t,r);if(r&&Object.keys(o).length===0){this.close();return}await this.send(r?"update_sleep":"create_sleep",r?{sleep_id:r.id,revision:r.revision,...o}:o)}async deleteEntry(e){await this.send("delete_sleep",{sleep_id:e.id,revision:e.revision})}renderFields(e){let{t,draft:r}=this;return n`
      <h2 id="title">${t(e?"editSleep":"add")}</h2>
      <fieldset>
        <legend>${t("type")}</legend>
        <div class="chips">
          ${(e?["nap","night"]:["","nap","night"]).map(i=>n`
              <button
                type="button"
                aria-pressed=${r.type===i}
                @click=${()=>this.set({type:i})}
              >
                ${t(i||"automatic")}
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
          .value=${r.start}
          @change=${i=>this.set({start:m(i)})}
        />
      </label>
      <label>
        ${t("end")}
        <input
          type="datetime-local"
          name="end"
          aria-describedby="end-help"
          .value=${r.end}
          @change=${i=>this.set({end:m(i)})}
        />
        <small id="end-help" class="secondary">${t("endHelp")}</small>
      </label>
      <label>
        ${t("laidDown")}
        <input
          type="datetime-local"
          name="laid-down"
          aria-describedby="laid-down-help"
          .value=${r.laidDown}
          @change=${i=>this.set({laidDown:m(i)})}
        />
        <small id="laid-down-help" class="secondary">${t("laidDownHelp")}</small>
      </label>
      <fieldset>
        <legend>${t("interruptions")}</legend>
        ${r.interruptions.map((i,o)=>this.renderInterruption(i,o))}
        <button type="button" @click=${this.addInterruption}>
          <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${t("addInterruption")}
        </button>
      </fieldset>
      <label>
        ${t("location")}
        <select name="location" @change=${i=>this.set({location:m(i)})}>
          <option value="" ?selected=${r.location===""}>${t("noLocation")}</option>
          ${N.map(i=>n`
              <option value=${i} ?selected=${r.location===i}>
                ${t(i)}
              </option>
            `)}
        </select>
      </label>
      <label>
        ${t("caregiver")}
        <select
          name="caregiver"
          @change=${i=>this.set({caregiver:m(i)})}
        >
          <option value="" ?selected=${r.caregiver===""}>${t("nobody")}</option>
          ${this.selectableCaregivers(e).map(({id:i,label:o})=>n`
              <option value=${i} ?selected=${r.caregiver===i}>${o}</option>
            `)}
        </select>
      </label>
      <label>
        ${t("note")}
        <textarea
          name="note"
          rows="2"
          maxlength="1000"
          .value=${r.note}
          @input=${i=>this.set({note:m(i)})}
        ></textarea>
      </label>
    `}renderInterruption(e,t){let{t:r}=this;return n`
      <div class="interruption">
        <label>
          ${r("time")}
          <input
            type="time"
            .value=${e.time}
            @change=${i=>this.setInterruption(t,{time:m(i)})}
          />
        </label>
        <label>
          ${r("duration")}
          <input
            type="number"
            inputmode="decimal"
            min="1"
            max="1440"
            .value=${e.minutes}
            @input=${i=>this.setInterruption(t,{minutes:m(i)})}
          />
        </label>
        <button
          type="button"
          class="quiet"
          aria-label=${`${r("remove")}: ${r("interruption")} ${e.time}`}
          @click=${()=>this.set({interruptions:this.draft.interruptions.filter((i,o)=>o!==t)})}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `}selectableCaregivers(e){let t=e?.caregiver_id??e?.caregiver_label;return!e||!t||this.caregivers.some(r=>r.id===t)?this.caregivers:[...this.caregivers,{id:t,label:e.caregiver_label??t}]}static{this.styles=[w,T,$`
      .interruption {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        align-items: end;
        gap: 8px;
      }
    `]}};s([a({attribute:!1})],E.prototype,"clock",2),s([a({attribute:!1})],E.prototype,"caregivers",2),s([a({attribute:!1})],E.prototype,"interruptionMinutes",2),s([l()],E.prototype,"draft",2);customElements.define("schlummer-sleep-dialog",E);export{m as a};
