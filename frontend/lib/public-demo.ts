import 'server-only';
import {z} from 'zod';
import {uuid} from './auth';
import {getJson} from './upstream';
import {statusSchema,latestSchema} from './contracts';
import {failure,HttpError,json,methodNotAllowed} from './errors';
const binding=z.object({run_id:uuid,camera_id:z.string().regex(/^etapa7-synthetic-[a-z0-9-]{1,48}$/),created_at:z.string().datetime(),synthetic:z.literal(true)}).strict();
export async function publicDemo(request:Request):Promise<Response>{
  try{
    if(request.method!=='GET')return methodNotAllowed();
    if(new URL(request.url).searchParams.size)throw new HttpError(400,'invalid_query');
    const raw=process.env.VIGIA_PUBLIC_DEMO_RUN;
    if(!raw)return json({kind:'synthetic',state:'unconfigured',current:false});
    let parsed:unknown;try{parsed=JSON.parse(raw);}catch{throw new HttpError(503,'demo_not_configured');}
    const result=binding.safeParse(parsed);if(!result.success)throw new HttpError(503,'demo_not_configured');
    const b=result.data,q={run_id:b.run_id};
    const s=await getJson('status',q,statusSchema,undefined,request.signal);
    if(s.run.run_id!==b.run_id||s.run.camera_id!==b.camera_id||s.run.created_at!==b.created_at||s.run.source_mode!=='video')throw new HttpError(403,'demo_source_mismatch');
    if(s.state!=='receiving'||s.telemetry_age_s===null||s.telemetry_age_s>s.stale_after_s)return json({kind:'synthetic',state:s.state==='receiving'?'stale':s.state,current:false});
    const latest=await getJson('telemetry/latest',q,latestSchema,undefined,request.signal);
    if(latest.telemetry.run_id!==b.run_id)throw new HttpError(502,'invalid_upstream');
    if(latest.stale||latest.run_finished)return json({kind:'synthetic',state:latest.run_finished?'finished':'stale',current:false});
    const f=latest.telemetry.frame,known=f.vision.load.status==='tracking'&&f.risk.risk.status!=='indeterminate';
    // Deliberate minimum: no people, IDs, coordinates, snapshots, grants, camera URL or clips.
    return json({kind:'synthetic',state:'receiving',current:true,frame_id:f.frame_id,source_time_ms:f.timestamp_ms,
      source_received_at:latest.telemetry.received_at,assessment:known?f.risk.risk.level:'none',evaluable:known,observed_at:new Date().toISOString()});
  }catch(error){return failure(error);}
}
