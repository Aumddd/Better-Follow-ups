import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()
const read = file => readFileSync(file,'utf8')
for (const file of ['README.md','README.zh-CN.md','PRIVACY.md','SECURITY.md','CONTRIBUTING.md']) {
  const source=read(file)
  const links = md.parse(source,{}).flatMap(token => token.children || [])
    .map(token=>token.attrGet('href') || token.attrGet('src')).filter(Boolean)
  links.push(...Array.from(source.matchAll(/<img src="([^"]+)"/g),m=>m[1]))
  if (file.startsWith('README')) {
    const langs=file==='README.md'?['zh-CN','en']:['zh-CN']
    assert.deepEqual(links.filter(url=>url.startsWith('docs/images/')),
      [...langs.flatMap(lang=>['docs/images/ask-'+lang+'.gif','docs/images/demo-'+lang+'.png']),...langs.map(lang=>'docs/images/settings-'+lang+'.png')])
    if(file==='README.md') {
      assert.ok(links.includes('README.zh-CN.md'))
      assert.ok(source.includes(read('README.zh-CN.md').split('\n').slice(4).join('\n').trim()))
    } else assert.equal(links[0],'README.md')
  }
  for (const url of links) {
    if (url.startsWith('https://')) continue
    const [path,anchor]=url.split('#')
    assert.ok(existsSync(path || file),file+' → '+url)
    if (anchor) assert.ok(read(path || file).includes('id="'+anchor+'"'),url)
  }
}
assert.equal(read('LICENSE'),read('src/LICENSE'))
console.log('PASS language links, local documentation targets and license consistency')
