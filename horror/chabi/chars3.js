// Chabi Wali Chudail cast: original designs on the shared chars2 engine.
(function(){
 const S=CHARS.SPECS;
 const BR='#d9a676',BRS='#b57f50';
 S.aman={name:'aman',skin:BR,skinSh:BRS,hair:'short',hairC:'#14101a',bodyW:212,bodyH:296,legLen:360,headRx:126,headRy:119,outfit:'hoodie',c1:'#2f4a6b',c2:'#eef2f6',c3:'#c8402f',pants:'#2a2f3a',shoe:'#e8e0d0',scale:1,brow:1.05,stubble:true};
 S.rohit={name:'rohit',skin:'#e0ae80',skinSh:'#bd8858',hair:'messy',hairC:'#1c1410',bodyW:200,bodyH:288,legLen:350,headRx:130,headRy:122,outfit:'hoodie',c1:'#e07a2b',c2:'#f4e8d0',c3:'#2a3a55',pants:'#46506a',shoe:'#2a1b12',scale:.97,brow:1.15,blush:true};
 S.bholu={name:'bholu',skin:'#b98456',skinSh:'#966238',hair:'oldman',hairC:'#ece8e0',bodyW:205,bodyH:272,legLen:335,headRx:124,headRy:116,outfit:'cardigan',c1:'#e8dfc6',c2:'#cdbd92',c3:'#8a5a2a',shoe:'#4b3426',scale:.92,mustache:true,wrinkles:true,lean:.06,brow:1.2};
 S.savitri={name:'savitri',skin:'#e0b087',skinSh:'#bb8860',hair:'long',hairC:'#15101a',bodyW:195,bodyH:280,legLen:340,headRx:122,headRy:116,outfit:'saree',c1:'#b3202e',c2:'#e3b53a',c3:'#e3b53a',shoe:'#6b2a2a',scale:.95,blush:true,lash:true,bindi:true};
 S.chudail=Object.assign({},S.savitri,{skin:'#a9b5c2',skinSh:'#7f8ea0',hairC:'#0b0912',eyes:'black',ghost:true,hair:'longwet',blush:false,skirt:150,tattered:true,c1:'#8e1220',c2:'#5a0c16',c3:'#3a0a12',scale:1});
 S.amma=Object.assign({},S.oldwoman,{name:'amma',skin:'#d9a07a',skinSh:'#b87c58',c1:'#4a3a58',c2:'#e8dcc8',c3:'#9a8aa8',hairC:'#e8e4e0',glasses:false,scale:.92});
 S.ronitPossessed=Object.assign({},S.rohit,{eyes:'white'});
})();
