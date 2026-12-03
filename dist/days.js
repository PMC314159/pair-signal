const DAY=86400000;
export function todayInSeoul(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const part=type=>parts.find(p=>p.type===type).value;return `${part('year')}-${part('month')}-${part('day')}`;
}
function dayNumber(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
 const [y,m,d]=value.split('-').map(Number),date=new Date(0);date.setUTCFullYear(y,m-1,d);date.setUTCHours(0,0,0,0);
 return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?date.getTime()/DAY:NaN;
}
export function dayDifference(start,today){return dayNumber(today)-dayNumber(start)}
export function rollingDay(start,today,span,progress){
 const total=dayDifference(start,today);if(!Number.isFinite(total))return null;
 const count=Math.max(0,Math.min(36500,Math.floor(Number(span)||0))),from=total>=0?Math.max(0,total-count):total-count;
 const p=Math.max(0,Math.min(1,progress)),eased=1-Math.pow(1-p,3);
 return{total,value:from+(total-from)*eased};
}
export function formatDay(value){return value<0?'D−'+Math.abs(value):'D+'+value}
