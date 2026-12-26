import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
const manifest=JSON.parse(read('manifest.json'))
const config={id:'test',base:'https://example.org'}
const sandbox=vm.createContext({
  URL,importScripts(){},ready:Promise.resolve(),defaults:{},config,presetId:()=>"custom",
  chrome:{
    i18n:{getUILanguage:()=> 'en-US'},
    storage:{onChanged:{addListener(){}},local:{get:()=>({language:sandbox.language,config})}},
    runtime:{getManifest:()=>manifest,onMessage:{addListener(){}},onConnect:{addListener(){}}}
  },
  request:async (_,messages)=>{sandbox.sent=messages;return 'OK'}
})
for(const file of ['i18n.js','mock.js','models.js','worker.js']) vm.runInContext(read(file),sandbox)
const lang=vm.runInContext('wwLang',sandbox)
for(const code of lang.codes){
  sandbox.language=lang.set(code)
  const copy=lang.copy
  for(const folder of code==='pt'?['pt_BR','pt_PT']:[code.replace('-','_')]){
    const meta=JSON.parse(read('_locales/'+folder+'/messages.json'))
    assert.equal(meta.name.message,folder.startsWith('zh')?'更好的插嘴':'Better Interjections')
    assert.ok(meta.description.message.length>20 && meta.description.message.length<=132)
  }
  const reply=(quote,text)=>sandbox.mockReply({quote,history:[{text}]})
  assert.equal(reply(copy.inflation,lang.t('解释一下')),copy.explain)
  assert.equal(reply(copy.inflation,lang.t('举个例子')),copy.example)
  assert.equal(reply(copy.power,'?'),copy.purchasing)
  assert.ok(reply('?', '?').includes(copy.demo))
  await sandbox.handle({id:'test',quote:'A',context:'B',history:[]})
  const [system,excerpt]=sandbox.sent
  assert.ok(system.content.startsWith(copy.system))
  assert.deepEqual(JSON.parse(excerpt.content),{[copy.selection]:'A',[copy.context]:'B'})
  assert.match(copy.probe,/OK/)
  if(!code.startsWith('zh') && code!=='ja') {
    assert.doesNotMatch(JSON.stringify(copy),/\p{Script=Han}/u)
  }
}
console.log('PASS localized metadata, prompts, context and demo in all 10 languages')
