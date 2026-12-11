#!/usr/bin/env node
/* InterFlex-sammenligning: regner flexsaldoen med appens egen beregning og stiller den op dag for dag mod
   InterFlex' "Balance", så det er let at se, hvilke dage der giver forskel og hvorfor.

   Brug (fra mappen med repoet):
     node tools/interflex-compare.mjs <fil> [<fil> ...] [valg]

   Filer:
     *.html / *.htm / *.txt  Gemt "Month Journal"-side fra InterFlex, eller det bogmærket henter (flere måneder i én tekst).
     *.csv                   Appens datafil (flexregnskab.csv). Står den alene, sammenlignes med den InterFlex-saldo, appen
                             har gemt ved import. Står den sammen med journalsider, bruges kun dens indstillinger (pause, normtid,
                             helligdage).

   Valg:
     --kun-forskelle         Vis kun dage, hvor saldoen ikke stemmer.
     --fra 2026-11-01        Første dag i sammenligningen.
     --til 2026-11-30        Sidste dag i sammenligningen.
     --importpause           Brug InterFlex' pause på alle dage, som importen gør. Ellers bruges appens pauseregel på
                             dage med én stempling ind og ud, så en forkert pauseregel også bliver fundet.
     --pause6 30 --pausefra 6 --pause9 30
                             Prøv en anden pauseregel end den gemte (minutter, timer, minutter).
     --csv-ud rapport.csv    Gem også sammenligningen som CSV (semikolon), der kan åbnes i Excel.

   Scriptet bruger appens egne funktioner direkte fra app/index.html (journal-læsning, import, pauseregel, helligdage og
   saldoberegning), så det altid regner præcis som den version af appen, der ligger ved siden af.
   Afslutter med kode 0, når alle dage stemmer, og 1, når mindst én dag giver forskel. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const APP_HTML=path.join(HERE,'..','app','index.html');

/* ---------- appens kode ---------- */
// The declarations taken from the app, in source order. A missing one means the app was refactored: fail loudly.
const NEEDED=['const WD=','const MONTHS=','const NOW_Y=','const pad=','const isoOf=','const daysIn=','const parseIso=','const isoD=',
  'const addDays=','const wdOf=','const todayISO=','const mondayOf=','const toMin=','const pnum=','const f2=','const fs=','const DEF=',
  'const HOL_CACHE=','function easter(','function holidays(','const holidayOf=','const S=','const rebuildRows=','const monthKey=',
  'function normSettings(','function splitCsv(','function parseCsv(','function absClass(','let CALC=','function compute(',
  'function autoPause(','let payOffset=','const HD=','function findCols(','function xDate(','function xTime(','function xPause(',
  'function parseMonthJournal(','function journalToRow(','function ifxCompare(','function ifxCompareRows(','const BM_MARK='];
function loadApp(){
  const html=fs.readFileSync(APP_HTML,'utf8');
  const m=/<script>\s*"use strict";([\s\S]*?)<\/script>/.exec(html);
  if(!m)throw new Error('Fandt ikke appens script i '+APP_HTML);
  // Split the script into top-level statements: each starts at column 0 (closing brackets excepted).
  const chunks=[];
  for(const line of m[1].split('\n')){
    if(/^[^\s}\])]/.test(line)||!chunks.length)chunks.push([line]);else chunks[chunks.length-1].push(line);
  }
  const picked=[],version=(/const APP_VERSION='([^']*)'/.exec(m[1])||[])[1]||'?';
  for(const c of chunks)if(NEEDED.some(p=>c[0].startsWith(p)))picked.push(c.join('\n'));
  const missing=NEEDED.filter(p=>!chunks.some(c=>c[0].startsWith(p)));
  if(missing.length)throw new Error('Appens kode har ændret sig, scriptet mangler: '+missing.join(', '));
  // htmlText uses the browser's DOM in the app; this does the same with plain text handling.
  const prelude=`function htmlText(s){return s.replace(/<(script|style)[\\s\\S]*?<\\/\\1>/gi,'').replace(/<[^>]*>/g,'')
    .replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#(\\d+);/g,(x,n)=>String.fromCharCode(+n))
    .replace(/&amp;/g,'&').replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim()}\n`;
  const ctx=vm.createContext({console});
  vm.runInContext('"use strict";'+prelude+picked.join('\n')+`
    globalThis.APP={S,DEF,BM_MARK,BM_SEP,todayISO,addDays,wdOf,WD,pnum,f2,fs,normSettings,rebuildRows,monthKey,
      parseCsv,parseMonthJournal,ifxCompare,ifxCompareRows};`,ctx,{filename:'app/index.html'});
  ctx.APP.version=version;
  return ctx.APP;
}

/* ---------- valg ---------- */
function parseArgs(argv){
  const o={files:[],only:false,from:null,to:null,importPause:false,set:{},csvOut:null};
  for(let i=0;i<argv.length;i++){const a=argv[i],next=()=>{if(i+1>=argv.length)fail(a+' mangler en værdi');return argv[++i]};
    if(a==='--kun-forskelle')o.only=true;
    else if(a==='--fra')o.from=next();
    else if(a==='--til')o.to=next();
    else if(a==='--importpause')o.importPause=true;
    else if(a==='--pause6')o.set.p6=next();
    else if(a==='--pausefra')o.set.pauseFrom=next();
    else if(a==='--pause9')o.set.p9=next();
    else if(a==='--csv-ud')o.csvOut=next();
    else if(a==='-h'||a==='--help'){console.log(fs.readFileSync(fileURLToPath(import.meta.url),'utf8').split('*/')[0].replace(/^#!.*\n\/\*\s?/,''));process.exit(0)}
    else if(a.startsWith('--'))fail('Ukendt valg: '+a);
    else o.files.push(a);
  }
  if(!o.files.length)fail('Angiv mindst én fil: en gemt Month Journal fra InterFlex og/eller flexregnskab.csv. Se --help.');
  for(const k of['from','to'])if(o[k]&&!/^\d{4}-\d{2}-\d{2}$/.test(o[k]))fail(`--${k==='from'?'fra':'til'} skal være en dato som 2026-11-01`);
  return o;
}
function fail(msg){console.error('Fejl: '+msg);process.exit(2)}
function readText(f){
  const buf=fs.readFileSync(f);let t=new TextDecoder('utf-8').decode(buf);
  if(t.includes('�'))t=new TextDecoder('windows-1252').decode(buf);
  return t.replace(/^﻿/,'');
}

/* ---------- sammenligning ---------- */
function main(){
  const opt=parseArgs(process.argv.slice(2));
  const A=loadApp(),today=A.todayISO();
  let settings=null,csvRows=null;const journalDays=new Map();
  for(const f of opt.files){
    if(!fs.existsSync(f))fail('Filen findes ikke: '+f);
    const text=readText(f);
    if(/\.csv$/i.test(f)){const d=A.parseCsv(text);if(!d)fail(f+' ligner ikke en datafil fra Flexregnskab.');
      settings=d.settings;csvRows={};for(const k in d.months)Object.assign(csvRows,d.months[k]);continue}
    const pages=(text.startsWith(A.BM_MARK)?text.slice(A.BM_MARK.length):text).split(A.BM_SEP);let n=0;
    for(const p of pages){const j=A.parseMonthJournal(p);if(!j)continue;n++;for(const d of j.days)journalDays.set(d.iso,d)}
    if(!n)fail(f+' indeholder ingen "Month Journal" fra InterFlex. (Abs. Calendar alene kan ikke bruges, den har ingen saldo.)');
  }
  settings=A.normSettings({...(settings||{}),...Object.fromEntries(Object.entries(opt.set).map(([k,v])=>[k,A.pnum(v)]))});
  const inRange=iso=>iso<today&&(!opt.from||iso>=opt.from)&&(!opt.to||iso<=opt.to);

  // The comparison itself is the app's own (ifxCompare in app/index.html), the same as the card in Overblik.
  let source,res;
  if(journalDays.size){
    source='Month Journal fra InterFlex';
    res=A.ifxCompare([...journalDays.values()].filter(d=>inRange(d.iso)),settings,opt.importPause);
  }else if(csvRows){
    source='InterFlex-saldo gemt i datafilen';
    const rows={},ifx=new Map();
    for(const iso of Object.keys(csvRows).sort()){const r={...csvRows[iso]};
      if(r.saldo!=null&&inRange(iso))ifx.set(iso,{actual:r.sysActual??null,norm:null,saldo:r.saldo,reason:''});
      delete r.saldo;rows[iso]=r;}
    res=A.ifxCompareRows(rows,ifx,settings);
  }else fail('Ingen data at sammenligne.');
  if(!res)fail('Der skal være mindst to dage med InterFlex-saldo i perioden.');
  const out=res.days.map(o=>({...o,wd:A.WD[o.wd]})),bad=res.bad,firstBad=res.firstBad;
  const num=n=>n==null?'':A.f2(n),sg=n=>n==null?'':A.fs(n)||'0,00';

  // Table
  const cols=[['Dato','iso'],['Dag','wd'],['Tider','tider'],['Fravær','fravaer'],['IF faktisk','ifAct',num],['App netto','appNet',num],
    ['IF norm','ifNorm',num],['App norm','appNorm',num],['IF dag','ifDelta',sg],['App dag','appFlex',sg],
    ['IF saldo','ifSaldo',num],['App saldo','appSaldo',num],['Forskel','diff',sg],['','ok',v=>v?'':'<<'],['Hvorfor','why']];
  const shown=out.filter(o=>!opt.only||!o.ok);
  const cells=shown.map(o=>cols.map(([,k,f])=>(f?f(o[k]):String(o[k]??'')).slice(0,k==='fravaer'?16:200)));
  const w=cols.map(([h],c)=>Math.max(h.length,...cells.map(r=>r[c].length)));
  const right=new Set([4,5,6,7,8,9,10,11,12]);
  const line=r=>r.map((v,c)=>c===r.length-1?v:right.has(c)?v.padStart(w[c]):v.padEnd(w[c])).join('  ').trimEnd();
  const st=settings;
  console.log(`InterFlex-sammenligning med Flexregnskab ${A.version}`);
  console.log(`Kilde: ${source}. Pauseregel: ${st.p6} min over ${A.f2(A.pnum(st.pauseFrom)??6)} t, ${st.p9} min over 9 t`+
    (opt.importPause?', InterFlex\' pause bruges på alle dage.':', InterFlex\' pause kun på dage med flere stemplinger eller delvist fravær.'));
  console.log(`Start: InterFlex-saldo ${A.f2(res.anchorSaldo)} ved udgangen af ${res.anchor}. Derefter regner appen selv.\n`);
  console.log(line(cols.map(c=>c[0])));
  console.log(line(w.map(n=>'-'.repeat(n))));
  for(const r of cells)console.log(line(r));
  const last=out[out.length-1];
  console.log('');
  if(!bad)console.log(`Alle ${out.length} dage stemmer. Saldo ${last.iso}: ${A.f2(last.ifSaldo)} i både InterFlex og appen.`);
  else console.log(`${bad} af ${out.length} dage giver forskel. Første forskel ${firstBad}. Saldo ${last.iso}: InterFlex ${A.f2(last.ifSaldo)}, appen ${A.f2(last.appSaldo)} (forskel ${sg(last.diff)}).`);

  if(opt.csvOut){
    const q=v=>{v=String(v??'');return /[;"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
    const L=[cols.filter(c=>c[1]!=='ok').map(c=>c[0]).concat('Stemmer').join(';')];
    for(const o of out)L.push(cols.filter(c=>c[1]!=='ok').map(([,k])=>typeof o[k]==='number'?A.f2(o[k]):q(o[k])).concat(o.ok?'ja':'nej').join(';'));
    fs.writeFileSync(opt.csvOut,'﻿'+L.join('\r\n')+'\r\n');
    console.log('Gemt: '+opt.csvOut);
  }
  process.exit(bad?1:0);
}
main();
