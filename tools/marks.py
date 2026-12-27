from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from pathlib import Path
from math import sin
root=Path("public/media")
def brand(i,font,colour,track,cap,offset,baseline,icon='',y=0):
 f=TTFont('.work/fonts/'+font+'.font')
 chars=f.getBestCmap()
 glyphs=f.getGlyphSet()
 scale=cap/f['OS/2'].sCapHeight
 x=offset
 parts=[]
 for j,ch in enumerate('DYES.CA'):
  g=glyphs[chars[ord(ch)]]
  pen=SVGPathPen(glyphs,ntos=lambda n:('%0.2f'%n).rstrip('0').rstrip('.'))
  top=baseline+([3,-1,-4,-4,-2,1,4][j] if i==5 else 0)
  g.draw(TransformPen(pen,(scale,0,0,-scale,x,top)))
  ink=colour if type(colour)==str else colour[j]
  parts.append(f'<path d="{pen.getCommands()}" fill="{ink}"/>')
  x+=scale*g.width+track
 w=round(x-track+offset*(i==2)+3)
 if i==2:
  w+=58
  icon=f'<rect x="2" y="2" width="{w-4}" height="96" rx="7" fill="#123bb0"/><rect x="8" y="8" width="{w-16}" height="84" rx="4" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="6 4"/>'+''.join(f'<rect x="{w-64+14*j}" y="20" width="14" height="60" fill="{c}"/>' for j,c in enumerate(['#ff6548','#ffc44c','#89e3c3']))
 if i==5:
  icon=f'<path d="M6 84Q{w//2} 68 {w-5} 88Q{w//2} 81 6 94Z" fill="#e6432e"/>'
 txt=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 100" role="img" aria-label="DYES.CA"><title>DYES.CA</title>{icon}{"".join(parts)}</svg>'
 (root/f'brand-{i}.svg').write_text(txt)
 print(i,w)
mark=Path('public/mark.svg').read_text().split('>',1)[1].split('</svg>')[0]
brand(1,'Archivo+Black','#181713',-4,61,117,81,'<g transform="translate(2 3) scale(1.88)">'+mark+'</g>')
brand(2,'Barlow+Condensed','white',1,60,23,80)
flower=''.join(f'<path transform="rotate({j*30} 51 50)" d="M51 50C10 13 55 -24 51 50" fill="{["#982d3d","#bd4151","#d77858","#e19857"][j//3]}"/>' for j in range(12))
brand(3,'Bodoni+Moda','#521a29',-2,68,113,84,flower)
motif=''.join(f'<path d="M{3+j*22} 4a46 46 0 0 1 0 92z" fill="{color}"/>' for j,color in reversed(list(enumerate(['#162130','#2369ef','#14b897']))))
brand(4,'Space+Grotesk','#162130',-2.4,66,110,83,motif)
brand(5,'Shrikhand',['#de4325','#294ebc','#993568','#086b58','#de4325','#294ebc','#de4325'],-2,57,4,69)
