function baseAnalyze({items,date,start=9,end=17,step=30}){
  if(!date||start>=end||step<1)throw new Error("Select a valid date and schedule");
  const day=items.filter(r=>r.date===date),occupied=new Map();
  for(const row of day){const entries=occupied.get(row.time)||[];entries.push(row.name);occupied.set(row.time,entries);}
  const slots=[];
  for(let m=start*60;m<end*60;m+=step){
    const time=String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
    slots.push({time,available:!occupied.has(time),reservations:occupied.get(time)||[]});
  }
  return {date,totalSlots:slots.length,available:slots.filter(s=>s.available).length,conflicts:[...occupied.entries()].filter(([,v])=>v.length>1).map(([time,v])=>({time,count:v.length})),slots};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./interval_planner.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {items:JSON.parse(localStorage.getItem("reservation-demo")||"[]"),date:document.getElementById("advanced-value").value||document.getElementById("date").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
