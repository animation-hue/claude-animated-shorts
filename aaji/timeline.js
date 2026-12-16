// Final timeline: [shot id, duration s, extras]. Durations follow the real voice-line lengths.
export const SCENES={
 s1_hook:[['1.1',2],['1.2',2],['1.3',1],['1.4',1],['1.5',1]],
 s2_story:[['2.1',2],['2.2',3],['2.3',2.5,{talk:{maa:[0,1]}}],['2.4',2.5,{talk:{maa:[0,1]}}],['2.5',1.7],['2.5b',2.3],['2.6',1.7],['2.4b',1.5],['2.7',2],['2.7b',1],['2.8',2,{talk:{maa:[0,1]}}],['2.8b',3,{talk:{maa:[0,.95]}}],['2.8c',4,{talk:{madhvi:[.25,1]}}],['2.9',2.8]],
 s3_gameplay:[['3.1',2],['3.2',2],['3.3',2],['3.4',1],['3.5',1]],
 s4_cta:[['4.1',2.5],['4.2',1],['4.3',1],['4.4',2.5,{talk:{madhvi:[.1,.8]}}],['4.5',3]]
};
// global start time (s) of each voice line
export const VO=[['a1_madhvi_aaji_handwriting',9.2],['a2_maa_dream',12.0],['a3_maa_go_on_beta',27.2],['a4_madhvi_lets_start',33.3],['a5_madhvi_grow_press_jar',40.0],['a6_madhvi_for_you',51.7]];
export const FPS=24;
