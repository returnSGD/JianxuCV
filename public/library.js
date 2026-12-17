'use strict'
// Stable indices keep the original four templates and saved JSON compatible.
const colorLabels={accent:'主题与章标题',role:'岗位与机构',name:'姓名',title:'条目标题',ink:'正文',muted:'日期与联系',paper:'纸张',tint:'浅色底纹',rule:'分隔线',marker:'重点高亮'}
const groups=['企业','科研','项目','开源']
const groupLabels=Object.fromEntries(groups.flatMap((v,i)=>[['role'+i,v+'文字'],['tint'+i,v+'底纹']]))
const roleColors=['#356148','#315d7b','#795b39','#625377']
const tints=['#e8eee5','#e6eef5','#f2ece2','#eeebf3']
function palette(label,accent,role,tint,extra={}){
 return {label,values:{accent,role,tint,name:accent,title:'#1c2937',ink:'#252e39',muted:'#515e6b',paper:'#ffffff',rule:'#cbd5df',marker:'#faedbf',...extra}}
}
const earth={paper:'#fffefa',ink:'#252b27',title:'#252b27',name:'#252b27',muted:'#565e54',rule:'#dcded5',marker:'#f8efcf'}
const oil=(name,role,marker='#f8efcf')=>palette('石油蓝 · '+name,'#365f78',role,'#e5eef2',{ink:'#20252b',title:'#20252b',rule:'#c4d4dd',marker})
const palettes=[
 palette('靛蓝','#2658bb','#2658bb','#f0f4fb',{name:'#142238'}),
 palette('绿蓝砂紫','#356148','#356148','#e8eee5',{...earth,...Object.fromEntries(groups.flatMap((_,i)=>[['role'+i,roleColors[i]],['tint'+i,tints[i]]]))}),
 palette('铅墨','#222938','#333c49','#eff1f3',{marker:'#e4e7eb'}),
 palette('赤陶','#963f32','#784133','#f8ebe7'),
 palette('海军蓝 · 长春花','#2e416c','#39527b','#e9eef6',{rule:'#a3b4d4',marker:'#f3e9ce'}),
 palette('深梅 · 青瓷','#492e46','#35615e','#f3eadf',{ink:'#322934',marker:'#daeee9'}),
 palette('藏青 · 巧克力','#303846','#513834','#f4ede5',{rule:'#d8c2a8',marker:'#f4dfbf'}),
 palette('松石 · 沙金','#13585b','#79531e','#e5f1ef',{marker:'#faebbd'}),
 palette('苔绿 · 燕麦','#38513c','#655737','#eaf0e6',{paper:'#fffef9',marker:'#eee5c6'}),
 palette('莓酒 · 玫瑰灰','#70283e','#764055','#f7edf1',{marker:'#f6dde2'}),
 palette('青黛 · 烟紫','#334659','#5c467b','#f0edf7',{marker:'#e7e1fa'}),
 palette('钴蓝 · 冰川','#184ba4','#175577','#e5f1fb',{marker:'#d6edff'}),
 palette('翡翠 · 石墨','#006452','#354e50','#e3f3ee',{marker:'#cff1df'}),
 palette('陶土暖白','#a9472b','#a9472b','#f5eae1',earth),
 palette('冷蓝灰','#24384b','#24384b','#eef1f4',{ink:'#20252b',rule:'#cdd3d9'}),
 oil('焦绿','#3b5f3a'),oil('可可棕','#652b1c','#f7e8aa'),oil('铜棕','#8c5e40'),oil('枣红','#7c1823')
]
const catalog=[
 ['澄蓝 · 专业',0,'原版'],['松青 · 经典',1,'原版'],['墨黑 · 极简',2,'原版'],['赤陶 · 人文',3,'原版'],
 ['学术横线',4,'单栏','center rule serif'],
 ['工程素笺',2,'单栏','center plain mono'],
 ['履历年表',7,'时间轴','track'],
 ['期刊目录',6,'单栏','index serif'],
 ['蓝图',11,'单栏','banner flag'],
 ['经纬',10,'时间轴','dates'],
 ['纸上札记',8,'单栏','center ornament serif'],
 ['白描',14,'单栏','plain leftmark'],
 ['数字档案',12,'单栏','numbered'],
 ['方印',9,'单栏','seal serif'],
 ['折页',5,'单栏','softhead tabs'],
 ['里程碑',4,'时间轴','milestone'],
 ['财经简报',6,'单栏','finance serif'],
 ['研究手记',5,'单栏','marginhead serif'],
 ['工作摘要',7,'单栏','stripe'],
 ['左岸',4,'双栏','split leftside'],
 ['右栏索引',8,'双栏','split rightside serif'],
 ['深海名片',7,'双栏','split darkside'],
 ['铅字',2,'单栏','press serif'],
 ['晨光',3,'单栏','morning'],
 ['全链路研发版',1,'本地','native full'],
 ['分组 · 绿蓝砂紫',1,'本地','native grouped'],
 ['单页紧凑版',1,'本地','native compact'],
 ['陶土暖白',13,'本地','native classic'],
 ['冷蓝灰',14,'本地','native classic'],
 ['石油蓝与焦绿',15,'本地','native classic'],
 ['石油蓝与可可棕',16,'本地','native classic'],
 ['石油蓝与铜棕',17,'本地','native classic'],
 ['石油蓝与枣红',18,'本地','native classic'],
 ['极光',11,'单栏','aurora'],
 ['笺谱',6,'单栏','folio serif'],
 ['松间',8,'双栏','split grove'],
 ['潮汐',7,'时间轴','tide'],
 ['墨线',2,'单栏','ledger serif'],
 ['蓝图侧记',4,'双栏','split columnnote'],
 ['朱笺',9,'单栏','vermilion serif'],
 ['巡迹',10,'时间轴','trail']
].map(([label,palette,group,layout=''])=>({label,palette,group,layout}))
const templates=catalog.map(x=>x.label)
function defaults(t){
 const {layout,group}=catalog[t],local=group==='本地',split=group==='双栏'
 const classic=layout.includes('classic'),compact=layout.includes('compact')
 const fonts=local||t===1?[3,2,2,1]:layout.includes('serif')||t===3?[1,1,2,1]:[0,0,0,0]
 const sizes=compact?[27,11,9.5,9.5]:classic?[30,12,10,9.5]:local?[31,12.5,10.5,10]:split?[25,13,11,10.5]:t<4?[27,14,11.5,10.5]:[28,13,11,10.5]
 const lines=compact?[1.2,1.25,1.3,1.28]:local?[1.2,1.35,1.4,classic?1.33:1.38]:[1.3,1.4,1.45,split?1.62:t<4?1.65:1.58]
 return sizes.map((size,i)=>({size,font:fonts[i],bold:i<3,line:lines[i]}))
}
function validatePalette(v){
 if(!Number.isInteger(v.t)||!catalog[v.t]||(v.palette!=null&&(!Number.isInteger(v.palette)||!palettes[v.palette]))||
 (v.custom!==undefined&&(!v.custom||typeof v.custom!=='object'||Array.isArray(v.custom)||Object.entries(v.custom).some(([k,x])=>!Object.hasOwn({...colorLabels,...groupLabels},k)||typeof x!=='string'||!/^#[0-9a-f]{6}$/i.test(x)))))throw Error('模板或配色数据无效')
}
function colorsFor(t,config){
 const values={...palettes[config.palette??catalog[t].palette].values,...config.custom}
 for(let i=0;i<4;i++){
 values['role'+i]??=values.role
 values['tint'+i]??=values.tint
 }
 return values
}
function luminance(hex){
 const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 return .2126*c[0]+.7152*c[1]+.0722*c[2]
}
function ratio(a,b){
 const [x,y]=[luminance(a),luminance(b)].sort((a,b)=>b-a)
 return (x+.05)/(y+.05)
}
function paint(el,c){
 for(const [k,v] of Object.entries(c))el.style.setProperty('--'+k,v)
 el.style.setProperty('--reverse',luminance(c.accent)>.179?'#000000':'#ffffff')
}
function contrastNote(c){
 const pairs=[['ink','paper'],['name','paper'],['accent','paper'],['role','paper'],['title','paper'],['muted','paper'],['ink','marker'],['role','tint'],['title','tint'],['ink','tint'],['muted','tint']]
 groups.forEach((_,i)=>pairs.push(['role'+i,'tint'+i],['role'+i,'paper'],['title','tint'+i],['muted','tint'+i]))
 const labels={...colorLabels,...groupLabels}
 const [a,b,r]=pairs.map(([a,b])=>[a,b,ratio(c[a],c[b])]).sort((a,b)=>a[2]-b[2])[0]
 return '<div class="contrast '+(r<4.5?'low':'')+'">'+(r<4.5?'建议拉开色差 · ':'色差参考 · ')+labels[a]+' / '+labels[b]+' '+r.toFixed(2)+':1</div>'
}

const indexedTemplates=catalog.map((item,id)=>({...item,id}))
const featured=indexedTemplates.filter(t=>!['本地','原版'].includes(t.group))
const latest=featured.slice(-8)
let filter='精选',colorView='方案'
function segments(items,active,action){
 return '<div class="segments">'+items.map(v=>btn(action+':'+v,v,v===active?'selected':'')).join('')+'</div>'
}
function templatePanel(){
 const current=catalog[state.t]
 const ordered=[...latest,...featured.slice(0,-latest.length)]
 const choices=filter==='精选'?ordered:filter==='新增'?latest:indexedTemplates.filter(t=>t.group===filter)
 return '<div class="row current"><b>'+current.label+'</b>'+btn('colorview:方案','调整配色 →')+'</div>'+
 segments(['精选','新增','单栏','双栏','时间轴','本地','原版'],filter,'filter')+
 '<p class="helper">共 '+catalog.length+' 套模板，当前显示 '+choices.length+' 套。'+(state.palette!=null?'已保留独立配色。':'当前配色随模板变化。')+'</p>'+
 '<div class="cards">'+choices.map(({id,label})=>btn('template:'+id,'<div class="mini" data-id="'+id+'"></div><span>'+label+'</span>',id===state.t?'active':'')).join('')+'</div>'
}
function colorPanel(){
 const c=colorsFor(state.t,state)
 const active=state.palette??catalog[state.t].palette
 const custom=Object.keys(state.custom||{}).length>0
 const picker=labels=>Object.entries(labels).map(([k,label])=>'<div class="picker"><span>'+label+'</span><input type="color" data-color="'+k+'" aria-label="'+label+'" value="'+c[k]+'"><input data-hex="'+k+'" maxlength="7" aria-label="'+label+' HEX" value="'+c[k].toUpperCase()+'"></div>').join('')
 return '<div class="row current"><b>'+palettes[active].label+(custom?' · 已微调':'')+'</b>'+btn('follow','跟随模板',state.palette==null?'soft':'')+'</div>'+
 segments(['方案','自定义'],colorView,'colorview')+
 (colorView==='方案'?'<p class="helper">选定后切换模板会保留颜色。点击「跟随模板」恢复原配色。</p><div class="swatches">'+palettes.map(({label,values:v},i)=>btn('palette:'+i,'<span class="strips">'+(v.role0?[...roleColors,v.marker]:[v.accent,v.role,v.rule,v.tint,v.marker]).map(x=>'<span style="background:'+x+'"></span>').join('')+'</span><span>'+label+'</span>',active===i?'active':'')).join('')+'</div>':
 '<p class="helper">点击色块或输入六位 HEX。正文使用 ==文字== 添加高亮。</p><div id="readability">'+contrastNote(c)+'</div>'+picker(colorLabels)+'<h4>分类颜色</h4><p class="helper">可单独设置各类岗位文字与底纹，优先于通用颜色。无底纹版式保留留白，深色栏自动使用反色文字。</p>'+picker(groupLabels)+btn('restoreColors','恢复本套方案','soft'))
}
function colorAction(a,p){
 if(a==='filter'){filter=p;switchTab(1)}
 if(a==='colorview'){colorView=p;switchTab(5)}
 if(['follow','palette','restoreColors'].includes(a))change(()=>{
 state.palette=a==='follow'?null:a==='palette'?Number(p):state.palette
 state.custom={}
 })
}
function editColor(el){
 const key=el.dataset.color||el.dataset.hex
 const value=el.value.trim().replace(/^#?/,'#')
 if(!/^#[0-9a-f]{6}$/i.test(value))return
 change(()=>{
 state.palette??=catalog[state.t].palette
 state.custom??={}
 state.custom[key]=value
 },'color-'+key)
 const c=colorsFor(state.t,state)
 panel.querySelectorAll('[data-color],[data-hex]').forEach(x=>{if(x!==el)x.value=c[x.dataset.color||x.dataset.hex]})
 $('#readability').innerHTML=contrastNote(c)
 panel.querySelector('.current b').textContent=palettes[state.palette].label+' · 已微调'
 panel.querySelector('[data-act=follow]').classList.remove('soft')
}
