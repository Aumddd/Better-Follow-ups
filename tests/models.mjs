import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const read=file=>readFileSync(file,'utf8')
const data=JSON.parse(read('config/models.json'))
const db={}
const calls=[]
let body
function load(enabled) {
  const ctx=vm.createContext({URL,TextDecoder,AbortSignal,
    chrome:{storage:{local:{setAccessLevel(){},get:()=>({...db}),set:update=>Object.assign(db,update)}}},
    fetch:(url,options)=>{
      calls.push({url,options})
      if (!body) throw Error('offline')
      return new Response(body)
    }})
  vm.runInContext(read('src/api.js'),ctx)
  const code=read('src/models.js')
  vm.runInContext(enabled?code.replace('syncModels = false','syncModels = true'):code,ctx)
  return ctx
}
const local=load(false)
assert.ok(local.validCatalog(data))
const presets=vm.runInContext('providers',local)
const version=vm.runInContext('bundledVersion',local)
assert.ok(data.version>=version)
if(data.version===version) for(const [id,row] of Object.entries(data.providers)){
  assert.equal(row.model,presets[id].model)
  assert.equal(row.name,local.resolveModel(presets[id]).mode)
}
const saved={...presets.deepseek,key:'fake',provider:'deepseek',id:'123'}
const next=structuredClone(data)
next.version++
next.providers.deepseek={model:'flash-test',name:'Flash Test'}
body=JSON.stringify(next)
await local.checkModels()
assert.equal(calls.length,0)
assert.equal(local.resolveModel(saved,next).config,saved)
const online=load(true)
await Promise.all([online.checkModels(),online.checkModels()])
await online.checkModels()
assert.equal(calls.length,1)
assert.equal(calls[0].url,'https://raw.githubusercontent.com/Aumddd/Better-Interjections/main/config/models.json')
assert.equal(calls[0].options.credentials,'omit')
assert.equal(calls[0].options.redirect,'error')
assert.ok(!calls[0].options.headers && !calls[0].options.body)
assert.equal(JSON.stringify(db.catalog),body)
const result=online.resolveModel(saved,db.catalog)
assert.equal(result.mode,'Flash Test')
assert.deepEqual({...result.config},{...saved,model:'flash-test'})
assert.equal(online.resolveModel({...saved,provider:'custom'},db.catalog).config.model,saved.model)
const cached=db.catalog
const bad=structuredClone(next)
bad.version++
for(const invalid of [null,'{',' '.repeat(5000)+JSON.stringify(bad),JSON.stringify(data),
  JSON.stringify({...next,providers:data.providers}),
  JSON.stringify({...bad,base:'https://example.org'}),
  JSON.stringify({...bad,providers:{}}),
  JSON.stringify(bad).replace('flash-test','../path'),
  JSON.stringify(bad).replace('Flash Test','<b>'),
  JSON.stringify(bad).replace('"flash-test"','"flash-test","portal":"https://example.org"')]){
  db.lastCheck=Date.now()-86400001
  body=invalid
  const before=calls.length
  await online.checkModels()
  assert.equal(calls.length,before+1)
  assert.equal(db.catalog,cached)
}
console.log('PASS private offline, model sync, cooldown, preset isolation, validation and fallback')
