// corrected scene-2 shots as their own board (shots 8,9,12,17,18,19) with extra beat frames for 8 and 18
const mk=(base,n,o,note)=>({...base,n,...o,line:(note?'▶ '+note+'\n':'')+base.line});
export const FIX=all=>{const g=n=>all.find(s=>s.n===n);
 const s8=g(8),s18=g(18);
 return [
  mk(s8,'8a',{gate:{R:.55},st:{bholu:[.45,0,.3,0]}},'BEAT 1: गेट धीरे-धीरे खुलता है, भोलू काका अंदर से झाँकते हैं'),
  mk(s8,'8b',{gate:{R:1.5},st:{bholu:[.15,0,2.3,0]}},'BEAT 2: गेट पूरा खुला, भोलू काका धीरे-धीरे बाहर आते हैं'),
  mk(g(9),'9',{},'CU अमन — पीछे गेट के सामने भोलू काका'),
  mk(g(12),'12',{},'CU अमन — पीछे भोलू काका खड़े हैं'),
  mk(g(17),'17',{},'PROP — अब दूर से: पूरा दरवाज़ा + ताला + चाबी'),
  mk(s18,'18a',{gate:{R:1.1},st:{bholu:[0,0,5.0,2.5]}},'BEAT 1: भोलू काका मुड़ते हैं'),
  mk(s18,'18b',{gate:{R:1.5},st:{bholu:[0,0,2.2,Math.PI]}},'BEAT 2: सामान्य चाल से गेट की तरफ़ (दौड़ नहीं)'),
  mk(s18,'18c',{gate:{R:1.5},st:{bholu:[0,0,.1,Math.PI]}},'BEAT 3: दरवाज़ा खुला, अंदर हवेली में चले जाते हैं'),
  mk(g(19),'19',{},'CLOSING WIDE: शाम ढलती है — दिन से रात की तरफ़ टाइम-पास, गेट खुला, काका अंदर'),
 ];};
