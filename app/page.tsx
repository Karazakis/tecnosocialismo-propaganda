import { PropagandaApp } from "@/app/propaganda-app";
import { getAccess } from "@/lib/access";

export const dynamic="force-dynamic";
export default async function Page(){return <PropagandaApp access={await getAccess()}/>}
