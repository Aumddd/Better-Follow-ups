import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt()
const read = file => readFileSync(file,'utf8')
for (const file of ['README.md','README.zh-CN.md','PRIVACY.md','SECURITY.md','CONTRIBUTING.md']) {
  const links = md.parse(read(file),{}).flatMap(token => token.children || [])
    .map(token=>token.attrGet('href') || token.attrGet('src')).filter(Boolean)
  if (file.startsWith('README')) assert.equal(links[0],file==='README.md'?'README.zh-CN.md':'README.md')
  for (const url of links) {
    if (url.startsWith('https://')) continue
    const [path,anchor]=url.split('#')
    assert.ok(existsSync(path || file),file+' → '+url)
    if (anchor) assert.ok(read(path || file).includes('id="'+anchor+'"'),url)
  }
}
assert.equal(read('LICENSE'),read('src/LICENSE'))
console.log('PASS language links, local documentation targets and license consistency')
