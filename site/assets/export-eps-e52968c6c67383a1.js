document.currentScript.tbResult = ({tree, flushTreeRender, v9Px, v9WidthMm, svgStr}) => {
const epsFile60=(()=>{
 class Flatten extends Error {}
 const flat=why=>{throw new Flatten(why)}
 const num=x=>{
  if(!Number.isFinite(x)||Math.abs(x)>1e10)flat('An unsupported coordinate')
  return +x.toFixed(5)
 }
 const args=(...v)=>v.map(num).join(' ')
 const point=(x,y)=>args(x,y)
 // PostScript has no SVG endpoint arcs. Convert the ellipse into sections
 // spanning at most a quarter turn, preserving the original endpoints.
 function arc(x,y,rx,ry,angle,large,sweep,X,Y){
  if(x===X&&y===Y)return ''
  if(!rx||!ry)return point(X,Y)+' l'
  const phi=angle*Math.PI/180,c=Math.cos(phi),s=Math.sin(phi)
  const u=(c*(x-X)+s*(y-Y))/2,v=(-s*(x-X)+c*(y-Y))/2
  const factor=Math.max(1,Math.hypot(u/rx,v/ry))
  rx=Math.abs(rx)*factor;ry=Math.abs(ry)*factor
  const t=(large===sweep?-1:1)*Math.sqrt(Math.max(0,1/((u/rx)**2+(v/ry)**2)-1))
  const a=t*rx*v/ry,b=-t*ry*u/rx,cx=(X+x)/2+c*a-s*b,cy=(Y+y)/2+s*a+c*b
  let start=Math.atan2((v-b)/ry,(u-a)/rx)
  let delta=Math.atan2((-v-b)/ry,(-u-a)/rx)-start
  if(sweep&&delta<0)delta+=2*Math.PI
  if(!sweep&&delta>0)delta-=2*Math.PI
  const n=Math.max(1,Math.ceil(Math.abs(delta)/(Math.PI/2))),step=delta/n,k=4/3*Math.tan(step/4)
  const pos=(theta,h)=>{
   const p=rx*(Math.cos(theta)-h*Math.sin(theta)),q=ry*(Math.sin(theta)+h*Math.cos(theta))
   return point(cx+c*p-s*q,cy+s*p+c*q)
  }
  const ops=[]
  for(let i=1;i<=n;i++){
   const end=start+step
   ops.push(pos(start,k),pos(end,-k),i===n?point(X,Y):pos(end,0),'c')
   start=end
  }
  return ops.join(' ')
 }
 function path(d){
  const tokens=d.match(/[a-z]|[-+]?(?:\d*\.?\d+|\d+\.)(?:e[-+]?\d+)?/ig)||[],ops=[]
  let x=0,y=0,mx=0,my=0,px,py,prev='',mode='',i=0
  while(i<tokens.length){
   if(/^[a-z]$/i.test(tokens[i]))mode=tokens[i++]
   const cmd=mode.toUpperCase(),rel=mode!==cmd
   const take=()=>+tokens[i++],X=()=>take()+(rel?x:0),Y=()=>take()+(rel?y:0)
   let a,b,u,v
   switch(cmd){
    case 'M':mx=x=X();my=y=Y();ops.push(point(x,y),'m');mode=rel?'l':'L';break
    case 'H':case 'V':case 'L':
     if(cmd!=='V')x=X()
     if(cmd!=='H')y=Y()
     ops.push(point(x,y),'l');break
    case 'S':case 'C':
     u=cmd==='C'?X():/[CS]/.test(prev)?2*x-px:x
     v=cmd==='C'?Y():/[CS]/.test(prev)?2*y-py:y
     px=X();py=Y();x=X();y=Y();ops.push(args(u,v,px,py,x,y),'c');break
    case 'Q':case 'T':
     px=cmd==='Q'?X():/[QT]/.test(prev)?2*x-px:x
     py=cmd==='Q'?Y():/[QT]/.test(prev)?2*y-py:y
     a=X();b=Y()
     ops.push(args((x+2*px)/3,(y+2*py)/3,(a+2*px)/3,(b+2*py)/3,a,b),'c')
     x=a;y=b;break
    case 'A':{
     const rx=take(),ry=take(),r=take(),large=take(),sweep=take()
     a=X();b=Y();ops.push(arc(x,y,rx,ry,r,large,sweep,a,b));x=a;y=b;break
    }
    case 'Z':ops.push('closepath');x=mx;y=my;mode='';break
    default:flat('A custom path')
   }
   prev=cmd
  }
  return ops.join(' ')
 }
 function shape(el){
  const name=el.localName,val=k=>el[k].baseVal.value
  if(name==='line')return point(val('x1'),val('y1'))+' m '+point(val('x2'),val('y2'))+' l'
  if(name==='path')return path(el.getAttribute('d')||'')
  if(name==='polygon'||name==='polyline'){
   const ps=Array.from(el.points,({x,y},i)=>point(x,y)+(i?' l':' m'))
   if(name==='polygon')ps.push('closepath')
   return ps.join(' ')
  }
  if(name==='rect'){
   const x=val('x'),y=val('y'),w=val('width'),h=val('height')
   const rx=Math.min(w/2,val('rx')||val('ry')),ry=Math.min(h/2,val('ry')||val('rx'))
   if(!rx||!ry)return args(x,y,w,h)+' box'
   return path('M'+point(x+rx,y)+'h'+(w-2*rx)+'a'+args(rx,ry,0,0,1,rx,ry)+
    'v'+(h-2*ry)+'a'+args(rx,ry,0,0,1,-rx,ry)+'h'+(2*rx-w)+'a'+args(rx,ry,0,0,1,-rx,-ry)+
    'v'+(2*ry-h)+'a'+args(rx,ry,0,0,1,rx,-ry)+'z')
  }
  if(name==='circle'||name==='ellipse'){
   const x=val('cx'),y=val('cy'),a=name==='circle'?val('r'):val('rx'),b=name==='circle'?a:val('ry')
   return point(x-a,y)+' m '+arc(x-a,y,a,b,0,0,1,x+a,y)+' '+arc(x+a,y,a,b,0,0,1,x-a,y)+' closepath'
  }
  flat(name==='image'?'An embedded image':'An unsupported SVG effect')
 }
 // Standard print fonts have metric-compatible faces and Latin-1 encoding.
 // Map additional punctuation explicitly. Other scripts retain their exact
 // appearance in the composited layer instead of dropping missing glyphs.
 const extras='−–—‘’“”…•†‡‰'
 const glyphs='minus endash emdash quoteleft quoteright quotedblleft quotedblright ellipsis bullet dagger daggerdbl perthousand'.split(' ')
 const reencode=glyphs.map((name,i)=>'enc '+(128+i)+' /'+name+' put').join('\n')
 function literal(text){
  let out=''
  for(const ch of text){
   const code=ch.charCodeAt(0),ext=extras.indexOf(ch)
   if(code>=32&&code<127)out+=(/[()\\]/.test(ch)?'\\':'')+ch
   else if(ext>=0||code>=160&&code<=255)out+='\\'+(ext>=0?128+ext:code).toString(8)
   else flat('Text outside the EPS font set')
  }
  return '('+out+')'
 }
 function font(css){
  const bold=+css.fontWeight>=600,it=css.fontStyle!=='normal',family=css.fontFamily.toLowerCase()
  if(/^["']?times/.test(family))return 'Times-'+(bold?it?'BoldItalic':'Bold':it?'Italic':'Roman')
  const base=/courier|mono/.test(family)?'Courier':'Helvetica'
  return base+(bold||it?'-'+(bold?'Bold':'')+(it?'Oblique':''):'')
 }
 // Read each styled run's actual position and width from the browser. The
 // scale corrects for differences between the screen and printer metrics.
 function text(el,inks){
  if(el.querySelector('textPath'))flat('Curved text')
  const runs=el.children.length?Array.from(el.children).filter(e=>e.localName==='tspan'):[el]
  if(el.children.length&&Array.from(el.childNodes).some(e=>e.nodeType===3&&e.data.trim()))flat('Mixed text runs')
  return runs.map(run=>{
   const css=getComputedStyle(run),count=run.getNumberOfChars(),size=parseFloat(css.fontSize)
   if(!count||!size)return ''
   let str=run.textContent
   if(str.length!==count)str=str.replace(/\s+/g,' ').trim()
   if(str.length!==count||run.rotate.baseVal.length||run.x.baseVal.length>1)flat('Custom text placement')
   const pt=run.getStartPositionOfChar(0)
   const shift=css.dominantBaseline==='central'?.35:css.dominantBaseline==='middle'?.26:0
   const start='gsave '+point(pt.x,pt.y+shift*size)+' translate 1 -1 scale\n/'+font(css)+' '+num(size)+' face\n'+
    literal(str)+' '+num(run.getComputedTextLength())+' fit\n'
   const {fill,stroke,first}=inks(css,run)
   const paint=fill?fill+' 0 0 m txt show\n':''
   const edge=stroke?stroke+' 0 0 m txt true charpath stroke\n':''
   return start+(first?edge+paint:paint+edge)+'grestore'
  }).join('\n')
 }
 function rgb(value,opacity){
  const values=value.match(/^rgba?\(([^)]+)\)$/)?.[1].split(',').map(Number)
  if(!values)flat('A gradient or pattern')
  if(opacity*(values[3]??1)<1)flat('Overlapping transparency')
  return values.slice(0,3)
 }
 const color=values=>args(...values.map(v=>v/255))+' setrgbcolor'
 // Heatmap keys use a horizontal linear gradient. Draw a clipped ramp of
 // flat vector strips for Level 2 readers without gradient operators.
 function ramp(el,css){
  const ref=css.fill.match(/#([^"#)]+)"?\)$/)?.[1]
  const g=ref&&el.getRootNode().getElementById(ref)
  if(!g||g.localName!=='linearGradient'||g.attributes.length!==1||+css.fillOpacity<1)flat('A gradient or pattern')
  const stops=Array.from(g.children,stop=>{
   const style=getComputedStyle(stop)
   return [stop.offset.baseVal,rgb(style.stopColor,+style.stopOpacity)]
  })
  if(stops.length<2||stops[0][0]!==0||stops.at(-1)[0]!==1)flat('A gradient')
  const {x,y,width,height}=el.getBBox(),ops=['gsave clip newpath']
  for(let i=1;i<stops.length;i++){
   const [u,a]=stops[i-1],[v,b]=stops[i],n=Math.max(2,Math.ceil((v-u)*256))
   for(let j=0;j<n;j++){
    const ink=a.map((c,m)=>c+(b[m]-c)*j/(n-1))
    ops.push(color(ink),args(x+width*(u+j*(v-u)/n),y,width*(v-u)/n+.01,height),'rectfill')
   }
  }
  return ops.join('\n')+'\ngrestore'
 }
 function inks(css,el){
  if(el.localName==='tspan'&&+css.opacity<1)flat('Translucent text')
  let stroke='',fill='',gradient=''
  if(css.fill!=='none'&&el.localName!=='line'&&+css.fillOpacity>0){
   if(css.fill.startsWith('url(')&&el.localName==='rect')gradient=ramp(el,css)
   else fill=color(rgb(css.fill,+css.fillOpacity))
  }
  const width=parseFloat(css.strokeWidth)
  if(css.stroke!=='none'&&width>0&&+css.strokeOpacity>0){
   const cap=['butt','round','square'].indexOf(css.strokeLinecap),join=['miter','round','bevel'].indexOf(css.strokeLinejoin)
   if(cap<0||join<0||css.vectorEffect==='non-scaling-stroke')flat('A special stroke')
   stroke=color(rgb(css.stroke,+css.strokeOpacity))+' '+num(width)+' setlinewidth '+cap+' setlinecap '+join+' setlinejoin '+num(+css.strokeMiterlimit)+' setmiterlimit'
   if(css.strokeDasharray!=='none'){
    const dash=css.strokeDasharray.split(',').map(v=>num(parseFloat(v)))
    if(dash.some(v=>v>0))stroke+=' ['+dash.join(' ')+'] '+num(parseFloat(css.strokeDashoffset))+' setdash'
   }
  }
  return {fill,stroke,gradient,first:css.paintOrder.startsWith('stroke')}
 }
 function geometry(el,style){
  const {fill,stroke,gradient,first}=inks(style,el)
  if(!fill&&!stroke&&!gradient&&el.localName!=='image')return ''
  const commands=shape(el)
  if(!commands)return ''
  const paint=gradient||(fill?'gsave '+fill+(style.fillRule==='evenodd'?' eofill':' fill')+' grestore':'')
  const edge=stroke?'gsave '+stroke+' stroke grestore':''
  return 'newpath '+commands+'\n'+(first?edge+'\n'+paint:paint+'\n'+edge)
 }
 // PostScript has no alpha compositing. When a layer needs it, flatten the
 // prefix through that layer exactly once and keep later vectors on top.
 function scan(root){
  const parts=[],base=root.getScreenCTM().inverse()
  let prefix=0,reason=''
  function visit(el){
   if(['defs','title','desc','metadata','style','clipPath','mask','marker'].includes(el.localName))return
   const css=getComputedStyle(el)
   if(css.display==='none'||css.visibility==='hidden'||+css.opacity===0)return
   try{
    if(+css.opacity<1)flat('Overlapping transparency')
    if([css.clipPath,css.maskImage,css.filter,css.markerStart,css.markerMid,css.markerEnd].some(s=>s&&s!=='none'))
     flat('Clipping, effects or arrowheads')
    if(el.localName==='g'){
     for(const child of el.children)visit(child)
     return
    }
    const code=el.localName==='text'?text(el,inks):geometry(el,css)
    const m=base.multiply(el.getScreenCTM())
    const transform=args(m.a,m.b,m.c,m.d,m.e,m.f)
    const matrix=transform==='1 0 0 1 0 0'?'':'['+transform+'] concat\n'
    parts.push({el,code:code?'gsave '+matrix+code+'\ngrestore':''})
   }catch(error){
    if(!(error instanceof Flatten))throw error
    reason=error.message
    parts.push({el});prefix=parts.length
   }
  }
  for(const el of root.children)visit(el)
  const vectors=parts.slice(prefix)
  // Remove later leaves from the background only; retain all paint servers.
  if(prefix)for(const {el} of vectors)el.style.display='none'
  return {reason,code:vectors.map(i=>i.code).join('\n'),image:prefix?new XMLSerializer().serializeToString(root):''}
 }
 function artwork(){
  const data=svgStr('eps')
  const svg=new DOMParser().parseFromString(data,'image/svg+xml').documentElement
  if(svg.localName!=='svg')throw Error('Could not read the SVG figure.')
  const host=document.createElement('div')
  host.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none;opacity:0'
  host.inert=true
  host.attachShadow({mode:'closed'}).append(svg)
  document.body.append(host)
  try{return scan(svg)}finally{host.remove()}
 }
 const header=(w,h,level)=>[
  '%!PS-Adobe-3.0 EPSF-3.0','%%Creator: TreeBeauty',
  '%%BoundingBox: 0 0 '+args(Math.ceil(w),Math.ceil(h)),
  '%%HiResBoundingBox: 0 0 '+args(w,h),
  '%%LanguageLevel: '+level,'%%Pages: 1','%%DocumentData: Clean7Bit','%%EndComments',
  '%%BeginProlog','/epsSave save def 48 dict begin',
  '/m {moveto} bind def /l {lineto} bind def /c {curveto} bind def',
  '/box { /bh exch def /bw exch def m bw 0 rlineto 0 bh rlineto bw neg 0 rlineto closepath } bind def',
  '/enc ISOLatin1Encoding 256 array copy def',reencode,
  '/face { /sz exch def /fn exch def currentdict fn known not {',
  'fn findfont dup length dict begin {1 index /FID ne {def} {pop pop} ifelse} forall',
  '/Encoding enc def currentdict end dup /FontName get exch definefont fn exch def',
  '} if fn load sz scalefont setfont } bind def',
  '/fit { /tw exch def /txt exch def txt stringwidth pop dup 0 gt {tw exch div 1 scale} {pop} ifelse } bind def',
  '%%EndProlog','%%Page: 1 1','gsave','0 0 '+args(w,h)+' rectclip',
  '1 setgray 0 0 '+args(w,h)+' rectfill 0 setgray','0 '+num(h)+' translate 1 -1 scale\n'
 ].join('\n')
 const hex=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'))
 // The raster layer is encoded losslessly. PostScript consumes the image
 // stream in its normal top-down order under the same inverted page CTM.
 async function pixelLayer(data,w,h,dpi){
  const image=new Image(),url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml'}))
  const cv=document.createElement('canvas'),out=[]
  try{
   image.src=url
   await image.decode()
   const width=Math.ceil(w*dpi/72),height=Math.ceil(h*dpi/72)
   // Render short strips to avoid several full-size RGB and RGBA copies.
   cv.width=width;cv.height=Math.min(height,Math.max(1,Math.floor(1500000/width)))
   const g=cv.getContext('2d',{alpha:false,willReadFrequently:true})
   let row=0
   const raw=new ReadableStream({pull(controller){
    const rows=Math.min(cv.height,height-row)
    g.fillStyle='white';g.fillRect(0,0,width,rows)
    g.drawImage(image,0,-row,width,height)
    const rgba=g.getImageData(0,0,width,rows).data,strip=new Uint8Array(width*rows*3)
    for(let i=0,j=0;i<rgba.length;i+=4){strip[j++]=rgba[i];strip[j++]=rgba[i+1];strip[j++]=rgba[i+2]}
    controller.enqueue(strip);row+=rows
    if(row===height)controller.close()
   }})
   const zip=typeof CompressionStream!=='undefined'
   const stream=zip?raw.pipeThrough(new CompressionStream('deflate')):raw
   const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
   out.push('%%TreeBeautyRasterDPI: '+dpi+'\ngsave '+args(w,h)+' scale\n',
    '/DeviceRGB setcolorspace\n<< /ImageType 1 /Width '+width+' /Height '+height+
    ' /BitsPerComponent 8 /Decode [0 1 0 1 0 1]\n/ImageMatrix ['+width+' 0 0 '+height+' 0 0]\n'+
    '/DataSource currentfile /ASCIIHexDecode filter '+(zip?'/FlateDecode filter ':'')+'>> image\n')
   let chunk=''
   for(let i=0;i<bytes.length;i++){
    chunk+=hex[bytes[i]]
    if(i%40===39)chunk+='\n'
    if(chunk.length>=65536){out.push(chunk);chunk=''}
   }
   out.push(chunk+'>\ngrestore\n')
   return out
  }finally{cv.width=cv.height=0;URL.revokeObjectURL(url)}
 }
 return async function epsFile60(ask){
  if(!tree)throw Error('Load a tree first.')
  flushTreeRender()
  const [width,height]=v9Px(),k=v9WidthMm()*72/25.4/width,w=width*k,h=height*k
  if(!(w>0&&h>0&&Number.isFinite(w+h)))throw Error('Invalid EPS page size.')
  const {reason,code,image}=artwork(),raster=!!image
  const maxPixels=typeof CompressionStream==='undefined'?32000000:48000000
  const dpi=Math.floor(Math.min(600,72*16380/Math.max(w,h),72*Math.sqrt(maxPixels/(w*h))))
  const parts=[header(w,h,raster&&typeof CompressionStream!=='undefined'?3:2)]
  if(raster){
   if(dpi<300)throw Error('For EPS at 300 dpi or higher reduce the figure width, or save SVG.')
   if(typeof ask==='function'&&!ask(reason,dpi,!!code.trim()))return null
   parts.push(...await pixelLayer(image,w,h,dpi))
  }
  parts.push(point(k,k)+' scale\n',code,'\ngrestore end epsSave restore\nshowpage\n%%Trailer\n%%EOF\n')
  const file=new Blob(parts,{type:'application/postscript'})
  return Object.assign(file,{raster60:raster,reason60:reason,dpi60:raster?dpi:null})
 }
})()
return epsFile60
}
