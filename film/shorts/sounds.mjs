// 효과음: PlinkFX(https://maximilianfeix.github.io/plinkfx/, CC0)의 소리를 장면 속 동작에 맞춰요.
// [샷, 샷이 시작하고 몇 초 뒤, 소리 이름, 크기(0~1), { variant: 0~3, rate: 빠르기·높이, len: 길이(반복 소리), fade: 서서히 }]
const steps = (shot, from, to, gap, name, vol) => Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => [shot, from + i * gap, name, vol, { variant: i % 4 }]);
export const SOUNDS = [
  ['1-1', 1.9, 'ignite', .3],                               // 랜턴이 켜져요
  ['1-3', 3.05, 'click-soft', .4],                          // 고글을 내려 써요
  ['1-4', .7, 'charge-up', .12, { rate: .8 }],              // 몸이 빛나기 시작해요
  ['1-4', 1.75, 'teleport', .2, { rate: .8 }],              // 빛 조각으로 흩어져요
  ['2-1', 3.6, 'bird-chirp', .2], ['2-1', 6, 'bird-chirp', .16, { variant: 2 }],   // 아침이 와요
  ['2-2', 3.5, 'sparkle', .14, { rate: .75 }],              // 손바닥의 하얀 가루(뒤의 단서)
  ['2-4', 4.4, 'wind-loop', .08, { len: 2.6, fade: .8 }],// 밤이 돼요
  ['3-1', .95, 'page-turn', .4],                            // 편지가 떠올라요
  ['3-1', 2.5, 'page-turn', .3, { variant: 2 }],            // 편지가 펼쳐져요
  ['3-2', 2.6, 'enchant', .16, { rate: .8 }],               // 글씨가 보라색으로 빛나요
  ...steps('4-1', .98, 4.8, .393, 'step-stone', .16),       // 물감 속으로 걸어가요
  ['4-1', 5.4, 'water-drop', .22],
  ...steps('4-2', .65, 7.2, .436, 'step-stone', .14),
  ['4-3', 1.6, 'whoosh', .12, { rate: .6 }],                // 랜턴을 들어 올려요
  ['4-3', 3.2, 'harp', .26, { rate: .85 }],                 // 보라색이 드러나요
  ['4-4', 1.4, 'dispel', .2, { rate: .8 }], ['4-4', 3.6, 'dispel', .13, { rate: .65 }],   // 붉은 물감이 사라져요
  ['5-1', 3.3, 'step-carpet', .3],                          // 침대에 앉아요
  ['5-2', 0, 'rain-loop', .2, { len: 7, fade: .7 }], ['5-2', .3, 'thunder-far', .24],     // 비와 강물
  ['5-3', 1.2, 'page-turn', .4, { rate: .8 }],              // 신문지를 덮어요
  ['5-4', 5.9, 'sparkle', .16, { rate: .85 }],              // 그림이 완성돼요
  ['5-5', 3.7, 'drop', .3],                                 // 작은 그림을 내려놓아요
  ['6-1', 1.1, 'button', .22], ['6-1', 1.7, 'button', .22, { variant: 1 }], ['6-1', 2.3, 'button', .22, { variant: 2 }],   // 전시장 불이 켜져요
  ['6-2', 2, 'sparkle', .16, { rate: .75 }],                // 다시 나온 하얀 가루
  ['6-3', 2.2, 'whoosh', .22, { rate: .5 }],                // 가루가 화면을 덮어요
  ['6-5', 1.4, 'spell-cast', .13, { rate: .7 }],            // 벽이 보라색으로 물들어요
  ['7-1', 0, 'wind-loop', .12, { len: 8, fade: 1.5 }], ['7-1', 1.9, 'rock-crumble', .14, { rate: .7 }],   // 집이 흩어져요
  ['7-2', 4, 'drop', .3, { rate: .8 }],                     // 랜턴을 내려놓아요
  ['7-3', 1.2, 'summon', .16, { rate: .8 }], ['7-3', 4, 'sparkle', .13, { rate: .7 }],    // 빛으로 된 방이 나타나요
  ['7-4', 4.4, 'pop-down', .1, { rate: .6 }]                // 마지막 불빛이 꺼져요
];
