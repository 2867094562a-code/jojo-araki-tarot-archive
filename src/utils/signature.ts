import { jojoSound } from './jojoSoundEngine'

export function playSignature(id:string) {
  if (id==='santana') jojoSound.playBlackHoleDevour()
  else if (id==='suzi_q') jojoSound.playCameraFlash()
}
