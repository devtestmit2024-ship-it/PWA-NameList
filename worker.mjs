const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, PUT, DELETE, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
const json=(body,status=200)=>Response.json(body,{status,headers:{...cors,'Cache-Control':'no-store'}});
export default {async fetch(req,env,ctx){
 if(req.method==='OPTIONS') return new Response(null,{status:204,headers:cors});
 const url=new URL(req.url); if(!url.pathname.startsWith('/api/')) return new Response('Not found',{status:404});

 const parts=url.pathname.split('/').filter(Boolean), kind=parts[1], item=parts[2];
 try {
 if(req.method==='GET' && kind==='data') {const [groups,people]=await env.DB.batch([env.DB.prepare('SELECT id,name FROM groups ORDER BY name'),env.DB.prepare('SELECT id,side,prefix,first_name AS firstName,last_name AS lastName,COALESCE(group_id,\'\') AS groupId,amount_satang/100.0 AS amount FROM people ORDER BY first_name,last_name')]); return json({groups:groups.results,people:people.results});}
 if(!['groups','people'].includes(kind))return json({error:'Not found'},404);
 if(req.method==='DELETE' && item){const result=await env.DB.prepare(`DELETE FROM ${kind} WHERE id=?`).bind(item).run();return result.meta.changes?json({ok:true}):json({error:'Not found'},404);}
 if(!['POST','PUT'].includes(req.method))return json({error:'Method not allowed'},405);
 const body=await req.json();if(!body || typeof body!=='object')return json({error:'Invalid data'},400);
 const key=req.method==='POST'?crypto.randomUUID():item;if(!key)return json({error:'Missing id'},400);
 if(kind==='groups') {const name=typeof body.name==='string'?body.name.trim():'';if(!name||name.length>100)return json({error:'Invalid group name'},400);const sql=req.method==='POST'?'INSERT INTO groups (name,id) VALUES (?,?)':'UPDATE groups SET name=? WHERE id=?';const result=await env.DB.prepare(sql).bind(name,key).run();if(!result.meta.changes)return json({error:'Not found'},404);return json({id:key});}
 const {side,prefix='',firstName,lastName='',groupId='',amount}=body;const cents=Math.round(Number(amount)*100);if(!['female','male'].includes(side)||typeof firstName!=='string'||!firstName.trim()||firstName.trim().length>100||typeof prefix!=='string'||prefix.length>100||typeof lastName!=='string'||lastName.length>100||!Number.isSafeInteger(cents)||cents<0||typeof groupId!=='string')return json({error:'Invalid person'},400);
 const sql=req.method==='POST'?'INSERT INTO people (side,prefix,first_name,last_name,group_id,amount_satang,id) VALUES (?,?,?,?,?,?,?)':'UPDATE people SET side=?,prefix=?,first_name=?,last_name=?,group_id=?,amount_satang=? WHERE id=?';const result=await env.DB.prepare(sql).bind(side,prefix.trim(),firstName.trim(),lastName.trim(),groupId||null,cents,key).run();if(!result.meta.changes)return json({error:'Not found'},404);return json({id:key});
 }catch(e){console.error(e);return json({error:'Unable to process request'},400)}
}};
