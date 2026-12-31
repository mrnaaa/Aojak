import { createClient } from "npm:@supabase/supabase-js@2.45.4";
const env=(k:string)=>Deno.env.get(k)??"";
const cors={"Access-Control-Allow-Origin":env("SITE_ORIGIN"),"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type"};
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:cors});
const db=createClient(env("SUPABASE_URL"),JSON.parse(env("SUPABASE_SECRET_KEYS")).default);
async function send(to:string,name:string,vals:string[]){
  const r=await fetch(`https://graph.facebook.com/${env("WA_API_VERSION")}/${env("WA_PHONE_ID")}/messages`,{method:"POST",
    headers:{Authorization:`Bearer ${env("WA_TOKEN")}`,"Content-Type":"application/json"},
    body:JSON.stringify({messaging_product:"whatsapp",to,type:"template",template:{name,language:{code:"en"},
      components:[{type:"body",parameters:vals.map(text=>({type:"text",text:text.replace(/\s+/g," ")||"-"}))}]}})});
  if(!r.ok)console.error(await r.text());
  return r.ok;
}
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  try{
    const b=await req.json(),v:Record<string,string>={};
    for(const k of ["name","phone","email","service","date","time","location","message"])v[k]=String(b[k]??"").trim().slice(0,k==="message"?600:120);
    let phone=v.phone.replace(/\D/g,""); if(phone.length===10)phone="91"+phone;
    const today=new Date(Date.now()+19800000).toISOString().slice(0,10); // India time
    if(b.website||!b.consent||!v.name||!v.service||!v.location||!v.time||!/^\S+@\S+\.\S+$/.test(v.email)||phone.length<11||phone.length>15||!(v.date>=today))return reply({error:"invalid"},400);
    const old=await db.from("bookings").select("ref").eq("request_id",b.request_id).maybeSingle();
    if(old.data)return reply(old.data);
    const since=new Date(Date.now()-3600000).toISOString();
    const {count}=await db.from("bookings").select("id",{count:"exact",head:true}).eq("phone",phone).gte("created_at",since);
    if((count??0)>=3)return reply({error:"too many"},429);
    const ref="AOJ-"+crypto.randomUUID().slice(0,8).toUpperCase();
    const {error}=await db.from("bookings").insert({...v,phone,ref,request_id:b.request_id});
    if(error)return reply({error:"save failed"},500);
    const a=await send(env("PHOTOGRAPHER_PHONE"),"booking_alert",[ref,v.name,phone,v.service,`${v.date} ${v.time}`,v.location,v.message]).catch(()=>false);
    const c=await send(phone,"booking_received",[v.name,ref,v.service]).catch(()=>false);
    await db.from("bookings").update({wa_status:`photographer ${a?"accepted":"failed"}, customer ${c?"accepted":"failed"}`}).eq("ref",ref);
    return reply({ref});
  }catch(e){console.error(e);return reply({error:"bad request"},400);}
});
