import assert from 'node:assert/strict'
import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {Script} from 'node:vm'
assert(readdirSync('public').every(n=>/^(index\.html|portada-enlace\.jpg|consulta|formulario\.(js|css)|recurso-[a-zA-Z0-9-]+\.(webp|png))$/.test(n)))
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

// Render genera una entrada ligera para el mismo formulario.
const base='https://formulario-credigob.onrender.com/'
const orig=readFileSync('public/portada-enlace.jpg')
mkdirSync('public/consulta',{recursive:true})
writeFileSync('public/consulta/creditos-credigob.jpg',orig)
const parts=[]
const compact=source.replace(/<style>([\s\S]*?)<\/style>/g,(_,css)=>{
  parts.push(css)
  return parts.length===1?'<link rel="stylesheet" href="/formulario.css">':''
}).replace(/<script>([\s\S]*?)<\/script>/,(_,js)=>{
  writeFileSync('public/formulario.js',js)
  return '<script src="/formulario.js"></script>'
}).replace(/data:image\/(png|webp);base64,([a-zA-Z0-9+/=]+)/g,(_,type,encoded)=>{
  const file='recurso-'+encoded.slice(18,32).replace(/[^a-z0-9]/gi,'')+'-'+encoded.length+'.'+type
  const raw=Buffer.from(encoded,'base64')
  writeFileSync('public/'+file,raw)
  return '/'+file
})
writeFileSync('public/formulario.css',parts.join('\n'))
const page=compact.replaceAll(base+'portada-enlace.jpg',base+'consulta/creditos-credigob.jpg').replaceAll(base+'"',base+'consulta/"')
assert(page.includes('property="og:url" content="'+base+'consulta/"'))
assert(page.indexOf('</head>')<2500)
assert(page.includes('property="og:image" content="'+base+'consulta/creditos-credigob.jpg"'))
writeFileSync('public/consulta/index.html',page)
