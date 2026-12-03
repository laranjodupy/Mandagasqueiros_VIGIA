/** Deployment helpers only. Never imported by the application/browser. */
export function trafficPolicy(user:string,password:string){
  if(!/^[a-z0-9_-]{3,64}$/.test(user)||!/^[A-Za-z0-9_-]{32,128}$/.test(password))throw Error('invalid_tunnel_credential');
  return {on_http_request:[
    {expressions:["req.method != 'GET'"],actions:[{type:'deny',config:{status_code:403}}]},
    {actions:[{type:'basic-auth',config:{credentials:[user+':'+password],enforce:true}}]}
  ]};
}
/** Upper bounds: network latency and sequential completion reduce actual polling rate. */
export function pollingBudget(supervisors:number,workers:number,minutes:number,metrics=false){
  if(![supervisors,workers].every(n=>Number.isInteger(n)&&n>=0)||!Number.isFinite(minutes)||minutes<=0)throw Error('invalid_budget');
  // Each scoped BFF endpoint also verifies /runs. Workers additionally revalidate status/latest.
  const perSupervisor=1/4+2/3+2/3+2+(metrics?2/5:0);
  const perWorker=1/4+3/3+3/3+4;
  const perSecond=supervisors*perSupervisor+workers*perWorker;
  return {supervisors,workers,minutes,metrics,requests_per_second_upper_bound:perSecond,requests_per_minute_upper_bound:perSecond*60,
    estimated_requests_upper_bound:Math.ceil(perSecond*minutes*60),excludes:'login/logout, initial pagination, manual refresh, probes and clip downloads',not_fps:true};
}
