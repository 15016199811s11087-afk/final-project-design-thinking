export const CODES = Array.from({length:10}, (_,i)=>'DEMO-DS16-'+String(i+1).padStart(3,'0'));
export function emptyCampaign(){return {claimed:[],vouchers:[]};}
export function campaignState(value){
 const valid=(Array.isArray(value?.claimed)?value.claimed:[]).filter(x=>CODES.includes(x));
 const claimed=[...new Set(valid)];
 const vouchers=Array.isArray(value?.vouchers)?value.vouchers.slice(0,Math.floor(claimed.length/10)).map((v,i)=>({id:'DS16-DEMO-'+String(i+1).padStart(3,'0'),used:!!v?.used})):[];
 return {claimed,vouchers};
}
export const balance=c=>c.claimed.length-c.vouchers.length*10;
export function registerPack(c,input){
 const code=String(input).trim().toUpperCase();
 if(!CODES.includes(code))return {ok:false,error:'invalid'};
 if(c.claimed.includes(code))return {ok:false,error:'duplicate'};
 return {ok:true,next:{claimed:[...c.claimed,code],vouchers:[...c.vouchers]}};
}
export function redeem(c){
 if(balance(c)<10)return {ok:false,error:'insufficient'};
 return {ok:true,next:{claimed:[...c.claimed],vouchers:[...c.vouchers,{id:'DS16-DEMO-'+String(c.vouchers.length+1).padStart(3,'0'),used:false}]}};
}
export function markUsed(c,id){
 if(!c.vouchers.some(v=>v.id===id&&!v.used))return {ok:false,error:'unavailable'};
 return {ok:true,next:{claimed:[...c.claimed],vouchers:c.vouchers.map(v=>v.id===id?{...v,used:true}:{...v})}};
}
