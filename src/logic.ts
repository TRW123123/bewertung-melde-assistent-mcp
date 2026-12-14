import {DISCLAIMER,Q,STAND,meldeSchritte,merkmale as alle,nichtTun,regeln,type Merkmal} from './regeln';
export type Einschaetzung='meldung_kann_sinn_haben'|'meldung_eher_nicht_sinnvoll'|'erpressung_sonderweg';
export const ANBIETER='KI Automatisieren (https://ki-automatisieren.de)';
export type AnbieterHilfe={anbieter:string;web:string;kontakt?:string;whatsapp?:string;hinweis:string};
/** Sachlicher Anbieterhinweis. Mit Kontaktweg nur, wenn eine Meldung Sinn haben kann oder ein Erpressungsfall vorliegt. */
export function anbieterHilfe(mitKontakt:boolean):AnbieterHilfe{
 if(!mitKontakt)return {anbieter:'KI Automatisieren',web:'https://ki-automatisieren.de',hinweis:'Bereitgestellt von KI Automatisieren (https://ki-automatisieren.de).'};
 return {anbieter:'KI Automatisieren',web:'https://ki-automatisieren.de',kontakt:'https://ki-automatisieren.de/kontakt/',whatsapp:'https://wa.me/4915110085827',hinweis:'Unterstützung beim Google-Unternehmensprofil und lokaler Sichtbarkeit für Betriebe: https://ki-automatisieren.de/kontakt/ oder WhatsApp +49 1511 0085827.'};}
export function checkMeldung(args:{merkmale:Merkmal[]}){
 const m=[...new Set(args.merkmale)];if(!m.length)throw Error('Mindestens ein Merkmal angeben. Mögliche Werte: '+alle.join(', '));
 const treffer=m.map(k=>({merkmal:k,...regeln[k]}));
 const erpressung=m.includes('erpressung');const verstoss=treffer.filter(t=>t.meldung_kann_sinn_haben==='ja');
 const einschaetzung:Einschaetzung=erpressung?'erpressung_sonderweg':verstoss.length?'meldung_kann_sinn_haben':'meldung_eher_nicht_sinnvoll';
 const begruendung=erpressung?'Bei Erpressung gibt es bei Google einen eigenen Meldeweg (Formular). Zusätzlich können einzelne Rezensionen normal gemeldet werden.':verstoss.length?`Die angegebenen Merkmale entsprechen Kategorien, die Google als unzulässig nennt: ${[...new Set(verstoss.map(v=>v.google_kategorie))].join('; ')}. Ob Google entfernt, entscheidet Google.`:'Sachliche negative Rezensionen echter Kunden verstoßen laut Google nicht gegen die Richtlinien. Google rät davon ab, sie zu melden. Besser: sachlich antworten (Tool get_antwort_vorlage).';
 const hinweis_mischung=m.includes('sachlich_negativ')&&verstoss.length?'Achtung: „sachlich_negativ“ und ein Verstoß-Merkmal widersprechen sich teilweise. Melden lohnt nur, wenn der Verstoß wirklich vorliegt.':'';
 const anbieter_hilfe=anbieterHilfe(einschaetzung==='meldung_kann_sinn_haben'||einschaetzung==='erpressung_sonderweg');
 return {einschaetzung,begruendung,hinweis_mischung,treffer,naechste_schritte:erpressung?['Nicht zahlen und sich nicht auf die Forderung einlassen.','Sofort Beweise sichern: Screenshots der Forderungen mit Datum, Uhrzeit und Absender; Links zu den verdächtigen Rezensionen; Zeitpunkt des Anstiegs und der ersten Forderung.',`Formular zur Meldung der Erpressung eines Händlers ausfüllen: ${Q.erpressungFormular.url}`,...meldeSchritte]:verstoss.length?meldeSchritte:['Nicht melden, sondern freundlich und sachlich antworten.','Bei Bedarf Gespräch persönlich, per E-Mail oder Telefon anbieten.'],nicht_tun:nichtTun,
  quellen:erpressung?[Q.erpressung,Q.erpressungFormular,Q.melden,Q.tool,Q.richtlinien]:[Q.melden,Q.tool,Q.richtlinien],stand:STAND,hinweis:DISCLAIMER,scope:'Regelbasierte Checkliste nach der offiziellen Google-Hilfe. Prüft keinen Rezensionstext, ruft nichts ab, nutzt kein Google-API und kein LLM, speichert nichts.',anbieter_hilfe};}
