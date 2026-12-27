// Orthographic scene with a rotatable camera. Works without WebGL, including offline.
(() => {
  'use strict';
  const M=globalThis.VLMotion, TAU=2*Math.PI, sin=Math.sin, cos=Math.cos;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const mix=(hex,k)=>'#'+hex.slice(1).match(/../g).map(x=>Math.round(clamp(parseInt(x,16)*k+(k>1?(k-1)*60:0),0,255)).toString(16).padStart(2,'0')).join('');
  const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  const disc=(w,h,n=32)=>Array.from({length:n},(_,i)=>[w*.5*cos(TAU*i/n),h*.5*sin(TAU*i/n)]);
  function draw3D(ctx,box,yaw,pitch,make) {
    const [cx,cy,cz,scale]=box, faces=[];
    const project=([x,y,z])=>{
      x-=cx; y-=cy; z-=cz;
      const d=z*cos(yaw)-x*sin(yaw);
      return [360+scale*(x*cos(yaw)+z*sin(yaw)),173-scale*(y*cos(pitch)-d*sin(pitch)),y*sin(pitch)+d*cos(pitch)];
    };
    function face(world,c,weight=0) {
      const pts=world.map(project);
      const z=pts.reduce((a,p)=>a+p[2],0)/pts.length;
      faces.push({pts,c,z:z+weight});
    }
    // Extrude a cross section about its own centre. Attach details to the same shaft.
    function solid(x,y,z,shape,d,color,angle=0) {
      const a=cos(angle), b=sin(angle);
      const layer=u=>shape.map(([i,j])=>[x+i*a-j*b,y+i*b+j*a,z+u]);
      const p=layer(d/2), q=layer(-d/2);
      for(let i=0;i<p.length;i++) {
        const j=(i+1)%p.length, dx=p[j][0]-p[i][0], dy=p[j][1]-p[i][1];
        const light=(-dx*.38-dy*.18)/(Math.hypot(dx,dy)||1);
        // Outward normal in the XY plane. Cull the back to avoid overdraw at seams.
        if (-dy*sin(yaw)*cos(pitch)-dx*sin(pitch)<0) continue;
        face([q[i],q[j],p[j],p[i]],mix(color,.78+light));
      }
      const front=cos(yaw)>0;
      face(front?p:q,front?color:mix(color,.86),d*.003);
    }
    const cube=(x,y,z,w,h,d,c,a)=>solid(x,y,z,rect(w,h),d,c,a);
    const wheel=(x,y,z,w,h,d,c,a)=>solid(x,y,z,disc(w,h,24),d,c,a);
    const floor=(x,y,z,w,d,c)=>face([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],c,-2*d);
    make({cube,wheel,solid,floor,project});
    ctx.clearRect(0,0,720,340);
    ctx.lineJoin='round';
    faces.sort((a,b)=>a.z-b.z);
    for(const {pts,c} of faces) {
      ctx.beginPath();
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=c;ctx.fill();
      ctx.strokeStyle='rgba(18,39,59,.19)';ctx.lineWidth=.65;ctx.stroke();
    }
    return project;
  }
  function machine(parts,explode) {
    const low=[0,1,2].map(i=>Math.min(...parts.map(p=>p[i+2]-p[i+5]/2-(i===0?Math.abs(p[10]):0))));
    const high=[0,1,2].map(i=>Math.max(...parts.map(p=>p[i+2]+p[i+5]/2+(i===0?Math.abs(p[10]):0))));
    const mid=high.map((v,i)=>(v+low[i])/2), size=high.map((v,i)=>v-low[i]);
    const radius=Math.max(...size),order=parts.map((p,i)=>i).sort((i,j)=>parts[i][4]-parts[j][4]);
    return (ctx,t,yaw,pitch,amount,pick)=>{
      const range=radius*(amount/100)*1.32;
      const scale=Math.min(606/(Math.hypot(size[0],size[2]+range)),278/(size[1]*cos(pitch)+Math.hypot(size[0],size[2]+range)*Math.abs(sin(pitch))));
      let center;
      const pr=draw3D(ctx,[...mid,scale],yaw,pitch,({cube,solid,wheel})=>{
        parts.forEach(([name,kind,x,y,z,w,h,d,color,spin,slide],i)=>{
          z+=range*(order.indexOf(i)/(parts.length-1)-.5);
          const phase=t*TAU/4, a=spin*phase+(kind==='gear'&&spin<0?Math.PI/14:0);
          x+=slide*sin(phase);
          if(i===pick) center=[x,y,z];
          const c=i===pick?'#ec8247':color;
          const tip=z+(cos(yaw)>0?1:-1)*d*.515;
          if(kind==='box') return cube(x,y,z,w,h,d,c,a);
          if(kind==='ball'){
            for(let k=-5;k<=5;k++) {
              const s=Math.sqrt(1-(k/5.6)**2);
              wheel(x,y,z+d*k/11,w*s,h*s,d/11,mix(c,1-.04*Math.abs(k)));
            }
            return;
          }
          if(kind==='cylinder') {
            wheel(x,y,z,w,h,d,c,a);
            if(spin) cube(x+w*.29*cos(a),y+h*.29*sin(a),tip,w*.28,h*.04,d*.02,'#f6bc6d',a);
            return;
          }
          const n=kind==='gear'?14:kind==='fan'?10:kind==='ring'?32:6;
          if(kind==='gear') wheel(x,y,z,w*.87,h*.87,d,c,a);
          for(let k=0;k<n;k++) {
            const r=a+k*TAU/n;
            if(kind==='gear') cube(x+w*.445*cos(r),y+h*.445*sin(r),z,w*.108,h*.117,d*.98,c,r);
            else if(kind==='fan') {
              const blade=[[.07,-.08],[.36,-.105],[.48,-.035],[.44,.055],[.13,.065]].map(([u,v])=>[u*w,v*h]);
              solid(x,y,z,blade,d,mix(c,k%2? .88:1),r);
            } else if(kind==='ring') cube(x+w*.44*cos(r),y+h*.44*sin(r),z,w*.12,h*.101,d,c,r);
            else cube(x+w*.24*cos(r),y+h*.24*sin(r),z,w*.43,h*.07,d*.6,c,r);
          }
          if(kind==='wheel') {
            for(let k=0;k<32;k++) {
              const r=a+k*TAU/32;
              cube(x+w*.45*cos(r),y+h*.45*sin(r),z,w*.1,h*.102,d,c,r);
            }
          }
          if(kind!=='ring') {
            wheel(x,y,tip,w*.29,h*.29,d*.16,'#43566d');
            wheel(x,y,tip+(tip>z?1:-1)*d*.09,w*.15,h*.15,d*.04,'#d9e3e8');
            const r=kind==='gear'? .3:.1;
            wheel(x+w*r*cos(a),y+h*r*sin(a),tip+(tip>z?1:-1)*d*.12,w*.055,h*.055,d*.05,'#f7be58');
          }
        });
      });
      if (center) {
        const [x,y]=pr(center);
        ctx.strokeStyle='#c55c2e';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.arc(x,y,6,0,TAU);ctx.stroke();
      }
      return pick>=0?parts[pick][0]:explode?'沿装配轴分层':'同一时钟驱动各部件';
    };
  }
  function factory(rows) {
    const F=globalThis.FactorySkill;
    const plan=F.plan({stations:rows.map((r,i)=>({id:'s'+i,ct:r[1],servers:r[2],cv:0,buffer:4})),release:'capacity'});
    let sim;
    const counts=rows.map(x=>x[2]);
    return (ctx,t,yaw,pitch,amount,pick)=>{
      if(pick>=0 && amount)counts[pick]=amount;
      if (!sim || sim.t>t*2) sim=new F.Sim(plan,{release:'capacity'});
      counts.forEach((n,i)=>{
        if(n!==sim.list[i].servers.filter(s=>!s.retire).length)sim.setServers('s'+i,n);
      });
      sim.runUntil(t*2);
      const width=rows.length*3.5, offset=i=>(i-(rows.length-1)*.5)*3.5;
      const scale=Math.min(610/(width+1),276/(3.5+Math.abs(sin(pitch))*(4.1+Math.abs(sin(yaw))*width)));
      const pr=draw3D(ctx,[0,.8,0,scale],yaw,pitch,({cube,floor})=>{
        floor(0,-.2,0,width+1,5,'#dbe6e8');
        for(let i=0;i<rows.length;i++){
          const st=sim.list[i],x=offset(i);
          const col=pick===i?'#e88645':'#386481';
          cube(x,.2,0,3.48,.24,1.05,'#5b7185');
          for(let k=0;k<9;k++)cube(x-1.55+k*.38,.34,0,.28,.06,.95,'#b3c6c7');
          cube(x,.75,-.74,1.54,1.5,.25,col);
          cube(x,1.54,0,1.66,.32,1.78,col);
          for(const dx of [-.7,.7])cube(x+dx,.83,.73,.13,1.24,.13,'#d8e6e9');
          st.servers.forEach((sv,k)=>{
            const busy=sv.state==='busy', progress=sim.progress(sv);
            const z=(k-(st.servers.length-1)*.5)*.3, depth=1.15/st.servers.length;
            cube(x,1.16-(busy? .4*sin(progress*Math.PI):0),z,.61,.34,depth,'#e4af47');
            if(busy || sv.state==='blocked') cube(x-.34+progress*.68,.52,z,.46,.25,depth,'#e88243');
            cube(x-.49+k*.28,1.55,.91,.16,.12,.045,busy?'#8ce7b1':sv.state==='blocked'?'#fb7c43':'#bdccdc');
          });
          if(i) {
            const n=st.inputs['s'+(i-1)].length;
            for(let j=0;j<n;j++)cube(x-.93-.38*j,.54,0,.32,.34,.63,'#d77a36');
          }
        }
      });
      const names=rows.map((r,i)=>({p:pr([offset(i),.8,0]),name:r[0],i})).sort((a,b)=>a.p[0]-b.p[0]);
      ctx.font='600 17px system-ui';ctx.textAlign='center';
      names.forEach(({name,i},k)=>{
        const x=360+(k-(rows.length-1)*.5)*(645/rows.length);
        ctx.fillStyle=i===pick?'#b64917':'#244058';
        ctx.fillText((i+1)+'  '+name,x,316,605/rows.length);
      });
      const s=sim.list[pick];
      return s ? rows[pick][0]+' · '+counts[pick]+' 台 · 已处理 '+s.done+' 件 · 出件 '+sim.shipped :
        '模拟出件 '+sim.shipped+'　在制品 '+sim.wip()+' 件';
    };
  }
  function stage(el,m,helpers) {
    const {button,element}=helpers;
    const {parts,stations}=m, split=m.skill==='teardown';
    let player=parts ? machine(parts,split) : factory(stations);
    const counts=stations?.map(s=>s[2]);
    let yaw=parts?(split? .75:-.4):-.42, pitch=parts? .23:.54,drag=null,t=0;
    const canvas=element('canvas'),ctx=canvas.getContext('2d');
    canvas.width=1440;canvas.height=680;
    ctx.scale(2,2);
    canvas.tabIndex=0;canvas.setAttribute('aria-label','三维示意，可拖动或用方向键旋转');
    canvas.setAttribute('role','img');
    const tools=element('div','vm-controls');
    const readout=element('span','vm-meter'), pick=element('select'), range=element('input');
    const what=parts?'零件':'工位';
    pick.setAttribute('aria-label','查看'+what);
    pick.add(new Option('全部'+what,'-1'));
    (parts||stations).forEach(([name],i)=>pick.add(new Option(name,String(i))));
    function draw(time=t) {
      t=time;
      const text=player(ctx,t,yaw,pitch,parts?+range.value:counts[+pick.value],+pick.value);
      if(readout.textContent!==text)readout.textContent=text;
    }
    function turn(dx,dy){
      yaw=clamp(yaw+dx,parts?-Math.PI:-1.1,parts?Math.PI:1.1);
      pitch=clamp(pitch+dy,parts?-.85:.21,1.04);draw();
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
    canvas.onlostpointercapture=()=>{drag=null};
    canvas.onpointermove=e=>{
      if(!drag)return;
      turn((e.clientX-drag[0])*.011,(e.clientY-drag[1])*.008);
      drag=[e.clientX,e.clientY];
    };
    canvas.onkeydown=e=>{
      const delta={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
      if(delta){e.preventDefault();e.stopPropagation();turn(...delta);}
    };
    const group=element('label','','并行台数 ');
    group.hidden=true;
    pick.onchange=()=>{
      if(stations){group.hidden=+pick.value<0;range.value=counts[+pick.value]||1}
      draw();
    };
    tools.append(pick);
    if(parts){
      range.type='range';range.min=0;range.max=100;range.value=split?62:0;
      range.setAttribute('aria-label','拆开程度');
      range.oninput=()=>draw();
      const label=element('label','','拆开');label.append(range);tools.append(label);
    }else{
      range.type='range';range.min=1;range.max=4;range.step=1;
      range.setAttribute('aria-label','并行台数');
      range.oninput=()=>{if(+pick.value>=0){counts[+pick.value]=+range.value;draw()}};
      group.append(range);tools.append(group);
    }
    tools.append(button('复位',()=>{yaw=parts?(split? .75:-.4):-.42;pitch=parts? .23:.54;pick.value='-1';range.value=split?62:0;
      if(stations){group.hidden=true;stations.forEach((r,i)=>counts[i]=r[2]);player=factory(stations)}
      draw()}),readout);
    el.append(canvas,tools);
    draw(0);
    return draw;
  }
  M.stage=stage;
})();
