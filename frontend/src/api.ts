export type Customer={id:number;name:string;email:string;area:string};
export type Ticket={id:number;uid:number;subject:string;status:string;created:string};
export type Message={id:number;uid:number;role:string;body:string;created:string};
export type State={me:{id:number;name:string;role:string;area:string};customers:Customer[];tickets:Ticket[];messages:Message[];memories:Message[];kb:{id:number;body:string}[]};
export type Reply={reply:string;mode:string;warning:string;retrieved:unknown;baseline:string};
export async function api<T>(path:string,data?:unknown):Promise<T>{const r=await fetch('/api/'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(sessionStorage.getItem('token')||'')},body:data===undefined?undefined:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw Error(result.detail||'Request failed');return result;}
