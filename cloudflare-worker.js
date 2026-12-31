const ALLOWED_ORIGIN="https://islam88998899.github.io";
const MODEL="@cf/google/gemma-4-26b-a4b-it";
function corsHeaders(origin){return{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, X-AutoHelper-Code","Access-Control-Max-Age":"86400","Vary":"Origin"};}
export default{async fetch(request,env){
 const origin=request.headers.get("Origin")||"";
 if(origin!==ALLOWED_ORIGIN)return new Response("Origin not allowed",{status:403});
 const headers=corsHeaders(origin);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(request.method!=="POST"||new URL(request.url).pathname!=="/chat")return Response.json({error:"Not found"},{status:404,headers});
 if(!env.APP_ACCESS_CODE||request.headers.get("X-AutoHelper-Code")!==env.APP_ACCESS_CODE)return Response.json({error:"Неверный код доступа."},{status:401,headers});
 try{
  const body=await request.json();
  if(!Array.isArray(body.messages)||body.messages.length<1||body.messages.length>10)return Response.json({error:"Неверный формат истории чата."},{status:400,headers});
  const messages=body.messages.map(m=>{if(!["user","assistant"].includes(m.role)||typeof m.content!=="string"||m.content.length>3000)throw new Error("Некорректное сообщение.");return{role:m.role,content:m.content};});
  if(messages[messages.length-1].role!=="user")return Response.json({error:"Последнее сообщение должно быть от пользователя."},{status:400,headers});
  const result=await env.AI.run(MODEL,{messages:[{role:"system",content:"Ты AI-помощник приложения AutoHelper. Отвечай по-русски, просто, дружелюбно и практично. Помогай планировать задачи, улучшать тексты и создавать шаблоны. Не утверждай, что изменил данные приложения: ты только консультируешь. Не проси и не повторяй пароли, API-ключи и другие секреты. Если не уверен в факте, честно скажи об этом."},...messages],max_tokens:600,temperature:0.6,chat_template_kwargs:{enable_thinking:false}});
  const reply=result?.response||result?.choices?.[0]?.message?.content||result?.output_text||result?.result?.response||"";
  if(!reply)throw new Error("Модель вернула пустой ответ.");
  return Response.json({reply},{headers});
 }catch(error){return Response.json({error:error.message||"Ошибка AI-сервера."},{status:500,headers});}
}};
