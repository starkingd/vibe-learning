// The layer model is schematic. The throughput model assumes a steady, lossless serial line.
(() => {
  'use strict';
  const {styles,e,str,range}=globalThis.VibeInk;
  function strip(m,s,ui) {
    return '<div class="vi-list">'+m.items.map((x,i)=>ui.btn((i+1)+' · '+x[0],'i',i,s.i===i)).join('')+'</div>';
  }
  const forms=['ring','fan','mesh','plate','chip','disk','coil','lens','cell','gear'];
  function part(form,active){
    const dark=active?'#953e20':'#154956',main=active?'#f6a673':'#83c8be',light=active?'#ffe2bb':'#d3ebe3';
    const edge=' stroke="'+dark+'" stroke-width="2.6" stroke-linejoin="round"';
    const round=(r,c)=>'<circle r="'+r+'" fill="'+c+'"'+edge+'/>';
    const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"'+edge+'/>';
    const radial=(k,shape)=>range(k,i=>'<g transform="rotate('+360*i/k+')">'+shape+'</g>');
    const rotate=g=>'<g class="vi-turn">'+g+'</g>';
    const shell='<ellipse rx="104" ry="99" cy="20" fill="'+dark+'"/>'+round(104,main)+round(92,light);
    const pin='<circle cy="-98" r="3.6" fill="'+dark+'"/>';
    const hole='<circle r="23" fill="#fff9ee" stroke="'+dark+'" stroke-width="4"/>';
    if(form==='ring')return path('M-108 0A108 108 0 1 1 108 0A108 108 0 1 1-108 0M-68 0A68 68 0 1 0 68 0A68 68 0 1 0-68 0',main)+radial(12,pin);
    if(form==='gear')return rotate(radial(14,path('M-13-78L-10-107H10L13-78Z',main))+round(87,main)+round(61,light)+radial(6,'<circle cy="-43" r="11" fill="'+dark+'"/>')+hole);
    if(form==='fan')return rotate(radial(7,path('M-7-15Q-47-34-53-85Q-33-103 12-97Q-17-47 12-16Z',main))+round(27,light)+round(10,dark));
    if(form==='mesh')return shell+range(10,i=>{
      const y=16*i-72,x=Math.sqrt(85*85-y*y);
      return path('M'+(-x)+' '+y+'H'+x+' M'+y+' '+(-x)+'V'+x,'none');
    });
    if(form==='coil')return range(6,i=>'<ellipse rx="75" ry="54" cy="'+(45-i*18)+'" stroke="'+dark+'" fill="none" stroke-width="11"/><ellipse rx="75" ry="54" cy="'+(43-i*18)+'" stroke="'+main+'" fill="none" stroke-width="6"/>');
    if(form==='plate'||form==='chip')return '<g transform="rotate(32)"><rect x="-93" y="-75" rx="12" width="194" height="163" fill="'+dark+'"/><rect x="-99" y="-83" rx="12" width="194" height="163" fill="'+main+'"'+edge+'/>'+
     range(4,i=>'<circle cx="'+(i%2?80:-84)+'" cy="'+(i<2?65:-68)+'" r="5" fill="'+dark+'"/>')+
     (form==='chip'?'<rect x="-44" y="-43" width="88" height="86" rx="6" fill="'+dark+'"/>'+radial(4,range(7,i=>'<rect x="'+(i*10-32)+'" y="-63" width="5" height="28" fill="#ffe5a1"/>'))+path('M-24-19H24V19H-24Z',main):path('M-68-40H67M-68-21H67M-68-2H67M-68 17H67M-68 36H67','none'))+'</g>';
    if(form==='cell')return path('M-89-29Q-65-114 43-88Q126-73 95 33Q67 101-29 88Q-119 72-89-29Z',main)+round(42,light)+radial(8,'<ellipse cy="-67" rx="15" ry="8" fill="'+dark+'"/>');
    if(form==='lens')return shell+round(72,dark)+round(57,'#328092')+round(33,'#153447')+'<circle cx="-23" cy="-18" r="14" fill="white" opacity=".74"/>';
    return shell+radial(12,pin)+round(61,main)+hole;
  }
  const layerY=(n,i,spread)=>224+(i-(n-1)/2)*(21+(350/(n-1)-21)*spread/100);
  const leader=(y,yy)=>'M350 '+y+'L402 '+yy+'H451';
  styles.stack={
    sample:{skill:'stack',title:'风扇里，哪一层真正推动空气？',items:[
      ['前护网','mesh','挡住手指和异物，同时让空气通过。'],['扇叶','fan','倾斜的扇叶旋转，改变空气的动量，带来向前的气流。'],
      ['转子','disk','转子和扇叶连在同一根轴上，把转矩传给扇叶。'],['定子线圈','coil','通电后产生变化的磁场，驱动转子。'],['底座','plate','支撑转轴和电机，保持各部件的位置。']]},
    parse:m=>m.items.every(x=>forms.includes(x[1])&&str(x[2]))?{items:m.items.map(x=>[str(x[0],22),x[1],str(x[2],240)])}:null,
    draw(m,s,ui){
      const n=m.items.length,full=350/(n-1),y=i=>layerY(n,i,s.spread);
      let svg='<ellipse class="vi-shadow" cx="211" cy="'+(y(n-1)+56)+'" rx="137" ry="34" fill="#194946" opacity=".1"/>'+range(3,i=>'<path d="M'+(132+i*79)+' 36V430" stroke="#5d8886" stroke-width="1.8" stroke-dasharray="5 7"/>');
      svg+=range(n,j=>{
        const i=n-j-1,[,form]=m.items[i];
        return '<g data-layer="'+i+'" data-slot="'+i+'" transform="translate(211 '+y(i)+')"><g transform="scale(1.26 .44)" opacity="'+(s.spread<60&&i<s.i ? .44 : 1)+'">'+part(form,i===s.i)+'</g></g>';
      });
      svg+=range(n,i=>{
        const yy=49+i*full,sel=i===s.i,c=sel?'#a8431b':'#134e52',name=m.items[i][0];
        return '<g data-lead="'+i+'" data-slot="'+i+'" fill="'+c+'"><path d="'+leader(y(i),yy)+'" fill="none" stroke="'+c+'" stroke-width="'+(sel?4:2)+'"/><circle cx="350" cy="'+y(i)+'" r="5"/><circle cx="468" cy="'+yy+'" r="17"/><text x="468" y="'+(yy+7)+'" text-anchor="middle" fill="white" font-size="21">'+(i+1)+'</text><text x="498" y="'+(yy+8)+'" font-size="24" font-weight="650">'+e(name.length>8?name.slice(0,7)+'…':name)+'</text></g>';
      });
      return '<div class="vi-toggle">'+[[0,'合拢'],[72,'展开'],[100,'完全拆开']].map(([v,t])=>ui.btn(t,'spread',v,v===s.spread)).join('')+'<small>结构示意 · 非等比例</small></div>'+
        ui.figure(svg,491,m.items.map(x=>x[0]).join('、'))+strip(m,s,ui)+
        '<div class="vi-compare"><div class="is-focus"><small>'+e(m.items[s.i][0])+'</small>'+e(m.items[s.i][2])+'</div></div>';
    },
    // Keep labels anchored while the parts and their leader lines travel together.
    transition(el,m,prev,s){
      if(prev.spread===s.spread)return;
      const n=m.items.length,shadow=el.querySelector('.vi-shadow');
      const layers=Array.from(el.querySelectorAll('[data-layer]'),part=>{
        const i=+part.dataset.layer,lead=el.querySelector('[data-lead="'+i+'"]');
        return {part,i,line:lead.querySelector('path'),dot:lead.querySelector('circle')};
      });
      const start=performance.now();
      function frame(now){
        if(!shadow.isConnected)return;
        const t=Math.max(0,Math.min(1,(now-start)/420));
        const spread=s.spread+(prev.spread-s.spread)*(1-t)**3;
        for(const {part,i,line,dot} of layers){
          const y=layerY(n,i,spread);
          part.setAttribute('transform','translate(211 '+y+')');
          line.setAttribute('d',leader(y,49+i*350/(n-1)));
          dot.setAttribute('cy',y);
          if(i===n-1)shadow.setAttribute('cy',y+56);
        }
        if(t<1)requestAnimationFrame(frame);
      }
      frame(start);
    }
  };
  const pos=v=>Number.isFinite(v)&&v>0&&v<=1e10;
  const fmt=v=>+v.toPrecision(5);
  styles.flow={
    sample:{skill:'flow',title:'每小时来 90 件包裹，为什么只能发出 60 件？',unit:'件/小时',input:90,
      items:[['扫描',120,'记录运单和目的地。'],['分拣',60,'单台设备每小时最多分拣 60 件。'],['装车',100,'有余量也得等上游送来包裹。']]},
    parse:m=>str(m.unit)&&pos(m.input)&&m.items.every(x=>pos(x[1]))?{unit:str(m.unit,16),input:m.input,items:m.items.map(x=>[str(x[0],22),x[1],str(x[2],180)])}:null,
    compute(m,demand){
      const incoming=m.input*(demand/100);
      let rate=incoming;
      const rows=m.items.map(([,limit])=>{
        const before=rate;
        rate=Math.min(limit,before);
        return {before,rate,queue:before-rate,load:rate/limit};
      });
      return {incoming,rows,out:rate,waiting:incoming-rate};
    },
    draw(m,s,ui){
      const {rows,incoming,out,waiting}=this.compute(m,s.demand);
      const max=Math.max(incoming,...m.items.map(x=>x[1])),u=e(m.unit);
      const svg=range(rows.length,i=>{
        const r=rows[i],y=65+i*89,c=r.queue?'#ac4520':'#126e68',w=m.items[i][1]*368/max,w2=w*r.load;
        const name=m.items[i][0],h=i===s.i?'#dbece5':'transparent';
        return '<g data-slot="'+i+'" transform="translate(0 '+y+')"><rect x="4" y="-54" width="705" height="85" rx="12" fill="'+h+'"/><text x="21" y="-4" font-weight="600" fill="#173f45" font-size="23">'+(i+1)+'  '+e(name.length>5?name.slice(0,4)+'…':name)+'</text>'+
          '<rect x="184" y="-25" rx="6" width="'+w+'" height="32" fill="#cadbd3"/><rect class="vi-through" x="184" y="-25" rx="6" width="'+w2+'" height="32" fill="'+c+'"/>'+
          (w2>0?'<path class="vi-run" d="M184-9h'+w2+'" stroke="#faf3de" stroke-dasharray="3 21" stroke-width="10" data-period="'+Math.min(4,.4/Math.max(.01,r.rate/max))+'"/>':'')+
          '<text x="693" y="-9" fill="'+c+'" font-size="25" text-anchor="end" font-weight="700">'+fmt(r.load*100)+'%</text><text x="693" y="17" fill="'+c+'" font-size="19" text-anchor="end">'+(r.queue?'积压 +'+fmt(r.queue):'余量 '+fmt(m.items[i][1]-r.rate))+'</text></g>';
      });
      const r=rows[s.i],item=m.items[s.i];
      return '<div class="vi-toggle">投入 '+[50,100,150].map(v=>ui.btn(v+'%','demand',v,v===s.demand)).join('')+'</div>'+
        '<div class="vi-compare"><div><small>投入 → 产出 · '+u+'</small><strong>'+fmt(incoming)+' → '+fmt(out)+'</strong></div><div class="is-focus"><small>新增积压 · '+u+'</small><strong>'+fmt(waiting)+'</strong></div></div>'+
        ui.figure(svg,rows.length*89+16,'各工序负荷，深色部分为实际通过量')+strip(m,s,ui)+
        '<div class="vi-compare"><div class="is-focus"><small>'+e(item[0])+' · '+u+'</small>流入 '+fmt(r.before)+'，上限 '+fmt(item[1])+'，流出 '+fmt(r.rate)+'。'+(s.demand===100?e(item[2]):'当前演示只改变投入量，各站能力不变。')+'</div></div><small>串联系统示意 · 允许排队，忽略损耗和启动时间。颜色条显示实际通过量，百分比表示本环节负荷。</small>';
    },
    transition(el,m,prev,s){
      if(prev.demand===s.demand)return;
      const before=this.compute(m,prev.demand);
      const max=Math.max(before.incoming,...m.items.map(x=>x[1]));
      el.querySelectorAll('.vi-through').forEach((bar,i)=>{
        const from=before.rows[i].rate*368/max;
        bar.animate?.([{transform:'scaleX('+from/Number(bar.getAttribute('width'))+')'},{transform:'scaleX(1)'}],{duration:320,easing:'ease-out'});
      });
    }
  };
})();
