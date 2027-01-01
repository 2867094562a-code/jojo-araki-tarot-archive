// Short synthesized impact noises scheduled on one cancellable Web Audio bus.
export function playFoley(ctx:AudioContext | null,id:string,count:number,quick:boolean) {
  if(!ctx)return ()=>{}
  const bus=ctx.createGain()
  bus.gain.value=.52
  bus.connect(ctx.destination)
  const when=ctx.currentTime
  const sources:AudioScheduledSourceNode[]=[]
  const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
  const hit=(at:number,length:number,from:number,to:number,volume:number,air=false,attack=.006)=>{
    const start=when+at
    const g=ctx.createGain()
    g.gain.setValueAtTime(.0001,start)
    g.gain.exponentialRampToValueAtTime(volume,start+attack)
    g.gain.exponentialRampToValueAtTime(.0001,start+length)
    g.connect(bus)
    if(air){
      const b=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      filter.type='bandpass';filter.Q.value=1.2
      filter.frequency.setValueAtTime(from,start)
      filter.frequency.exponentialRampToValueAtTime(to,start+length)
      b.buffer=noise;b.connect(filter);filter.connect(g)
      b.start(start);b.stop(start+length+.005);sources.push(b)
    }else{
      const s=ctx.createOscillator()
      s.frequency.setValueAtTime(from,start)
      s.frequency.exponentialRampToValueAtTime(to,start+length)
      s.connect(g);s.start(start);s.stop(start+length+.005);sources.push(s)
    }
  }
  const punch=(at:number,p=.62)=>{hit(at,.41,157,35,p);hit(at,.32,1780,95,p*.86,true)}
  const click=(at:number)=>{hit(at,.08,4200,660,.65,true);hit(at,.16,1017,706,.11)}
  const rush=(at:number,l=.56)=>hit(at,l,225,2900,.44,true,l*.54)
  const glint=(at:number,p=.12)=>{hit(at,.32,1776,1702,p);hit(at,.21,3715,3560,p*.6)}
  if(!quick)rush(0,.26)
  switch(id){
    case 'jonathan':rush(.23,.72);punch(.81);glint(1.04);break
    case 'zeppeli':hit(.84,.21,414,126,.18);punch(1.02);hit(1.07,.58,3800,130,.36,true);break
    case 'tonpetty':rush(.54,.92);glint(1.2);break
    case 'bruford':rush(.32,.91);click(1.12);hit(1.15,.74,3900,760,.72,true);break
    case 'tarkus':click(.25);punch(count%2?.74:1.07);click(count%2?.8:1.19);break
    case 'erina':hit(1.08,.25,690,230,.12);glint(1.15);rush(1.44,.84);break
    case 'joseph_p2':
      rush(.11,.62);click(.46);rush(.47,.49);punch(.88);click(1.16);glint(1.24);break
    case 'lisalisa':
      for(const at of [.02,.43,.75])hit(at,.55,2600,180,.42,true,.18)
      click(1.13);glint(1.16);glint(1.33,.07);break
    case 'santana':
      hit(.03,1.19,count%2?290:48,count%2?40:230,.21)
      for(const at of [.39,.57,.71,.83])hit(at,.18,930,182,.39,true)
      punch(.98);hit(1.02,.79,2350,212,.33,true);break
    case 'suzi_q':
      hit(.17,.55,3200,910,.31,true,.19);hit(.54,.27,1300,4200,.34,true,.09)
      punch(1.02,.34);click(1.04);glint(1.15,.06);break
    case 'holly':rush(.39);glint(1.04);rush(1.84);break
    case 'empress':hit(.21,.45,290,48,.36);hit(1.01,.57,324,88,.21);break
    case 'josuke_p4':
      punch(.31);hit(.29,.66,7600,950,.48,true)
      for(let i=0;i<8;i++)hit(.32+i*.036,.28,1520+i*327,1100+i*179,.06)
      rush(.99,.71);punch(1.51);glint(1.54);break
    case 'okuyasu':
      hit(.12,.79,2430,80,.92,true);hit(.22,1.04,151,29,.31);rush(.75,.73);punch(1.27);break
    case 'bug_eaten':
      click(.26);hit(.57,.29,580,2100,.09,true);click(.86)
      punch(1.08,.45);hit(1.08,.43,6240,800,.41,true)
      if(count>1)hit(1.35,.21,3600,1150,.32,true)
      punch(1.64,.47);hit(1.64,.75,2350,122,.38,true)
      for(let i=0;i<6;i++)hit(1.76+i*.18,.16,105+i*26,391,.095)
      break
    case 'tonio':
      rush(.06,.52);hit(.56,.18,781,402,.24);glint(.59,.12)
      hit(.93,.42,534,108,.32,true);hit(1.18,.17,218,772,.13)
      for (const at of [1.32,1.43,1.62,2.29])glint(at,.068)
      hit(2.03,.85,2900,840,.16,true,.09);break
    case 'akira':
      hit(.02,.43,2450,96,.45,true);click(.42);hit(.46,.72,99,48,.29)
      for (let i=0;i<7;i++)hit(.83+i*.059,.115,4810,540,.25+i*.048,true)
      punch(1.39);hit(1.4,.72,5720,202,.59,true)
      hit(1.46,1.15,85,35,.3);click(2.76);break
    case 'keicho':
      for(const at of [.55,.84,1.13]){
        for(let i=0;i<3;i++)hit(at+i*.052,.13,4500,230,.56,true)
        punch(at+.2,.43)
      }
      punch(1.84);break
    case 'koichi':
      for(const at of [.42,.52,.62,1.2,1.85])hit(at,.44,656,113,.27)
      rush(.83,.59);rush(1.53,.6);break
    case 'tamami':
      for(const at of count%2?[.28,.66,.96]:[.34,.62,.84])click(at)
      punch(count%2?.96:.84);glint(count%2?1.42:1.22);break
    case 'shigechi':
      for(let i=0;i<6;i++)glint(.74+.2*i,.081)
      glint(1.98);break
    case 'rohan':
      for(const at of [.17,.38,1.63,1.76])hit(at,.48,4600,790,.38,true,.15)
      click(2.15);break
    case 'yukako':
      rush(.08);hit(.35,.93,4100,270,.47,true,.31);glint(1.11);rush(1.48);break
    case 'jotaro_p4':
      hit(.05,.55,267,31,.43);click(.58);click(1.9);punch(1.91);rush(1.92);break
    case 'kira_p4':{
      const bomb=quick?0:1.65
      if(!quick)for(const at of [0,.55,1.1])click(at)
      punch(bomb,.86);hit(bomb,.97,3200,63,.76,true);hit(bomb+.08,.71,85,29,.58);break
    }
  }
  return ()=>{
    const now=ctx.currentTime
    bus.gain.setTargetAtTime(0,now,.008)
    for(const source of sources)source.stop(now+.04)
    window.setTimeout(()=>bus.disconnect(),70)
  }
}
