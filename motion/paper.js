// Vibe charts. Independent, data-driven SVG layouts, no remote services or templates.
(() => {
  'use strict';
  const M=globalThis.VLMotion;
  const types=M.types;
  const byId=new Map(types.map(t=>[t[0],t]));
  const num=n=>Number.isFinite(n)&&Math.abs(n)<=1e9;
  const txt=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const ink='#243947', sea='#186e69', rust='#c34b27', sand='#f6dfb4', muted='#677778', line='#a8bcb7', wash='#e0ece4', paper='#fffcf4';
  const values=new Set(['bands','bubble','sankey','funnel','stock','breakeven','clock','timing']);
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fit=(s,n)=>[...s].length>n?[...s].slice(0,n-1).join('')+'…':s;
  const f=n=>+n.toFixed(2);
  function normalize(m){
    const id=m?.chart;
    if(!byId.has(id)||!Array.isArray(m.items)||m.items.length<2||m.items.length>8)return null;
    const items=[];
    for(const row of m.items){
      if(!Array.isArray(row)||!txt(row[0],45))return null;
      const [name,v,note,g]=row;
      if(values.has(id)&&!num(v))return null;
      if(['sankey','bubble','funnel','breakeven'].includes(id)&&v<0)return null;
      if(id==='clock'&&(v<0||v>=24))return null;
      if(id==='timing'&&(!txt(note,18).match(/^[01]{2,16}$/)))return null;
      if(id==='quadrant'&&![v,g].every(n=>num(n)&&n>=0&&n<=100))return null;
      if(id==='breakeven'&&(!num(g)||g<0))return null;
      items.push([txt(name,45),num(v)?v:null,txt(note,160),num(g)?g:null]);
    }
    if(['sankey','bubble','funnel'].includes(id)&&!items.some(r=>r[1]>0))return null;
    if(id==='funnel'&&items.some((r,i)=>i&&r[1]>items[i-1][1]))return null;
    const links=(Array.isArray(m.links)?m.links:[]).slice(0,14).filter(r=>Array.isArray(r)&&
      r[0]!==r[1]&&r.slice(0,2).length===2&&r.slice(0,2).every(n=>Number.isInteger(n)&&n>=0&&n<items.length))
      .map(([a,b,c])=>[a,b,txt(c,28)]);
    // Accept a single explicit source as well as a flat list of destinations.
    // Never silently count the source as another outgoing branch.
    if(id==='sankey'){
      const sum=items.reduce((a,row)=>a+row[1],0);
      const equal=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
      const src=links.length?links[0][0]:items.findIndex(row=>/合计|总计|总数|总量|全部|总额|^total$/i.test(row[0]));
      if(links.length && (!links.every(([i])=>i===src)||new Set(links.map(r=>r[1])).size!==items.length-1))return null;
      if(src>=0){
        if(items.length<3||!equal(items[src][1],sum-items[src][1]))return null;
        items.splice(src,1);links.length=0;
      }
    }
    return {skill:'paper',chart:id,why:txt(m.why,100),unit:txt(m.unit,10),items,links};
  }
  function svg(m,k) {
    const {items,chart:id,links,unit}=m,n=items.length;
    const v=items.map(r=>r[1]??1), names=items.map(r=>r[0]), aux=items.map(r=>r[3]);
    const active=i=>i===k, color=i=>active(i)?rust:i<k?sea:muted, fill=i=>active(i)?sand:i<k?wash:'#edf1eb';
    const hi=Math.max(1,...v), lo=Math.min(0,...v),total=v.reduce((a,b)=>a+b,0);
    const at=(i,a,b)=>a+i*(b-a)/(n-1), tx=(i,a=62,b=658)=>at(i,a,b);
    const polar=(i,rx=232,ry=106)=>[360+rx*Math.sin(i*2*Math.PI/n),176-ry*Math.cos(i*2*Math.PI/n)];
    const node=(i,x,y,w=100,h=36)=>rect(x-w/2,y-h/2,w,h,fill(i),color(i),7)+text(x,y+5,fit(names[i],Math.max(3,Math.floor((w-6)/15))),14,color(i),700);
    const path=(d,c=line,w=2,bg='none',extra='')=>'<path d="'+d+'" fill="'+bg+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
    const ln=(x,y,X,Y,c=line,w=2,s='')=>path('M'+x+' '+y+'L'+X+' '+Y,c,w,'none',s);
    const rect=(x,y,w,h,c,stroke='none',r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+c+'" stroke="'+stroke+'" rx="'+r+'"/>';
    const dot=(x,y,r,c,b='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'"/>';
    const text=(x,y,s,z=15,c=ink,w=500,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+z+'" fill="'+c+'" font-weight="'+w+'">'+esc(s)+'</text>';
    const mark=(i,x,y)=>dot(x,y,active(i)?10:6,color(i))+dot(x,y,2,paper);
    const tag=(i,str)=>'<g data-vm-index="'+i+'" style="cursor:pointer"><title>'+esc(names[i])+'</title>'+str+'</g>';
    const price=i=>items[i][1]==null?'':f(v[i])+unit;
    const arrow=(x,y,X,Y,c=sea)=>ln(x,y,X,Y,c,2.2,'marker-end="url(#vmarr)"');
    let body='';
    const each=fn=>items.map((row,i)=>tag(i,fn(i))).join('');
    const rail=(i,a,b)=>at(i,a,b);
    const grid=i=>[45+(i%Math.ceil(n/2))*(630/Math.ceil(n/2)),54+Math.floor(i/Math.ceil(n/2))*136];
    switch(id){
      case 'timeline':{
        const durations=v.map(a=>Math.max(.01,a)),sum=durations.reduce((p,q)=>p+q,0);
        let start=42;
        body=each(i=>{
          const width=636*durations[i]/sum, x=start+width/2, labelX=tx(i,72,648);
          start+=width;
          const y=i%2?253:92;
          return rect(start-width,148,width,43,active(i)?rust:i%2?sea:'#83b8a8',paper,1)+
            ln(x,i%2?192:148,labelX,y+(i%2?-17:16),color(i))+text(labelX,y,fit(names[i],6),15,color(i),700)+text(labelX,y+24,price(i),13);
        });break;
      }
      case 'parallel':{
        const durations=v.map(a=>Math.max(0,a)),begin=aux.map(t=>Math.max(0,t||0)),end=Math.max(1,...begin.map((t,i)=>t+durations[i]));
        const x=t=>178+474*t/end;
        body=ln(178,42,178,301)+each(i=>{
          const y=rail(i,63,284);return text(152,y+5,fit(names[i],8),14,ink,500,'end')+ln(178,y,658,y,line,.6)+
            rect(x(begin[i]),y-9,durations[i]*474/end,18,color(i))+text(x(begin[i]),y-12,price(i),12,color(i));
        });break;
      }
      case 'clock':{
        const pt=(t,r)=>[244+r*Math.sin(t*Math.PI/12),172-r*Math.cos(t*Math.PI/12)];
        body=dot(244,172,128,'#f0ebd8',ink)+dot(244,172,104,paper,line);
        for(let i=0;i<24;i++)body+=i%3?dot(...pt(i,114),1.8,muted):text(pt(i,114)[0],pt(i,114)[1]+5,i,13);
        body+=ln(244,172,...pt(v[k],92),rust,4)+dot(244,172,7,ink)+each(i=>mark(i,...pt(v[i],96))+text(437,rail(i,75,273),f(v[i])+' 时   '+fit(names[i],9),16,color(i),active(i)?750:500,'start'));break;
      }
      case 'timelapse':{
        const dawn=k/(n-1), x=90+dawn*540,y=190-Math.sin(Math.PI*dawn)*114;
        body=rect(44,50,632,212,dawn<.25||dawn>.8?'#aec3d3':'#d2e8eb')+dot(x,y,28,'#f7c350')+
          path('M44 219Q142 108 351 214T676 179V273H44Z','none',0,'#92b59f')+
          path('M44 239Q190 169 336 239T676 196V273H44Z','none',0,sea);
        for(let j=0;j<5;j++)body+=rect(180+j*75,195-(j%2)*28,56,58+(j%2)*28,j===k%5?sand:paper,ink)+path('M'+(172+j*75)+' '+(195-(j%2)*28)+'l36 -28 36 28Z',ink,1,rust);
        body+=each(i=>mark(i,tx(i),275)+text(tx(i),304,fit(names[i],5),14,color(i)));break;
      }
      case 'timing':{
        body=each(i=>{
          const y=rail(i,73,293),bits=items[i][2],w=487/bits.length;
          return text(154,y-4,fit(names[i],9),14,color(i),650,'end')+ln(175,y,662,y,line,.8)+
            path('M175 '+y+[...bits].map((c,j)=>'V'+(y-(+c)*21)+'H'+(175+(j+1)*w)).join(''),color(i),3);
        });break;
      }
      case 'bands':{
        const y=a=>273-(a-lo)*198/(hi-lo);
        body=[wash,'#f2edd9','#f8e2d5'].map((c,i)=>rect(40,75+66*i,640,66,c,'none',0)).join('')+
          path('M'+v.map((a,i)=>tx(i)+' '+y(a)).join('L'),ink,2.5)+each(i=>mark(i,tx(i),y(v[i]))+text(tx(i),y(v[i])-15,price(i),14,color(i))+text(tx(i),299,fit(names[i],5),13));break;
      }
      case 'exploded':{
        body=ln(336,46,336,309,line,2,'stroke-dasharray="5 4"');
        for(let i=n-1;i>=0;i--){
          const y=rail(i,78,270)-(active(i)?14:0),x=active(i)?294:330;
          body+=tag(i,path('M'+(x-131)+' '+y+'l145 -32 117 28 -145 33Z',color(i),1.8,fill(i))+path('M'+(x-131)+' '+y+'l117 29 145 -33v8l-145 33 -117 -29Z',color(i),1.1,color(i))+ln(x+83,y,501,y,color(i))+text(511,y+5,fit(names[i],10),15,color(i),650,'start'));
        }break;
      }
      case 'scene':case 'zoom':case 'route':case 'quadrant':{
        const pt=i=>{
          const x=clamp(items[i][1]??(10+80*i/(n-1)),0,100);
          const y=clamp(aux[i]??(i%2?32:70),0,100);
          return [99+x*(id==='zoom'?3:5.15),274-1.91*y];
        };
        if(id==='quadrant') body=rect(56,49,304,124,wash)+rect(360,173,304,124,'#f5ecda')+ln(360,49,360,297)+ln(56,173,664,173)+text(656,190,'X',12)+text(372,58,'Y',12);
        else if(id==='route')body=path('M'+items.map((_,i)=>pt(i).join(' ')).join('L'),'#cae4db',19)+path('M'+items.map((_,i)=>pt(i).join(' ')).join('L'),sea,2,'none','stroke-dasharray="7 5"');
        else {
          const w=id==='zoom'?364:584;
          body=rect(64,55,w,237,'#e1e9de',line)+rect(86,72,w*.54,102,paper,line)+rect(86,190,w*.54,82,paper,line)+rect(105+w*.54,72,w*.34,200,paper,line);
        }
        if(id==='zoom'){
          const [x,y]=pt(k);
          body+=dot(x,y,30,'none',rust)+ln(x+24,y-20,528,116,rust)+ln(x+24,y+20,528,230,rust)+dot(582,173,86,sand,rust)+
            text(582,160,fit(names[k],8),18,ink,750)+text(582,193,fit(items[k][2],10),13,sea);
        }
        body+=each(i=>{const [x,y]=pt(i);return mark(i,x,y)+text(x,y+(i%2?23:-15),fit(names[i],6),14,color(i),700)});break;
      }
      case 'bubble':{
        const w=602/n,r=Math.min(w*.46,94);
        body=each(i=>{
          const x=59+w*(i+.5),a=r*Math.sqrt(v[i]/hi);
          return dot(x,151,a,fill(i),color(i))+text(x,154,price(i),14,color(i),700)+text(x,273,fit(names[i],5),14);
        });break;
      }
      case 'flow':case 'tree':case 'network':case 'cycle':{
        const pts=items.map((_,i)=>{
          if(id==='tree'){
            const level=Math.floor(Math.log2(i+1)),o=i+1-2**level;
            return [60+600*(o+.5)/2**level,61+223*level/Math.floor(Math.log2(n))];
          }
          if(id==='flow'){
            const cols=Math.min(4,n);
            return [74+572*((i<cols?i:cols*2-i-1)/(cols-1)),n<=4?171:i<cols?97:240];
          }
          return polar(i);
        });
        let edges=links.length?links:items.slice(1).map((_,i)=>[id==='tree'?Math.floor(i/2):i,i+1]);
        if(!links.length&&id==='cycle')edges.push([n-1,0]);
        if(!links.length&&id==='network'&&n>2)edges.push([0,n-1],[0,Math.ceil(n/2)]);
        for(const [a,b,l] of edges){
          const [x,y]=pts[a],[X,Y]=pts[b], dx=X-x,dy=Y-y,t=Math.min(.42,Math.min(59/Math.abs(dx),24/Math.abs(dy)));
          body+=arrow(x+dx*t,y+dy*t,X-dx*t,Y-dy*t,b===k?rust:line);
          if(l)body+=text((x+X)/2,(y+Y)/2-6,fit(l,6),12,ink);
        }
        body+=each(i=>node(i,...pts[i],105,36));break;
      }
      case 'comic':case 'catalogue':{
        const w=630/Math.ceil(n/2)-10;
        body=each(i=>{
          const [x,y]=grid(i);
          return rect(x,y,w,119,fill(i),color(i),id==='comic'?1:9)+dot(x+19,y+18,11,color(i))+text(x+19,y+23,i+1,13,paper)+
            (id==='comic'?path('M'+(x+12)+' '+(y+106)+'l20 -15 2 15',color(i),1.6,paper):rect(x+w*.38,y+17,w*.24,6,color(i)))+
            text(x+w/2,y+54,fit(names[i],Math.floor(w/17)),16,ink,700)+text(x+w/2,y+80,fit(items[i][2]||price(i),Math.floor(w/14)),13,muted);
        });break;
      }
      case 'process':{
        body=rect(42,184,636,41,'#e2dfd1',ink,20);
        for(let i=64;i<665;i+=26)body+=dot(i,205,8,paper,line);
        const w=Math.min(95,545/n);
        body+=each(i=>{const x=tx(i,81,639);return rect(x-w/2,112,w,78,fill(i),color(i))+rect(x-8,90,16,22,color(i))+dot(x,146,20,paper,color(i))+text(x,152,i+1,18,color(i),700)+text(x,263,fit(names[i],5),14,ink,650)});
        body+=rect(tx(k,81,639)-9,196,18,18,rust);break;
      }
      case 'kanban':{
        const col=i=>clamp(Math.floor(aux[i]??i*3/n),0,2);
        const counts=[0,1,2].map(a=>items.filter((_,i)=>col(i)===a).length),cursor=[0,0,0];
        body=['待开始','进行中','已完成'].map((s,i)=>rect(37+219*i,51,208,245,wash)+text(141+219*i,78,s+' · '+counts[i],15,sea,700)).join('');
        body+=each(i=>{const c=col(i),h=Math.min(49,200/counts[c]);return node(i,141+219*c,89+h*(.5+cursor[c]++),189,h-3)});break;
      }
      case 'board':{
        const x=i=>123+155*(i<4?i:7-i);
        body=each(i=>{const y=i<4?98:241;return rect(x(i)-68,y-55,136,111,fill(i),color(i),13)+dot(x(i),y-15,18,color(i))+text(x(i),y-10,i+1,15,paper)+text(x(i),y+30,fit(names[i],8),15)});
        break;
      }
      case 'sankey':{
        let p=62;
        body=rect(121,62,15,214,ink)+text(68,159,'合计',14,muted)+text(68,184,f(total)+unit,16,ink,700);
        body+=each(i=>{
          const h=v[i]/total*214,H=v[i]/total*(214-(n-1)*6),y=p-((p-62)/214)*(n-1)*6+6*i;
          const d='M136 '+p+' C310 '+p+' 292 '+y+' 483 '+y+'v'+H+' C292 '+(y+H)+' 310 '+(p+h)+' 136 '+(p+h)+'Z';
          p+=h;
          const ly=rail(i,67,275);
          return path(d,'none',0,active(i)?'#e8a15e':i%2?'#9bcabb':'#72aca2')+rect(483,y,12,H,color(i),'none',0)+ln(495,y+H/2,523,ly,color(i))+
            text(532,ly+5,fit(names[i],6)+' '+price(i),14,color(i),650,'start');
        });break;
      }
      case 'funnel':{
        const h=242/n;
        body=each(i=>{
          const w=v[i]/hi*204,u=(v[i+1]??v[i])/hi*204,y=50+i*h;
          return path('M'+(290-w)+' '+y+'H'+(290+w)+'L'+(290+u)+' '+(y+h-3)+'H'+(290-u)+'Z',color(i),1,fill(i))+text(538,y+h*.5+4,fit(names[i],6)+' '+price(i),15,color(i),650,'start');
        });break;
      }
      case 'stock':case 'breakeven':{
        const a=id==='stock'?v.map((_,i)=>v.slice(0,i+1).reduce((x,y)=>x+y,0)):v,b=id==='stock'?v:aux;
        const min=Math.min(...a,...b,0),max=Math.max(...a,...b,1),y=x=>267-183*(x-min)/(max-min);
        body=ln(43,y(0),676,y(0))+text(65,56,id==='stock'?'累计存量':'收入',15,sea,700,'start')+text(172,56,id==='stock'?'本期变化':'成本',15,rust,700,'start');
        if(id==='stock')body+=each(i=>rect(tx(i)-16,Math.min(y(0),y(v[i])),32,Math.abs(y(0)-y(v[i])),'#e7b390'));
        else {
          body+=path('M'+b.map((u,i)=>tx(i)+' '+y(u)).join('L'),rust,3);
          for(let i=1;i<n;i++){
            const prev=a[i-1]-b[i-1],diff=a[i]-b[i];
            if(prev*diff<=0 && diff!==prev){
              const q=prev/(prev-diff);
              body+=dot(tx(i-1+q),y(a[i-1]+q*(a[i]-a[i-1])),9,sand,rust);
            }
          }
        }
        body+=path('M'+a.map((u,i)=>tx(i)+' '+y(u)).join('L'),sea,3)+each(i=>mark(i,tx(i),y(a[i]))+
          text(tx(i),y(a[i])-14,f(a[i])+unit,13,color(i))+text(tx(i),295,fit(names[i],5),14));break;
      }
      case 'sequence':{
        const edges=links.length?links:items.slice(1).map((_,i)=>[i,i+1,'']);
        body=each(i=>ln(tx(i),85,tx(i),300,line,1.5,'stroke-dasharray="4 5"')+node(i,tx(i),65,Math.min(125,578/(n-1))));
        edges.forEach(([a,b,l],i)=>{
          const y=108+i*187/Math.max(1,edges.length-1);
          body+=arrow(tx(a),y,tx(b),y,active(b)?rust:sea)+text((tx(a)+tx(b))/2,y-5,fit(l||String(i+1),10),12,ink);
        });break;
      }
      case 'fishbone':{
        body=arrow(43,174,527,174)+node(n-1,603,174,138);
        body+=each(i=>{if(i===n-1)return '';const x=84+111*Math.floor(i/2),y=i%2?270:77;return ln(x,y,x+83,174,color(i),2.5)+node(i,x,y)});break;
      }
      case 'escalation':{
        const w=626/n;
        body=each(i=>{const h=54+169*i/(n-1),x=47+i*w;return rect(x,286-h,w-4,h,fill(i),color(i))+text(x+w/2,276-h,fit(names[i],5),14,color(i))+text(x+w/2,267,i+1,17,ink,700)});break;
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 338" font-family="system-ui, sans-serif" role="img" aria-label="'+esc(byId.get(id)[1]+' · '+names[k])+'"><defs><marker id="vmarr" refX="6" refY="3" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L6 3 0 6Z" fill="'+sea+'"/></marker></defs>'+rect(0,0,720,338,paper)+text(23,27,byId.get(id)[1],14,muted,650,'start')+text(695,27,(k+1)+' / '+n,14,sea,650,'end')+body+'</svg>';
  }
  function sample(id) {
    const key={
      timing:[['时钟',0,'01010101'],['使能',1,'00111100'],['输出',0,'00010100']],
      breakeven:[['0 件',0,'固定投入',60],['10 件',50,'仍未回本',80],['20 件',100,'收支相抵',100],['30 件',150,'产生结余',120]],
      stock:[['周一',20,'第一批入库'],['周二',12,'继续补货'],['周三',-9,'发出九件'],['周四',17,'库存回升']],
      sequence:[['前端',1,'用户点击'],['服务',2,'校验请求'],['缓存',3,'读取结果'],['数据库',4,'持久存储']],
      clock:[['开门',7],['备料',9],['烘烤',13],['收工',19]],
      parallel:[['称量',2,'',0],['预热',5,'',0],['揉面',4,'',2],['烘烤',6,'',6]],
      fishbone:[['温度'],['酵母'],['配比'],['时间'],['发酵不足']],
      kanban:[['装盒',1,'',0],['烘焙',1,'',1],['揉面',1,'',2],['称量',1,'',2]],
      sankey:[['门店',52,'到店购买'],['外送',31,'骑手取餐'],['自提',17,'预约取餐']],
      funnel:[['浏览',120],['加购',86],['下单',51],['完成',46]],
      quadrant:[['照明',17,'',21],['冷藏',41,'',73],['烤炉',76,'',84],['称重',90,'',30]],
      scene:[['入口',10,'',12],['操作台',36,'',64],['烤箱',78,'',90],['取餐处',84,'',15]],
      tree:[['已发酵？'],['是 · 排气'],['否 · 等待'],['分割'],['整形']],
      exploded:[['面包顶'],['芝士'],['生菜'],['面包底']],
      bands:[['周一',8],['周二',13],['周三',16],['周四',24],['周五',18],['周六',25],['周日',15]],
      timelapse:[['晨光'],['开门'],['午间'],['傍晚'],['打烊']],
    };
    const items=key[id]||[['备料',13,'称量食材'],['揉面',25,'均匀混合'],['发酵',46,'面团膨胀'],['烘焙',28,'加热定型'],['出炉',9,'放凉装盒']];
    const links=id==='sequence'?[[0,1,'请求'],[1,2,'查询'],[2,1,'未命中'],[1,3,'读取'],[3,0,'返回']]:[];
    return normalize({chart:id,items,links,why:'演示数据'});
  }
  function mount(root,input,ui){
    const {element,button}=ui;
    let m=input,k=0,history=[],serial=++serialId;
    const drawing=element('div','vm-sheet'), bar=element('div','vm-controls'), note=element('div','vm-detail'), choices=element('div','vm-controls');
    const logic=element('details'),legend=element('summary','','图表逻辑'),rules=element('div','vm-detail');
    logic.append(legend,rules);
    const edit=element('details'),sum=element('summary','','修改数据'),area=element('textarea'),error=element('p','vm-error');
    area.setAttribute('aria-label','图表 JSON 数据');area.spellcheck=false;
    area.value=JSON.stringify(m,null,2);
    const exportFile=(data,ext,type)=>{
      const url=URL.createObjectURL(new Blob([data],{type}));
      const a=document.createElement('a');a.href=url;a.download='vibe-'+m.chart+'.'+ext;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
    };
    function jump(i,remember=true){
      if(!(i>=0&&i<m.items.length))return;
      if(remember&&k!==i)history.push(k);
      if(history.length>100)history.shift();
      k=i;
      drawing.innerHTML=svg(m,k).replaceAll('id="vmarr"','id="vmarr'+serial+'"').replaceAll('url(#vmarr)','url(#vmarr'+serial+')');
      const row=m.items[k],num=row[1]!=null&&m.chart!=='timing'?' · '+row[1]+m.unit:'';
      const sub=m.chart==='breakeven'?'　成本 '+row[3]+m.unit+'　差额 '+f(row[1]-row[3])+m.unit:
        m.chart==='stock'?'　累计 '+f(m.items.slice(0,k+1).reduce((n,r)=>n+r[1],0))+m.unit:
        m.chart==='sankey'?'　'+f(100*row[1]/m.items.reduce((n,r)=>n+r[1],0))+'%':'';
      note.textContent=row[0]+num+sub+(row[2]?'　'+row[2]:'');
      choices.replaceChildren();
      const edges=m.links.filter(r=>r[0]===k);
      const traverse=['tree','flow','network','cycle','route'].includes(m.chart)&&m.links.length>0;
      if(traverse)for(const [,b,c] of edges)choices.append(button(c||m.items[b][0],()=>jump(b)));
      prev.disabled=!history.length&&!k;next.disabled=traverse?edges.length!==1:k===m.items.length-1&&m.chart!=='cycle';
      next.onclick=()=>jump(traverse?edges[0]?.[1]:(k+1)%m.items.length);
      const flows=['tree','flow','cycle','route','process','board','escalation','timeline','sequence'];
      const summary=m.links.length?m.links.map(([a,b,c])=>m.items[a][0]+' → '+m.items[b][0]+(c?'（'+c+'）':'')).join('　'):
        m.items.map(x=>x[0]).join(flows.includes(m.chart)?' → ':'、');
      rules.textContent=byId.get(m.chart)[2]+'。'+summary;
      choose.value=String(k);
      auto.disabled=traverse && edges.length!==1;
      if(auto.disabled)pause();
    }
    let timer=0;
    function pause(){clearTimeout(timer);timer=0;auto.textContent='播放'}
    function advance(){
      if(!drawing.isConnected||!drawing.getClientRects().length||document.hidden){pause();return}
      if(next.disabled){pause();return}
      next.click();
      if(timer&&!next.disabled)timer=setTimeout(advance,1700);
      else pause();
    }
    const auto=button('播放',()=>{
      if(timer){pause();return}
      if(next.disabled)jump(0,false);
      if(next.disabled)return;
      auto.textContent='暂停';timer=setTimeout(advance,1000);
    });
    const prev=button('返回',()=>{pause();jump(history.length?history.pop():k-1,false)});
    const next=button('下一项',()=>{}),choose=element('select');
    choose.setAttribute('aria-label','查看数据项');
    const reset=()=>{history=[];choose.replaceChildren();m.items.forEach((row,i)=>choose.add(new Option(row[0],String(i))));jump(0,false)};
    choose.onchange=()=>{pause();jump(+choose.value)};
    bar.append(auto,prev,choose,next,button('导出 SVG',()=>exportFile(svg(m,k),'svg','image/svg+xml')),button('导出数据',()=>exportFile(JSON.stringify(m,null,2),'json','application/json')));
    edit.append(sum,element('p','vm-detail','每项依次填名称、数值、说明、辅助值。仅修改本次预览，可导出数据保留。'),area,error,button('更新预览',()=>{
      try{
        const candidate=normalize(JSON.parse(area.value));
        if(!candidate)throw Error('invalid');
        if(candidate.chart!==input.chart)throw Error('type');
        pause();m=candidate;error.textContent='';reset();
      }catch{error.textContent='请检查图表类型、数值和数据格式，保留 2 到 8 项。'}
    }));
    drawing.onclick=e=>{const el=e.target.closest('[data-vm-index]');if(el)jump(+el.dataset.vmIndex)};
    root.append(drawing,note,choices,bar,logic,edit);reset();
  }
  let serialId=0;
  M.paper={types,byId,normalize,svg,sample,mount};
})();
