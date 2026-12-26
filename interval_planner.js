// Time interval occupancy and maximum contiguous availability.
(function () {
"use strict";
function minutes(time) {
  if(!/^\d\d:\d\d$/.test(time)) throw Error("Invalid time");
  const [h,m]=time.split(":").map(Number);
  if(h>23||m>59) throw Error("Invalid time");
  return h*60+m;
}
function inspect({items,date,start=9,end=17,step=30}) {
  if(!Number.isFinite(step)||step<=0||end<start||end-start>24) throw Error("Invalid interval");
  const used=new Set(items.filter(x=>x.date===date).map(x=>minutes(x.time)));
  const available=[];let longest=0,run=0,occupied=0;
  for(let minute=start*60;minute<end*60;minute+=step) {
    if(used.has(minute)) {occupied++;run=0;}
    else {available.push(minute);run+=step;longest=Math.max(longest,run);}
  }
  return {occupied,available,longestFreeMinutes:longest};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
