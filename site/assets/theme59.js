function installTheme59(button, repaint = () => {}) {
 const sun='M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41m0-14.14-1.41 1.41M6.34 17.66l-1.41 1.41'
 const moon='M20.5 14.5A9 9 0 0 1 9.5 3.3 9 9 0 1 0 20.5 14.5Z'
 let mode,dark
 function apply(next){
  if(dark===next)return
  dark=next
  document.body.classList.toggle('graphite56',dark)
  button.title=dark?'Switch to light mode':'Switch to dark mode'
  button.setAttribute('aria-pressed',String(dark))
  button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dark?sun:moon)+'"/></svg>'
  repaint()
 }
 function update(){
  const body=document.body
  const next=body.matches('[data-home59],.home91')?'home':
   body.classList.contains('empty34')?'import':
   body.classList.contains('vector37')?'vector':'editor'
  // Keep a manual toggle through panel and toolbar changes within this mode.
  if(mode===next)return
  mode=next
  apply(mode==='vector')
 }
 button.setAttribute('aria-label','Dark mode')
 button.onclick=()=>apply(!dark)
 window.addEventListener('pageshow',e=>{if(e.persisted){mode=null;update()}})
 update()
 button.hidden=false
 return update
}
