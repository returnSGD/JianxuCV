// Presentation options affect the rendered document only. The draft stays editable.
const dateFormats=['原始格式','2026.01','2026-01','2026/01','2026年1月']
const densities=['紧凑','标准','舒展']
function layoutTools(){
 const opt=state.layout||{}
 const toggle=(key,label)=>'<button class="soft" data-act="layout:'+key+'" aria-pressed="'+(opt[key]===true)+'">'+label+'</button>'
 return '<section class="layout-tools"><strong>页面布局</strong><div class="type-tools">'+
 btn('layout:fit','适配一页','soft')+toggle('balance','均衡分页')+'</div>'+
 '<div class="density">'+densities.map((name,i)=>'<button class="soft" data-act="density:'+i+'" aria-pressed="'+(opt.density===i)+'">'+name+'</button>').join('')+'</div>'+
 '<strong>内容与输出</strong><div class="type-tools">'+toggle('metrics','高亮量化成果')+toggle('spacing','中英文间距')+
 toggle('mask','一键脱敏')+toggle('mono','黑白打印')+'</div>'+
 '<label>统一日期格式<select id="dateFormat">'+dateFormats.map((v,i)=>'<option value="'+i+'" '+(opt.date===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 (opt.mask?'<p>仅预览和 PDF 脱敏。编辑区、JSON 备份和 AI 输入仍含原文。请核对正文及自定义栏目后再分享。</p><label>补充遮盖词（每行一个）<textarea id="maskWords" rows="2">'+esc(opt.words||'')+'</textarea></label>':'')+
 '</section>'
}
function validateLayout(v){
 const o=v.layout
 if(o===undefined)return
 if(!o||typeof o!=='object'||Array.isArray(o)||
   ['balance','mask','mono','spacing','metrics','fit'].some(k=>k in o&&typeof o[k]!=='boolean')||
   ('words' in o&&typeof o.words!=='string')||
   ('date' in o&&(!Number.isInteger(o.date)||!dateFormats[o.date]))||
   (o.density!=null&&(!Number.isInteger(o.density)||!densities[o.density])))throw Error('快捷排版设置无效')
}
function setLayout(patch){
 state.layout={...state.layout,...patch}
}
function restoreTypography(template){
 change(()=>{
  if(template!==undefined){
   state.t=Number(template)
   setLayout({density:null,fit:false})
  }else{
   delete state.roman
   // Restoring fonts must not expose personal data in a masked preview.
   if(state.layout?.mask)state.layout={mask:true,words:state.layout.words||''}
   else delete state.layout
  }
  state.styles=defaults(state.t)
 })
}
function applyDensity(i){
 const base=defaults(state.t),delta=i-1
 change(()=>{
  state.styles=state.styles.map((v,j)=>({...v,size:base[j].size+delta*.5,line:+(base[j].line+delta*.08).toFixed(2)}))
  setLayout({density:i,fit:false})
 })
}
function formatPeriod(s,format){
 if(!dateFormats[format]||!format)return s
 const month=/((?:19|20)\d{2})\s*[年./-]\s*(0?[1-9]|1[012])(?!\d)月?/g
 const parts=s.trim().replace(/(\d|月)\s*至今$/,'$1 – 至今').split(/\s*(?:[–—~～至]|到|-(?=\s*(?:\d{4}|至今|现在|present|now)))\s*(?!今)/i)
 if(parts.length>2||!parts.every(v=>/^(?:至今|现在|present|now|\d{4})$/i.test(v)||v.match(month)?.[0]===v))return s
 return parts.map(v=>v.replace(month,(_,y,m)=>format===4?y+'年'+Number(m)+'月':y+dateFormats[format][4]+m.padStart(2,'0'))).join(' – ')
}
const addressPattern=/https?:\/\/[^\s，。；、（）【】<>]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:[\w-]+\.)+[a-z]{2,}(?:[/?#][^\s，。；、（）【】<>]*)?/gi
function spaceText(text){
 return text.split(new RegExp('('+addressPattern.source+')','gi')).map((part,i)=>i%2?part:part
  .replace(/(\p{Script=Han})([a-zA-Z0-9])/gu,'$1 $2')
  .replace(/([a-zA-Z0-9])(\p{Script=Han})/gu,'$1 $2')).join('')
}
function displayDraft(d,opt={}){
 if(!opt.mask&&!opt.spacing&&!opt.date)return d
 const block='████'
 const result=structuredClone(d)
 const words=new Set()
 if(opt.mask){
  for(const value of [...d.info.slice(0,2),...d.info.slice(3),...(opt.words||'').split('\n')]){
   if(value.trim())words.add(value.trim())
  }
  result.info=result.info.map((v,i)=>i===2||!v?v:block)
  for(const section of result.sections){
   const institution=/教育|学校|学历|工作|实习|任职|科研|研究|实验室|职业|employment|experience|education|internship/i.test(section.title)
   for(const row of section.items){
    for(const key of ['title','role']){
     const value=row[key]
     if(value&&((institution&&key==='title')||/大学|学院|学校|研究所|研究院|实验室|公司|集团|企业|银行|事务所|医院|中心|科技|university|college|laboratory|\b(?:inc|ltd|corp|labs?)\b/i.test(value))){
      words.add(value)
      row[key]=block
     }
    }
   }
  }
 }
 const terms=Array.from(words).sort((a,b)=>b.length-a.length)
  .map(word=>new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g,c=>'\\'+c),'gi'))
 function show(text,space=opt.spacing){
  if(opt.mask){
   text=text.replace(addressPattern,block).replace(/(?:\+?86[- ]?)?1[3-9]\d[- ]?\d{4}[- ]?\d{4}/g,block)
   for(const term of terms)text=text.replaceAll(term,block)
  }
  return space?spaceText(text):text
 }
 result.info=result.info.map((v,i)=>i<3?show(v):v)
 for(const section of result.sections){
  section.title=show(section.title)
  for(const row of section.items){
   for(const key of ['title','role','body'])row[key]=show(row[key])
   row.date=show(formatPeriod(row.date,opt.date),false)
  }
 }
 return result
}
function highlightMetrics(text){
 // Preserve manual emphasis and URLs, including version numbers in paths.
 const metric=/(?:\d+(?:[,.]\d+)*\s*(?:%|％|‰|ms\b|s\b|秒|分钟|小时|倍|万元|万[人条次个户]?|亿|[人次条个项家份台套篇款户]|[KMGT]B\b|QPS\b|TPS\b)|(?:用户数?|访问量|请求量|吞吐量|日活|月活|覆盖|服务|减少|节省|提升|提高|降低|增长|缩短|加速)[约达了至超为近 ]*\d+(?:\.\d+)?(?:万|亿)?(?:人|次|户|%|％|倍)?)/gi
 return text.split(new RegExp('(==.+?==|\\*\\*.+?\\*\\*|'+addressPattern.source+')','gi')).map((part,i)=>i%2?part:part.replace(metric,'==$&==')).join('')
}
function paperColors(colors){
 return Object.fromEntries(Object.keys(colors).map(key=>[key,key==='paper'?'#ffffff':key==='marker'?'#dddddd':key.startsWith('tint')?'#eeeeee':key==='rule'?'#888888':key==='muted'?'#444444':'#111111']))
}

// Measure each column independently. Never trade a more even ending for an extra page.
function layoutFlow(first,list){
 const before=pages.childElementCount
 paginate(first,list)
 const extra=pages.childElementCount-before
 if(!state.layout?.balance||!extra)return
 const height=el=>el.lastElementChild?el.lastElementChild.offsetTop+el.lastElementChild.offsetHeight:0
 const original=[first,...Array.from(pages.children).slice(before)]
 const heights=original.map(height)
 const spread=values=>Math.max(...values)-Math.min(...values)
 const target=Math.ceil(heights.reduce((a,b)=>a+b,0)/heights.length)
 const savedNodes=Array.from(first.childNodes)
 for(const slack of [16,48,96]){
  if(target+slack>=Math.max(...heights))break
  first.replaceChildren()
  while(pages.childElementCount>before)pages.lastElementChild.remove()
  paginate(first,list,target+slack)
  const trial=[first,...Array.from(pages.children).slice(before)]
  if(trial.length===original.length&&spread(trial.map(height))<spread(heights))return
 }
 first.replaceChildren(...savedNodes)
 while(pages.childElementCount>before)pages.lastElementChild.remove()
 pages.append(...original.slice(1))
}
function fitOne(){
 if(pages.childElementCount===1)return notify('当前简历已经在一页内')
 const original=state
 let match
 try{
  for(let i=0;i<=6;i++){
   const styles=original.styles.map((v,j)=>({...v,
    size:Math.min(v.size,Math.max([18,11,9,9][j],v.size-Math.floor(i/2)*.5)),
    line:Math.min(v.line,Math.max(j===3?1.2:1.1,+(v.line-i*.05).toFixed(2)))
   }))
   state={...original,styles,layout:{...original.layout,density:0,fit:true}}
   render()
   if(pages.childElementCount===1&&pages.firstElementChild.scrollHeight<=pages.firstElementChild.clientHeight){match=state;break}
  }
 }finally{state=original;render()}
 if(!match)return notify('在可读范围内无法排入一页，已保留原排版')
 change(()=>state=match)
 notify('已适配一页，可撤销')
}
function layoutAction(key){
 if(key==='fit')return fitOne()
 change(()=>setLayout({[key]:!state.layout?.[key]}))
 if(key==='balance'&&state.layout.balance&&pages.childElementCount===1)notify('当前只有一页，跨页时将自动均衡')
}
