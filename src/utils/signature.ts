import { jojoSound } from './jojoSoundEngine'

export function playSignature(id:string, quick:boolean) {
  if (quick || id === 'josuke_p4') jojoSound.playIceShatter()
  else if (['tamami','bruford','tarkus','kira_p4'].includes(id)) jojoSound.playMetallicSlash()
  else if (['okuyasu','santana'].includes(id)) jojoSound.playBlackHoleDevour()
  else if (['erina','holly','yukako'].includes(id)) jojoSound.playWaterSlash()
  else if (['rohan','suzi_q'].includes(id)) jojoSound.playCameraFlash()
  else if (id === 'keicho') jojoSound.playGunshot()
  else if (id === 'jotaro_p4') jojoSound.playTimeStopTick(1,'jotaro')
  else jojoSound.playBubblePop()
}
