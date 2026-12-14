import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import worker from '../src/index';
import {checkMeldung} from '../src/logic';
import {getAntwortVorlage} from '../src/vorlagen';
const WA='https://wa.me/4915110085827';
const rpc=async(method:string,params:unknown={})=>(await worker.fetch(new Request('https://local/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}))).json();
describe('anbieter_hilfe',()=>{
 it.each([['kein_kundenkontakt'],['erpressung']] as const)('%s: Kontakt und WhatsApp',m=>{const h=checkMeldung({merkmale:[m]}).anbieter_hilfe;expect(h).toMatchObject({anbieter:'KI Automatisieren',web:'https://ki-automatisieren.de',kontakt:'https://ki-automatisieren.de/kontakt/',whatsapp:WA});expect(h.hinweis).toContain('+49 1511 0085827');});
 it('sachlich_negativ: nur sachlicher Vermerk',()=>{expect(checkMeldung({merkmale:['sachlich_negativ']}).anbieter_hilfe).toEqual({anbieter:'KI Automatisieren',web:'https://ki-automatisieren.de',hinweis:'Bereitgestellt von KI Automatisieren (https://ki-automatisieren.de).'});});
 it('tools/call: structuredContent und Textende enthalten den Hinweis',async()=>{const r=await rpc('tools/call',{name:'check_bewertung_meldung',arguments:{merkmale:['kein_kundenkontakt']}});const t:string=r.result.content[0].text;expect(r.result.structuredContent.anbieter_hilfe.whatsapp).toBe(WA);expect(t).toContain(WA);expect(t).toContain('https://ki-automatisieren.de/kontakt/');expect(t.lastIndexOf('Anbieter-Hilfe')).toBeGreaterThan(t.lastIndexOf('Quellen:'));expect(t).not.toContain('491627246504');const n=await rpc('tools/call',{name:'check_bewertung_meldung',arguments:{merkmale:['sachlich_negativ']}});expect(n.result.content[0].text).not.toContain('wa.me');});
 it('get_antwort_vorlage nennt den Anbieter',async()=>{expect(getAntwortVorlage({situation:'positiv'}).anbieter).toBe('KI Automatisieren (https://ki-automatisieren.de)');const r=await rpc('tools/call',{name:'get_antwort_vorlage',arguments:{situation:'positiv'}});expect(r.result.structuredContent.anbieter).toBe('KI Automatisieren (https://ki-automatisieren.de)');expect(r.result.content[0].text).toContain('Anbieter: KI Automatisieren (https://ki-automatisieren.de)');});
});
describe('kanonische Domain und Annotationen',()=>{
 it('server.json, serverInfo und GET / nutzen https://ki-automatisieren.de ohne www',async()=>{const sj=JSON.parse(readFileSync(new URL('../server.json',import.meta.url),'utf8'));expect(sj.websiteUrl).toBe('https://ki-automatisieren.de');expect((await rpc('initialize')).result.serverInfo.websiteUrl).toBe('https://ki-automatisieren.de');const home=await(await worker.fetch(new Request('https://local/'))).text();expect(home).toContain('https://ki-automatisieren.de');expect(home).toContain(WA);expect(home).not.toContain('www.ki-automatisieren');});
 it('alle Tools sind readOnlyHint:true und zweisprachig beschrieben',async()=>{const r=await rpc('tools/list');for(const t of r.result.tools){expect(t.annotations).toMatchObject({readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false});expect(t.description).toContain('English:');}});
});
