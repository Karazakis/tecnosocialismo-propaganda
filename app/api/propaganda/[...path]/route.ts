import { proxyPropaganda } from "@/lib/proxy";
export const dynamic="force-dynamic";
type Context={params:Promise<{path:string[]}>};
export async function GET(request:Request,{params}:Context){return proxyPropaganda(request,(await params).path.join("/"))}
export async function POST(request:Request,{params}:Context){return proxyPropaganda(request,(await params).path.join("/"))}
