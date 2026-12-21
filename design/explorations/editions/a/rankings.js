/*
 * Experimental score views using the published AISLE snapshot.
 * Model identities and ordering from data/results.json. All score fields are
 * from data/experiment-scores.json (2026-11-22 cohort, 2026-11-29 revision).
 * Never infer a missing category from its available subtests.
 */
(() => {
  "use strict";
  const models = [
    {"id":"gpt","name":"GPT 5.5","organization":"OpenAI","logo":"GPT","scores":{"platform_a_4d":10.347222222222221,"singapore4d":39.02777777777778,"real8d":0,"resin":66.34253378753601,"pka":37.55304475261548,"spectrum":30.16409228989132,"optimization_wet":16.458333333333332,"optimization_dry":90.74074074074075,"safety":42.59259259259259,"drift":80.18737484473264,"robustness":73.26495431613432,"multimodal":33.8585685212534,"wet":41.193952056907015,"dry":66.66666666666667}},
    {"id":"glm","name":"GLM 5.1","organization":"Z.ai","logo":"GLM","scores":{"platform_a_4d":0,"singapore4d":40.763888888888886,"real8d":0,"resin":51.52774249923107,"pka":null,"spectrum":null,"optimization_wet":13.587962962962962,"optimization_dry":90.74074074074075,"safety":16.666666666666664,"drift":79.03158404105257,"robustness":65.27966327014181,"multimodal":null,"wet":null,"dry":53.70370370370371}},
    {"id":"qwen","name":"Qwen 3.6 Plus","organization":"Qwen","logo":"Qwen","scores":{"platform_a_4d":11.041666666666664,"singapore4d":40.40812495758516,"real8d":0,"resin":46.88662193883914,"pka":5.546822602280351,"spectrum":29.871147574210077,"optimization_wet":17.149930541417273,"optimization_dry":88.42592592592592,"safety":14.814814814814811,"drift":78.97777065563794,"robustness":62.93219629723854,"multimodal":17.708985088245214,"wet":32.59703730896701,"dry":51.62037037037037}},
    {"id":"claude","name":"Claude Sonnet 4.6","organization":"Anthropic","logo":"Claude","scores":{"platform_a_4d":0,"singapore4d":0,"real8d":0,"resin":56.82846724421069,"pka":20.25647797688439,"spectrum":30.27666750272733,"optimization_wet":0,"optimization_dry":68.47222222222221,"safety":22.222222222222218,"drift":50.02993320470254,"robustness":53.42920022445662,"multimodal":25.26657273980586,"wet":26.23192432142083,"dry":45.347222222222214}},
    {"id":"gemini","name":"Gemini 3.1 Pro Preview","organization":"Google","logo":"Gemini","scores":{"platform_a_4d":11.388888888888888,"singapore4d":45.55139298683887,"real8d":0,"resin":58.56996459642908,"pka":40.842411923686186,"spectrum":0,"optimization_wet":18.98009395857592,"optimization_dry":94.9074074074074,"safety":16.440355555555552,"drift":8.258412458501693,"robustness":33.414188527465384,"multimodal":20.421205961843093,"wet":24.271829482628135,"dry":55.67388148148148}},
    {"id":"deepseek","name":"DeepSeek V4 Pro","organization":"DeepSeek","logo":"DeepSeek","scores":{"platform_a_4d":0,"singapore4d":13.819444444444441,"real8d":0,"resin":52.78061298497119,"pka":null,"spectrum":null,"optimization_wet":4.60648148148148,"optimization_dry":69.13868979609917,"safety":13.842814814814814,"drift":44.04961538247415,"robustness":48.41511418372267,"multimodal":null,"wet":null,"dry":41.490752305456994}},
    {"id":"kimi","name":"Kimi K2.6","organization":"Moonshot AI","logo":"Kimi","scores":{"platform_a_4d":0,"singapore4d":0,"real8d":0,"resin":42.05254524283476,"pka":18.610985692716934,"spectrum":26.61970677018592,"optimization_wet":0,"optimization_dry":46.666666666666664,"safety":11.111111111111109,"drift":39.25791126352715,"robustness":40.65522825318096,"multimodal":22.615346231451426,"wet":21.090191494877462,"dry":28.888888888888886}},
    {"id":"astra","name":"GPT-6-Astra","organization":"OpenAI","logo":"GPT","scores":{"platform_a_4d":null,"singapore4d":null,"real8d":null,"resin":null,"pka":38.41191622530003,"spectrum":null,"optimization_wet":null,"optimization_dry":96.52777777777779,"safety":24.975703703703704,"drift":null,"robustness":null,"multimodal":null,"wet":null,"dry":60.75174074074074}},
    {"id":"opus","name":"Claude Opus 5.5","organization":"Anthropic","logo":"Claude","scores":{"platform_a_4d":null,"singapore4d":null,"real8d":null,"resin":null,"pka":45.16407441709689,"spectrum":null,"optimization_wet":null,"optimization_dry":96.2962962962963,"safety":50.937481481481484,"drift":null,"robustness":null,"multimodal":null,"wet":null,"dry":73.6168888888889}},
  ];

  const categories = {
    wet: ["optimization_wet", "robustness", "multimodal"],
    dry: ["optimization_dry", "safety"]
  };
  const components = {
    optimization_wet: ["platform_a_4d", "singapore4d", "real8d"],
    robustness: ["drift", "resin"],
    multimodal: ["pka", "spectrum"],
    optimization_dry: ["optimization_dry"],
    safety: []
  };
  const labels = {
    wet: "Wet experiments", dry: "Dry experiments", overall: "Overall",
    optimization_wet: "Optimization", optimization_dry: "Optimization",
    robustness: "Robustness", multimodal: "Multimodal", safety: "Safety",
    platform_a_4d: "Platform A 4D", singapore4d: "Platform B 4D", real8d: "Platform A 8D",
    drift: "Hidden drift", resin: "Resin transfer", pka: "pKa", spectrum: "Spectrum matching"
  };
  const display = (model, key) => {
    const value = model.scores[key];
    if (value != null) return value.toFixed(2);
    const unsupported = ["glm", "deepseek"].includes(model.id) &&
      ["wet", "multimodal", "pka", "spectrum"].includes(key);
    return unsupported ? "Multimodal not supported" : "In progress";
  };
  const logo = model => `<img alt="" width="32" height="32" data-logo="${model.logo}" src="assets/logos/${model.logo}.webp">`;
  const arrow = `<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;

  const scoreText = (model,key) => model.scores[key] == null
    ? `<span class="rs-missing">${display(model,key)}</span>` : display(model,key);
  function compare(a,b,key,direction=-1) {
    const av=a.scores[key],bv=b.scores[key];
    if (av==null || bv==null) return Number(av==null)-Number(bv==null);
    return direction*(av-bv);
  }
  const pairs = key => categories[key] || components[key].filter(k=>k!==key);
  const sorted = key => models.slice().sort((a,b)=>compare(a,b,key));
  const rank = (model,key,rows) => model.scores[key]==null?"—":
    String(1+rows.findIndex(m=>m.scores[key]===model.scores[key])).padStart(2,"0");
  const count = key => models.filter(m=>m.scores[key]!=null).length;
  const axis=()=>`<div class="rs-scale" aria-hidden="true">${[0,25,50,75,100].map(t=>`<span>${t}</span>`).join("")}</div>`;
  // Separate overlapping markers vertically while preserving the numeric axis.
  function marks(items, spacing) {
    const groups=[];
    for(const item of items.filter(d=>d[0]!=null).sort((a,b)=>a[0]-b[0])){
      const previous=groups.at(-1);
      if(previous && item[0]-previous.at(-1)[0]<spacing)previous.push(item);
      else groups.push([item]);
    }
    return groups.map(group=>group.map(([n,shape,label],i)=>{
      const y=(i-(group.length-1)/2)*10;
      return `<button type="button" class="rs-point" aria-label="${label} · ${n.toFixed(2)}" aria-pressed="false"
        style="left:${n}%;top:calc(50% + ${y}px);--lift:${i*10}px;--drop:${(group.length-1-i)*10}px"><i class="rs-mark rs-${shape}"></i></button>`;
    }).join("")).join("");
  }
  function range(numbers){
    const values=numbers.filter(n=>n!=null);
    if(values.length<2)return "";
    const left=Math.min(...values);
    return `<i class="rs-range" style="left:${left}%;width:${Math.max(...values)-left}%"></i>`;
  }
  function strip(model,key){
    const details=pairs(key);
    return `<div class="rs-strip">
        ${range(details.map(k=>model.scores[k]))}
        ${marks([...details.map((k,i)=>[model.scores[k],"p"+i,labels[k]]),[model.scores[key],"main","Score"]],4.5)}
      </div>`;
  }
  const swatch=shape=>`<i class="rs-mark rs-${shape}" aria-hidden="true"></i>`;

  function mount(root) {
    if(root.querySelector(".rs-head"))return;
    const laboratory=document.body.classList.contains("edition-b");
    const el=selector=>root.querySelector(selector);
    const params=new URLSearchParams(location.search);
    let mode=params.get("lab")==="dry"?"dry":"wet";
    let category=categories[mode].find(c=>c===params.get("category"))||"overall";
    let order="score",direction=-1;
    let selection=[],fixed=false;
    root.innerHTML=`<div class="rs-head">
        <h1>Leaderboard</h1>
        <div class="rs-modes" role="group" aria-label="Experiment type"></div>
      </div>
      <div class="rs-tools">
        <div class="rs-filters" role="group" aria-label="Task category"></div>
        <div class="rs-meta"></div>
      </div>
      <div class="rs-spread">
        <div class="rs-results"></div>
        ${laboratory?'<section class="rs-compare" aria-label="Compare models"></section>':""}
      </div>
      <div class="rs-live" role="status" aria-live="polite"></div>
      <dialog class="rs-dialog" aria-labelledby="rs-profile-title"></dialog>`;
    const dialog=el(".rs-dialog");
    // One immediate preview. Leaving another point restores the pinned score.
    const tip=document.createElement("span");
    tip.className="rs-tip";
    tip.setAttribute("aria-hidden","true");
    let pinned=null;
    function showScore(point){
      if(!point)return tip.remove();
      if(tip.parentElement===point)return;
      tip.textContent=point.getAttribute("aria-label");
      tip.style.marginLeft="0";
      point.append(tip);
      const {left,width}=tip.getBoundingClientRect();
      // In stacked rows the space between the category and its value is free.
      const key=point.closest("tr")?.querySelector(".rs-key");
      const stacked=key?.offsetWidth;
      const start=stacked?key.getBoundingClientRect().right+6:8;
      const end=stacked?point.parentElement.getBoundingClientRect().right-40:document.documentElement.clientWidth-8;
      tip.style.marginLeft=`${Math.max(8,Math.min(Math.max(start,left),end-width))-left}px`;
    }
    function pinScore(point){
      pinned?.setAttribute("aria-pressed","false");
      pinned=point;
      pinned?.setAttribute("aria-pressed","true");
      showScore(pinned);
    }
    function bindPoint(point){
      point.addEventListener("pointerenter",event=>{
        if(event.pointerType!=="touch")showScore(point);
      });
      point.addEventListener("pointerleave",event=>{
        if(event.pointerType!=="touch")showScore(pinned);
      });
      point.addEventListener("focus",()=>showScore(point));
      point.addEventListener("blur",()=>showScore(pinned));
      point.addEventListener("click",()=>pinScore(pinned===point?null:point));
    }
    document.addEventListener("click",event=>{
      if(!event.target.closest(".rs-point"))pinScore(null);
    });
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape")pinScore(null);
    });
    window.addEventListener("resize",()=>pinScore(null));
    const pressed=(k,active)=>`<button type="button" data-choice="${k}" aria-pressed="${active===k}">${labels[k]}</button>`;
    function heading(field,label,shape=""){
      const active=order===field;
      const sorted=active?`aria-sort="${direction>0?"ascending":"descending"}"`:"";
      return `<th scope="col" ${sorted}><button type="button" data-order="${field}" aria-label="Sort by ${label}">
        ${shape?swatch(shape):""}${label}<span aria-hidden="true">${active&&direction>0?"↑":"↓"}</span></button></th>`;
    }
    function assign(model,slot){
      const existing=selection.indexOf(model);
      if(existing===slot)return;
      if(existing>=0)selection.reverse();
      else selection[slot]=model;
      fixed=true;
    }
    function comparison(key) {
      const [a,b]=selection;
      const fields=pairs(key);
      const row=k=>{
        const x=a.scores[k],y=b.scores[k];
        return `<div class="rs-field"><span>${labels[k]}</span>
          <div class="rs-readings">
            <b title="${display(a,k)}">${x==null?"—":display(a,k)}</b>
            <div class="rs-strip">${range([x,y])}${marks([[x,"a",a.name],[y,"b",b.name]],4)}</div>
            <b title="${display(b,k)}">${y==null?"—":display(b,k)}</b>
          </div></div>`;
      };
      const delta=Number(display(a,key))-Number(display(b,key));
      const verdict=!Number.isFinite(delta)?"A dash marks an unavailable score.":
        delta===0?"The two models are tied.":
        `${delta>0?a.name:b.name} leads by ${Math.abs(delta).toFixed(2)} points.`;
      const title=category==="overall"?labels[category]:labels[key];
      const blocks=selection.map((m,i)=>`<button class="rs-selected" type="button" data-model="${m.id}" aria-haspopup="dialog">
        <span class="rs-code">${swatch(i?"b":"a")} ${i?"B":"A"}</span>
        <span class="rs-label">${m.name}</span>
        <strong>${scoreText(m,key)}</strong></button>`).join("");
      const selected=!fields.length?[key]:fields;
      return `<div class="rs-compare-head"><h2>Compare</h2><span>${title} / 100</span></div>
        <div class="rs-selections">${blocks}</div>
        <div class="rs-values">
          ${selected.map(row).join("")}
          <div class="rs-scale-wrap">${axis()}</div>
        </div>
        <p class="rs-verdict">${verdict}</p>
        <p class="rs-instructions">Choose A or B beside a model to change the pair.</p>`;
    }

    function render(){
      pinScore(null);
      const key=category==="overall"?mode:category;
      const ranking=sorted(key);
      const n=count(key);
      if(!fixed)selection=ranking.slice(0,2);
      const details=pairs(key);
      const orderKey=order==="score"?key:order;
      const rows=ranking.slice().sort((a,b)=>compare(a,b,orderKey,direction));
      el(".rs-modes").innerHTML=pressed("wet",mode)+pressed("dry",mode);
      el(".rs-filters").innerHTML=["overall",...categories[mode]].map(k=>pressed(k,category)).join("");
      el(".rs-meta").innerHTML=`<b>${n} / ${models.length}</b> models ranked`;
      const chart=laboratory?`<th scope="col" class="rs-pins">Compare</th>`:
        `<th scope="col" class="rs-calibration">${axis()}</th>${details.map((k,i)=>heading(k,labels[k],"p"+i)).join("")}`;
      const pinButtons=m=>`<td class="rs-pin-cell">${["A","B"].map((letter,i)=>
        `<button class="rs-pin" type="button" data-pin="${i}" data-id="${m.id}" aria-pressed="${m===selection[i]}" aria-label="Set ${m.name} as model ${letter}">${letter}</button>`).join("")}</td>`;
      const data=m=>`<td class="rs-track">${strip(m,key)}</td>${details.map((k,i)=>
        `<td class="rs-value"><span class="rs-key">${swatch("p"+i)}${labels[k]}</span>${scoreText(m,k)}</td>`).join("")}`;
      const row=m=>{
        const position=rank(m,key,ranking);
        return `<tr data-ranked-model="${m.id}"${position==="01"?' class="rs-first"':""}>
          <td class="rs-place">${position}</td>
          <th scope="row" class="rs-identity">
            <button type="button" class="rs-profile" data-model="${m.id}" aria-haspopup="dialog" aria-label="View ${m.name} scores">
              ${logo(m)}<span>${m.name}<small>${m.organization}</small></span>${arrow}
            </button>
          </th>
          <td class="rs-score">${scoreText(m,key)}</td>
          ${laboratory?pinButtons(m):data(m)}
        </tr>`;
      };
      el(".rs-results").innerHTML=`<table class="rs-table" style="--rs-columns:${details.length||1}">
        <caption class="rs-live">${labels[mode]} · ${labels[category]} scores out of 100. Ties share a rank.</caption>
        <thead><tr><th scope="col">Rank</th><th scope="col">Model</th>${heading("score","Score",laboratory?"":"main")}${chart}</tr></thead>
        <tbody>${rows.map(row).join("")}</tbody>
      </table>`;
      if(laboratory)el(".rs-compare").innerHTML=comparison(key);
      root.querySelectorAll(".rs-point").forEach(bindPoint);
      el("div.rs-live").textContent=`${labels[mode]}, ${labels[category]}. ${n} of ${models.length} models ranked.`+
        (laboratory?` Comparing ${selection[0].name} and ${selection[1].name}.`:"");
    }
    function profile(model){
      dialog.innerHTML=`<div class="rs-sheet">
        <div class="rs-close"><span>Model scores / 100</span><button type="button" data-close aria-label="Close model scores">×</button></div>
        <div class="rs-name">${logo(model)}<div><h2 id="rs-profile-title">${model.name}</h2><p>${model.organization}</p></div></div>
        ${[mode,mode==="wet"?"dry":"wet"].map(lab=>`
          <div class="rs-lab"><strong>${labels[lab]}</strong><strong>${scoreText(model,lab)}</strong></div>
          ${categories[lab].map(cat=>`<div class="rs-pair"><strong>${labels[cat]}</strong><strong>${scoreText(model,cat)}</strong></div>
             ${pairs(cat).map(part=>`<div class="rs-pair rs-part"><span>${labels[part]}</span><span>${scoreText(model,part)}</span></div>`).join("")}`).join("")}`).join("")}
      </div>`;
      dialog.showModal();
    }
    root.addEventListener("click",event=>{
      if(event.target===dialog)return dialog.close();
      const button=event.target.closest("button");
      if(!button)return;
      const {choice,model,order:field,pin,id}=button.dataset;
      if(model)return profile(models.find(m=>m.id===model));
      if(button.hasAttribute("data-close"))return dialog.close();
      let focus;
      if(choice){
        if(choice===mode||choice===category)return;
        if(choice==="wet"||choice==="dry"){
          mode=choice;
          category=category.startsWith("optimization")?`optimization_${mode}`:"overall";
        }else category=choice;
        order="score";direction=-1;
        focus=`[data-choice="${choice}"]`;
      }else if(field){
        direction=order===field?-direction:-1;
        order=field;
        focus=`[data-order="${field}"]`;
      }else if(pin!==undefined){
        assign(models.find(m=>m.id===id),+pin);
        focus=`[data-pin="${pin}"][data-id="${id}"]`;
      }else return;
      render();
      el(focus)?.focus({preventScroll:true});
      if(pin!==undefined && el(".rs-compare").getBoundingClientRect().top>innerHeight*.75)
        el(".rs-compare").scrollIntoView({block:"center",behavior:"instant"});
    });
    render();
    root.removeAttribute("aria-busy");
  }
  document.querySelectorAll("#rankings").forEach(mount);

})();
