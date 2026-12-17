'use strict'

// Model credentials never enter the document, its history, or JSON backups.
const cacheKeys={
 resume:storage,width:'jianxu.editorWidth',model:'jianxu.model',inputs:'jianxu.inputs',
 guide:'jianxu.guide',theme:'jianxu.theme'
}
const resetSignal='jianxu.invalidate'
let remembered=false
function readCache(key,session=false){
 try{return (session?sessionStorage:localStorage).getItem(key)}
 catch(error){notify('无法读取本机数据 · '+error.name);return null}
}
function saveInputs(){
 try{sessionStorage.setItem(cacheKeys.inputs,JSON.stringify({raw,jd}))}
 catch(error){notify('原文与 JD 仅在本页可用 · '+error.name)}
}
function checkedModel(address,name,key){
 const url=new URL(address.trim())
 if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error('请使用 HTTPS 或本地地址')
 if(url.username||url.password||url.hash||url.search)throw Error('地址中不能包含凭据、查询参数或锚点')
 if(!name.trim()||!key.trim())throw Error('请填写模型名称和 API Key')
 return {api:url.href.replace(/\/+$/,''),model:name.trim(),token:key.trim()}
}
function setModel(config,remember){
 api=config.api;model=config.model;token=config.token;remembered=remember
 $('#config').classList.toggle('configured',!!token)
 $('#config').title=token?'当前模型 · '+model:'模型设置'
}
function restoreModel(){
 try{
  const local=readCache(cacheKeys.model)
  const stored=local||readCache(cacheKeys.model,true)
  if(!stored)return
  const data=JSON.parse(stored)
  setModel(checkedModel(data.api,data.model,data.token),!!local)
 }catch(error){notify('模型设置无法恢复，请重新配置 · '+error.name)}
}
function settings(){
 modal(`<section class="model-panel">
 <h2>模型设置</h2>
 <p>兼容 OpenAI Chat Completions。服务需允许跨域请求。</p>
 <label>请求地址（Base URL 或完整接口）<input id="api" type="url" autocomplete="off" placeholder="https://api.example.com/v1"></label>
 <label>模型名称<input id="model" placeholder="服务商提供的模型 ID" autocomplete="off"></label>
 <label>API Key<input id="key" type="password" placeholder="输入 API Key" autocomplete="off" spellcheck="false"></label>
 <label class="remember"><input type="checkbox" id="remember">在此设备记住模型设置和 Key</label>
 <div id="retention"></div>
 <section class="privacy"><strong>${icon('lock')} 数据与隐私</strong>
 <p>简序网站静态部署，桌面版在本机运行。简序不收集或中转 Key。仅在你发起 AI 请求时，客户端才将 Key 和相关内容直接发给你指定的模型服务。</p>
 <p>缓存仅存于本机，Key 为明文。请使用可信接口，勿在公用设备记住 Key。可单独清除配置，或在左下角清除全部本地数据。</p></section>
 <div id="configError" role="alert"></div>
 ${btn('save','使用此配置','primary')}${btn('forget','清除模型配置')}
 </section>`)
 const remember=$('#remember'),input=$('#key'),address=$('#api')
 address.value=api;$('#model').value=model;input.value=token;remember.checked=remembered
 const retention=()=>$('#retention').textContent=remember.checked?'关闭后再次打开仍可使用，直到手动清除。':'当前标签页刷新后仍可用，关闭后不长期保存。'
 retention();remember.onchange=retention
 // Do not carry an existing credential across a provider change.
 address.oninput=()=>{
  if(token&&input.value===token&&address.value.trim().replace(/\/+$/,'')!==api){
   input.value=''
   $('#configError').textContent='请求地址已更改，请重新输入对应的 Key。'
  }
 }
 $('[data-act=save]').onclick=()=>{
  let config
  try{config=checkedModel(address.value,$('#model').value,input.value)}
  catch(error){$('#configError').textContent=error.message;return}
  try{
   const [destination,other]=remember.checked?[localStorage,sessionStorage]:[sessionStorage,localStorage]
   destination.setItem(cacheKeys.model,JSON.stringify(config))
   other.removeItem(cacheKeys.model)
   setModel(config,remember.checked)
   dialog.close();notify(remember.checked?'配置已保存在此设备':'配置已生效，当前标签页可刷新')
  }catch(error){
   setModel(config,false)
   $('#configError').textContent='配置已在当前页面生效，但本机存储操作失败，旧配置可能仍保留。请检查浏览器存储权限。'
  }
 }
 $('[data-act=forget]').onclick=()=>clearData(false)
}
$('#config').onclick=settings

function forgetModel(){
 pending?.abort()
 pending=null
 setModel({api:'',token:'',model:''},false)
}
function resetWorkspace(){
 forgetModel()
 undo=[];redo=[];last=raw=jd=''
 state=initial(blank());tab=opened=scale=0;filter='精选';colorView='方案'
 document.body.classList.remove('focus')
 applyTheme('system')
 resetSplitter()
 $('#saved').textContent=''
 refresh(true,false);canvas.scrollTop=panel.scrollTop=0
}
function clearData(all,remote=false){
 const keys=all?Object.values(cacheKeys):[cacheKeys.model]
 let failed=false
 for(const key of keys){
  try{
   sessionStorage.removeItem(key)
   if(!remote)localStorage.removeItem(key)
  }catch(error){failed=true;console.warn('清除本地数据失败',key,error.name)}
 }
 if(all)resetWorkspace()
 else forgetModel()
 if(all||$('.model-panel')){
  delete dialog.dataset.intro
  dialog.close()
 }
 if(!remote){
  try{
   localStorage.setItem(resetSignal,all?'all':'model')
   localStorage.removeItem(resetSignal)
  }catch(error){failed=true;console.warn('无法通知其他标签页',error.name)}
 }
 if(failed)alert('部分本地数据可能仍保留，请在浏览器设置中清除本站数据。')
 else notify(all?'已清除简序本地数据':'已清除模型设置和 Key')
}
window.addEventListener('storage',e=>{
 if(e.key===resetSignal&&e.newValue)clearData(e.newValue==='all',true)
})
const purge=document.createElement('button')
purge.id='purge';purge.innerHTML=icon('trash')+'清除缓存'
purge.title='清除简序的浏览器缓存和本地数据'
$('nav').append(purge)
purge.onclick=()=>{
 modal(`<section class="confirm-panel">
 <h2>清除简序的本地数据？</h2>
 <p>将删除当前浏览器或应用中简序保存的简历、撤销记录、AI 原文、岗位 JD、模型地址、模型名称、API Key、外观和引导设置，并取消正在进行的 AI 请求。</p>
 <p>此操作无法撤销。其他网站的数据、已下载的备份和 PDF 不受影响。建议先在「我的简历」中下载备份。</p>
 <div class="dialog-actions">${btn('cancel','取消','soft')}${btn('confirm-clear','确认清除','danger')}</div></section>`)
 $('[data-act=cancel]').onclick=()=>dialog.close()
 $('[data-act=confirm-clear]').onclick=()=>clearData(true)
 $('[data-act=cancel]').focus()
}

// The theme only affects the surrounding workbench. Paper always uses its own palette.
const themeChoices={system:'跟随系统',light:'浅色',dark:'深色'}
const systemTheme=matchMedia('(prefers-color-scheme: dark)')
let preference='system'
function applyTheme(mode){
 preference=Object.hasOwn(themeChoices,mode)?mode:'system'
 document.documentElement.dataset.theme=preference==='system'?(systemTheme.matches?'dark':'light'):preference
 const control=$('#theme')
 control.title='工作台外观 · '+themeChoices[preference]
 control.setAttribute('aria-label',control.title)
 control.innerHTML=icon(preference)
 $('#themes').innerHTML=Object.entries(themeChoices).map(([k,v])=>
  '<button data-mode="'+k+'" aria-pressed="'+(k===preference)+'">'+icon(k)+v+'</button>').join('')
}
$('#theme').onclick=()=>{
 const rect=$('#theme').getBoundingClientRect()
 $('#themes').style.right=Math.max(8,innerWidth-rect.right)+'px'
}
$('#themes').onclick=e=>{
 const button=e.target.closest('[data-mode]')
 if(!button)return
 applyTheme(button.dataset.mode)
 $('#themes').hidePopover()
 try{localStorage.setItem(cacheKeys.theme,preference)}
 catch(error){notify('外观仅在本页生效 · '+error.name)}
}
systemTheme.addEventListener('change',()=>{if(preference==='system')applyTheme('system')})

const guideSteps=[
 ['doc','从你的第一份简历开始','左侧填写信息，右侧实时预览。点击预览中的文字就能找到对应模块。可以先试用示例，或点「新建」从空白开始。'],
 ['paint','选版式，再调细节','在「模板」中切换版式，内容会保留。用「独立配色」和「排版」调整颜色、字体与行距。工作台外观不影响 PDF。'],
 ['ai','按需使用 AI','在「模型设置」中填写可信服务的地址、模型名与 Key。「AI 整理」处理原文，「JD 微调」对照岗位优化简历。核对建议后再应用。'],
 ['download','保存、备份与导出','简历自动保存在本机。「我的简历」可下载 JSON 备份。导出时选择另存为 PDF、A4 和无边距。共用设备用完后请点左下角「清除缓存」。']
]
function guide(step=0){
 const [symbol,title,body]=guideSteps[step],end=step===guideSteps.length-1
 modal(`<section class="guide-card" aria-live="polite">
 <div class="guide-art art-${step}" aria-hidden="true">
  <div class="guide-sheet"><b></b><span></span><span></span><span></span><span></span></div>
  <div class="guide-badge">${icon(symbol)}</div>
 </div>
 <div class="guide-kicker">简序 JianxuCV　/　新手引导　${step+1} / ${guideSteps.length}</div>
 <h2>${title}</h2><p>${body}</p>
 <div class="dialog-actions">${btn('skip','跳过')}<div class="space"></div>${step?btn('back','上一步','soft'):''}${btn('next',end?'开始使用':'下一步','primary')}</div>
 </section>`)
 $('[data-act=skip]').onclick=()=>dialog.close()
 if(step)$('[data-act=back]').onclick=()=>guide(step-1)
 $('[data-act=next]').onclick=()=>end?dialog.close():guide(step+1)
 $('[data-act=next]').focus({preventScroll:true})
}
$('#guide').onclick=()=>guide()
dialog.addEventListener('close',()=>{
 if(dialog.dataset.intro){
  delete dialog.dataset.intro
  try{localStorage.setItem(cacheKeys.guide,'done')}
  catch(error){notify('未能保存引导进度 · '+error.name)}
 }
})
applyTheme(readCache(cacheKeys.theme))
restoreModel()
try{
 const inputs=JSON.parse(readCache(cacheKeys.inputs,true))
 if(inputs&&typeof inputs.raw==='string'&&typeof inputs.jd==='string'){raw=inputs.raw;jd=inputs.jd}
}catch(error){notify('无法恢复原文与 JD · '+error.name)}
if(!readCache(cacheKeys.guide)){
 dialog.dataset.intro='1'
 guide()
}
