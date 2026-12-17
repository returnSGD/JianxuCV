// Run with node tests/shortcuts.cjs. No browser or service credentials required.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const tools={structuredClone}
vm.runInNewContext(fs.readFileSync(require.resolve('../public/shortcuts.js'),'utf8'),tools)
const {displayDraft,formatPeriod,highlightMetrics,spaceText,validateLayout}=tools
assert.equal(formatPeriod('2024年1月-2025/2',1),'2024.01 – 2025.02')
assert.equal(formatPeriod('2025-07至今',4),'2025年7月 – 至今')
assert.equal(formatPeriod('2025-07-01',2),'2025-07-01')
assert.equal(formatPeriod('2024.13',1),'2024.13')
assert.equal(spaceText('用AI做3个 https://example.org/1'),'用 AI 做 3 个 https://example.org/1')
assert.equal(highlightMetrics('==35%== 150ms **2倍**'),'==35%== ==150ms== **2倍**')
assert.throws(()=>validateLayout({layout:{words:42}}))
const draft={info:['张三','A. Li','工程师','13800000000','test@example.org','杭州','example.org'],
 sections:[{title:'实习经历',items:[{title:'某公司',role:'研发',date:'2025/3',body:'A. LI 在某公司使用C++，详见 https://example.org/a。'}]}]}
const original=JSON.stringify(draft)
const view=displayDraft(draft,{mask:true,spacing:true,date:4,words:'C++'})
assert.doesNotMatch(JSON.stringify(view),/张三|某公司|A\. Li|13800000000|杭州|example|C\+\+/i)
assert.equal(view.sections[0].items[0].date,'2025年3月')
assert.equal(JSON.stringify(draft),original)
console.log('Shortcut checks passed')
