module.exports=function guard(c,id){
 const {P,G,E,L,R,at}=KPrism(c)
 const ink='#130f29',white='#fff6de',pink='#ff388b',teal='#45fadd'
 const p=(d,f,n=6)=>P(d,f,n,ink),l=(d,f=ink,w=5)=>P(d,null,w,f)
 const char=(x,y,f,s=1,r=0,sy=s)=>at(x,y,s,r,f,sy)
 const metal=(x,y,w,...v)=>G(x,y,x+w,y+w*.12,...v)
 const gold=(x,w)=>metal(x,0,w,'#7f432a','#ffca51','#fff3b8','#e9961d','#744130','#ffdd6c')
 const tones={
  killer_queen:['#884766','#f2b2cc','#fff0e8','#894b81'],
  harvest:['#a46422','#fbd848','#fff9aa','#a6672a'],
  bad_company:['#254432','#729655','#c8d882','#213d2f'],
 }[id]
 const [shade,base,hi,lo]=tones
 const plate=(x,w)=>metal(x,0,w,shade,base,hi,base,lo)
 const armor=plate(38,494),face=plate(135,359)
 const rivet=(x,y,r=18,f=gold(-16,32))=>char(x,y,()=>{E(0,0,r,r,f,4);E(-3,-r*.34,r*.52,r*.24,white);l('M-5 7L5 -1',ink,3)})
 function gem(x,y,s,col=teal){
  char(x,y,()=>{p('M-40 -13L-17 -34H21L42 -9L0 36Z',col,4);p('M-40 -13L-12 -9L0 36L-21 8ZM9 -7L42 -9L0 36Z',ink+'77',0);l('M-24 -20L-15 -28H5',white,6)},s)
 }
 function eye(x,y,ang,s=1,col=pink){
  char(x,y,()=>{
    p('M-63 -31L-25 -36L51 5L22 25L-36 13Z',ink,3)
    p('M-41 -21L33 6L-8 16Z',white,1);E(-4,1,13,13,col,3);E(0,0,5,10,ink);E(4,-5,4,4,white)
    l('M-46 -9L-31 20L2 24',hi,3)
  },s,ang,Math.abs(s))
 }
 // Armoured bust, neck joints and shoulder hinges.
 p('M-39 757L-5 568L104 464L200 414L406 400L537 472L658 563V760Z',armor,9)
 p('M181 335L400 313L406 454L325 544L182 450Z',plate(149,311))
 for(let j=0;j<4;j++)l('M207 '+(367+25*j)+'l127 41l55 -45',lo,9)
 p('M73 462L291 515L309 548L475 458L534 628L358 721H142Z',armor,7)
 p('M145 572L279 545L303 583L330 550L500 555L319 620L292 697L284 611Z',shade,0)
 for(let s of [-1,1])char(300+s*254,573,()=>{
  E(0,0,129,133,plate(-139,268),8);E(0,0,95,101,null,4);E(-24,-37,58,40,hi+'96')
  p('M-114 34L-63 46L0 101L57 68L72 8L124 37L72 117L0 138L-44 130Z',lo,3)
  l('M-104 -65Q-32 -173 84 -86',white,10)
  rivet(19,-30,31)
 },s,.19*s,1)
 if(id==='killer_queen'){
  p('M146 291L115 34L209 109Q302 67 406 99L512 28L467 232L471 322L389 444L283 441L198 355Z',face,9)
  p('M126 54L167 185L203 124ZM495 57L423 113L460 164Z',lo,4)
  p('M168 164L245 221L302 136L384 227L459 146L439 230L345 281L308 237L227 257Z',shade+'77',0)
  for(let s of [-1,1])char(347+s*79,242,()=>{
   p('M-64 -26Q-24 -46 64 5Q-41 61 -64 -26Z',ink)
   E(-7,2,19,22,'#ff386e');E(-9,1,5,21,ink);E(-1,-8,4,4,white)
  },-s,0,1)
  p('M345 264L378 327L320 315Z',shade,0)
  l('M225 291L256 374L333 403L408 365L433 301M294 353L395 342',lo,5)
  for(let i=0;i<4;i++)L(274+i*36,374,280+i*34,394,3,ink)
  char(306,589,()=>{E(0,0,83,82,gold(-80,159),8);p('M-49 -54L-21 -37L32 -37L59 -56L52 16L22 30V56H-19V30L-52 17Z',ink);E(-24,-2,13,13,pink);E(24,-2,13,13,pink)})
 }else if(id==='harvest'){
  E(282,245,231,213,plate(74,431),8)
  for(let i=0;i<5;i++)l('M79 '+(131+55*i)+'q190 -52 395 -22',shade,6)
  p('M56 217L296 202L498 218L454 341L88 328Z',ink)
  for(let x of [164,380]){E(x,266,64,69,base,7);E(x,266,35,41,ink);E(x-5,261,15,12,white)}
  E(280,352,43,42,gold(237,86),5);E(280,352,25,23,ink)
  for(let i=0;i<3;i++)L(200,384+16*i,358,384+16*i,7,ink)
  E(338,564,103,111,gold(234,211),7);E(338,564,86,92,null,5,shade)
  c.font='bold 86px serif';c.fillStyle=shade;c.fillText('100',340,568)
 }else if(id==='bad_company'){
  p('M146 206L457 128L483 342L389 426L282 422L187 346Z',face,7)
  p('M84 224Q56 12 279 24Q483 4 493 179L560 199L116 283Z',armor,7)
  l('M127 182L474 139M130 195L480 152',ink,6)
  gem(331,102,.98,'#ffba4f');eye(303,265,0,1);eye(424,239,0,-.53)
  p('M234 307L460 271L438 381L381 450L290 425Z',ink,6)
  for(let x of [251,402]){E(x,360,57,44,armor,6);for(let j=0;j<4;j++)L(x-31,343+j*11,x+27,342+j*11,5,ink)}
  char(109,340,()=>{R(-19,-233,38,413,ink);R(-42,-118,84,512,plate(-36,83),6);for(let j=0;j<9;j++)L(-26,-88+j*19,19,-91+j*19,7,ink)},1,-.22)
 }
}
