const one = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))

// Mobile navigation
const menu = one('.menu')
const nav = one('nav')
function setMenu(open){
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')))
document.addEventListener('click',e=>{if(!menu.contains(e.target)) setMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);menu.focus()}
})

// Highlight the current section
const links=all('nav a,.talk')
function current(){
  let active=links.filter(a=>one(a.hash).getBoundingClientRect().top<window.innerHeight*.34).at(-1)
  if(Math.ceil(window.scrollY+innerHeight)>=document.documentElement.scrollHeight-2)active=links.at(-1)
  links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',current,{passive:true})
window.addEventListener('resize',current)
current()

// Desktop illustration movement
const art = one('.sculpt')
const motion = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)')
one('.hero').addEventListener('pointermove',e=>{
  if(!motion.matches)return
  const box=e.currentTarget.getBoundingClientRect()
  const x=e.clientX/innerWidth-.5,y=(e.clientY-box.top)/box.height-.5
  art.style.transform='perspective(950px) rotateY('+x*22+'deg) rotateX('+(-y*18)+'deg) translate('+x*19+'px,'+y*15+'px)'
})
one('.hero').addEventListener('pointerleave',()=>art.style.transform='')

// Filter project cards by category
all('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter
  all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  all('article').forEach(a=>a.hidden=filter!=='all'&&!a.dataset.group.split(' ').includes(filter))
}))

// Open a project and show its template
const dialog=one('dialog')
all('.details').forEach(button=>button.addEventListener('click',()=>{
  const card=button.closest('article')
  const content=document.createElement('div')
  content.className='content'
  const heading=document.createElement('h2')
  heading.id='project-title'
  heading.textContent=card.querySelector('h3').textContent
  content.append(heading,card.querySelector('template').content.cloneNode(true))
  one('#story').replaceChildren(card.querySelector('img').cloneNode(),content)
  dialog.showModal()
  dialog.scrollTop=0
}))
one('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})

// Copy the displayed email address
let timer
one('#copy').onclick=async()=>{
  const address=one('.email a')
  const label=one('#feedback')
  try{await navigator.clipboard.writeText(address.textContent);label.textContent='Email copied'}
  catch{
    const range=document.createRange()
    range.selectNodeContents(address)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    label.textContent='Email selected. Use Copy to save it.'
  }
  clearTimeout(timer)
  timer=setTimeout(()=>label.textContent='',3000)
}
