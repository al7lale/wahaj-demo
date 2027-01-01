// Every number that decides how hard, how strong and how expensive the game is, in one place.
// Data only: no imports, no page, no storage and no code that plays. The rules that use a number stay in their own
// file and read it from here. Seconds are simulation time, shares are fractions (.08 is 8%).
//
// Before changing anything: docs/WORKFLOW.md, "Changing the balance". tests/balance.mjs holds a copy of all of it and
// the results of real fights, so an unplanned change turns the tests red.
// Texts on the screen (blessings, cards, tree, potions, gear sets) repeat some shares as words: change them together.
const fixed=o=>{for(const v of Object.values(o))if(v&&typeof v==="object")fixed(v);return Object.freeze(o)};

// ---- Heroes ----
// Health, running speed and the seconds until the first skill is ready again.
export const heroes=fixed({
 warrior:{hp:132,speed:7,cd:3.4},ninja:{hp:95,speed:8.6,cd:3.1},samurai:{hp:114,speed:7.3,cd:4.2},
 mage:{hp:90,speed:6.6,cd:4.6},lancer:{hp:118,speed:7.6,cd:3.8},heavy:{hp:168,speed:5.7,cd:5.2},
 archer:{hp:98,speed:8,cd:4.2},dragon:{hp:123,speed:8.4,cd:4},shadow:{hp:128,speed:6.9,cd:5.8},
 gunner:{hp:108,speed:6.3,cd:5.8},falcon:{hp:102,speed:8.18,cd:5.8},roots:{hp:113,speed:6.45,cd:6.5},
 tide:{hp:97,speed:8,cd:5.7},mirror:{hp:99,speed:7.7,cd:6.2},tayf:{hp:88,speed:8.35,cd:4.3},
 wameed:{hp:91,speed:7.3,cd:4.6},madar:{hp:116,speed:7.25,cd:5.6},watar:{hp:94,speed:7.55,cd:7.5}
});
// Normal strikes. rate: damage per second while Attack is held. beat: seconds between strikes of the older chain,
// which sets how fast the ultimate fills. combos.js works the damage of each strike out of these two.
export const strikes=fixed({
 warrior:{rate:179,beat:.104},ninja:{rate:146,beat:.143},samurai:{rate:180,beat:.124},mage:{rate:124,beat:.213},
 lancer:{rate:185,beat:.093},heavy:{rate:189,beat:.231},archer:{rate:69,beat:.16},dragon:{rate:200,beat:.112},
 shadow:{rate:146,beat:.189},gunner:{rate:149,beat:.254},falcon:{rate:175,beat:.121},roots:{rate:101,beat:.234},
 tide:{rate:127,beat:.194},mirror:{rate:140,beat:.164},tayf:{rate:166,beat:.137},wameed:{rate:136,beat:.235},
 madar:{rate:145,beat:.2},watar:{rate:124,beat:.169}
});
// The heavy strike by weapon, and the bonus of a long hit streak: from this many hits, this much damage.
export const heavyStrike=fixed({axe:48,spear:22,other:32});
export const streak=fixed([[20,1.2],[12,1.12],[5,1.05]]);
// Damage of the first skill. Names follow what the skill does.
export const firstSkill=fixed({
 warrior:{inner:26,outer:34},ninja:{star:12,blade:14},samurai:{cut:55,parried:126},mage:{frost:48},
 lancer:{line:40,end:19},heavy:{slam:69},archer:{rain:56},dragon:{wave:62},shadow:{spin:49},gunner:{shell:31},
 falcon:{leap:35},roots:{burst:43,shield:28},tide:{burst:57},mirror:{copy:13,swap:43,echo:.52},
 tayf:{stab:43,behind:86},wameed:{ray:32,perCell:22,full:12},madar:{pull:29,burst:48},watar:{chord:23,alone:41}
});
// Seconds until the second skill is ready again, and what it does.
export const secondCooldown=fixed({
 warrior:7,ninja:6,samurai:6,mage:7,lancer:6,heavy:8,archer:6,dragon:6.5,shadow:8,gunner:7,falcon:6,roots:10,tide:7,
 mirror:7,tayf:6.5,wameed:7,madar:6,watar:9
});
export const secondSkill=fixed({
 warrior:{shield:28,bash:39},ninja:{star:16},samurai:{near:42,far:67},mage:{hit:31,frozen:66},lancer:{hook:48,boss:63},heavy:{lane:59},archer:{base:32,perMetre:3,most:74},
 dragon:{fist:44,near:22},shadow:{hit:48,heal:5,healWounded:12,wounded:.4},gunner:{blast:65,perMetre:6},
 falcon:{wing:36,marked:55},roots:{thorn:24,heal:6,healRooted:12},tide:{wave:36},mirror:{ray:23,rayWithCopy:33},
 tayf:{hit:38,wounded:81,at:.35},wameed:{arc:35,lossPerJump:6},madar:{inner:24,rim:62},watar:{beat:27,ready:1.8}
});
// Ultimates. The storm hits up to four foes again and again; it grows with the root of the wave.
export const ultimate=fixed({
 slam:38,dragonOpening:63,shadowOpening:72,growth:.09,
 storm:{other:{mob:50,boss:38},fire:{mob:60,boss:46},ice:{mob:40,boss:28},wind:{mob:44,boss:32},dark:{mob:46,boss:34},quake:{mob:54,boss:42}},
 darkHeal:.02,harvestHeal:.028,meteor:52,meteorBoss:.7,crush:{mob:14,boss:18},supernova:{mob:74,boss:48}
});
// Guardians who fight beside the hero, and what two of them do together.
export const allies=fixed({
 life:{melee:1.38,ranged:1.22},speed:1.35,speedCap:5.4,melee:{solo:14,team:18},shot:{solo:13,team:16},
 bondHeal:.1,bondFrost:25,bondThunder:52
});

// ---- One blow ----
export const combat=fixed({
 crit:{base:.18,perHit:.004,cap:.28,damage:1.6,roundFactor:2,roundCap:.5},
 counter:1.75,weakSpot:1.16,brokenBoss:1.5,technique:1.22,laterStrikes:.92,laterFrom:3,
 rage:{solo:1.18,other:1.35},buff:1.25,legendPerTier:.05,drain:.12,
 guard:{heavy:.55,warrior:.48,tide:.5},
 // Very high stacks of attack count less in the adventure.
 soften:{from:1.55,share:.36},
 burn:{mob:5,boss:3},shock:{base:6,perTier:3},energyCrystal:36
});

// ---- Monsters and bosses ----
export const monsters=fixed({
 swarmer:{hp:40,speed:3.85,poise:1},brute:{hp:170,speed:2.15,poise:2},caster:{hp:74,speed:2.55,poise:1},
 boss:{hp:520,speed:2.65,poise:3}
});
// The eight guardians, in the order of the list in game.js.
export const guardians=fixed([
 {hp:500,speed:2.45},{hp:430,speed:2.25},{hp:540,speed:3.05},{hp:520,speed:2.65},
 {hp:560,speed:2.35},{hp:470,speed:3.15},{hp:510,speed:2.5},{hp:640,speed:2.75}
]);
// Every fifth wave ends in a warden, every tenth in a sultan.
export const eliteLife=fixed({fifth:1.28,tenth:1.55});
// The rare tint: how often, how much more life, how much faster. A squad adds a little of its own.
export const rare=fixed({chance:.14,life:1.18,speed:1.1});
export const squad=fixed({life:1.12,teamLife:1.17,speed:1.065,hit:1.1});
// A boss below its last sliver of life hits harder and acts faster.
export const fury=fixed({at:.15,hit:1.22,rate:1.12});
// Damage of a monster's attack before the wave, floor or level is counted in. Power & Challenge uses floors.hit instead.
export const attacks=fixed({
 swarmer:9,brute:18,caster:11,tower:15,cosmic:12,change:18,seal:15,cleave:22,leap:26,wave:16,shot:12,stars:11,
 charge:14,mark:11,callerMark:7
});

// ---- Adventure ----
export const adventure=fixed({
 life:{wave:.105,early:.055,earlyWaves:8,fifth:.075},hit:{wave:.045,root:.065,fifth:.025},speed:{most:.42,half:7},
 // Monsters to beat: the first two waves, then a start and a step up to a limit.
 goal:{first:7,second:9,from:12,step:3,most:48},
 // Monsters at once: a start plus the wave, never above the limit. Both grow with a larger arena.
 crowd:{from:3,most:7}
});
export const blessing=fixed({attack:.15,life:1.2,speed:.08,crit:.08,shield:.9,stacks:4});

// ---- Boss Tower ----
export const tower=fixed({life:{from:500,floor:23,square:.68},speed:{from:3.25,floor:.046},warning:{from:.93,floor:-.003},hit:{from:1.1,floor:.028}});

// ---- Power & Challenge ----
export const floors=fixed({
 life:100,hit:20,perFloor:2,mightPoints:50,
 suggested:{floor:2,extra:80,half:30},curve:{half:40,life:.24,lifeFloor:.003,hit:.18,hitFloor:.0022,speed:.25},
 speedCap:1.25,rushSpeed:1.14,
 // Monsters to beat on a plain, small boss and main boss floor. A boss has this many times the life of a monster.
 goal:{plain:14,mini:9,main:4},bossLife:{mini:5,main:10},crowd:{from:3,most:6,calm:4},
 // From floor 11 on: chance of a fast floor, then of a floor with double gold.
 mods:{from:11,rush:.18,double:.35},
 botShare:.85,helpShare:.15,heal:.18,
 chest:{chance:.155,life:1.6,seconds:20},
 hunter:{seconds:28,chance:.16,fast:.16,unhurt:.18,harm:85,life:.44,lifePerFriend:.1}
});

// ---- Friends and computer players ----
export const team=fixed({
 // Party on one screen or in a room: each friend adds this share of life.
 life:{mob:.48,boss:.86},speed:.015,
 power:{mob:.7,boss:1.05,hit:1.18,hitPerFriend:.13,quota:2},
 bots:{life:.4,perBot:.2,most:3,waves:24,mob:.34,boss:.5,hit:.24,quota:3.4,extraFrom:.55},
 // The room server's own arena.
 server:{mob:.43,boss:.78}
});

// ---- Trials and the quick hunt ----
export const trials=fixed({
 perks:{heal:.08,tempo:.8,chain:13,mine:21,crest:20,ward:.85,feast:.25,reset:.1},
 // S, A and B: seconds plus this share of the damage taken.
 grade:{harm:.46,S:105,A:160,B:240},rushHeal:.18,rushLife:{from:1480,wave:210},
 survivalLife:{from:825,wave:41,most:2400},goal:{from:4,wave:.7,most:20}
});
export const hunt=fixed({bossLife:[890,1260,1670,2140],goal:3,life:.21,speed:.04,hit:.14});

// ---- Upgrades bought for the whole account. They rest in Power & Challenge ----
export const tree=fixed({
 most:3,step:2,cost:{heart:2,edge:2,bond:3,forge:3,echo:4},
 heart:.08,edge:.07,bond:.15,echo:.08
});
export const upgrades=fixed({most:5,price:50,step:25,weapon:.07,skill:.06});
export const training=fixed({most:5,cost:40,step:20,small:10,large:40,cap:400,cooldown:.03,skill:.04});

// ---- Rewards ----
export const daily=fixed({
 login:[25,30,35,40,45,50,100],weekGems:50,
 // Goal and gold of the three daily tasks, and the gems for all of them.
 quests:{kill:[8,25],skill:[3,20],boss:[1,40]},allGems:20,
 bounties:{dodge:5,break:3,rank:1},bountyGems:10
});
export const rewards=fixed({
 welcomeGems:500,boss:5,towerBoss:15,towerFloor:15,towerTopGems:100,
 chapter:{coins:40,gems:25},memoryGems:10,survival:{every:3,gems:5},rushGems:40,
 // Power & Challenge, by tier: bronze, silver, gold, eclipse.
 floor:{gold:6,step:3,dust:1},bossGold:20,bossDust:[2,4,8,14],hunterGems:{from:8,tier:4},skipGold:5
});
// Three chests at once after a tenth floor.
export const picks=fixed({
 ranks:[[0,0,80,20],[0,0,0,85,15],[0,0,0,35,50,15],[0,0,0,0,30,70]],
 coins:[80,160,280,450],gems:[8,16,28,45],looks:[[0,85],[0,130],[60,200],[120,1e4]]
});
// Flags, skulls and stars: what each deed pays and what each closed hero costs.
export const tokenRewards=fixed({
 tower:{flags:1},hunt:{flags:2},team:{flags:2},
 round:{skulls:1},boss:{skulls:3},dodge:{skulls:1},forge:{skulls:4},
 chapter:{stars:3},memory:{stars:3},chest:{stars:1},skill:{stars:1},gift:{stars:1}
});
export const deeds=fixed({dodges:2,skills:3});
export const heroPrices=fixed({
 tide:["flags",5],falcon:["flags",10],madar:["flags",20],
 dragon:["skulls",10],gunner:["skulls",12],shadow:["skulls",15],
 mirror:["stars",6],archer:["stars",7],tayf:["stars",9],roots:["stars",12],wameed:["stars",12]
});

// ---- Gear ----
export const gear=fixed({
 bag:120,mostLevel:10,
 // By rank: common, rare, epic, unique, legendary, mythic.
 worth:[3,5,7,9,11,14],level:.06,second:.45,extra:.28,
 // By attribute: health, armor, attack, speed, cooldown, reduction, crit, dodge.
 weights:[1,.72,1,.6,.78,.55,.56,1],caps:[32,20,29,18,20,12,15,24],weaponCap:18,
 pair:4,fullSet:[5,10,10],power:{from:100,point:4},
 plate:{from:.05,rank:.02,level:.003,most:.18},
 upgrade:{from:3,level:2},scrap:{dust:[1,2,5,9,15,22],coins:3,rank:4},resale:{rank:[5,12,35,85,125,210],level:4},
 drops:[[66,30,4,0,0],[0,60,36,4,0],[0,14,62,24,0],[0,0,48,50,2]]
});

// ---- Shop ----
// Everything costs gold or gems that are earned by playing. Odds are by rank, in percent.
export const chests=fixed({
 knight:{price:80,odds:[0,80,20,0,0]},elite:{price:18,odds:[0,0,74,26,0]},eclipse:{price:45,odds:[0,0,35,57,8]},
 // After this many chests without one, the next is sure to be epic or unique.
 pity:{epic:9,unique:29},sure:{"onyx-epic":180,"onyx-unique":440,"onyx-mythic":960}
});
export const shop=fixed({stock:9,rerolls:3,reroll:20,deal:{from:20,step:5,steps:5,potions:3}});
// atk, hp, speed, haste, guard and leech are shares, crit is added chance, aura is damage for each pulse.
export const goods=fixed({
 cinder:{price:60,stats:{atk:.06}},gale:{price:150,stats:{atk:.08,crit:.03}},rime:{price:150,stats:{atk:.07,haste:.05}},
 umbra:{price:290,stats:{atk:.12,crit:.05}},magma:{price:310,stats:{atk:.14,hp:.05}},
 verdict:{price:580,stats:{atk:.18,crit:.06,haste:.06}},
 heart:{price:55,stats:{hp:.08}},anklet:{price:55,stats:{speed:.06}},hawk:{price:135,stats:{crit:.06}},
 sands:{price:135,stats:{haste:.09}},aegis:{price:270,stats:{guard:.09,hp:.05}},chalice:{price:270,stats:{leech:.02,atk:.04}},
 sunrise:{price:560,stats:{hp:.1,atk:.06,crit:.04,haste:.05}},
 embers:{price:70,stats:{aura:8}},tides:{price:150,stats:{aura:11,speed:.03}},oasis:{price:150,stats:{aura:9,hp:.05}},
 tempest:{price:290,stats:{aura:16,crit:.03}},eclipse:{price:300,stats:{aura:14,guard:.05}},
 royal:{price:600,stats:{aura:22,atk:.05,hp:.05}},
 draught:{price:18,stats:{},heal:.35},zephyr:{price:26,stats:{},time:8,speed:.25},fury:{price:30,stats:{},time:10,atk:.25},
 stone:{price:38,stats:{},time:8,guard:.45},phoenix:{price:90,stats:{},heal:.5}
});
export const aura=fixed({every:2.4,reach:3});
// Looks only. They change no fight.
export const looks=fixed({
 oldHeroes:{archer:150,shadow:350},
 costumes:{"-11":{coins:35},"-12":{coins:65},"-13":{coins:110,gems:90},"-14":{coins:145,gems:120},"-7":{coins:380,gems:180},
  "-8":{coins:400,gems:200},"-9":{coins:440,gems:210},"-10":{coins:480,gems:220},"-1":{coins:80},"-2":{coins:120},
  "-3":{gems:150,coins:180},"-4":{gems:250,coins:260},"-5":{gems:150,coins:180},"-6":{gems:250,coins:260}},
 pieces:{summit:25,sail:85,hare:100,spire:155,aviator:35,prism:70,star:95,scope:110,talon:50,frost:80,thorn:120,wing:155,
  fin:60,rose:95,fang:135,sun:175,ripple:60,nova:95,cross:125,comet:150},
 glow:{"ember-wisp":150,"star-halo":300,"wind-scarf":90,"crescent-crown":240,"glow-steps":110,"spark-gloves":95}
});
