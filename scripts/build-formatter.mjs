import {build} from 'esbuild'
import {readFile,writeFile,readdir} from 'node:fs/promises'
const result = await build({
  entryPoints:['scripts/formatter.js'],globalName:'waitWhatFormat',
  bundle:true,format:'iife',minify:true,legalComments:'inline',metafile:true,
  outfile:'src/formatter.js',target:'chrome110'
})
const packages = new Set(Object.keys(result.metafile.inputs).filter(p=>p.startsWith('node_modules/')).map(p=>p.split('/')[1]))
const licenses = []
for (const pkg of [...packages].sort()) {
  const dir = 'node_modules/'+pkg+'/'
  const name = (await readdir(dir)).find(file=>/^license/i.test(file))
  if (!name) throw Error('Missing license: '+pkg)
  const {version} = JSON.parse(await readFile(dir+'package.json'))
  licenses.push(pkg+' '+version+'\n'+(await readFile(dir+name,'utf8')).trim().replace(/[ \t]+$/gm,''))
}
await writeFile('src/THIRD_PARTY.txt',licenses.join('\n\n')+'\n')
