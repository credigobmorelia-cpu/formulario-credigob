import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
assert.deepEqual(readdirSync('public').sort(),['index.html','portada-enlace.jpg'])
const source=readFileSync('public/index.html','utf8')
assert(source.includes("const API='https://formulario-credigob.hollowgait33.chatgpt.site/api/solicitud'"))
assert(source.includes("credentials:'omit'"))
assert(!/ADMIN_HASH|X-Panel|\/api\/(lista|revisar|talon)/i.test(source))
const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)]
assert(scripts.length)
for(const [,body] of scripts)new Script(body)
console.log('Formulario verificado')

assert(source.includes('<meta property="og:image" content="https://formulario-credigob.onrender.com/portada-enlace.jpg">'))
assert.equal(readFileSync('public/portada-enlace.jpg').readUInt16BE(0),0xffd8)
