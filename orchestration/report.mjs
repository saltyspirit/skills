// Run under the report lock via write-result.sh. Drafts are private JSON files.
import fs from 'node:fs'; import path from 'node:path'; import {randomUUID} from 'node:crypto';
const [draft,dir]=process.argv.slice(2),r=JSON.parse(fs.readFileSync(draft,'utf8'));
const ok=(b,msg)=>{if(!b)throw Error(msg)}; const text=v=>typeof v==='string'&&v.trim().length>0; const count=v=>Number.isSafeInteger(v)&&v>=0;
ok(/^[A-Za-z0-9_-]{1,100}$/.test(r.id)&&text(r.prompt)&&text(r.result),'Incomplete run');
const patterns={none:'One thread. No team pattern.',builder_verifier:'One worker builds. A fresh worker verifies.',parallel_lanes:'Workers build independent parts.',best_of_n:'An evaluator compares competing solutions.',council:'Different models propose solutions for a judgment call.',specialist_reviewers:'Reviewers check different risks.',unavailable:'JEV did not return a usable decision.'};
ok(Object.hasOwn(patterns,r.pattern)&&count(r.prompts)&&count(r.decisions),'Invalid decision fields');
ok(count(r.start)&&count(r.end)&&r.end>=r.start,'Invalid run times (Unix seconds)');
ok(Array.isArray(r.workers)&&r.workers.length&&r.workers.every(w=>text(w.role)&&text(w.assignment)&&text(w.actual)&&(w.seconds===null||count(w.seconds))&&(w.tokens===null||count(w.tokens))),'Invalid worker fields');
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\\','&#92;').replaceAll('|','&#124;').replaceAll('`','&#96;').replaceAll('*','&#42;').replaceAll('_','&#95;').replaceAll('[','&#91;').replaceAll(']','&#93;').replace(/\r\n|\r|\n/g,'<br>');
const date=new Intl.DateTimeFormat('hr-HR',{timeZone:'Europe/Zagreb',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(r.end*1000);
const sum=r.workers.reduce((a,w)=>a+(w.tokens??0),0), total=r.workers.some(w=>w.tokens===null)?`Unavailable (${sum} measured)`:String(sum);
const row=(...v)=>'| '+v.map(escape).join(' | ')+' |\n'; const marker=`<!-- orchestration:${r.id} -->`;
let report=marker+'\n## '+date+' (Europe/Zagreb)\n\n| Field | Value |\n|---|---|\n'+[['Timestamp',date+' (Europe/Zagreb)'],['Original prompt',r.prompt],['JEV pattern',r.pattern],['Pattern description',patterns[r.pattern]],['Additional user prompts',r.prompts],['Additional user decisions',r.decisions],['Final result',r.result],['Total run time',`${r.activeSeconds !== undefined && count(r.activeSeconds) && r.activeSeconds <= r.end-r.start ? r.activeSeconds : r.end-r.start} s`],['Total tokens spent',total]].map(x=>row(...x)).join('')+'\n| Worker | JEV model and effort | Actual model and effort | Run time (s) | Tokens |\n|---|---|---|---:|---:|\n'+r.workers.map(w=>row(w.role,w.assignment,w.actual,w.seconds??'Unavailable',w.tokens??'Unavailable')).join('')+'\n';
const target=path.join(dir,'runs.md');let old='';try{old=fs.readFileSync(target,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
if(old.split('\n').includes(marker)){console.log('Already saved: '+r.id);process.exit(0)}
const tmp=path.join(dir,'.report-'+randomUUID());fs.writeFileSync(tmp,report+old,{mode:0o600,flag:'wx'});fs.renameSync(tmp,target);console.log(target);
