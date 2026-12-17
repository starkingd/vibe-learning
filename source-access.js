// 仅在 Codex 学习页显示。授权范围由本机服务保存与校验。
(() => {
  const $=id=>document.getElementById(id);
  const button=$('access-btn'), add=$('access-add');
  const names={off:'关闭读取',project:'仅项目',full:'完全访问'};
  window.vlAccess=mode=>{
    button.hidden=add.hidden=!Object.hasOwn(names,mode);
    if (button.hidden || button.dataset.mode===mode) return;
    button.dataset.mode=mode;
    button.querySelector('span').textContent=names[mode];
    button.title='本页源码权限 · '+names[mode];
  };
  add.onclick=()=>$('project-link').click();
  const dialog=document.createElement('dialog');
  dialog.id='access-dialog';
  dialog.setAttribute('aria-labelledby','access-title');
  dialog.innerHTML=`<form>
    <header id="access-title">本页源码权限</header>
    <p>选择范围后，本页的主线和追问共用此设置。读取的文件名和片段会发给当前模型。</p>
    <label><input type="radio" name="scope" value="off"><span>关闭读取<small>停用 Vibe Learning 的本地源码工具</small></span></label>
    <label><input type="radio" name="scope" value="project"><span>仅项目<small>只读下方勾选的文件和目录</small></span></label>
    <div class="roots"></div>
    <label><input type="radio" name="scope" value="full"><span>完全访问<small>可跨目录读取本机普通源码和文本，不能用此工具修改文件</small></span></label>
    <p class="warning">外部内容可能诱导模型读取无关文件。敏感信息过滤可能遗漏，请只在信任资料时开启完全访问。</p>
    <details><summary>最近读取</summary><ol></ol></details>
    <p role="alert"></p>
    <footer><button type="button" data-cancel class="btn">取消</button><button type="submit" class="btn primary">应用</button></footer>
  </form>`;
  document.body.append(dialog);
  const find=s=>dialog.querySelector(s);
  const form=find('form'), roots=find('.roots'), apply=find('[type=submit]'), error=find('[role=alert]');
  function showScope() {
    const mode=form.elements.scope.value;
    roots.hidden=mode!=='project';
    find('.warning').hidden=mode!=='full';
    apply.textContent=mode==='full'?'允许完全访问':'应用';
  }
  form.onchange=showScope;
  find('[data-cancel]').onclick=()=>dialog.close();
  async function request(data) {
    const res=await fetch('api/access',data ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)} : {cache:'no-store'});
    if (!res.ok) throw Error();
    return res.json();
  }
  let sequence=0;
  button.onclick=async()=>{
    const current=++sequence;
    error.textContent='';
    apply.disabled=true;
    roots.replaceChildren();
    find('details').open=false;
    find('ol').replaceChildren();
    form.elements.scope.value=button.dataset.mode;
    showScope();
    dialog.showModal();
    find('input:checked')?.focus({preventScroll:true});
    try {
      const state=await request();
      if (current!==sequence || !dialog.open) return;
      window.vlAccess(state.mode);
      form.elements.scope.value=state.mode;
      find('input:checked')?.focus({preventScroll:true});
      for (const path of state.paths) {
        const label=document.createElement('label'), box=document.createElement('input');
        box.type='checkbox';
        box.value=path;
        box.checked=state.roots.includes(path);
        label.append(box,document.createTextNode(path));
        roots.append(label);
      }
      if (!state.paths.length) roots.textContent='暂无本地资料，可用输入框旁的 ＋ 连接项目。';
      showScope();
      if (!state.history.length) find('ol').textContent='本次服务启动后还没有读取记录。';
      for (const item of state.history) {
        const row=document.createElement('li');
        row.textContent=new Date(item.at).toLocaleTimeString()+' · '+item.range+' · '+item.path;
        find('ol').append(row);
      }
      apply.disabled=false;
    } catch { if (current===sequence) error.textContent='无法加载权限，请重新打开。'; }
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if (apply.disabled) return;
    apply.disabled=true;
    try {
      const state=await request({mode:form.elements.scope.value,confirm:true,
        roots:Array.from(roots.querySelectorAll('input:checked'),box=>box.value)});
      window.vlAccess(state.mode);
      dialog.close();
    } catch {
      error.textContent='未能确认权限，请重新打开查看。';
    }
  };
})();
