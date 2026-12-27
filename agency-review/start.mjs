import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { readFileSync, readdirSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { spawn } from 'node:child_process';

// Rebuild from the published catalog on every preview restart. No external database.
const db = await PGlite.create({extensions:{vector, pg_trgm}});
const dir = 'supabase/migrations/';
for (const file of readdirSync(dir).sort().filter(f=>f.endsWith('.sql'))) {
  await db.exec(readFileSync(dir+file,'utf8'));
}
await db.exec('create temporary table preview_import (row_data jsonb)');
async function flush(rows){
  await db.query('insert into preview_import select value from jsonb_array_elements($1::jsonb)',[JSON.stringify(rows)]);
  rows.length=0;
}
const rows=[];
for await (const line of createInterface({input:createReadStream('data/kb/resources.jsonl')})){
  if(!line) continue;
  const r=JSON.parse(line);
  if(r.status!=='published'||r.collection_id==='equity-director-toolkit'||r.slug==='ref-equity-director-toolkit'||r.legacy_href?.startsWith('/equity-review/director-toolkit'))continue;
  rows.push(r);
  if(rows.length>=100) await flush(rows);
}
if(rows.length) await flush(rows);
await db.exec(`
insert into collections(id,title) select distinct row_data->>'collection_id',row_data->>'collection_title' from preview_import on conflict do nothing;
insert into resources(slug,legacy_id,legacy_href,kind,title,summary,body,collection_id,position,tier,outcome_area_id,audience,source_url,source_name,status,published_at)
select slug,legacy_id,legacy_href,kind,title,summary,body,collection_id,position,tier,outcome_area_id,audience,source_url,source_name,status,now()
from preview_import, lateral jsonb_populate_record(null::resources,row_data) on conflict do nothing;
update resources child set parent_id=p.id from preview_import i join resources p on p.slug=i.row_data->>'parent_slug' where child.slug=i.row_data->>'slug';
drop table preview_import;
`);
console.log((await db.query('select count(*) as published from resources')).rows);
const server=new PGLiteSocketServer({db,port:5558,host:'127.0.0.1',maxConnections:16});
await server.start();
const child=spawn(process.execPath,['.next/standalone/server.js'],{stdio:'inherit',env:{...process.env,HOSTNAME:'0.0.0.0',DATABASE_URL:'postgresql://postgres@127.0.0.1:5558/postgres?sslmode=disable'}});
child.on('exit',code=>process.exit(code??1));
process.on('SIGTERM',()=>child.kill());
