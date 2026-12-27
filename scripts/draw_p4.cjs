const Ink = require('./morioh/ink.cjs')
for(let f of ['portraits','koichi','tamami','stands','items'])require('./morioh/'+f+'.cjs')
function plate(id,x,y,z,r,draw,flip=false){
 const c=new Ink(id)
 c.save();c.translate(x,y);c.scale(flip?-z:z,z);c.rotate(r);draw(c);c.restore();c.export()
}
function hero(id,rig,x,y,z,r,options={},flip=false){
 plate(id,x,y,z,r,c=>NijiPortrait(c,rig,1.4,{bust:true,aim:.43,flip,...options}),flip)
}
hero('josuke_p4','josuke',243,311,1.31,-.098,{tilt:.06})
hero('okuyasu','okuyasu',282,297,1.34,.044,{tilt:.012,aim:.7},true)
hero('keicho','keicho',308,310,1.25,.073,{aim:.29,tilt:.033},true)
hero('koichi','koichi',234,328,1.3,-.112,{smile:true,tilt:.03})
hero('koichi_awake','koichi',279,383,1.08,-.175,{awake:1,tilt:.1,mood:'shout',speech:.68})
plate('tamami',331,322,1.21,.084,c=>Tamami(c,1.2,{bust:true,pose:'ask',flip:true,mood:'smug',aim:.56}),true)
plate('crazy_diamond',241,2099,2.22,-.03,c=>NijiStand(c,'diamond',0.7))
plate('the_hand',237,2034,2.15,-.015,c=>NijiStand(c,'hand',1.2))
plate('echoes',207,529,1.28,.05,c=>KEcho(c,.7,{punch:.31,curl:.78}))
plate('the_lock',296,372,1.19,-.18,c=>KLock(c,1))

const more=require('./morioh/neighbours.cjs')
for(let [id,x,y,z,r,flip] of [
 ['kira_p4',319,328,1.44,.086,true],['rohan',281,328,1.43,-.12,false],
 ['yukako',293,295,1.47,.08,true],['shigechi',284,329,1.48,-.076,false],['jotaro_p4',255,308,1.36,-.047,false]
])plate(id,x,y,z,r,c=>more(c,id),flip)
const guardian=require('./morioh/guardians.cjs')
const star=require('./morioh/star-platinum.cjs')
plate('star_platinum',0,0,1,0,c=>star(c,3))
plate('star_platinum_p4',0,0,1,0,c=>star(c,4))
plate('heavens_door',0,0,1,0,require('./morioh/heavens-door.cjs'))
for (const family of ['armor','beasts','arcana','relics']) {
 const stands=require('./morioh/stardust-'+family+'.cjs')
 for(const [id,draw] of Object.entries(stands)) plate(id,0,0,1,0,draw)
}
for (const id of ['killer_queen','harvest','bad_company']) {
 plate(id,0,0,1,0,c=>guardian(c,id))
}
