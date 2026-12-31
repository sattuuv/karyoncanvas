/* Karyon Canvas — PDF Tools panel. Logic adapted from Karyon PDF (open-source-projects/karyon-pdf).
   pdf-lib + JSZip load lazily from CDN on first use; files never leave the device. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const panel=$("pdfPanel"); if(!panel) return;
const state={merge:[],split:null,rotate:null,images:[]};
let libsPromise=null;
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("Could not load "+src+" — check your connection"));document.head.appendChild(s)})}
function ensureLibs(){if(window.PDFLib&&window.JSZip)return Promise.resolve();
 if(!libsPromise)libsPromise=Promise.all([
  window.PDFLib?Promise.resolve():loadScript("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js"),
  window.JSZip?Promise.resolve():loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js")])
  .catch(e=>{libsPromise=null;throw e}); /* a failed CDN load must not poison every retry */
 return libsPromise}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";
const status=m=>{$("pdfStatus").textContent=m};
function downloadBytes(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type:type||"application/pdf"}));
 const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)}
async function readPdf(file){await ensureLibs();const bytes=new Uint8Array(await file.arrayBuffer());
 const doc=await PDFLib.PDFDocument.load(bytes,{ignoreEncryption:true});
 return{file,bytes,pages:doc.getPageCount()}}
function parseRange(str,total){if(!str.trim())return[...Array(total).keys()];const out=new Set();
 for(const part of str.split(",")){const m=part.trim().match(/^(\d+)(?:-(\d+))?$/);
  if(!m)throw new Error('Bad range "'+part.trim()+'" — use e.g. 1-3, 5');
  let a=+m[1],b=m[2]?+m[2]:a;if(a>b)[a,b]=[b,a];
  for(let i=a;i<=b;i++){if(i<1||i>total)throw new Error("Page "+i+" is out of range (1–"+total+")");out.add(i-1)}}
 return[...out].sort((x,y)=>x-y)}
async function busy(btn,fn){btn.disabled=true;const old=btn.textContent;btn.textContent="Working…";
 try{await ensureLibs();await fn()}catch(e){console.error(e);status("Error: "+e.message)}
 finally{btn.disabled=false;btn.textContent=old}}
const row=(it,acts)=>'<div class="pdf-file"><div>'+esc(it.file.name)+'<div class="muted small">'+it.pages+" page(s) · "+fmt(it.file.size)+'</div></div><div class="pdf-acts">'+(acts||"")+"</div></div>";
function renderMerge(){$("pdfMergeList").innerHTML=state.merge.map((it,i)=>row(it,
 '<button data-mv="'+i+',-1">↑</button><button data-mv="'+i+',1">↓</button><button data-rm="'+i+'">Remove</button>')).join("")
 ||'<p class="muted small">No PDFs yet.</p>';
 panel.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{state.merge.splice(+b.dataset.rm,1);renderMerge()});
 panel.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{const[i,d]=b.dataset.mv.split(",").map(Number),j=i+d;
  if(j<0||j>=state.merge.length)return;[state.merge[i],state.merge[j]]=[state.merge[j],state.merge[i]];renderMerge()})}
function renderImages(){$("pdfImagesList").innerHTML=state.images.map((f,i)=>
 '<div class="pdf-file"><div>'+esc(f.name)+'<div class="muted small">'+fmt(f.size)+'</div></div><button data-irm="'+i+'">Remove</button></div>').join("")
 ||'<p class="muted small">No images yet.</p>';
 panel.querySelectorAll("[data-irm]").forEach(b=>b.onclick=()=>{state.images.splice(+b.dataset.irm,1);renderImages()})}
async function handle(kind,files){if(!files.length)return;status("Reading file(s)…");
 let okCount=0,failCount=0;
 if(kind==="merge"||kind==="images"){
  for(const f of files){ /* per-file: one bad file must not hide/desync the good ones */
   try{if(kind==="merge")state.merge.push(await readPdf(f));
    else{if(f.type!=="image/png"&&f.type!=="image/jpeg")throw new Error("only JPG/PNG images");state.images.push(f)}
    okCount++}catch(e){failCount++}}
  if(kind==="merge")renderMerge();else renderImages();
 }else{
  try{const it=await readPdf(files[0]);state[kind]=it;
   $(kind==="split"?"pdfSplitInfo":"pdfRotateInfo").innerHTML=row(it);okCount=1}catch(e){failCount=1}}
 status(failCount?(okCount?("Loaded "+okCount+" file(s); "+failCount+" could not be read — valid, unencrypted PDF / JPG / PNG only.")
                          :"Could not read that file — is it a valid, unencrypted PDF?")
                 :"Loaded ✓")}
[["pdfMergeInput","merge"],["pdfSplitInput","split"],["pdfRotateInput","rotate"],["pdfImagesInput","images"]].forEach(([id,kind])=>{
 const input=$(id),zone=input.closest("label");
 input.onchange=()=>{handle(kind,[...input.files]);input.value=""};
 zone.ondragover=e=>{e.preventDefault();zone.classList.add("over")};
 zone.ondragleave=()=>zone.classList.remove("over");
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove("over");handle(kind,[...e.dataTransfer.files])}});
/* Tabs + open/close */
const TOOLS=[["merge","Merge"],["split","Split"],["rotate","Rotate"],["images","Images → PDF"],["design","Design → PDF"]];
TOOLS.forEach(([id,label],i)=>{const b=document.createElement("button");b.textContent=label;if(!i)b.className="on";
 b.onclick=()=>{panel.querySelectorAll(".pdf-tabs button").forEach(t=>t.classList.remove("on"));b.classList.add("on");
  panel.querySelectorAll(".pdf-card").forEach(c=>c.hidden=c.dataset.pdf!==id)};
 $("pdfTabs").appendChild(b)});
const open=()=>{panel.hidden=false;panel.scrollIntoView({behavior:"smooth",block:"start"});ensureLibs().catch(()=>{})};
$("pdfToolsBtn").onclick=open;
$("pdfClose").onclick=()=>{panel.hidden=true;window.scrollTo({top:0,behavior:"smooth"})};
/* Actions */
$("pdfDoMerge").onclick=e=>busy(e.target,async()=>{if(state.merge.length<2)throw new Error("Add at least 2 PDFs to merge");
 const out=await PDFLib.PDFDocument.create();let total=0;
 for(const it of state.merge){const src=await PDFLib.PDFDocument.load(it.bytes,{ignoreEncryption:true});
  (await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p));total+=src.getPageCount()}
 downloadBytes(await out.save(),"karyon-merged.pdf");
 status("Merged "+state.merge.length+" files into "+total+" pages ✓")});
$("pdfDoExtract").onclick=e=>busy(e.target,async()=>{const it=state.split;if(!it)throw new Error("Choose a PDF first");
 const idx=parseRange($("pdfSplitRange").value,it.pages);
 const src=await PDFLib.PDFDocument.load(it.bytes,{ignoreEncryption:true}),out=await PDFLib.PDFDocument.create();
 (await out.copyPages(src,idx)).forEach(p=>out.addPage(p));
 downloadBytes(await out.save(),"karyon-extracted.pdf");
 status("Extracted "+idx.length+" page(s): "+idx.map(i=>i+1).join(", ")+" ✓")});
$("pdfDoSplitAll").onclick=e=>busy(e.target,async()=>{const it=state.split;if(!it)throw new Error("Choose a PDF first");
 const src=await PDFLib.PDFDocument.load(it.bytes,{ignoreEncryption:true}),zip=new JSZip(),base=it.file.name.replace(/\.pdf$/i,"");
 for(let i=0;i<it.pages;i++){const out=await PDFLib.PDFDocument.create();
  const[p]=await out.copyPages(src,[i]);out.addPage(p);
  zip.file(base+"-page-"+String(i+1).padStart(3,"0")+".pdf",await out.save())}
 downloadBytes(await zip.generateAsync({type:"uint8array"}),base+"-split.zip","application/zip");
 status("Split into "+it.pages+" single-page PDFs (ZIP) ✓")});
$("pdfDoRotate").onclick=e=>busy(e.target,async()=>{const it=state.rotate;if(!it)throw new Error("Choose a PDF first");
 const doc=await PDFLib.PDFDocument.load(it.bytes,{ignoreEncryption:true}),
  idx=parseRange($("pdfRotateRange").value,it.pages),deg=+$("pdfRotateDeg").value;
 idx.forEach(i=>{const p=doc.getPage(i);p.setRotation(PDFLib.degrees((p.getRotation().angle+deg)%360))});
 downloadBytes(await doc.save(),"karyon-rotated.pdf");
 status("Rotated "+idx.length+" page(s) by "+deg+"° ✓")});
$("pdfDoImages").onclick=e=>busy(e.target,async()=>{if(!state.images.length)throw new Error("Add at least one JPG/PNG");
 const doc=await PDFLib.PDFDocument.create(),mode=$("pdfImgPage").value;
 let margin=Math.min(200,Math.max(0,+$("pdfImgMargin").value||0));
 for(const f of state.images){const bytes=new Uint8Array(await f.arrayBuffer());
  const img=f.type==="image/png"?await doc.embedPng(bytes):await doc.embedJpg(bytes);
  let pw,ph;if(mode==="fit"){pw=img.width+margin*2;ph=img.height+margin*2}
  else{[pw,ph]=mode==="letter"?[612,792]:[595.28,841.89];
   margin=Math.min(margin,(pw-10)/2,(ph-10)/2)} /* oversized margin must not invert the image */
  const scale=Math.min((pw-margin*2)/img.width,(ph-margin*2)/img.height,1),w=img.width*scale,h=img.height*scale;
  doc.addPage([pw,ph]).drawImage(img,{x:(pw-w)/2,y:(ph-h)/2,width:w,height:h})}
 downloadBytes(await doc.save(),"karyon-images.pdf");
 status("Created a "+state.images.length+"-page PDF from images ✓")});
$("pdfDoDesign").onclick=()=>{if(typeof exportPDF==="function"){exportPDF();status("Design exported to PDF ✓")}
 else status("Design exporter not ready — try the Export button with PDF selected.")};
renderMerge();renderImages();
})();
