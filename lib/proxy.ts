const AUTH_ORIGIN=process.env.AUTH_ORIGIN??"https://login.tecnosocialismo.com";

export async function proxyPropaganda(request:Request,path:string){
  const headers=new Headers(),cookie=request.headers.get("cookie"),contentType=request.headers.get("content-type");
  if(cookie)headers.set("cookie",cookie);if(contentType)headers.set("content-type",contentType);
  const method=request.method,body=method==="GET"||method==="HEAD"?undefined:await request.text();
  try{const response=await fetch(`${AUTH_ORIGIN}/api/propaganda/${path}`,{method,headers,body,cache:"no-store"});return new Response(response.body,{status:response.status,headers:{"content-type":response.headers.get("content-type")??"application/json; charset=utf-8"}})}
  catch{return Response.json({error:"Centro di comunicazione non raggiungibile."},{status:503})}
}
