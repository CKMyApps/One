import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function makeDB(path=':memory:'){
 const sql=new DatabaseSync(path);sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const prepare=query=>({bind(...args){return {first(){return sql.prepare(query).get(...args)},run(){return {meta:{changes:Number(sql.prepare(query).run(...args).changes)}}}}}});
 return {prepare,async batch(ops){sql.exec('BEGIN');try{const results=[];for(const op of ops)results.push(op.run());sql.exec('COMMIT');return results}catch(e){sql.exec('ROLLBACK');throw e}},close(){sql.close()},sql};
}
