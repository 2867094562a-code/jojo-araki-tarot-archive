"""Part 1/2 character plates. Run python scripts/draw_p12.py [--qa].
Only --qa and --refs require Playwright with a local Chrome installation.
"""
from pathlib import Path
from contextlib import contextmanager
import math,sys,tempfile,base64
from xml.etree import ElementTree
root=Path(__file__).resolve().parents[1]
assets=root/'src/assets/svg'
cast='jonathan zeppeli dio_p1 speedwagon erina bruford tarkus tonpetty joseph_p2 caesar lisalisa stroheim suzi_q wamuu esidisi kars kars_ultimate santana'.split()

def preview(ref=False):
    from playwright.sync_api import sync_playwright
    count,w=(5,296) if ref else (6,314)
    with sync_playwright() as p:
        br=p.chromium.launch(channel='chrome',args=['--disable-gpu'])
        page=br.new_page(viewport={'width':count*w,'height':1000})
        page.goto((root/'index.html').as_uri())
        cards=[]
        for name in cast:
            img='data:image/svg+xml;base64,'+base64.b64encode((assets/(name+'.svg')).read_bytes()).decode()
            still=root/'public/stills'/(name.replace('_ultimate','')+'_1.webp')
            cards.append('<div><img src="'+img+'" style="height:'+str(189 if ref else w*1.2)+'px">'+('<img src="'+still.as_uri()+'">' if ref else '')+name+'</div>')
        page.set_content(f'<style>body{{margin:0;display:grid;grid-template-columns:repeat({count},1fr);text-align:center;background:#c2b3db;color:#251337;font:700 18px Arial}}div{{border:1px solid #9382af}}div:nth-child(even){{background:#eee1ca}}img{{display:block;width:100%;object-fit:contain}}</style>'+''.join(cards),wait_until='load')
        if not ref:
            report=page.evaluate("""()=>Array.from(document.images,im=>{
              const c=document.createElement('canvas'); c.width=600;c.height=720;
              const g=c.getContext('2d');g.drawImage(im,0,0,600,720);
              const d=g.getImageData(0,0,600,720).data;
              const pixels=y=>{let k=0;for(let i=y*2400+3;i<(y+1)*2400;i+=4)if(d[i]>90)k++;return k};
              let y=0;while(y<720&&!pixels(y))y++;
              return [im.parentElement.textContent,y,pixels(305),pixels(719)]
            })""")
            print('asset, top margin, width at eye line, width at bottom')
            for row in report:print(*row)
        page.screenshot(path=(Path(tempfile.gettempdir())/'refjojo12.png' if ref else root/'scripts/qa12.png'),full_page=True)
        br.close()

if '--refs' in sys.argv:
    preview(True)
    sys.exit()


I='#180f26'; K='#0c0a1b'; B='#32152a'; W='#fff6df'; F='none'
def no(n):
    return str(round(n,2)).removesuffix('.0')
def path(d,f=I,w=0,col=I,a=1):
    decor=(f' stroke="{col}" stroke-width="{no(w)}"' if w else '')+(f' opacity="{no(a)}"' if a!=1 else '')
    lines.append(f'<path fill="{f}"{decor} d="{d}"/>')
def line(d,c=I,w=2,a=1):
    path(d,F,w,c,a)
def oval(x,y,rx,ry,f,w=0,col=I,a=1):
    decor=(f' stroke="{col}" stroke-width="{no(w)}"' if w else '')+(f' opacity="{no(a)}"' if a!=1 else '')
    lines.append(f'<ellipse cx="{no(x)}" cy="{no(y)}" rx="{no(rx)}" ry="{no(ry)}" fill="{f}"{decor}/>')
def grad(cs,angle=0):
    stops=cs.split()
    gid=name+'_g'+str(len(defs))
    spec=['',' x2="0%" y2="100%"',' x2="84%" y2="92%"',' x1="100%" x2="16%" y2="85%"'][angle]
    defs.append(f'<linearGradient id="{gid}"{spec}>'+''.join(f'<stop offset="{no(100*i/(len(stops)-1))}%" stop-color="{v if v.startswith("#") else "#"+v}"/>' for i,v in enumerate(stops))+'</linearGradient>')
    return 'url(#'+gid+')'
@contextmanager
def at(x=0,y=0,s=1,r=0,sy=None,opacity=1):
    lines.append(f'<g transform="translate({no(x)} {no(y)}) rotate({no(r)}) scale({no(s)} {no(s if sy is None else sy)})"'+(f' opacity="{no(opacity)}"' if opacity!=1 else '')+'>')
    yield
    lines.append('</g>')
@contextmanager
def clip(d):
    cid=name+'_c'+str(len(defs))
    defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    lines.append(f'<g clip-path="url(#{cid})">')
    yield
    lines.append('</g>')
def hatch(x,y,dx,dy,n=6,space=4,c=B,a=.76):
    line(''.join(f'M{no(x+i*space)} {no(y-i*.6)}l{no(dx*(1-i/(2*n)))} {no(dy*(1-i/(2*n)))}' for i in range(n)),c,1.6,a)
def gem(x,y,size=20,color=None):
    with at(x,y,size/20):
        oval(0,0,20,20,gold,3)
        oval(0,0,14,14,color or ruby,2)
        oval(-4,-6,5,4,W)
        line('M-9 10Q5 16 11 5',W,1.3)
def gleam(x,y,s=1):
    with at(x,y,s,12):
        path('M-31 0Q-1 -2 0 -35Q1 -2 31 0Q2 2 0 35Q-2 2 -31 0',W)
def hoop(x,y,s):
    with at(x,y,s,-13):
        oval(0,0,19,32,F,14)
        oval(0,0,19,32,F,10,gold)
        line('M-18 6Q-17 20 -9 24',W,3)
        gem(0,-29,7)
def eye(x,y,s,rot,far=False):
    almond,openEye,narrow,lady=[
        'M-56 -5Q-22 -20 21 -9L49 -1Q21 19 -9 16Q-37 12 -56 -5Z',
        'M-51 -3Q-28 -27 5 -18Q34 -17 48 0Q33 18 3 18Q-27 18 -51 -3Z',
        'M-60 -7L-28 -14L19 -9L53 -1Q27 13 -13 11Q-39 9 -60 -7Z',
        'M-51 -6Q-39 -29 -12 -25Q32 -24 48 2Q10 31 -21 19Q-37 14 -51 -6Z']
    form=1 if name in ['stroheim','speedwagon','wamuu','dio_p1','tarkus','joseph_p2'] else 3 if female else 2 if name in ['bruford','kars','kars_ultimate','esidisi','tonpetty','santana'] else 0
    d=[almond,openEye,narrow,lady][form]
    sy=1.14 if name in ['erina','suzi_q'] else .74 if name=='lisalisa' else 1
    with at(x,y,s,rot,sy):
        path('M-62 -10Q-31 -35 30 -18L43 -2Q-11 -22 -62 -10Z',shadow,0,I,.49)
        if vampire:path('M-64 -8Q-36 -40 28 -19L54 0L4 -7Z',I)
        line('M-48 -19Q-31 -32 11 -21',shade,2,.58)
        path(d,sclera,3)
        with clip(d):
            cx=(0 if front else (-3 if far else 7))+gaze*(-1 if far else 1)
            ra=21 if female else 10 if vampire else 12 if name in ['stroheim','tarkus','wamuu','speedwagon'] else 15
            oval(cx,-2,ra,ra*1.15,iris,2)
            oval(cx,-4,ra*.52,ra*.78,K)
            path('M-70 -42H74V3Q-1 -13 -64 2Z',K,0,I,.29)
            oval(cx+ra*.45,-6,3.8,3.8,'#ffffff')
            oval(cx-6,4,1.7,1.7,W)
            if female:
                line(f'M{cx-11} 9q12 10 22 0',W,2.5)
        path(['M-68 -14L-50 -12Q-24 -23 24 -11L51 1Q2 -16 -37 -6L-52 -1Z','M-65 -16L-50 -11Q-10 -43 49 0Q-7 -32 -48 -1Z','M-72 -19L-55 -16L-27 -18L18 -12L55 0L-28 -8L-56 -4Z','M-75 -23L-56 -20Q-3 -63 49 4Q-2 -41 -45 -4L-36 10Z'][form])
        if female:
            path('M-52 -9L-81 -14L-66 -8L-77 -28L-52 -18L-57 -39L-41 -23L-42 -38L-29 -24Z')
            hatch(-43,9,-10,6,3,6,I)
        line('M-38 13Q-23 24 1 22L27 17',shade,1.7,.72)
        with at(2,-31 if not female else -43,1,browangle,1):
            brow='M-68 -5Q-32 -25 -5 -16L45 -2L56 12L-16 -1Z'
            if name in ['jonathan','joseph_p2','stroheim','speedwagon','tarkus','wamuu']:brow='M-68 0L-29 -26L29 -7L61 8L54 17L35 13L-28 -6Z'
            if female:brow='M-67 1Q-39 -17 -18 -13Q32 -8 49 6L52 11L-16 -3Q-40 -8 -67 1Z'
            if name in ['zeppeli','tonpetty','esidisi']:brow='M-75 -17Q-29 -2 -12 -13L46 2L55 15L14 11Q-46 14 -75 -17Z'
            path(brow,browcolor,2)
            if not female:line('M-33 -9L25 2L46 9',hair2,2.4,.75)
def ear():
    path('M-115 1Q-159 -41 -175 0Q-182 42 -137 79Q-104 103 -103 69Z',skin,4)
    path('M-164 15Q-149 -20 -131 12L-122 34L-128 46L-112 65L-139 60L-150 33L-137 22Z',shade)
    line('M-164 10Q-149 -24 -119 30M-133 14L-147 31L-137 44',B,3.5)
    path('M-171 -4Q-195 32 -149 70L-170 30Z',rim)
def lips():
    wide=name in ['bruford','dio_p1','stroheim','tarkus','wamuu','speedwagon','joseph_p2']
    smile=name in ['caesar','kars','kars_ultimate','suzi_q','bruford','dio_p1','stroheim']
    with at(0 if front else 51,117 if female else 125,.78 if female else 1.05 if wide else .97,-8 if smile else -3 if name=='jonathan' else 1,1):
        if wide:
            d='M-69 -25Q-19 -1 60 -16Q48 25 2 33L-22 27Z' if smile else 'M-61 -20L31 -10L44 1L29 36L-6 33L-37 10Z' if name=='joseph_p2' else 'M-65 -3L-51 -13L12 -10L54 -21L59 13L45 53L-27 42L-58 28Z' if name=='wamuu' else 'M-58 -4L-39 -18L32 -16L51 -5L45 27L-30 25L-58 14Z'
            path(d,'#43132c',4)
            with clip(d):
                if smile:
                    path('M-71 -22Q-14 1 65 -20L41 -1L25 1L20 16L14 3L-15 2L-23 17L-31 2L-40 0Z' if vampire else 'M-71 -22Q-14 1 65 -20L41 -1L22 4L-22 7L-42 1Z',W)
                    path('M-40 15Q-14 9 -3 17L24 14L48 28L6 42L-45 29Z','#e16a74')
                    if name=='bruford':path('M-40 25L-30 14L-25 21L-15 15L-8 24L1 15L9 21L17 11L22 17L39 2L49 34L-41 42Z',W)
                else:
                    path('M-49 -6L-26 -5L-22 -1L18 -4L37 -1L44 -19L-50 -25Z',W)
                    path('M-47 26Q-30 5 4 11L37 14L51 29Z','#d96075')
                    if name!='joseph_p2':path('M-45 31Q23 42 55 27L55 64L-49 54Z' if name=='wamuu' else 'M-54 14Q-10 19 38 16L49 34L-54 31Z',W)
            line('M-23 32Q-1 43 22 35',shade,2,.61)
            if smile:line('M-72 -9L-70 -27L-60 -33',B,2)
        else:
            lip='#aa325c' if female else '#7f3457' if name in ['kars','kars_ultimate','santana'] else '#994742'
            path('M-54 -2L-19 -10L-6 -13L6 -9L21 -13L45 0L26 13L-4 18L-26 10Z',lip)
            path('M-47 -1L-15 0L10 3L43 -1Q14 18 -26 9Z','#ef7391' if female else '#ce7563')
            path('M-57 -7Q-22 -4 -7 -5L6 -2L29 -5L48 -1L9 4L-18 1Z')
            if smile:line('M-53 -4L-62 -14M39 -1L51 -8',B,3)
            if name in ['suzi_q','caesar']:path('M-41 -4L6 -2L41 -3L14 6L-21 4Z',W)
            line('M-9 10L11 10L20 7',W,2.3)
            line('M-19 20Q1 25 18 20',shadow,2.6,.61)


def face():
    jaw=94 if female else 134 if name in ['wamuu','tarkus','esidisi','tonpetty'] else 120
    chin=19 if female else 53 if jaw>120 else 38
    if front:
        d=f'M-135 43L-149 -105Q-134 -211 9 -200Q152 -196 146 -87L135 38L{jaw} 111L{chin} 196L0 201L-{chin} 196L-{jaw} 111Z'
        with at(0,0,-1,0,1):ear()
    else:
        d=f'M-135 43L-140 -96Q-129 -220 15 -200Q120 -186 134 -91L135 -23L126 24L133 57L123 145L{62+chin} 194L{62-chin} 199L-{jaw-60} 139L-119 78Z'
    ear()
    path(d,skin,5)
    with clip(d):
        # Only the outer edge of the jaw and the nose catch a cast shadow.
        # No angular cheek panels or wash across the eyes.
        path('M-160 -48Q-116 93 -58 130L-7 168Q-96 142 -165 52Z',shadow,0,I,.33)
        if front:
            path('M-7 11Q-8 53 -23 70L-8 76L7 79L22 73Q6 78 0 66Z',shadow,0,I,.39)
            line('M-30 78Q-22 73 -13 80M-4 29L-8 63L-3 68M16 77Q25 74 31 77',shade,2.7)
            line('M5 39L9 63',hi,3.5)
            if name=='wamuu':
                line('M-112 33L-70 41L-36 36M34 36L77 42L109 32','#bd5348',6,.67)
            eye(-66,0,1,eyeAngle);eye(65,0,-1,-eyeAngle,True)
        else:
            path('M67 6Q66 52 45 73L71 83L87 79L105 72Q81 73 74 58Z',shadow,0,I,.48)
            line('M73 3L78 38L104 70L83 80L66 79M41 78Q49 74 59 80',shade,3)
            line('M74 43L86 61',hi,4.2)
            if not female:line('M30 -53L40 -34L48 -44',shadow,2.2)
            eye(-9,0,1.13,eyeAngle)
            eye(108,-5,-.64,-eyeAngle,True)
        if name in ['tonpetty','zeppeli','esidisi','speedwagon','tarkus']:
            line('M-50 -69Q-20 -60 11 -58M-58 24Q-21 39 8 27M24 78Q1 93 -9 124M94 84L105 111M-74 4L-98 8',shade,2.1,.77)
        if name=='speedwagon':
            path('M-105 -91L-84 -54L-87 -12L-59 27L-56 54L-26 87L-14 125L-42 89L-66 59L-64 32L-94 -6Z','#b65546',0,I,.7)
            line('M-96 -18L-65 28L-59 55L-23 99',hi,2.5)
        if name=='tonpetty':
            path('M-129 5L-95 32L-93 83L-53 100L-31 91L-10 128L27 157L70 162L117 135L93 207L54 238L-97 182Z',sil,3)
        if name=='bruford':line('M-133 1L-104 35L-93 47L-81 38L-63 64L-73 115M101 -65L82 -43L98 -34M98 70L73 97L88 142M-8 -100L15 -60L-22 -32',B,3)
        if name=='caesar':
            for a in [1,-1]:
                with at(a*94,44,a*.87,-19*a,.9):
                    path('M0 -7C-24 -29 -37 8 1 20Q33 -19 0 -7Z','#bf2d65',2)
                    line('M-16 -10L-11 -12',W,3)
        lips()
        line(d,rim,8,.75)
    if name=='zeppeli':
        path('M55 92Q12 81 -22 114Q-51 135 -82 105Q-64 143 -18 131L44 107L56 113L72 104Q141 117 153 82Q133 98 107 88L79 84Z',hair,4)
        line('M-47 126L8 104L38 103M77 96L118 99',hair2,3)
    if name=='lisalisa':
        for a in [-9,108]:
            with at(a,50,.96 if a<0 else .65,0,1):
                path('M-79 -8Q-16 -18 62 -7L54 30Q15 65 -53 36Z',grad('251835 534777 161529',2),4)
                path('M-33 -7L-68 11L-57 22L-2 -8L13 -8L-49 31L-32 37L27 -8Z',rim,0,I,.57)
        line('M47 46L58 41L71 43M-85 45L-138 24',gold,5)
    if name=='stroheim':
        path('M-132 -98L-62 -111L-83 -58L-32 -51L47 -39L44 -25L64 6L34 51L-47 39L-75 69L-51 99L-15 131L-7 168L-104 132L-140 57Z',sil,5)
        path('M-111 -61L-46 -32L-59 31L-76 57L-91 41L-101 79L-130 58Z','#3a3c5a')
        for x,y in [(-65,50),(-98,-67),(-110,22),(-29,133),(31,22)]:oval(x,y,5,5,sil,2)
        oval(-5,1,54,54,K,5);oval(-5,1,43,43,sil,4);oval(-5,1,35,35,'#052038',4);oval(-5,1,28,28,grad('12a2eb 1949bc 98fcff',1));oval(-5,1,13,13,'#ebffff')
        path('M-99 1L-5 -7L75 1L-6 9Z','#90fdff',0,I,.76)
        gleam(-6,1,.93)
    if name in ['erina','caesar','stroheim','lisalisa','suzi_q','dio_p1']:gem(-125,74,12,sil if name=='erina' else ruby)
    if name in ['esidisi','wamuu','santana','kars','kars_ultimate']:
        hoop(-135,111,1.36 if name in ['esidisi','wamuu'] else 1.02)
        if front:hoop(136,110,1.08)
    if name=='esidisi':path('M24 163Q48 174 63 171L43 189Z',I)

def pearls(x,y,s):
    with at(x,y,s):
        oval(0,0,11,11,sil,2)
        oval(-3,-3,4,4,W)
def jabot():
    for j in range(4):
        with at(11,275+39*j,1+j*.17):
            path('M-43 -16L18 -28L54 -6L67 31L41 27L38 45L6 37L-28 47L-53 30L-69 36Z',sil,3)
            line('M-39 18L-23 -4L-25 33M17 18L11 35M28 -10L41 21',shade,2.4)
def bubbles():
    for x,y,r in [(-237,77,54),(-211,-7,20),(-163,146,17),(232,227,49),(168,184,28),(223,152,11),(141,218,10)]:
        with at(x,y,r/40):
            oval(0,0,40,40,grad('ffc8fe b2edee e7fff2 74d7c1 a883ec',2),3.3,'#afebff',.28)
            line('M-38 1A38 38 0 0 1 16 -35','#fff5ff',3.5)
            line('M-17 34A39 39 0 0 0 38 0','#dcfff7',3.5)
            path('M-34 1Q-22 -36 0 -28L-5 -21Q-21 -25 -34 1Z',W)
            path('M-11 30Q23 26 29 -6Q34 26 -11 30Z','#aefaff')
            oval(17,15,4,4,W)
            oval(-16,-21,5,5,'#fff')
            if r>=45:gleam(26,-25,.58)
def details():
    if name=='caesar':bubbles()
    if name=='dio_p1':
        for side in [-1,1]:
            with at(side*217,204,side,12*side,1):
                path('M-88 -97L85 23L-66 0L12 80L-117 11Z',coat,4)
                path('M-69 -80L30 -4L-66 -24Z',coatlight)
                line('M-71 -87L54 14',gold,5)
                path('M-81 39Q-60 -18 26 -2L126 26L143 86L103 79L89 163L74 102L52 157L34 83L-8 137L-13 73L-70 116L-56 59Z',gold,4)
                path('M-69 37L27 11L95 33L30 25Z',W)
                for j in range(6):line(f'M{j*32-36} 55l-10 43',B,2)
                gem(-42,24,26)
        for j in range(24):
            u=j/23
            with at(179*(1-2*u),228+112*math.sin(u*math.pi),1,60*math.cos(math.pi*u)):
                oval(0,0,13,6,F,8)
                oval(0,0,13,6,F,5,gold)
    if name=='erina':
        path('M-121 162Q-65 285 19 286Q114 256 121 168L188 209Q192 281 95 351L19 422L-152 311L-185 199Z',coatlight,4)
        path('M-159 205L-74 337L-19 370L-98 242L-16 282L26 360L57 284L94 247L75 314L139 213L145 271L13 423L-122 316Z',coat)
        for side in [-1,1]:
            with at(0,0,side,0,1):
                for i in range(14):
                    with at(117*math.cos(i*.119),191+103*math.sin(i*.119),.75,11*i):
                        path('M0 -5Q27 -23 26 5Q26 33 -5 18Z',sil,2)
                        line('M-4 -8L16 8',W,3)
                for i in range(16):
                    pearls(103*math.cos(i*.1),185+62*math.sin(i*.1),.82)
        gem(0,279,27,teal)
        flower(-144,257,1.16,sil);flower(-108,291,.73,teal)
        gleam(-174,243,.5)
    if name=='suzi_q':
        for side in [-1,1]:
            with at(0,0,side,0,1):
                path('M161 153Q206 165 243 204L121 430L44 444Z',sil,3)
                for i in range(9):
                    with at(219-i*11,191+27*i,1,30):
                        path('M0 -18Q43 -16 50 11Q63 48 4 23Z',sil,3)
                        line('M8 11L25 4M11 15L34 15',rim,3)
                path('M-9 249Q75 204 122 230L109 309L53 289L102 421L37 390L0 291Z',sil,4)
                path('M10 253L77 228L103 244L37 251L56 277Z',W)
        gem(0,260,26,ruby)
    if name=='zeppeli':
        jabot();gem(21,272,25,ruby)
        for side in [-1,1]:
            with at(side*125,303,side,-15*side,1):
                path('M-25 -36L49 -16L22 119L-24 98Z',steel,4)
                for j in range(4):
                    for k in range(2):
                        if (j+k)%2==0:path(f'M{k*31-23} {j*31-31}l29 7 -4 30 -28 -5Z',W)
    if name=='tonpetty':
        for i in range(15):
            with at(185*math.cos(i*.224),167+162*math.sin(i*.224)):
                oval(0,0,20,20,belt,3);oval(-5,-7,5,4,'#ffc16a')
        gem(1,348,29,teal)
    if name=='speedwagon':
        path('M-61 303L-2 331L47 312L29 438L-41 437Z',gold,4)
        gem(-5,358,15)
        with at(-190,254,1,23):
            path('M-62 48L48 32L28 96L-58 113Z',coat,3)
            path('M-53 44L-41 -19L-21 0L3 -36L24 -3L31 35Z',sil,3)
            line('M-57 50L45 36',gold,5)
    if name=='lisalisa':
        path('M-107 279L-21 333L111 269L163 355L80 432L6 355L-179 391L-85 340Z',ruby,5)
        path('M-93 291L-61 344L-138 379L-2 349L41 384L107 300L23 333L-30 337Z','#ff5a61')
        path('M-7 284L41 337L-7 394L-51 339Z',gold,5)
        path('M-7 295L29 337L-7 381L-40 337Z',ruby,3)
        path('M-9 304L0 332L-10 373L-32 338Z','#ff8671')
        gleam(14,321)
    if name=='bruford':
        with at(-234,229,.87,1):
            path('M-27 168L-37 -270L-5 -390L28 -263L29 162Z',sil,4)
            path('M-5 -377L8 109L22 88L23 -257Z','#5f5b9a')
            line('M-21 -268L-12 101',W,6)
            path('M-80 103L-10 119L122 82L72 132L14 145L-119 153Z',gold,5)
            gem(0,124,29)
    if name=='esidisi':
        for j in range(3):
            with at(194,278,1,15-j*47):
                path('M-113 101C-25 162 -93 -78 32 -17Q145 14 73 -91Q144 9 76 6C-121 -54 36 188 -113 101Z',ruby,3)
                line('M-21 12Q-20 -22 64 -4',rim,2.2)
    if name=='kars_ultimate':
        for side in [-1,1]:
            with at(0,0,side,0,1):
                for j in range(4):
                    with at(122+j*47,304+j*14,1,45-j*8):
                        path('M-10 63Q26 -4 24 -125L55 -79L63 -119Q136 -46 95 37L101 9L31 103Z',steel,4)
                        path('M16 70L45 -59L64 -12L83 -53L81 -6L43 59Z',hair2)
                        line('M6 75L62 -65',rim,3.4)
def torso():
    body='M-102 66L-104 126L-152 165L-253 193Q-345 192 -399 307L-425 468H417L391 305Q378 256 276 239L139 208L103 169L96 97Z'
    path(body,skin,6)
    with clip(body):
        path('M-145 35L-51 187L-45 224L20 269L67 233L125 132L102 104L32 160L-16 144L-68 62Z',shadow,0,I,.47)
        path('M-135 150L-74 201L-54 259L-118 204L-246 225L-199 196Z',shadow)
        path('M-127 175L-83 209L-8 298L-19 253Z',hi)
        path('M106 175L56 285L127 241L241 242L167 216L134 198Z',shadow)
        path('M-358 246L-251 203L-158 225L-203 276L-146 231L-38 274L-90 263L-156 254L-228 287L-270 279Z',hi)
        path('M-223 463L-208 345L-257 291L-197 321L-162 295L13 312L38 328L51 310L171 285L186 332L237 290L211 334L244 475Z',shadow)
        path('M-185 341L-123 326L8 342L35 412L34 349L50 328L164 316L191 358L204 415L-200 459Z',skin)
        path('M-127 335L-33 344L-74 358L-166 357Z',hi)
        line('M-86 165L-64 215L-7 282L22 295M130 216L61 281L138 249M-231 259L-190 263L-48 293M-299 294L-233 354L-220 393M-13 334L21 344L26 390',shade,3)
        hatch(-128,178,30,26,8);hatch(-236,323,18,30,6);hatch(11,269,4,22)
        line(body,rim,11)
    if name in ['wamuu','esidisi','kars','kars_ultimate','santana']:
        if name=='santana':
            path('M-358 280L-315 203L-251 195L244 426L115 443Z',belt,5)
            line('M-272 219L172 424',gold,4)
            gem(-135,285,26)
        if name=='wamuu':
            for i in range(14):
                u=(i-6.5)/6.5
                with at(161*u+14,284-u*u*86,1,-47*u):
                    path('M-22 -9L21 -17L24 42L-2 54L-22 44Z',gold,3)
                    line('M-15 -6L-9 38L0 45',W,3)
            gem(6,325,31,teal)
        if name=='esidisi':
            for i in range(20):
                with at(-305+14*i,206-(i%3)*9,1,i*13):
                    path('M-27 57Q-50 30 -24 -4Q-5 -21 18 -9L31 21L2 16Z',sil,2.5)
        if name=='kars':
            path('M-391 431L-335 362L379 231L226 284L-251 420Z',sil,5)
            path('M-356 423L146 292L268 272L-305 428Z',rim)
            line('M-285 357L334 246',W,4)
            gleam(198,268,1.4)
        return
    jacket='M-125 146L-192 167L-282 187Q-365 201 -422 321L-427 451H398L372 295Q331 248 283 234L164 193L115 151L91 207L15 329L-94 232Z'
    path(jacket,coat,5)
    with clip(jacket):
        path('M-387 281L-281 201L-209 206L-171 251L-256 238L-268 283L-218 363L-211 456L-290 407L-355 422L-295 366L-320 282Z',coatlight)
        path('M-261 421L-328 319L-283 354L-277 294L-244 378L-217 331L-187 409L-173 301L-246 218L-94 246L11 418Z',I,0,I,.64)
        path('M173 245L247 244L336 291L331 328L248 284L183 321L107 424L136 331Z',coatlight)
        path('M236 407L302 316L284 364L351 331L270 434Z',I,0,I,.75)
        line('M-328 234L-284 219L-240 222L-275 259L-253 312M-309 332L-274 393M253 263L309 298L333 341',I,4)
        hatch(-270,248,14,31,8,5);hatch(238,306,-17,37,8)
        line(jacket,rim,12)
    if name in ['bruford','tarkus','stroheim','jonathan']:
        for side in ([-1,1] if name!='jonathan' else [-1]):
            with at(side*259,221 if side<0 else 272,-side,-16 if side<0 else 20,1):
                armor=gold if name=='jonathan' else sil if name=='stroheim' else steel
                path('M-148 72Q-142 -67 -13 -90Q96 -90 155 58L126 102L91 95Q-26 130 -148 72Z',armor,6)
                path('M-139 53Q-52 109 129 59L95 36L40 29L64 -14L-5 -64L28 -9Z',I,0,I,.5)
                line('M-131 42Q-128 -46 -38 -69M-137 67Q-18 126 133 72',rim,6)
                for x in [-116,-61,0,64,112]:oval(x,69-(x/22)**2,7,7,gold,2)
                gem(19,-5,35,teal if name!='tarkus' else ruby)
        if name=='tarkus':
            for i in range(10):
                with at(-282+58*i,236+16*i,1,16,1 if i%2 else .56):
                    oval(0,0,39,24,F,22);oval(0,0,39,24,F,14,sil)
    if name in ['dio_p1','speedwagon','zeppeli','caesar','erina','suzi_q','lisalisa','tonpetty']:
        cloth=coatlight if name=='tonpetty' else sil
        path('M-125 159L31 279L126 181L73 459L-8 457Z',cloth,4)
        for side in [-1,1]:
            with at(0,0,-side,0,1):
                path('M-113 111L-217 183L-118 216L-168 252L-6 443L-35 292Z',coat,5)
                path('M-112 122L-189 177L-107 205L-81 249L-113 222L-143 251L-18 403L-53 288Z',coatlight)
                line('M-117 132L-204 184L-116 215L-157 254L-28 394',gold if name in ['dio_p1','tonpetty'] else rim,4)
                hatch(-104,237,7,22,6)
        if name in ['dio_p1','speedwagon','zeppeli','suzi_q']:
            textile=coat if name=='suzi_q' else ruby
            path('M-8 274L-34 407L23 436L77 423L42 272Z',textile,4)
            path('M-75 220L-119 290L-99 330L12 279L120 313L134 271L109 223L19 249Z',textile,4)
            path('M-91 269L9 257L-76 306L-46 278ZM52 273L111 244L79 274L107 295Z',I,0,I,.55)
            gem(22,269,28,teal if name!='dio_p1' else ruby)
        if name in ['erina','lisalisa','caesar']:
            path('M-95 175L16 228L119 179L105 250L-3 278L-97 239Z',belt if name!='erina' else sil,4)
            gem(14,249,28,teal if name=='erina' else ruby)
            if name=='lisalisa':
                path('M14 272L52 327L11 390L-31 326Z',ruby,6,'#eca843')
                path('M12 282L2 328L10 373L-24 325Z','#ffbcaa')
                gleam(36,316)
    if name in ['jonathan','joseph_p2','lisalisa','bruford','tarkus','stroheim']:
        scarf=grad('40112a 96273e e74753 5d1a45',2) if name=='lisalisa' else grad('24113d 7b2f86 bb62ea 562558',2) if name=='jonathan' else coat
        path('M-139 108L-101 169L2 207L121 162L144 159L152 247L101 315L-35 331L-139 263L-177 212Z',scarf,5)
        path('M-149 139L-106 185L3 211L-54 218L-86 214L24 258L129 216L11 282L-135 232L-59 278L50 306L102 272L60 323L-13 325L-141 253L-171 207Z',I,0,I,.67)
        line('M-138 116L-162 187L-125 209L-41 230M94 240L143 205M-57 279L-7 289',rim,4)
        if name=='joseph_p2':
            for i in range(9):
                with at(-132+i*32,238+51*math.sin(i*.4),1,23-i*7):
                    path('M-17 -27L12 -24L20 18L-9 27Z',gold if i%2 else '#149881',3)
                    path('M-12 -22L14 15L-7 21Z',I)
        if name=='stroheim':
            for x in [-79,-42,-5,32,69]:path(f'M{x} 233l24 4 4 59 -24 4Z',sil,3)
        if name=='jonathan':
            path('M-129 282L-63 301L68 443L-18 466Z',belt,4)
            gem(-52,341,19)
            with at(223,269,1,5):
                path('M-31 -365L1 -515L32 -365L26 94L-32 94Z',sil,5)
                path('M1 -496L8 45L27 28L32 -371Z','#7cdce7')
                path('M-6 -425L-12 75L-28 61L-26 -365Z',W)
                path('M-128 106L-106 56L-24 81L81 56L123 99L16 119Z',gold,6)
                gem(0,83,33,teal)
                gleam(-20,-310,1.6)


def plume(x,y,w,h,r,color=None):
    with at(x,y,w/65,r,h/202):
        path('M-17 0Q-54 -61 -27 -120L9 -204Q8 -135 33 -99Q47 -59 -17 0Z',color or hair,3.9)
        path('M-16 -7Q5 -48 -15 -106L-1 -146Q-10 -112 12 -94Q31 -63 -16 -7Z',hair2)
        path('M-35 -53L-5 -144L-6 -104Z',rim)
        line('M-12 -19Q26 -92 7 -121',I,2.1)
def curl(x,y,w,h,angle=0):
    with at(x,y,w/83,angle,h/158):
        path('M-59 6C-83 73 4 72 -37 151Q7 128 17 84L3 32L25 -11Z',hair,4)
        path('M-41 26L-19 59L-7 88L-19 125L4 95L4 66L-18 23Z',hair2)
        path('M-50 25L-20 56L-34 27Z',rim)
        line('M-39 134Q-12 91 -40 60',rim,2.5)
def wing(side):
    with at(side*95,250,side,-10*side,1.008):
        for i in range(11):
            with at(6,8,.94,1+i*6,1.15-.044*i):
                path('M-12 40Q64 -21 138 -293L153 -430L162 -375L172 -417Q198 -238 125 -102L96 -53L94 -61L30 41Z',steel,5)
                path('M21 -5L144 -343L149 -252L167 -312L129 -155Z','#5c80b8')
                line('M-4 41Q113 -126 160 -384',rim,3.8)
def back():
    if name=='kars_ultimate':
        wing(-1);wing(1)
    if name in ['dio_p1','speedwagon','bruford','erina','lisalisa','suzi_q','kars','kars_ultimate','santana','wamuu']:
        glow=name in ['bruford','kars','kars_ultimate','santana']
        for side in ([-1,1] if glow or front or name in ['erina','lisalisa'] else [-1]):
            with at(-side*10,0,-side,0,1):
                path('M-136 -139C-226 -30 -100 35 -230 122Q-205 128 -156 96Q-235 193 -281 312Q-248 304 -197 257L-245 419L-71 316L-9 141L-18 -138Z',hair,5)
                for i in range(5):
                    with at(-96-i*9,70-i*8,.8,23+i*7 if glow else 14+i*4,1.5-i*.16):
                        path('M-31 0C-121 167 85 67 -42 226Q-39 211 -9 180Q63 115 4 61L-3 -26Z',hair,4)
                        path('M-25 16Q-31 56 4 99Q28 138 -9 151L-3 129Q-28 94 -32 76Z',hair2)
                        line('M-46 45Q-46 93 -21 110',rim,3)
    if name in ['joseph_p2','caesar','wamuu']:
        for i in (1,-1):
            with at(-125,-64,1,32*i):
                path('M23 0Q-89 57 -198 8L-148 33L-229 43Q-38 102 29 36Z',ruby if name!='wamuu' else gold,4)
    if name in ['tarkus','speedwagon','jonathan','dio_p1','joseph_p2','bruford','caesar','santana','kars_ultimate']:
        for i in range(4):
            plume(-120,-68+i*30,76,122-i*12,-130-i*8)
def topHat():
    tall=name=='zeppeli'
    felt=sil if tall else steel
    with at(0,-103,1,-6 if tall else 7):
        path('M-246 17Q-111 -47 172 -13L253 21Q254 60 117 56L-112 59L-233 32Z',K,4)
        path('M-151 23L-177 -136Q-144 -174 0 -176Q165 -178 166 -149L144 18Q57 45 -151 23Z' if tall else 'M-161 19Q-176 -146 -20 -158Q119 -172 145 -24L149 24Z',felt,6)
        if tall:path('M-151 13L-172 -131L-126 -142L-100 -45L-69 -142L-55 -56L-41 -18Z',I,0,I,.22)
        if tall:
            oval(-6,-147,169,27,I,4)
            oval(-8,-149,155,16,'#574464')
        path('M-161 -71Q12 -37 148 -73L146 11L-155 22Z',I if tall else gold,4)
        if tall:
            for i in range(10):
                y=-64+17*math.sin(i*math.pi/9)
                for j in (0,1):
                    with at(-156+i*30,y+29*j,1,2-i):
                        if (i+j)%2==0:path('M0 0H30V29H0Z',W)
        else:
            gem(-92,-24,24,ruby)
            line('M-128 -92Q-69 -118 54 -128',rim,4)
        path('M-245 19Q-105 3 -32 6L138 -4L255 16Q214 51 94 48L-130 44Z',felt,5)
        line('M-238 20Q-157 9 -44 12L122 -1L237 16',rim,4)
        path('M-154 31Q36 21 184 16L109 43L-91 39Z',K,0,I,.65)
        gleam(193,10)
def turban():
    warm=name=='wamuu'
    textile=grad('401835 803251 c7596b 411837',2) if warm else sil if name=='kars' else steel
    path('M-157 -24L-170 -140Q-170 -242 -53 -259Q76 -286 133 -211L168 -152L147 -51L136 -29L22 -48L-101 -16Z',textile,6)
    with clip('M-157 -24L-170 -140Q-170 -242 -53 -259Q76 -286 133 -211L168 -152L147 -51L136 -29L22 -48L-101 -16Z'):
        for j in range(6):
            with at(-151,-100-j*34,1,(-1)**j*18):
                path('M-24 28Q121 22 313 -75L366 -22L222 9L-4 73Z',textile,4)
                path('M-22 46Q108 36 228 -28L162 12L-7 60Z',I,0,I,.59)
                line('M-15 36L136 -3L177 -25',rim,3)
    if name=='esidisi':
        for i in range(14):
            with at(146*math.cos((i+1)*.208),-63-161*math.sin(i*.218),.73,i*17):
                path('M-42 -6Q-28 -61 12 -39Q64 -17 30 32Q-18 47 -42 -6Z',sil,4)
                line('M-18 -28Q26 -34 18 0L-6 15L-9 -2',shade,4)
    else:
        path('M-147 -86L-77 -101L26 -81L144 -109L137 -69L15 -47L-126 -60Z',gold,4)
        gem(20,-75,30,teal if warm else ruby)
    if warm:
        for side in (-1,1):
            with at(side*108,-72,side,4*side,1):
                path('M-21 17Q90 -5 142 -184L169 -208Q187 -76 95 1L142 -8L56 50L-9 44Z',gold,5)
                path('M0 21L85 -32L119 -68L83 -15L25 24Z','#743639')
                line('M141 -164Q115 -38 28 2',W,3)
        path('M-10 -78L-9 -136L17 -266L38 -93L20 -66Z',sil,5)
        line('M17 -207L9 -87',I,3)
def hairdo():
    if name=='tonpetty':
        path('M-131 -29C-146 -159 -92 -249 28 -235Q133 -222 134 -91L131 -56Q24 -34 -131 -29Z',skin)
        line('M-135 -59C-145 -188 -66 -246 28 -235Q129 -222 134 -91',I,4)
        line('M-120 -101Q-95 -224 25 -226',rim,6)
        line('M-68 -120Q-7 -103 73 -119M-38 -100Q15 -89 61 -101',shade,2.7,.84)
        path('M-143 15Q-173 -104 -115 -169L-110 -85L-86 -23L-98 34L-107 12Z',sil,4)
        return
    base='M-140 3Q-195 -131 -117 -185Q-49 -249 40 -205Q160 -193 145 -64L138 -7L99 -76L41 -61L-17 -96L-85 -58L-106 27Z'
    path(base,hair,5)
    if name in ['zeppeli','speedwagon']:
        curl(-71,-129,90,129,9)
        curl(92,-130,58,104,-28)
        topHat()
    elif name in ['wamuu','kars','esidisi']:turban()
    elif name=='stroheim':
        path('M-134 -57L-183 -246Q-116 -281 58 -266L163 -254L135 -94L61 -67L-31 -69Z',hair,5)
        for i in range(13):
            with at(-129+i*21,-72+min(i,12-i)*2,1,2*i-13):
                path('M-3 -8L-13 -172L-8 -187L7 -185L14 -150L9 -41Z',hair2,2)
                line('M-7 -163L4 -34',W,3)
        path('M-143 -70L-174 -195L-121 -75L83 -89L139 -132L131 -78L65 -63Z',hair,3)
    elif name in ['lisalisa','erina','suzi_q']:
        for i in [-1,1]:
            with at(0,-12,i,0,1):
                path('M-5 -184C83 -323 232 -144 125 -5L88 -63L13 -109Z',hair,4)
                for j in range(3):
                    line(f'M{12+j*18} -155Q{92+j*25} -234 {128+j*13} -85',hair2,8-j*2)
                    line(f'M{17+j*19} -160Q{104+j*25} -230 {125+j*13} -82',rim,2.7)
        if name=='lisalisa':
            path('M-117 34C-114 -81 -2 -39 44 -160L37 -206Q-176 -180 -117 34Z',hair,4)
            path('M-106 -34Q-53 -97 31 -158L14 -112L-32 -71Z',hair2)
            curl(-94,-78,67,282,13)
        elif name=='erina':
            for x,z,r in [(-97,161,-7),(-50,133,21),(27,125,28),(93,95,-20)]:
                curl(x,-165,80,z,r)
            path('M-160 -109Q-129 -270 44 -230L88 -192Q-38 -253 -153 -66Z',teal,4)
            flower(-140,-99,1,teal)
        else:
            for i in range(6):curl(-92+i*42,-141,52,85+(i%3)*8,-9-i*2)
            path('M-165 -49Q-227 -222 -78 -253Q80 -298 169 -163L147 -74L86 -159L-102 -141Z',steel,5)
            path('M-188 -95L-106 -169L100 -183L147 -107L118 -81L79 -132L-122 -123L-160 -62Z',sil,4)
            line('M-168 -149Q-109 -265 48 -242',rim,6)
            flower(-142,-92,1.38,ruby)
    else:
        specs={
        'jonathan':(-78,154,77,14,[81,125,170,137,179,158,128,155,113,68]),
        'dio_p1':(-84,170,95,12,[96,102,144,110,137,140,123,110,163,130,103,83]),
        'joseph_p2':(-98,146,105,18,[116,170,158,194,172,130,172,170,146,171,144,110]),
        'caesar':(-69,170,91,23,[105,98,147,144,133,146,109,158,140,120,151,120,82]),
        'santana':(-60,160,101,-10,[90,158,143,183,132,164,131,160,94,125]),
        'tarkus':(-109,184,80,-5,[57,142,112,134,159,192,162,143,175,186,121,90]),
        'kars_ultimate':(-80,173,115,23,[83,124,129,169,123,128,113,157,96,67]),
        'bruford':(-110,168,93,31,[85,118,102,158,174,159,190,146,121,115,176,81])}
        start,span,width,lean,heights=specs[name]
        for i,h in enumerate(heights):
            a=start+i*span/(len(heights)-1)
            rad=math.radians(a)
            plume(123*math.sin(rad),-53-53*math.cos(rad),width,h,a+lean)
        if name in ['joseph_p2','caesar']:
            path('M-146 -100Q-24 -149 135 -122L141 -62Q12 -87 -134 -40Z',gold,4)
            for i in range(8):
                with at(-126+i*34,-81-22*math.sin(i*.32),1,-13+3*i):
                    path('M-18 -24L16 -26L12 30Z','#bd2851',2)
                    path('M-6 -19L11 -22L9 6Z',I)
            if name=='caesar':
                for i in range(3):
                    with at(-131,-71,1,-83+i*19):
                        path('M-11 13Q-40 -40 -37 -96L-18 -78L-19 -133L14 -167L27 -79L14 -57L34 -73L22 -15Z',sil,4)
                        line('M-1 0L8 -118',hair2,4)
        if name=='tarkus':
            path('M-146 -82L-24 -120L109 -101L151 -62L135 -29L46 -39L14 -14L-42 -25L-133 -22Z',steel,4)
            for i in range(6):oval(-109+i*46,-58,8,10,gold,2)
        elif name=='dio_p1':
            for i in [-2,-1,0,1,2]:curl(56*i+24,-165,86,148-(i%2)*30,-28+i*7)
        elif name=='bruford':
            for i in [-2,-1,0,1]:curl(52*i+23,-155,81,157+i*10,27)
        elif name=='kars_ultimate':
            for i in [0,1,2]:curl(63*i+8,-171,115,132+i*20,-26)
            gem(0,-58,20,ruby)
        elif name=='santana':
            for i in [-1,1]:curl(i*70+17,-121,95,112,-28*i)
            gem(0,-50,15,teal)
        elif name=='jonathan':
            for x,w,h,r in [(-112,70,118,-9),(-36,95,130,9),(44,90,162,-3),(93,77,114,-39)]:
                curl(x,-179,w,h,r)
        else:
            curl(-8,-116,84,106,-13)
            curl(102,-117,67,78,13)
def flower(x,y,s,f):
    with at(x,y,s):
        for i in range(7):
            with at(0,0,1,i*51.4):
                path('M0 4Q-44 -16 -14 -40Q8 -52 27 -29Q6 -25 0 4Z',f,3)
                line('M-22 -26Q-19 -39 -3 -39',W,2)
        gem(0,0,17,f)


# Hair / coat / complexion, reflected rim and irises. Followed by layout and acting.
styles={
 'jonathan':('blue','blue',0,'95eeff','1788d7',False,-5,-9,3,9,1,286,1.06),
 'zeppeli':('black','pearl',1,'f8ce95','4499c6',True,3,-5,-7,2,-1,283,.96),
 'dio_p1':('gold','wine',3,'ffe2a1','f31160',True,7,-7,0,15,-1,303,1.06),
 'speedwagon':('amber','blue',0,'ffb269','338cbe',False,-8,-1,-4,-8,1,283,1.01),
 'erina':('blond','azure',2,'fff6cb','1e92c9',False,7,2,-9,-9,1,270,.98),
 'bruford':('violet','steel',4,'cc9bff','fc9914',True,12,1,-1,11,-1,313,1.04),
 'tarkus':('rust','steel',5,'ff9261','ec6421',False,3,-7,4,14,-1,314,1.12),
 'tonpetty':('silver','saffron',5,'ffe2a9','b6d8e3',True,-9,0,2,7,-1,316,1.04),
 'joseph_p2':('brown','green',0,'fcecae','51c197',False,-9,-6,7,16,-1,327,1.04),
 'caesar':('blond','pearl',2,'ffffaa','5eb1cf',True,8,-3,-8,7,1,290,1.02),
 'lisalisa':('blue','midnight',2,'a5e4ff','62d1c7',False,4,-6,-7,-6,-1,321,1.06),
 'stroheim':('gold','steel',1,'9af4ff','78cdff',False,7,-5,3,3,1,281,1.03),
 'suzi_q':('blond','plum',2,'fff6ad','4497cb',True,-8,2,5,-7,-1,301,.99),
 'wamuu':('amber','saffron',5,'ffcf69','69d9a7',True,2,-6,1,15,1,307,1.12),
 'esidisi':('silver','wine',6,'afa9ff','9eedff',False,-9,-8,2,11,-1,309,1.09),
 'kars':('violet','wine',4,'ffc0f0','ed2462',False,-6,-8,-6,3,1,290,1.07),
 'kars_ultimate':('orchid','wine',4,'bdf4ff','fc184b',True,7,0,-2,3,-1,297,1.04),
 'santana':('vermilion','wine',3,'f9a2be','fcac50',True,-7,-5,6,5,1,306,1.01)
}
hairs={
 'blue':'090d29 202455 4667a7 92cbef',
 'black':'0b0c20 272035 595069 97878a',
 'gold':'5f2832 b75c23 f2b734 fff2ac',
 'amber':'5b2030 b5542c e49341 fff25e',
 'blond':'823934 d59848 ffd96a fffadb',
 'violet':'0b0a22 2b1743 6d4296 b47dd8',
 'orchid':'100a33 4d1f7a 954ab4 e58ac6',
 'rust':'160818 511331 962d36 ff7656',
 'silver':'302339 75667a b7bfd3 fbf6e7',
 'brown':'170d23 4c1f29 a84e35 e9ad5c',
 'vermilion':'2e0c2e 741f52 c63843 ff7d58'
}
clothes={
 'blue':'0d102a 222c59 53679c 96c0ea',
 'pearl':'43364e 877c90 f3e4cc fffef2',
 'wine':'270c24 6a1235 bd2542 f75562',
 'steel':'0f0d20 34344c 5f6488 b7cde1',
 'azure':'161e39 265593 579ee0 ace9ff',
 'saffron':'4d1332 973229 e57438 f6bd48',
 'green':'061528 0b4944 158778 62c296',
 'midnight':'0d0a22 262032 481e57 855a86',
 'plum':'110f32 3c2156 69558a a4a4d8'
}
skins=['532337 a45650 e0926c f9b684 ffdda2','61303b 894946 c1815e e7aa7d ffe2af','92464f c36b60 f2a583 ffd3a1 ffecc5','4d233d 8d454c b96953 f2a580 ffe79d','311d39 77425a ac6a77 d19385 ffcf9d','3c1a31 78343c a75943 cf7d54 f4ac78','21132b 47223b 693333 975149 cb805f']
def colors(p):return ['#'+v for v in p.split()]
def build():
    global lines,defs,skin,hi,shade,shadow,fur,hair,hair2,hair3,browcolor,coat,coatlight,rim,iris,gold,sil,steel,sclera,ruby,belt,teal
    global female,vampire,front,browangle,gaze,eyeAngle
    lines=[];defs=[]
    ha,material,sk,R,pupil,flip,angle,eyeAngle,gaze,browangle,lean,x,s=styles[name]
    first,second,mid,high=colors(hairs[ha])
    hair=grad(f'{high} {mid} {second} {first}',1)
    hair2=mid;hair3=high;browcolor=second if ha in ['blond','gold','amber','silver'] else first
    c0,c1,c2,c3=colors(clothes[material])
    coat=grad(f'{c0} {c1} {c2} {c1} {c0}',2)
    coatlight=grad(f'{c1} {c2} {c3} {c2} {c1}',3)
    shade,shadow,_,_,hi=colors(skins[sk]);rim='#'+R
    skin=grad(['d28460 f4ae7d fcc694 ffdda4','bf805d e1a174 f6c088 fbd6a2','e39a78 ffc69c ffdaad ffebc6','c77a63 efab76 f9ca90 ffe0a4','bc7c77 e3a180 f6bc95 ffd3a9','a85540 d5865c e99e69 f9ba7e','7c3b2c 944735 b55e3c d78656'][sk])
    female=name in ['erina','suzi_q','lisalisa']
    front=name in ['dio_p1','bruford','wamuu','suzi_q','santana','kars_ultimate','caesar']
    vampire=name in ['dio_p1','bruford']
    gold=grad('6e312e e7a236 fffbb6 df993a 96532b f9df77',2)
    sil=grad('514963 c2c0cf fffbe8 999cb4 f2e9d8',2)
    steel=grad('141430 3c3f5d 6474a0 343049 181527',2)
    iris=grad('100e2a '+pupil+' a5fff0',1)
    sclera=grad('67546e f3d9cc fffbf5',1)
    ruby=grad('720f3f f63450 9d1741 380c31',2)
    belt=grad('391628 60303b af5b35 582031',3)
    teal=grad('082244 41c9c1 044476 152042',3)
    with at(x,306,-1 if flip else 1,0,1):
        with at(0,0,s,angle,1):back()
        with at(0,0,.893 if female else 1,-lean*3,1.1):torso()
        details()
        with at(0,0,s,angle,1):
            face()
            with at(0,0,1,0,{'tonpetty':1.14,'erina':1.1,'suzi_q':1.05,'caesar':1.077,'dio_p1':1.14,'speedwagon':1.07,'lisalisa':1.12,'jonathan':.98}.get(name,1)):hairdo()
    data='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720" stroke-linecap="round" stroke-linejoin="round">\n<defs>\n'+'\n'.join(defs)+'\n</defs>\n'+'\n'.join(lines)+'\n</svg>\n'
    svg=ElementTree.fromstring(data)
    ids=[node.attrib['id'] for node in svg.iter() if 'id' in node.attrib]
    assert len(ids)==len(set(ids)) and all(v.startswith(name+'_') for v in ids)
    for node in svg.iter():
        for val in node.attrib.values():
            if val.startswith('url(#'): assert val[5:-1] in ids
        assert node.tag.split('}')[-1] in ('svg','defs','linearGradient','stop','clipPath','g','path','ellipse')
    target=assets/(name+'.svg')
    assert target.is_file()
    target.write_text(data,encoding='utf-8')
for name in cast:build()
if '--qa' in sys.argv:preview()
