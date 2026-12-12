'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Play, Pause, Download } from 'lucide-react';

import { MLC_TEMPLATES, MLC_SLIDES, type MLCStyle } from '@/lib/make-love-contagious';

const models = [
  {name:'Amara',skin:'#80503a',hair:'#241b19',kind:'woman'},
  {name:'Kai',skin:'#d5a47d',hair:'#292421',kind:'man'},
  {name:'Elena',skin:'#e9bca6',hair:'#c9c8c5',kind:'older'},
  {name:'Sam',skin:'#9e694d',hair:'#342820',kind:'wheelchair'},
  {name:'Noor',skin:'#b98060',hair:'#293241',kind:'hijab'},
  {name:'Alex',skin:'#e1ad89',hair:'#75482b',kind:'crutches'},
  {name:'Tomi',skin:'#69432e',hair:'#201916',kind:'child'},
];
const messages = MLC_SLIDES;
type Props = { renderFront: (message: string, designStyle: MLCStyle) => Promise<HTMLCanvasElement>; renderBack: () => Promise<HTMLCanvasElement> };
export default function HeroShirtShowcase({renderFront,renderBack}:Props){
  const [frame,setFrame]=useState(0);
  const [rotating,setRotating]=useState(true);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState('');
  const slide=Math.floor(frame/2), index=slide%models.length, back=frame%2===1, message=messages[slide], shirtColor='#F4F1EA', compact=false;
  const template = MLC_TEMPLATES[slide % MLC_TEMPLATES.length];
  const canvas=useRef<HTMLCanvasElement>(null);
  const renders=useRef({renderFront,renderBack});
  const cache=useRef(new Map<string,Promise<HTMLCanvasElement>>());
  useEffect(()=>{renders.current={renderFront,renderBack};},[renderFront,renderBack]);
  useEffect(()=>{if(!rotating)return; const media=window.matchMedia('(prefers-reduced-motion: reduce)'); const t=window.setInterval(()=>{if(!media.matches&&!document.hidden)setFrame(f=>(f+1)%(messages.length*2));},3000);return()=>window.clearInterval(t);},[rotating]);
  useEffect(()=>{let active=true;setReady(false);setError(''); const m=models[index];
    function draw(art?:HTMLCanvasElement){if(!active||!canvas.current)return; const c=canvas.current;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
      c.width=800;c.height=840; const g=ctx.createLinearGradient(0,0,800,840);g.addColorStop(0,'#f7f4ee');g.addColorStop(1,'#d9e4df');ctx.fillStyle=g;ctx.fillRect(0,0,800,840);
      function ellipse(x:number,y:number,rx:number,ry:number,color:string){ctx!.fillStyle=color;ctx!.beginPath();ctx!.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx!.fill();}
      function shape(points:number[][],color:string){ctx!.fillStyle=color;ctx!.beginPath();points.forEach(([x,y],i)=>i?ctx!.lineTo(x,y):ctx!.moveTo(x,y));ctx!.closePath();ctx!.fill();}
      ellipse(400,793,220,23,'#c3cec7');ctx.save();if(m.kind==='child'){ctx.translate(72,145);ctx.scale(.82,.82);}
      if(m.kind==='wheelchair'){ellipse(240,690,95,105,'#293241');ellipse(560,690,95,105,'#293241');ellipse(240,690,72,80,'#a8b5b4');ellipse(560,690,72,80,'#a8b5b4');}
      shape([[290,625],[510,625],[530,780],[415,780],[400,685],[385,780],[270,780]],'#293241');
      if(m.kind==='woman'||m.kind==='hijab')ellipse(400,210,104,130,m.hair);
      ellipse(400,175,76,98,m.skin);ellipse(326,184,12,21,m.skin);ellipse(474,184,12,21,m.skin);
      if(back){ellipse(400,151,77,78,m.hair);}else{ellipse(400,111,76,43,m.hair);ellipse(373,176,5,5,'#292421');ellipse(427,176,5,5,'#292421');ctx.strokeStyle='#754b40';ctx.lineWidth=3;ctx.beginPath();ctx.arc(400,202,19,.15,Math.PI-.15);ctx.stroke();}
      if(m.kind==='hijab'){ctx.strokeStyle=m.hair;ctx.lineWidth=24;ctx.beginPath();ctx.ellipse(400,174,79,105,0,0,Math.PI*2);ctx.stroke();}
      shape([[370,240],[430,240],[445,293],[355,293]],m.skin);
      shape([[250,330],[190,520],[218,585],[260,570],[300,385]],m.skin);shape([[550,330],[610,520],[582,585],[540,570],[500,385]],m.skin);
      const shirt=[[350,273],[285,290],[213,334],[250,435],[287,418],[282,644],[518,644],[513,418],[550,435],[587,334],[515,290],[450,273],[400,back?289:310]];
      shape(shirt,shirtColor);ctx.save();ctx.beginPath();shirt.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();const shade=ctx.createLinearGradient(280,0,520,0);shade.addColorStop(0,'#00000024');shade.addColorStop(.5,'#ffffff08');shade.addColorStop(1,'#00000020');ctx.fillStyle=shade;ctx.fillRect(210,270,380,380);if(art){const scale=Math.min(210/art.width,275/art.height);const w=art.width*scale,h=art.height*scale;ctx.drawImage(art,400-w/2,330+(275-h)/2,w,h);}else{ctx.fillStyle="#008066";ctx.font="bold 21px Arial";ctx.textAlign="center";ctx.fillText("MAKE LOVE",400,405,210);ctx.fillText("CONTAGIOUS.",400,435,210);}ctx.restore();
      if(m.kind==='crutches'){ctx.strokeStyle='#7c8a8c';ctx.lineWidth=12;for(const x of [215,585]){ctx.beginPath();ctx.moveTo(x,420);ctx.lineTo(x,790);ctx.stroke();ctx.fillStyle='#293241';ctx.fillRect(x-20,420,40,12);}}
      ctx.restore();
    }
    try{draw();}catch{setError('Canvas unavailable.');return;}
    const key=back?'back':JSON.stringify([message,template.id]);
    let pending=cache.current.get(key);
    if(!pending){pending=Promise.resolve().then(()=>back?renders.current.renderBack():renders.current.renderFront(message,template.id));cache.current.set(key,pending);pending.catch(()=>{cache.current.delete(key);});}
    pending.then(art=>{if(active){draw(art);setReady(true);}}).catch(()=>{if(active)setError('Artwork unavailable.');});
    return()=>{active=false;};
  },[frame,index,back,message,template.id]);
  function onPause(){setRotating(false);}
  function onPlay(){setRotating(true);}
  function move(delta:number){onPause();setFrame(f=>((Math.floor(f/2)+delta+messages.length)%messages.length)*2);}
  function download(){if(!ready||!canvas.current)return;onPause();canvas.current.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`mlc-model-${index+1}-${back?'back':'front'}.png`;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);},'image/png');}
  const control='border border-[#293241]/30 px-3 py-2 text-xs font-bold inline-flex items-center justify-center gap-1 hover:bg-[#008066] hover:text-white disabled:opacity-40';
  return <figure className="bg-[#FFFFFE] border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] overflow-hidden"><div className="flex justify-between items-center px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#008066]"><span>Campaign model showcase</span><span>{slide+1} / {messages.length}</span></div><div className="relative bg-[#F4F1EA]" aria-busy={!ready&&!error}><canvas ref={canvas} width={800} height={840} className={`block w-full object-contain ${compact?'max-h-64':'max-h-[340px]'} opacity-100 transition-opacity motion-reduce:transition-none`} aria-label={`${models[index].name}, ${back?'back':'front'} shirt illustration`}/>{!ready&&<p className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 text-xs font-bold">{error||'Applying artwork…'}</p>}</div><figcaption className="p-3 space-y-2"><p className="text-sm font-bold text-[#293241]">{back?'Official back-print QR':message}</p><p className="text-xs text-[#008066] font-bold">{template.name}</p><div className="flex flex-wrap gap-2"><button type="button" className={control} aria-label="Previous model" onClick={()=>move(-1)}><ChevronLeft size={15}/></button><button type="button" className={control} aria-label="Next model" onClick={()=>move(1)}><ChevronRight size={15}/></button><button type="button" className={control} onClick={()=>{onPause();setFrame(f=>f^1);}}><RotateCw size={15}/>{back?'Front':'Back'} view</button>{!compact&&<button type="button" className={control} onClick={rotating?onPause:onPlay}>{rotating?<Pause size={15}/>:<Play size={15}/>} {rotating?'Pause':'Play'}</button>}<button type="button" className={control} disabled={!ready} onClick={download}><Download size={15}/> Save preview</button></div><p className="text-[10px] text-[#293241]/70">Illustrated model · Automatic front/back showcase</p></figcaption></figure>;
}
