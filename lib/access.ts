import { headers } from "next/headers";
import type { Access,Actor } from "@/lib/types";

const AUTH_ORIGIN=process.env.AUTH_ORIGIN??"https://login.tecnosocialismo.com";
export async function getAccess():Promise<Access>{
  const cookie=(await headers()).get("cookie");if(!cookie)return{state:"unauthenticated"};
  try{const response=await fetch(`${AUTH_ORIGIN}/api/propaganda/session`,{headers:{cookie},cache:"no-store"});if(response.status===401)return{state:"unauthenticated"};if(response.status===403){const body=await response.json().catch(()=>({})) as {code?:string};return{state:"denied",reason:body.code==="LEVEL_REQUIRED"?"level":"membership"}}if(!response.ok)return{state:"denied",reason:"membership"};return{state:"authorized",actor:(await response.json() as {actor:Actor}).actor}}
  catch{return{state:"denied",reason:"membership"}}
}
