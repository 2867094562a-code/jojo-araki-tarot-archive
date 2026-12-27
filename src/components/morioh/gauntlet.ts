// First-person views of the metal knuckles / open palm in the supplied rigs.
export function gauntlet(c:CanvasRenderingContext2D,x:number,y:number,scale:number,turn:number,open=false){
  if(scale<=.001)return
  c.save();c.translate(x,y);c.rotate(turn);c.scale(scale,scale)
  c.lineJoin='round';c.lineCap='round'
  const metal=(lo:number,hi:number,...colors:string[])=>{
    const g=c.createLinearGradient(lo,0,hi,0)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  const outline='#0d112d'
  const shape=(s:string,fill:string|CanvasGradient,w=2,stroke=outline)=>{
    const path=new Path2D(s)
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(path)}
  }
  const orb=(x:number,y:number,r:number)=>{
    const a=c.createRadialGradient(x-r*.37,y-r*.46,r*.05,x,y,r)
    for(const [k,col] of ['#efffff','#3c87f5','#231299','#11153d','#69ddff'].entries())a.addColorStop(k*.25,col)
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=a;c.fill()
    c.strokeStyle=outline;c.lineWidth=2;c.stroke()
    c.beginPath();c.ellipse(x-r*.33,y-r*.42,r*.35,r*.19,-.45,0,Math.PI*2)
    c.fillStyle='white';c.fill()
  }
  const pearl=['#41537d','#99b4d8','#faffff','#e0f8ff','#6a7ea6','#d4feff']
  const steel=['#294369','#63b5e1','#e1ffff','#b8efff','#5890b7','#addcf3']
  const rose=['#79243b','#db4b7c','#ffb4c6','#ff7890','#872143']
  if(open){
    for(let i=0;i<5;i++){
      c.save()
      c.translate([-35,-18,5,28,42][i],[-27,-43,-49,-42,-3][i])
      c.rotate([-1.02,-.54,-.02,.63,1.14][i]);c.scale(1,[.78,.94,1.07,.97,.89][i])
      shape('M-11 4L-12 -23L-8 -64C-6 -84 10 -85 11 -64L12 -30L11 3Q1 14 -11 4Z',metal(-12,12,...pearl))
      for(let j=0;j<6;j++){c.translate(0,-10.6);shape('M-10 0Q0 6 10 0','',1.4,'#3c4972')}
      c.restore()
    }
    shape('M-28 49Q-30 26 -48 -4L-48 -24L-27 -50L-7 -56L12 -57L36 -49L47 -34L46 -7L66 -20Q72 -14 69 -3Q66 9 43 27L33 48Z',metal(-55,53,...pearl),3)
    shape('M-43 -21L-14 -28L5 -44M-31 -9L-8 -19L11 -36M-19 21L8 1L14 29M23 6L28 34M31 4L40 20M-32 32Q4 50 36 38','',1.6,'#354173')
    orb(-13,13,24);orb(19,-27,23)
  }else{
    shape('M-33 42L-47 -3L-45 -39L-6 -59L36 -47L51 -11L32 41Q10 51 -33 42Z',metal(-47,51,...rose),3.7)
    shape('M-38 -32Q-57 -28 -54 -7L-36 18L-21 7L-22 -30Z',metal(-55,-18,...steel),3)
    for(let i=3;i>=0;i--){
      c.save();c.translate(-35+i*23,-25+Math.abs(i-1)*5);c.rotate(.03*i);c.scale(1,1-.05*i)
      shape('M-12 -3L-11 -27L-6 -34L8 -33L13 -25L11 3Q-1 9 -12 -3Z',metal(-14,13,...steel),2.5)
      shape('M-9 -25L-6 -31L7 -30L8 -24Z','#fff',0)
      c.beginPath();c.ellipse(0,-1,11,9,0,0,Math.PI*2);c.fillStyle=metal(-11,11,...pearl)
      c.fill();c.lineWidth=2;c.stroke()
      shape('M-5 13L-3 34','',5);shape('M-5 13L-3 34','',2.6,'#b9edf6')
      c.restore()
    }
    shape('M-48 -9Q-51 -16 -37 -21L-16 -19L-9 -6L-17 3L-34 0L-42 7Z',metal(-47,-10,...steel),2.8)
    shape('M-35 -18L-33 -1M-21 -18L-19 -2','',1.5)
  }
  c.restore()
}
