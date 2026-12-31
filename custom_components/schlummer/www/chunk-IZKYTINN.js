/*! Schlummer. Author: Sascha Speidel. License: GPL-3.0-only. Source: frontend/src */
import{a as u,b as k,c as a,d as w,e as p,f as C,g as T,h as m,i as v,j as g,k as b,l as A,o as M,q as L,s as x,t as S}from"./chunk-24QUDMCO.js";var E={asleep:"Asleep",awake:"Awake",noData:"No sleep recorded yet",since:"since {time}",net:"{duration} net",sleepStarted:"Fell asleep",sleepEnded:"Got up",interruption:"Interruption",addInterruption:"Add interruption",interruptionCount:"{count} interruptions",interruptionCountOne:"1 interruption",lastInterruption:"Interruption at {time}",undo:"Undo",minutes:"{count} min",minutesLong:"{count} minutes",caregiver:"Caregiver",nobody:"Nobody",sound:"Sound",startSound:"Start for {duration}",stopSound:"Stop",soundRemaining:"{duration} left",soundStopping:"Stops as soon as the player can be reached",timer:"Timer",nextSleep:"Next sleep",in:"in {duration}",now:"now",overdue:"{duration} overdue",around:"around {time}",originally:"originally {time}",wakeUp:"Waking up",anyTime:"Any time now",between:"Possible from {from} to {to}",bedtime:"Bedtime around {time}",basis_habits:"Based on the last 14 days, not medical advice",basis_own:"Based on your own wake window, not medical advice",basis_age:"Guide values for the age, not medical advice",today:"Today",timeAwake:"Awake",naps:"Naps",nightSleep:"Night sleep",interruptions:"Interruptions",history:"Last 7 days",add:"Add sleep",nap:"Nap",night:"Night",daySummary:"Night {night}, {count} naps {naps}",daySummaryOne:"Night {night}, 1 nap {naps}",noSleep:"No sleep recorded",edit:"Edit",editSleep:"Edit sleep",ongoing:"ongoing",type:"Type",automatic:"Automatic",start:"Start",end:"End",endHelp:"Leave empty while the child is still asleep",time:"Time",duration:"Duration in minutes",remove:"Remove",location:"Place",noLocation:"Not specified",bed:"Bed",stroller:"Stroller",car:"Car",carrier:"Carrier",other:"Other",note:"Note",save:"Save",cancel:"Cancel",close:"Close",delete:"Delete",deleteQuestion:"Delete this sleep for good?",changedMeanwhile:"Somebody else changed this entry while you were editing it.",deletedMeanwhile:"Somebody else deleted this entry.",loadNew:"Load new values",invalidTime:"Enter a valid start.",invalidDuration:"Every interruption needs a time and a duration of 1 to 1440 minutes.",growth:"Weight and height",weight:"Weight",height:"Height",addMeasurement:"Add measurement",editMeasurement:"Edit measurement",noMeasurements:"No measurements yet",allMeasurements:"All measurements ({count})",day:"Day",percentile:"percentile {value}",weightChart:"Weight by age in months. The list below has all values.",heightChart:"Height by age in months. The list below has all values.",percentileHelp:"By age in months, with the percentiles P3, P15, P50, P85 and P97. P50 means that half of all children are at or below this value (WHO Child Growth Standards, up to 5 years).",noSex:"By age in months. For WHO percentiles, set the sex in the settings of the child.",invalidMeasurement:"Enter a day and valid numbers.",deleteMeasurementQuestion:"Delete this measurement for good?",export:"Export as CSV",exportHelp:"Sleep and measurements of a period, for a spreadsheet or the pediatrician. The file contains notes and names of caregivers.",firstDay:"First day",lastDay:"Last day",download:"Download",invalidPeriod:"The last day has to be after the first day.",import:"Import CSV",importHelp:"Adds sleep and measurements to {name}, from a file in the format of the export. Existing entries stay as they are. An import cannot be undone in one step, so create a backup of Home Assistant before.",file:"CSV file",importNow:"Import",importPreview:"Will be imported:",importDone:"Imported:",importSleeps:"Sleep phases: {count}",importMeasurements:"Measurements: {count}",importKnown:"Already recorded: {count}",importSkipped:"Skipped because of problems: {count}",importProblems:"Show problems",importLine:"Line {line}",importMore:"And {count} more",failed:"That did not work. Check the connection to Home Assistant and try again.",selectChild:"Select a child in the settings of this card.",unavailable:"Schlummer is not running, or this child does not exist anymore.",loading:"Loading \u2026",outdated:"This view is outdated. Reload the page.",reload:"Reload",cardDescription:"Record a child's sleep and see when the next one is due",pageToday:"Today",pageHistory:"History",pageGrowth:"Growth",children:"Children",areas:"Areas",more:"More",settings:"Settings",noChildren:"Add a child in the settings of Schlummer first.",earlier:"Earlier week",later:"Later week",goToDay:"Go to day",configChild:"Child",configName:"Name (optional)",configSections:"Sections",configActions:"Buttons",configCaregiver:"Caregiver",configSound:"Sound",configSuggestion:"Next sleep",configToday:"Today's values",configAge:"Age",configHistory:"Last 7 days",configGrowth:"Weight and height",configExport:"CSV export and import"},z={asleep:"Schl\xE4ft",awake:"Wach",noData:"Noch kein Schlaf erfasst",since:"seit {time}",net:"{duration} netto",sleepStarted:"Eingeschlafen",sleepEnded:"Aufgestanden",interruption:"Unterbrechung",addInterruption:"Unterbrechung hinzuf\xFCgen",interruptionCount:"{count} Unterbrechungen",interruptionCountOne:"1 Unterbrechung",lastInterruption:"Unterbrechung um {time}",undo:"R\xFCckg\xE4ngig",minutes:"{count} min",minutesLong:"{count} Minuten",caregiver:"Bezugsperson",nobody:"Niemand",sound:"Einschlafger\xE4usch",startSound:"F\xFCr {duration} starten",stopSound:"Stoppen",soundRemaining:"Noch {duration}",soundStopping:"Stoppt, sobald der Player erreichbar ist",timer:"Timer",nextSleep:"N\xE4chster Schlaf",in:"in {duration}",now:"jetzt",overdue:"seit {duration} f\xE4llig",around:"gegen {time}",originally:"urspr\xFCnglich {time}",wakeUp:"Aufwachen",anyTime:"Jederzeit",between:"M\xF6glich von {from} bis {to}",bedtime:"Bettzeit gegen {time}",basis_habits:"Aus den letzten 14 Tagen, kein medizinischer Rat",basis_own:"Aus deinem eigenen Wachfenster, kein medizinischer Rat",basis_age:"Richtwerte f\xFCr das Alter, kein medizinischer Rat",today:"Heute",timeAwake:"Wachzeit",naps:"Nickerchen",nightSleep:"Nachtschlaf",interruptions:"Unterbrechungen",history:"Letzte 7 Tage",add:"Schlaf nachtragen",nap:"Nickerchen",night:"Nacht",daySummary:"Nacht {night}, {count} Nickerchen {naps}",daySummaryOne:"Nacht {night}, 1 Nickerchen {naps}",noSleep:"Kein Schlaf erfasst",edit:"Bearbeiten",editSleep:"Schlaf bearbeiten",ongoing:"l\xE4uft",type:"Art",automatic:"Automatisch",start:"Beginn",end:"Ende",endHelp:"Leer lassen, solange das Kind noch schl\xE4ft",time:"Uhrzeit",duration:"Dauer in Minuten",remove:"Entfernen",location:"Ort",noLocation:"Keine Angabe",bed:"Bett",stroller:"Kinderwagen",car:"Auto",carrier:"Trage",other:"Anderer Ort",note:"Notiz",save:"Speichern",cancel:"Abbrechen",close:"Schlie\xDFen",delete:"L\xF6schen",deleteQuestion:"Diesen Schlaf endg\xFCltig l\xF6schen?",changedMeanwhile:"Jemand anderes hat diesen Eintrag ge\xE4ndert, w\xE4hrend du ihn bearbeitet hast.",deletedMeanwhile:"Jemand anderes hat diesen Eintrag gel\xF6scht.",loadNew:"Neue Werte laden",invalidTime:"Gib einen g\xFCltigen Beginn ein.",invalidDuration:"Jede Unterbrechung braucht eine Uhrzeit und eine Dauer von 1 bis 1440 Minuten.",growth:"Gewicht und Gr\xF6\xDFe",weight:"Gewicht",height:"Gr\xF6\xDFe",addMeasurement:"Messwert erfassen",editMeasurement:"Messwert bearbeiten",noMeasurements:"Noch keine Messwerte",allMeasurements:"Alle Messwerte ({count})",day:"Tag",percentile:"Perzentil {value}",weightChart:"Gewicht nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",heightChart:"Gr\xF6\xDFe nach Alter in Monaten. Die Liste darunter enth\xE4lt alle Werte.",percentileHelp:"Nach Alter in Monaten, mit den Perzentilen P3, P15, P50, P85 und P97. P50 hei\xDFt: Die H\xE4lfte aller Kinder liegt bei oder unter diesem Wert (WHO-Wachstumsstandards, bis 5 Jahre).",noSex:"Nach Alter in Monaten. F\xFCr WHO-Perzentilen gib in den Einstellungen des Kindes das Geschlecht an.",invalidMeasurement:"Gib einen Tag und g\xFCltige Zahlen ein.",deleteMeasurementQuestion:"Diesen Messwert endg\xFCltig l\xF6schen?",export:"Als CSV exportieren",exportHelp:"Schlaf und Messwerte eines Zeitraums, f\xFCr eine Tabellenkalkulation oder die Kinderarztpraxis. Die Datei enth\xE4lt Notizen und Namen von Bezugspersonen.",firstDay:"Erster Tag",lastDay:"Letzter Tag",download:"Herunterladen",invalidPeriod:"Der letzte Tag muss nach dem ersten Tag liegen.",import:"CSV importieren",importHelp:"Erg\xE4nzt Schlaf und Messwerte bei {name}, aus einer Datei im Format des Exports. Vorhandene Eintr\xE4ge bleiben unver\xE4ndert. Ein Import l\xE4sst sich nicht in einem Schritt r\xFCckg\xE4ngig machen, lege deshalb vorher ein Backup von Home Assistant an.",file:"CSV-Datei",importNow:"Importieren",importPreview:"Wird importiert:",importDone:"Importiert:",importSleeps:"Schlafphasen: {count}",importMeasurements:"Messwerte: {count}",importKnown:"Schon erfasst: {count}",importSkipped:"Wegen Problemen ausgelassen: {count}",importProblems:"Probleme anzeigen",importLine:"Zeile {line}",importMore:"Und {count} weitere",failed:"Das hat nicht geklappt. Pr\xFCfe die Verbindung zu Home Assistant und versuche es noch einmal.",selectChild:"W\xE4hle in den Einstellungen dieser Karte ein Kind aus.",unavailable:"Schlummer l\xE4uft gerade nicht, oder dieses Kind gibt es nicht mehr.",loading:"Wird geladen \u2026",outdated:"Diese Ansicht ist veraltet. Lade die Seite neu.",reload:"Neu laden",cardDescription:"Schlaf eines Kindes erfassen und sehen, wann der n\xE4chste ansteht",pageToday:"Heute",pageHistory:"Verlauf",pageGrowth:"Wachstum",children:"Kinder",areas:"Bereiche",more:"Mehr",settings:"Einstellungen",noChildren:"F\xFCge zuerst in den Einstellungen von Schlummer ein Kind hinzu.",earlier:"Fr\xFChere Woche",later:"Sp\xE4tere Woche",goToDay:"Zum Tag springen",configChild:"Kind",configName:"Name (optional)",configSections:"Bereiche",configActions:"Schaltfl\xE4chen",configCaregiver:"Bezugsperson",configSound:"Einschlafger\xE4usch",configSuggestion:"N\xE4chster Schlaf",configToday:"Tageswerte",configAge:"Alter",configHistory:"Letzte 7 Tage",configGrowth:"Gewicht und Gr\xF6\xDFe",configExport:"CSV-Export und -Import"};function D(d){let i=d.toLowerCase().startsWith("de")?z:E;return(e,t={})=>i[e].replace(/\{(\w+)\}/g,(r,n)=>String(t[n]??r))}var $="schlummer",O=1e4,I=5e3;function q(d){let i=Object.values(d.entities).map(e=>e?.platform===$?e.device_id:void 0);return[...new Set(i.filter(e=>e!==void 0))]}function y(d){return d.days.at(-1)?.day??d.now.slice(0,10)}var N=()=>import("./details-ZV3OYHAX.js"),l=class extends C{constructor(){super(...arguments);this.error=null;this.openDay=null;this.editedId=null;this.editedMeasurement=null;this.curves=null;this.now=Date.now();this.dark=!1;this.t=D("en");this.clockOffset=0;this.busy=!1;this.curvesDay=null;this.subscription=0;this.tick=()=>{document.hidden||(this.now=Date.now()+this.clockOffset)};this.subscribe=()=>{this.stopSubscription(),this.curvesDay=null;let e=this.childDevice;if(!this.isConnected||!this.hassObject||!e)return;let t=this.subscription,r=()=>t===this.subscription;this.hassObject.connection.subscribeMessage(n=>{r()&&this.receive(n)},{type:"schlummer/subscribe",device_id:e},{resubscribe:!1}).then(n=>{r()?this.unsubscribe=n:n().catch(()=>{})}).catch(()=>{r()&&(this.view??={available:!1},this.retryTimer=window.setTimeout(this.subscribe,I))})};this.reason=e=>e&&this.hassObject?.localize(`component.${$}.exceptions.${e}.message`)||this.t("failed");this.run=async(e,t)=>{let r=this.hassObject;try{return await r?.callService($,e,{device_id:this.childDevice,...t},void 0,!1),null}catch(n){return this.reason(n.translation_key)}};this.editMeasurement=e=>{this.editedMeasurement=e?.id??null,this.openDetails(()=>{this.measurementDialog.open(e)})};this.download=async(e,t)=>{try{let r=`/api/schlummer/export/${this.childDevice}?first=${e}&last=${t}`,n=await this.hassObject?.connection.sendMessagePromise({type:"auth/sign_path",path:r,expires:30});if(!n)return!1;let s=document.createElement("a");return s.href=n.path,s.download="",document.body.append(s),s.click(),s.remove(),!0}catch{return!1}};this.sendFile=async(e,t)=>{try{let r=`/api/schlummer/import/${this.childDevice}${t?"?preview=1":""}`,n=await this.hassObject?.fetchWithAuth(r,{method:"POST",body:e});return n?n.ok?await n.json():this.reason((await n.json()).key):this.reason(null)}catch{return this.reason(null)}}}changeChild(){this.view=void 0,this.curves=null,this.chosenCaregiver=void 0,this.openDay=null,this.error=null,this.subscribe()}set hass(e){let t=this.hassObject;this.hassObject=e,this.dark=e.themes.darkMode,(e.locale!==t?.locale||e.config.time_zone!==t.config.time_zone)&&(this.clock=new A(e),this.requestUpdate()),e.language!==t?.language&&(this.t=D(e.language),e.loadBackendTranslation("exceptions",$),this.requestUpdate()),e.connection!==t?.connection&&(t?.connection.removeEventListener("ready",this.subscribe),this.isConnected&&e.connection.addEventListener("ready",this.subscribe),this.subscribe()),this.hassChanged?.(e)}connectedCallback(){super.connectedCallback(),this.hassObject?.connection.addEventListener("ready",this.subscribe),this.timer=window.setInterval(this.tick,O),document.addEventListener("visibilitychange",this.tick),this.tick(),this.subscribe(),this.needsDetails&&N().catch(()=>{})}disconnectedCallback(){super.disconnectedCallback(),this.hassObject?.connection.removeEventListener("ready",this.subscribe),window.clearInterval(this.timer),document.removeEventListener("visibilitychange",this.tick),this.stopSubscription()}stopSubscription(){this.subscription+=1,window.clearTimeout(this.retryTimer),this.unsubscribe?.().catch(()=>{}),this.unsubscribe=void 0}receive(e){e.available?(this.clockOffset=Date.parse(e.now)-Date.now(),this.now=Date.parse(e.now),e.current&&(this.chosenCaregiver=void 0),this.loadCurves(e)):this.curvesDay=null,this.view=e}async loadCurves(e){e.percentiles||(this.curves=null);let{subscription:t}=this,r=y(e);if(!(!(e.percentiles&&e.measurements.length>0&&this.showsGrowth)||this.curvesDay===r)){this.curvesDay=r;try{let s=await this.hassObject?.connection.sendMessagePromise({type:"schlummer/growth_curves",device_id:this.childDevice});t===this.subscription&&(this.curves=s??null)}catch{t===this.subscription&&(this.curvesDay=null)}}}async tap(e,t={}){this.busy||(this.busy=!0,this.error=null,this.error=await this.run(e,t),this.busy=!1)}startSleep(){let e=this.chosenCaregiver;this.tap("start_sleep",e===void 0?{}:{caregiver:e})}setDuration(e,t,r){this.tap("update_sleep",{sleep_id:e.id,revision:e.revision,interruptions:e.interruptions.map(n=>({id:n.id,at:n.at,duration:n.id===t?r:n.duration/60}))})}chooseCaregiver(e,t){if(!e.current){this.chosenCaregiver=t;return}this.tap("update_sleep",{sleep_id:e.current.id,revision:e.current.revision,caregiver:t})}async openDetails(e){if(!customElements.get("schlummer-sleep-dialog"))try{await N(),await this.updateComplete}catch{this.error=this.t("failed");return}e()}openDialog(e){this.editedId=e?.id??null;let t=this.view?.available?this.view.preselected_caregiver:null;this.openDetails(()=>{this.dialog.open(e,this.now,t)})}openExport(e){this.openDetails(()=>{this.exportDialog.open(y(e))})}openImport(){this.openDetails(()=>{this.importDialog.open()})}};u([m()],l.prototype,"view",2),u([m()],l.prototype,"error",2),u([m()],l.prototype,"chosenCaregiver",2),u([m()],l.prototype,"openDay",2),u([m()],l.prototype,"editedId",2),u([m()],l.prototype,"editedMeasurement",2),u([m()],l.prototype,"curves",2),u([m()],l.prototype,"now",2),u([T({type:Boolean,reflect:!0})],l.prototype,"dark",2),u([v("schlummer-sleep-dialog")],l.prototype,"dialog",2),u([v("schlummer-measurement-dialog")],l.prototype,"measurementDialog",2),u([v("schlummer-export-dialog")],l.prototype,"exportDialog",2),u([v("schlummer-import-dialog")],l.prototype,"importDialog",2);var H=.01,V=5*6e4,W=[1,2,3,4,5,6,7,8,9,10],G=[15,30,60,90],P=class extends l{renderOutdated(){return a`
      <div class="alert" role="alert">
        <span>${this.t("outdated")}</span>
        <button @click=${()=>window.location.reload()}>${this.t("reload")}</button>
      </div>
    `}renderAge(i,e){let t=L(i.birth_date,y(i));if(!t)return p;let{years:r,months:n,weeks:s,days:o}=t,c=[n>0?e.count(n,"month"):"",s>0?e.count(s,"week"):"",o<7?e.count(o,"day"):""].filter(Boolean);return a`
      <p class="secondary age">
        ${r>=1?`${e.count(r,"year")} \xB7 `:""}${c.join(", ")}
      </p>
    `}renderState(i,e,t,r=!0){let{t:n,now:s}=this,{current:o,since:c}=i,h=o?.interruptions.length??0;return a`
      <header>
        <h2>${t}</h2>
        ${r?this.renderAge(i,e):p}
        <div class="state">
          <ha-icon
            icon=${o?"mdi:sleep":"mdi:white-balance-sunny"}
            aria-hidden="true"
          ></ha-icon>
          <span class="name" role="status">${n(o?"asleep":"awake")}</span>
          ${c?a`<span class="time">${g((s-Date.parse(c))/1e3)}</span>`:p}
        </div>
        <p class="secondary">
          ${c?n("since",{time:e.time(c)}):n("noData")}
          ${o&&h>0?a`
                  · ${n("net",{duration:g(x(o,s))})} ·
                  ${h===1?n("interruptionCountOne"):n("interruptionCount",{count:h})}
                `:p}
        </p>
      </header>
    `}renderActions(i,e){let{t}=this,{current:r}=i;if(!r)return a`
        <button class="big primary" @click=${this.startSleep}>
          <ha-icon icon="mdi:sleep" aria-hidden="true"></ha-icon>${t("sleepStarted")}
        </button>
      `;let n=r.interruptions.at(-1);return a`
      <div class="pair">
        <button class="big" @click=${()=>this.tap("add_interruption")}>
          <ha-icon icon="mdi:bell-sleep-outline" aria-hidden="true"></ha-icon>${t("interruption")}
        </button>
        <button class="big primary" @click=${()=>this.tap("end_sleep")}>
          <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>${t("sleepEnded")}
        </button>
      </div>
      ${n?this.renderLastInterruption(r,n.id,e):p}
    `}renderLastInterruption(i,e,t){let{t:r}=this,n=i.interruptions.find(h=>h.id===e);if(!n)return p;let s=n.duration/60,o=[...new Set([...W,s])].sort((h,_)=>h-_),c=r("lastInterruption",{time:t.time(n.at)});return a`
      <section class="last" aria-label=${c}>
        <div class="row">
          <h3>${c}</h3>
          <button
            class="quiet"
            @click=${()=>this.tap("undo_interruption",{interruption_id:e})}
          >
            <ha-icon icon="mdi:undo" aria-hidden="true"></ha-icon>${r("undo")}
          </button>
        </div>
        <p class="secondary" aria-hidden="true">${r("duration")}</p>
        <div class="chips minutes">
          ${o.map(h=>a`
              <button
                aria-pressed=${h===s}
                aria-label=${r("minutesLong",{count:h})}
                @click=${()=>{h!==s&&this.setDuration(i,e,h)}}
              >
                ${(Math.round(h*10)/10).toLocaleString(this.hassObject?.locale.language)}
              </button>
            `)}
        </div>
      </section>
    `}renderCaregivers(i){let{t:e}=this;if(i.caregivers.length===0)return p;let{current:t}=i,r=t?t.caregiver_id:this.chosenCaregiver===void 0?i.preselected_caregiver:this.chosenCaregiver;return a`
      <section aria-labelledby="caregiver">
        <h3 id="caregiver">${e("caregiver")}</h3>
        <div class="chips">
          ${i.caregivers.map(({id:n,label:s})=>a`
              <button
                aria-pressed=${n===r}
                @click=${()=>this.chooseCaregiver(i,n===r?null:n)}
              >
                ${s}
              </button>
            `)}
        </div>
      </section>
    `}renderSound(i){let{t:e}=this,t=a`<h3 id="sound">${e("sound")}</h3>`,r=i.error&&!this.error?a`<p class="secondary" role="status">${this.reason(i.error)}</p>`:p;if(!i.ends_at){let o=g(i.minutes*60);return a`
        <section aria-labelledby="sound">
          ${t}
          <button @click=${()=>this.tap("start_sound")}>
            <ha-icon icon="mdi:music-note" aria-hidden="true"></ha-icon>
            ${e("startSound",{duration:o})}
          </button>
          ${r}
        </section>
      `}let n=(Date.parse(i.ends_at)-this.now)/1e3,s=g(n+60-1);return a`
      <section aria-labelledby="sound">
        <div class="row">
          <div>
            ${t}
            <p>${n>0?e("soundRemaining",{duration:s}):e("soundStopping")}</p>
          </div>
          <button class="stop" @click=${()=>this.tap("stop_sound")}>
            <ha-icon icon="mdi:stop" aria-hidden="true"></ha-icon>${e("stopSound")}
          </button>
        </div>
        ${r}
        <div class="chips" role="group" aria-label=${e("timer")}>
          ${G.map(o=>a`
              <button
                aria-label=${`${e("timer")}: ${e("minutesLong",{count:o})}`}
                @click=${()=>this.tap("start_sound",{duration:o})}
              >
                ${e("minutes",{count:o})}
              </button>
            `)}
        </div>
      </section>
    `}renderSuggestion(i,e){let{t,now:r}=this,n=(Date.parse(i.suggested)-r)/1e3,s=n>=60?t("in",{duration:g(n)}):n>-60?t("now"):t("overdue",{duration:g(-n)});return a`
      <section aria-labelledby="next">
        <h3 id="next">${t("nextSleep")}</h3>
        <p class="next">
          <strong>${t(i.type)} ${s}</strong>
          <span class="secondary">${t("around",{time:e.time(i.suggested)})}</span>
        </p>
        <p class="secondary">
          ${t("between",{from:e.time(i.earliest),to:e.time(i.latest)})}
          ${i.bedtime&&i.type==="nap"?a`· ${t("bedtime",{time:e.time(i.bedtime)})}`:p}
        </p>
        <p class="secondary small">${t(`basis_${i.basis}`)}</p>
      </section>
    `}renderWakeUp(i,e){let{t}=this,r=Date.parse(i.expected),n=(r-this.now)/1e3,s=Math.abs(r-Date.parse(i.original))>=V;return a`
      <section aria-labelledby="wake">
        <h3 id="wake">${t("wakeUp")}</h3>
        <p class="next">
          <strong>
            ${n>=60?t("in",{duration:g(n)}):t("anyTime")}
          </strong>
          <span class="secondary">${t("around",{time:e.time(i.expected)})}</span>
        </p>
        ${s?a`<p class="secondary">
                ${t("originally",{time:e.time(i.original)})}
              </p>`:p}
        <p class="secondary">
          ${t("between",{from:e.time(i.earliest),to:e.time(i.latest)})}
        </p>
        <p class="secondary small">${t("basis_habits")}</p>
      </section>
    `}renderToday(i){let{t:e}=this,t=i.days.at(-1);if(!t)return p;let r=i.sleeps.filter(s=>s.day===t.day).reduce((s,o)=>s+o.interruptions.length,0),n=[["timeAwake",t.awake===null?"\u2013":b(t.awake)],["naps",String(t.naps),t.naps?b(t.nap_sleep):void 0],["nightSleep",t.night?b(t.night.net_sleep):"\u2013"],["interruptions",String(r)]];return a`
      <section aria-labelledby="today">
        <h3 id="today">${e("today")}</h3>
        <dl>
          ${n.map(([s,o,c])=>a`
              <div>
                <dt>${e(s)}</dt>
                <dd>${o}${c?a` <small>${c}</small>`:p}</dd>
              </div>
            `)}
        </dl>
      </section>
    `}renderAdd(){return a`
      <button class="quiet" @click=${()=>this.openDialog(null)}>
        <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>${this.t("add")}
      </button>
    `}renderHistory(i,e){return a`
      <section aria-labelledby="history">
        <div class="row">
          <h3 id="history">${this.t("history")}</h3>
          ${this.renderAdd()}
        </div>
        ${this.renderDays(i,e)}
      </section>
    `}renderDays(i,e){let{t}=this;return a`
      <div class="legend secondary" aria-hidden="true">
        <span><i class="night"></i>${t("night")}</span>
        <span><i class="nap"></i>${t("nap")}</span>
        <span><i class="gap"></i>${t("interruption")}</span>
      </div>
      <div class="axis secondary" aria-hidden="true">
        ${[0,6,12,18,24].map(r=>a`<span>${r}</span>`)}
      </div>
      <ul>
        ${[...i.days].reverse().map(r=>this.renderDay(i,r,e))}
      </ul>
    `}get showsDayAside(){return!1}summaryOf(i){let{t:e}=this,t=(i.night?.net_sleep??0)+i.nap_sleep,r=t>0?e(i.naps===1?"daySummaryOne":"daySummary",{night:i.night?b(i.night.net_sleep):"\u2013",count:i.naps,naps:i.naps?b(i.nap_sleep):""}).trim():e("noSleep");return{total:t,summary:r}}renderDay(i,e,t){let r=this.openDay===e.day,n=S(i.sleeps,e.day,t,this.now),{total:s,summary:o}=this.summaryOf(e);return a`
      <li>
        <button
          class="day quiet"
          aria-expanded=${r}
          aria-label=${`${t.longDay(e.day)}: ${o}`}
          @click=${()=>{this.openDay=r?null:e.day}}
        >
          <span>${t.day(e.day)}</span>
          ${this.renderTimeline(n,t)}
          <span class="total">${s>0?b(s):"\u2013"}</span>
        </button>
        ${r&&!this.showsDayAside?a`<div class="details">${this.renderDetails(i,e,t)}</div>`:p}
      </li>
    `}renderDetails(i,e,t){return a`
      <p class="secondary">${this.summaryOf(e).summary}</p>
      ${this.renderPhases(i,e.day,t)}
    `}renderPhases(i,e,t){let r=S(i.sleeps,e,t,this.now);return a`
      <ul>
        ${r.map(({phase:n})=>this.renderPhase(n,t))}
      </ul>
    `}renderTimeline(i,e){let t=n=>`${(n*100).toFixed(2)}%`,r=({from:n,to:s})=>{let o=Math.max(s-n,H);return{x:t(Math.min(n,1-o)),width:t(o)}};return a`
      <svg class="timeline" aria-hidden="true">
        ${[.25,.5,.75].map(n=>w`<line x1=${t(n)} x2=${t(n)} y1="0" y2="100%" />`)}
        ${i.map(n=>{let{x:s,width:o}=r(n);return w`
            <g>
              <title>${this.describe(n.phase,e)}</title>
              <rect class=${n.type} x=${s} y="3" height="14" rx="3" width=${o} />
              ${n.interruptions.map(c=>w`
                  <rect class="gap" x=${t(c.from)} y="3" height="14"
                    width=${t(c.to-c.from)} />`)}
            </g>`})}
      </svg>
    `}describe(i,e){let t=i.end?e.time(i.end):this.t("ongoing");return`${this.t(i.type)} ${e.time(i.start)} \u2013 ${t}`}renderPhase(i,e){let{t}=this,r=i.interruptions.length,n=[t("net",{duration:g(x(i,this.now))}),r===0?null:r===1?t("interruptionCountOne"):t("interruptionCount",{count:r}),i.location&&t(i.location),i.caregiver_label].filter(Boolean),s=this.describe(i,e);return a`
      <li class="phase">
        <i class=${i.type} aria-hidden="true"></i>
        <div>
          <strong>${s}</strong>
          <p class="secondary">${n.join(" \xB7 ")}</p>
          ${i.note?a`<p class="note">${i.note}</p>`:p}
        </div>
        <button
          class="quiet"
          aria-label=${`${t("edit")}: ${s}`}
          @click=${()=>this.openDialog(i)}
        >
          <ha-icon icon="mdi:pencil" aria-hidden="true"></ha-icon>
        </button>
      </li>
    `}renderError(){return this.error?a`
      <div class="alert" role="alert">
        <span>${this.error}</span>
        <button
          class="quiet"
          aria-label=${this.t("close")}
          @click=${()=>{this.error=null}}
        >
          <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
        </button>
      </div>
    `:p}renderGrowth(i,e){let{t}=this;return a`
      <schlummer-growth
        .t=${t}
        .clock=${e}
        .view=${i}
        .today=${y(i)}
        .curves=${this.curves}
        .edit=${this.editMeasurement}
        .dark=${this.dark}
      ></schlummer-growth>
    `}renderFiles(i){let{t:e}=this;return a`
      <div class="files">
        <button class="quiet" @click=${()=>this.openExport(i)}>
          <ha-icon icon="mdi:download" aria-hidden="true"></ha-icon>${e("export")}
        </button>
        <button class="quiet" @click=${()=>this.openImport()}>
          <ha-icon icon="mdi:upload" aria-hidden="true"></ha-icon>${e("import")}
        </button>
      </div>
    `}renderDialogs(i,e,t,r){let{t:n}=this;return a`
      <schlummer-sleep-dialog
        .t=${n}
        .clock=${t}
        .run=${this.run}
        .caregivers=${i.caregivers}
        .interruptionMinutes=${i.interruption_minutes}
        .latest=${e.sleeps.find(s=>s.id===this.editedId)}
        .dark=${this.dark}
      ></schlummer-sleep-dialog>
      <schlummer-measurement-dialog
        .t=${n}
        .run=${this.run}
        .birthDate=${i.birth_date}
        .today=${y(i)}
        .latest=${i.measurements.find(s=>s.id===this.editedMeasurement)}
        .dark=${this.dark}
      ></schlummer-measurement-dialog>
      <schlummer-export-dialog
        .t=${n}
        .download=${this.download}
        .dark=${this.dark}
      ></schlummer-export-dialog>
      <schlummer-import-dialog
        .t=${n}
        .send=${this.sendFile}
        .reason=${this.reason}
        .child=${r}
        .dark=${this.dark}
      ></schlummer-import-dialog>
    `}static{this.styles=[M,k`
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
    `]}};function K(d,i){i?window.history.replaceState(null,"",d):window.history.pushState(null,"",d),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:i}}))}function re(d,i){d.ctrlKey||d.metaKey||d.shiftKey||(d.preventDefault(),K(d.currentTarget.pathname,i))}export{D as a,$ as b,q as c,y as d,P as e,K as f,re as g};
