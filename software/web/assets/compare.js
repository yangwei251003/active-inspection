// The two static lessons share a coordinate system. They are never used for API events.
function panel(lit, shade) {
  const c = document.createElement('canvas');
  c.width=900; c.height=440;
  const g=c.getContext('2d');
  function box(x,y,w,h,fill) { g.fillStyle=fill;g.fillRect(x,y,w,h); }
  function circle(x,y,r,fill) { g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill(); }
  const metal=g.createLinearGradient(0,0,900,440);
  metal.addColorStop(0,'#526765');metal.addColorStop(.46,'#344849');metal.addColorStop(1,'#243436');
  box(0,0,900,440,metal);
  for(let x=0;x<900;x+=30)for(let y=0;y<440;y+=30)circle(x,y,1,'#81938f');
  box(66,44,768,352,'#172427');box(70,48,760,344,'#92a29f');box(74,52,752,336,'#354748');
  for(const x of [96,804])for(const y of [76,364]){circle(x,y,9,'#89999a');box(x-6,y-1,12,3,'#29383a');}
  g.font='bold 24px monospace';g.fillStyle='#dfebdc';g.fillText('FEEDER  /  03',138,114);
  for(const [i,txt] of ['RUN','LINK','AUX'].entries()) {
    const x=215+i*235;
    circle(x,218,60,'#1a2528');circle(x,218,54,'#809192');circle(x,218,48,'#101f20');
    const on=i===0||i===1&&lit;
    g.shadowColor='#77ff96';g.shadowBlur=on?26:0;
    circle(x,218,40,on?'#7bfb8a':'#465455');g.shadowBlur=0;
    circle(x-10,205,13,'#ffffff33');
    g.fillStyle='#fff';g.fillText(txt,x-28,325);
  }
  if(shade)box(0,0,900,440,'#0b221d60');
  return c;
}

function show(host, title, times, frames, roi, summary) {
  host.innerHTML=`<h3></h3><div class="stamps"><span></span><span></span></div>
    <canvas role="img"></canvas>
    <div class="buttons"><button type="button">只看之前</button><button type="button">居中对照</button><button type="button">只看之后</button></div>
    <label>前帧占比 <output></output><input type="range" aria-label="前帧占比" min="0" max="100" value="50"></label>
    <label><input type="checkbox" checked> 标出观察区</label>
    <p class="conclusion"></p>`;
  host.querySelector('h3').textContent=title;
  host.querySelectorAll('.stamps span').forEach((el,i)=>el.textContent=(i?'后 · ':'前 · ')+times[i]);
  host.querySelector('p').textContent=summary;
  const canvas=host.querySelector('canvas'), g=canvas.getContext('2d');
  const slider=host.querySelector('[type=range]'), check=host.querySelector('[type=checkbox]');
  const w=canvas.width=900,h=canvas.height=Math.round(w*frames[0].height/frames[0].width);
  function draw(){
    const x=w*Number(slider.value)/100;
    g.drawImage(frames[1],0,0,w,h);
    g.save();g.beginPath();g.rect(0,0,x,h);g.clip();g.drawImage(frames[0],0,0,w,h);g.restore();
    if(check.checked) {
      g.lineWidth=5;g.strokeStyle='#f9dc58';g.setLineDash([15,6]);
      g.strokeRect(roi.x*w,roi.y*h,roi.w*w,roi.h*h);g.setLineDash([]);
    }
    if(x>0&&x<w){g.fillStyle='#fff';g.fillRect(x-2,0,4,h);}
    host.querySelector('output').textContent=slider.value+'%';
    canvas.setAttribute('aria-label',title+'，左侧前帧占 '+slider.value+'%，'+summary);
  }
  slider.oninput=check.onchange=draw;
  host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{slider.value=[100,50,0][i];draw();});
  draw();
}

export async function showRecords(host, pair, preset) {
  const frames=await Promise.all(pair.map(async e=>{
    const img=new Image();img.src=e.evidence_url;await img.decode();return img;
  }));
  if(frames[0].naturalWidth!==frames[1].naturalWidth || frames[0].naturalHeight!==frames[1].naturalHeight ||
     frames[0].naturalHeight>frames[0].naturalWidth*4) throw Error('incompatible frames');
  show(host,preset.name+' · r'+pair[1].preset_revision+' · '+(pair[1].source==='simulator'?'模拟器':'硬件来源'),
    pair.map(e=>new Date(e.device_at).toISOString()),frames,preset.roi,
    '两帧采用同一观察区，时间为设备上报的 UTC。请先核对实际机位和光照，再判断变化。');
}

const lab=document.querySelector('#frame-lab');
if(lab) {
  const choices=lab.querySelectorAll('nav button');
  const roi={x:.402,y:.29,w:.196,h:.41};
  function select(i) {
    choices.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    show(lab.querySelector('.frames'),'03 号面板 · '+(i?'B / 环境变暗':'A / 指示变化'),
      i?['09:16:10','09:16:15']:['09:14:00','09:14:05'],
      [panel(Boolean(i),false),panel(true,Boolean(i))],roi,
      i?'整幅画面同时变暗，LINK 仍亮。仅凭亮度下降无法判定断开，建议复拍。':
        '观察区内的 LINK 由灭变亮，左侧 RUN 保持亮起。灯态变化不代表设备故障。');
  }
  choices.forEach((b,i)=>b.onclick=()=>select(i));
  select(0);
}
