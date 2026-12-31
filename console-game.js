/* TKing Little Room — original pixel room, local notes, keyboard motion. */
(function(){
'use strict';
const themeTone=(normal,scarlet)=>globalThis.TKingTheme?.color(normal,scarlet)??normal;
const W=320,H=240;
const obstacles=[
 [24,61,75,100], [25,173,64,42], [207,64,87,50], [235,116,32,34],
 [253,159,43,58], [241,207,11,13], [14,64,7,157], [299,64,7,157]
];
const spawn={x:162,y:169,dir:'down',walk:0};
function canWalk(x,y){
 if(x<23||x>296||y<77||y>221)return false;
 return !obstacles.some(([a,b,w,h])=>x+5>a&&x-5<a+w&&y+2>b&&y-4<b+h);
}
function move(p,dx,dy,dt){
 const n=Math.hypot(dx,dy);if(!n)return false;
 if(Math.abs(dx)>Math.abs(dy))p.dir=dx<0?'left':'right';else p.dir=dy<0?'up':'down';
 const step=53*Math.min(dt,.05)/n;let moved=false;
 if(dx&&canWalk(p.x+dx*step,p.y)){p.x+=dx*step;moved=true;}
 if(dy&&canWalk(p.x,p.y+dy*step)){p.y+=dy*step;moved=true;}
 if(moved)p.walk+=dt;return moved;
}
function drawRoom(ctx){
 const ink=themeTone('#292d3c','#362e31'),line=themeTone('#45495f','#642b32'),navy=themeTone('#343e58','#5b2229'),slate=themeTone('#56647d','#773e45'),silver=themeTone('#bac6d5','#bf868d'),gold=themeTone('#e4c58c','#c28990');
 const r=(x,y,w,h,c)=>{if(w>0&&h>0){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}};
 function box(x,y,w,h,c,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c)}
 function step(x,y,w,h,c,k=3){r(x+k,y,w-2*k,h,c);r(x,y+k,w,h-2*k,c);r(x+1,y+1,w-2,h-2,c)}
 function oct(x,y,w,h,c,k=4){r(x+k,y,w-2*k,h,c);r(x+2,y+2,w-4,h-4,c);r(x,y+k,w,h-2*k,c)}
 function shadow(x,y,w,h){r(x+3,y+4,w,h,themeTone('#20283955','#31292c55'))}
 function star(x,y,c){r(x+2,y,1,5,c);r(x,y+2,5,1,c);}
 function trophy(x,y,c=gold){
   r(x+2,y,9,2,c);r(x+3,y+2,7,6,themeTone('#b88c51','#996067'));r(x+4,y+1,5,6,c);r(x+5,y+7,3,4,c);r(x+3,y+11,7,2,themeTone('#d4ae70','#b1787f'));
   r(x,y+1,2,5,c);r(x+1,y+5,3,2,c);r(x+11,y+1,2,5,c);r(x+9,y+5,3,2,c);r(x+5,y+1,1,5,themeTone('#fff1c4','#e0a7ae'));box(x+2,y+13,9,4,themeTone('#5b5664','#564e51'));
 }
 function cert(x,y,w,h){
   box(x,y,w,h,themeTone('#b8a995','#ac737a'),themeTone('#222a3b','#332b2e'));box(x+2,y+2,w-4,h-4,themeTone('#f1e4ca','#d89fa6'),themeTone('#7d6c65','#675f62'));
   r(x+4,y+4,w-8,2,themeTone('#b3a0a0','#8e8689'));r(x+5,y+8,w-10,1,themeTone('#a69aa1','#898184'));r(x+5,y+11,w-10,1,themeTone('#b9aa9f','#ad747b'));
   if(h>17){r(x+4,y+14,w-10,1,themeTone('#b7a99f','#948c8f'));r(x+w-8,y+h-8,4,4,themeTone('#c89a64','#a46b72'));r(x+w-7,y+h-4,2,2,themeTone('#8f6d9c','#864d54'))}
 }
 function fan(x,y,size,color){
   oct(x,y,size,size,themeTone('#202631','#30282b'),2);oct(x+1,y+1,size-2,size-2,color,2);oct(x+3,y+3,size-6,size-6,themeTone('#485266','#6a3138'),1);
   r(x+size/2-1,y+size/2-1,2,2,themeTone('#cad5e0','#b2aaad'));r(x+3,y+2,3,1,themeTone('#e1e0f2','#bcb4b7'));
 }
 ctx.imageSmoothingEnabled=false;
 // A dark navy shell, slate plank floor and subtle blue light strip.
 r(0,0,W,H,themeTone('#c8c7d1','#a9a1a4'));r(8,7,304,226,themeTone('#353b51','#592027'));r(10,9,300,222,themeTone('#81899d','#935a61'));
 r(14,12,292,53,themeTone('#353d52','#5a2128'));r(14,12,292,3,themeTone('#636d85','#7e454c'));
 for(let x=16;x<306;x+=18){r(x,16,1,44,themeTone('#414b62','#652c33'));r(x+1,16,1,44,themeTone('#30394d','#571e25'))}
 r(14,59,292,7,themeTone('#222c41','#4d141b'));r(14,60,292,1,themeTone('#9bb9e2','#b47b82'));r(14,61,292,2,themeTone('#566f9b','#7e454c'));
 r(14,66,292,156,themeTone('#626b81','#7c434a'));
 for(let y=66,i=0;y<222;y+=10,i++){
   r(14,y,292,1,themeTone('#485466','#6b3239'));
   if(i%3===0)r(14,y+1,292,9,themeTone('#6b758b','#844b52'));
   if(i%3===2)r(14,y+1,292,9,themeTone('#59677d','#794047'));
   for(let x=14+(i%3)*24;x<306;x+=72){r(x,y+1,1,9,themeTone('#505c73','#71383f'));if(x+5<306)r(x+5,y+4,Math.min(19,306-x-5),1,themeTone('#778296','#8d545b'))}
 }
 r(14,222,292,6,themeTone('#303b50','#581f26'));r(11,10,3,218,themeTone('#707b92','#884f56'));r(306,10,3,218,themeTone('#29354c','#541b22'));
 // Certificates and medals, slightly different sizes in an esports achievement wall.
 cert(22,21,28,31);cert(53,19,31,22);cert(57,43,23,14);
 r(24,55,62,2,themeTone('#21293b','#4b1219'));
 r(89,23,2,14,themeTone('#7694be','#996067'));r(93,23,2,14,themeTone('#b4a3d1','#ac737a'));r(87,36,6,6,gold);r(91,36,6,6,themeTone('#a9bfd9','#b98087'));r(89,38,2,2,themeTone('#fff0c2','#e0a7ae'));
 // Night skyline outside the window, blackout curtains and LEDs.
 box(107,18,99,39,themeTone('#7792ae','#975e65'),themeTone('#202b3d','#4c131a'));box(111,22,91,30,themeTone('#263e61','#592027'),themeTone('#b2c6d6','#be858c'));
 r(112,23,89,12,themeTone('#334d76','#642b32'));r(112,36,89,15,themeTone('#253b59','#571e25'));
 r(174,27,9,8,themeTone('#e6e6d3','#beb6b9'));r(178,26,6,6,themeTone('#334d76','#642b32'));
 for(let i=0;i<9;i++)r(116+((i*19)%81),25+(i*7)%13,1,1,themeTone('#bfcde4','#c58c93'));
 [[114,43,12,8],[129,37,10,14],[143,40,17,11],[163,45,11,6],[180,37,9,14],[193,42,7,9]].forEach(([x,y,w,h])=>{r(x,y,w,h,themeTone('#1d2b44','#4c131a'));for(let xx=x+2;xx<x+w-1;xx+=4)r(xx,y+3,1,2,themeTone('#d9c08f','#bd848b'))});
 r(154,22,3,30,themeTone('#b0bfd2','#ba8188'));r(111,36,91,2,themeTone('#b0bfd2','#ba8188'));r(105,54,102,4,themeTone('#465572','#6c333a'));
 for(let i=0;i<3;i++){r(99+i*5,18,5,35-i*5,i%2?themeTone('#263449','#531a21'):themeTone('#4b5a74','#6f363d'));r(201+i*5,18,5,25+i*5,i%2?themeTone('#263449','#531a21'):themeTone('#4b5a74','#6f363d'))}
 r(97,16,120,2,themeTone('#8698b3','#9d646b'));for(let i=0;i<7;i++)star(105+i*16,9+(i%2)*2,i%2?themeTone('#a6c7f4','#be858c'):themeTone('#c1b8ed','#ba8188'));
 // Wall shelf of trophies, medals and small credentials.
 box(225,19,70,35,themeTone('#4c576e','#6d343b'),themeTone('#20293c','#4b1219'));r(227,21,66,29,themeTone('#303b50','#581f26'));r(226,50,69,4,themeTone('#8994a9','#9b6269'));
 trophy(231,31);trophy(248,26,themeTone('#eac88b','#c48b92'));trophy(265,32,themeTone('#b9c9da','#c1888f'));
 box(281,32,9,17,themeTone('#909fb5','#a26970'));r(283,34,5,5,themeTone('#c5d8e7','#cc939a'));r(283,43,5,2,themeTone('#f0d19a','#cb9299'));
 r(229,23,62,1,themeTone('#88a2c5','#a36a71'));
 // Bed with padded headboard, navy check duvet.
 shadow(24,64,75,96);box(24,61,75,100,themeTone('#3b4257','#5e252c'));box(27,64,69,17,themeTone('#4f5e79','#723940'));r(30,67,63,10,themeTone('#657693','#844b52'));
 for(let x=31;x<94;x+=10)r(x,69,1,7,themeTone('#43536e','#6a3138'));
 box(29,80,65,76,themeTone('#a8b1bd','#978f92'));box(34,83,55,18,themeTone('#c4ced9','#aca4a7'));r(37,85,49,3,themeTone('#d8e0e7','#bab2b5'));r(38,97,48,1,themeTone('#9aa9c0','#aa7178'));
 box(31,105,61,49,themeTone('#354762','#61282f'));r(33,107,57,4,themeTone('#7185a2','#8e555c'));
 for(let y=112;y<151;y+=9)for(let x=34;x<89;x+=9)if(((x-34)/9+(y-112)/9)%2===0)r(x,y,8,8,themeTone('#475d7b','#70373e'));
 r(34,150,55,3,themeTone('#7790b3','#965d64'));r(28,154,67,4,themeTone('#65718a','#81484f'));
 // Pillow stripe + folded blanket, bedside LED lamp.
 r(42,86,2,10,themeTone('#879bb4','#9f666d'));r(80,86,2,10,themeTone('#879bb4','#9f666d'));r(34,132,55,1,themeTone('#7b8eac','#955c63'));r(34,135,55,1,themeTone('#536b8e','#7b4249'));
 box(24,66,12,25,themeTone('#424b5d','#642b32'));box(24,65,12,16,themeTone('#777f8e','#726a6d'));r(28,67,4,8,themeTone('#526179','#743b42'));r(26,64,8,5,themeTone('#c9e0f4','#d1989f'));
 // Large esports desk with two monitors, full RGB keyboard, mouse, headset and glass PC tower.
 shadow(207,65,87,49);box(207,64,87,50,themeTone('#242c3d','#342c2f'));box(207,64,87,34,themeTone('#4e596f','#6f363d'));
 r(209,66,83,2,themeTone('#73819c','#8c535a'));r(209,96,83,1,themeTone('#8aa9d6','#a86f76'));
 box(211,69,31,24,themeTone('#222b3c','#4d141b'));box(214,72,25,17,themeTone('#586c8c','#7c434a'),themeTone('#151c2b','#292124'));
 r(215,73,23,15,themeTone('#253e60','#592027'));r(216,74,8,2,themeTone('#7aaac8','#a66d74'));r(216,78,11,1,themeTone('#b5cbd9','#c28990'));r(216,81,8,1,themeTone('#668cbb','#925960'));r(216,84,16,1,themeTone('#526f98','#7d444b'));
 box(243,65,37,28,themeTone('#20283b','#4b1219'));box(246,68,31,21,themeTone('#3e5477','#6a3138'),themeTone('#191f30','#2b2326'));
 r(247,69,29,19,themeTone('#293e63','#5a2128'));r(249,72,19,1,themeTone('#87b4d8','#ae757c'));r(249,75,6,8,themeTone('#567ca4','#864d54'));r(257,79,4,4,themeTone('#8d9fc9','#a36a71'));r(263,76,5,7,themeTone('#a99ccd','#a66d74'));r(270,73,4,10,themeTone('#6caebb','#a56c73'));r(248,85,26,1,themeTone('#829bb7','#9e656c'));
 r(225,93,4,4,themeTone('#252c3d','#352d30'));r(221,96,12,2,themeTone('#252c3d','#352d30'));r(259,93,4,4,themeTone('#252c3d','#352d30'));r(254,96,14,2,themeTone('#252c3d','#352d30'));
 // RGB keyboard with individual colored keys, mouse mat and mouse.
 box(219,100,38,9,themeTone('#263148','#51181f'));for(let y=102;y<107;y+=2)for(let x=221;x<255;x+=3)r(x,y,2,1,[themeTone('#9baded','#ae757c'),themeTone('#82c5df','#b77e85'),themeTone('#b4a0d7','#aa7178'),themeTone('#b7d0e4','#c58c93')][Math.floor((x-221)/9)%4]);
 r(231,107,13,1,themeTone('#86a8d5','#a76e75'));box(260,98,15,12,themeTone('#303b53','#592027'));oct(265,99,6,9,themeTone('#a3b4ce','#b27980'),2);r(267,101,1,3,themeTone('#5379a9','#844b52'));
 // Vertical PC tower on the right (visible glass panel and two RGB fans).
 box(278,75,16,33,themeTone('#252b3b','#342c2f'));box(280,78,12,24,themeTone('#3b4e64','#652c33'));fan(281,79,10,themeTone('#9db4e9','#b27980'));fan(281,91,10,themeTone('#66b5cd','#a97077'));
 r(280,104,12,1,themeTone('#a79ed9','#a76e75'));r(290,76,2,1,themeTone('#8bd5db','#c0878e'));
 // Headphone hook and small soundbar, cable accent.
 r(211,94,4,8,themeTone('#272b3d','#342c2f'));r(208,96,3,6,themeTone('#9fa9c4','#ab7279'));r(215,96,3,6,themeTone('#9fa9c4','#ab7279'));r(210,93,6,2,themeTone('#a2a9bb','#928a8d'));
 r(209,112,83,1,themeTone('#809bd0','#9f666d'));r(210,114,80,1,themeTone('#6b8aba','#91585f'));
 // Racing style gaming chair.
 shadow(234,120,34,24);oct(235,116,32,22,themeTone('#242d40','#4e151c'),3);oct(238,118,26,17,themeTone('#4e6180','#743b42'),3);
 r(240,119,3,13,themeTone('#9caed1','#ae757c'));r(259,119,3,13,themeTone('#9caed1','#ae757c'));r(247,119,8,2,themeTone('#879bbd','#9f666d'));
 box(240,134,22,8,themeTone('#394d6a','#652c33'));r(250,142,3,5,themeTone('#252c3c','#352d30'));r(243,147,16,2,themeTone('#252c3c','#352d30'));r(241,148,4,2,themeTone('#a6b0c2','#b0777e'));r(258,148,4,2,themeTone('#a6b0c2','#b0777e'));
 // Large low-pile cat gaming rug, border and pale-blue emblem.
 oct(105,139,104,65,themeTone('#2d3b53','#581f26'),5);oct(107,141,100,61,themeTone('#8299bb','#9d646b'),4);oct(110,144,94,55,themeTone('#495d7e','#71383f'),3);
 for(let i=0;i<10;i++){r(114+i*9,142,4,2,themeTone('#a6bbd4','#b67d84'));r(114+i*9,200,4,2,themeTone('#a6bbd4','#b67d84'))}
 r(144,152,7,9,themeTone('#8ca8ce','#a86f76'));r(170,152,7,9,themeTone('#8ca8ce','#a86f76'));oct(140,160,41,24,themeTone('#8ca8ce','#a86f76'),5);
 r(150,167,3,4,themeTone('#e8e7e2','#c0b8bb'));r(169,167,3,4,themeTone('#e8e7e2','#c0b8bb'));r(160,175,3,2,themeTone('#e8e7e2','#c0b8bb'));star(121,161,themeTone('#b9b8dc','#b87f86'));star(188,184,themeTone('#b0c6de','#be858c'));
 // Beanbag with soft squared shading and folds; pillow on one side.
 shadow(27,179,60,35);oct(25,173,64,42,themeTone('#313e55','#5a2128'),7);oct(27,175,60,38,themeTone('#536e90','#7d444b'),7);
 oct(31,177,52,31,themeTone('#6f88aa','#90575e'),6);oct(35,179,44,23,themeTone('#8199b8','#9d646b'),5);oct(38,181,38,16,themeTone('#8da5c2','#a66d74'),4);
 r(32,201,9,2,themeTone('#415978','#6d343b'));r(40,205,25,2,themeTone('#445b78','#6f363d'));r(70,196,11,2,themeTone('#465c7d','#70373e'));r(34,183,8,2,themeTone('#c0cee0','#c58c93'));r(46,180,17,1,themeTone('#a8bdd7','#b87f86'));
 oct(67,177,16,15,themeTone('#b8c2d1','#a49c9f'),3);oct(69,179,12,11,themeTone('#dce0e3','#bab2b5'),2);r(70,181,7,1,themeTone('#eef0ed','#c6bec1'));
 // Multi-level cat tower: sisal poles, cubby, plush platforms and dangling toy.
 shadow(259,169,36,45);oct(255,206,40,11,themeTone('#343b4b','#40383b'),3);oct(257,207,36,7,themeTone('#7d91a9','#975e65'),2);
 // Lower cubby
 box(263,187,26,23,themeTone('#8090a7','#975e65'));r(264,188,24,3,themeTone('#a6b3c5','#b1787f'));oct(270,194,12,14,themeTone('#343e51','#5b2229'),3);r(273,196,6,10,themeTone('#222c3f','#4d141b'));
 // rope columns
 box(257,171,5,35,themeTone('#b3aa9a','#938b8e'));box(287,164,5,25,themeTone('#b3aa9a','#938b8e'));for(let y=173;y<206;y+=3)r(258,y,3,1,themeTone('#887f75','#746c6f'));for(let y=166;y<189;y+=3)r(288,y,3,1,themeTone('#8e8578','#787073'));
 oct(253,168,23,7,themeTone('#697e9e','#895057'),2);r(256,169,17,2,themeTone('#b3c2d4','#bc838a'));oct(276,159,20,8,themeTone('#697e9e','#895057'),2);r(279,160,14,2,themeTone('#bdc9d9','#c28990'));
 oct(260,181,26,7,themeTone('#6d82a0','#8c535a'),2);r(262,182,22,2,themeTone('#b5c1d3','#bc838a'));r(280,167,1,11,themeTone('#d1c9b7','#c38a91'));oct(278,177,5,5,themeTone('#e8c9b2','#c68d94'),1);
 // Food and water beside the cat tower.
 oct(241,207,11,6,themeTone('#a4bacd','#b57c83'),2);r(244,208,5,2,themeTone('#728fc0','#965d64'));oct(241,215,11,5,themeTone('#c9a984','#ae757c'),2);r(243,216,7,1,themeTone('#80674f','#7c434a'));
 // Door threshold and a little blue night light.
 box(143,219,42,8,themeTone('#344157','#5d242b'));r(145,220,38,5,themeTone('#7c8ca4','#945b62'));r(151,221,26,1,themeTone('#a3b5cb','#b27980'));
}
function drawCat(ctx,t=0){
 // A cream-and-gray kitten resting beside the tower, with an idle tail flick and blink.
 const x=222,y=196,phase=Math.floor(t/400)%4,blink=Math.floor(t/100)%46===40;
 const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
 const outline=themeTone('#46505e','#4f474a'),gray=themeTone('#818d9d','#955c63'),cream=themeTone('#e8d6bf','#ce959c'),white=themeTone('#f1e4d0','#d89fa6');
 r(1,13,19,3,themeTone('#33425855','#5d242b55'));
 // tail curl
 r(15,8,5,3,outline);r(18,5-(phase===1?1:0),3,5,outline);r(19,5-(phase===1?1:0),1,4,gray);r(16,9,3,1,gray);
 // body
 r(5,7,12,8,outline);r(6,8,10,6,gray);r(7,10,6,4,white);r(5,14,4,2,outline);r(12,14,4,2,outline);r(6,14,3,1,cream);r(12,14,3,1,cream);
 // ears and head facing left / front
 r(1,0,4,6,outline);r(8,0,4,6,outline);r(2,1,2,4,gray);r(9,1,2,4,gray);r(2,2,1,2,themeTone('#d8a7a9','#b1787f'));r(10,2,1,2,themeTone('#d8a7a9','#b1787f'));
 r(1,4,12,7,outline);r(2,5,10,5,cream);r(3,4,4,3,gray);r(8,4,3,2,gray);r(4,9,6,2,white);
 r(4,7,2,blink?1:2,themeTone('#46505e','#4f474a'));r(9,7,2,blink?1:2,themeTone('#46505e','#4f474a'));r(7,9,1,1,themeTone('#be9191','#a0676e'));
 r(0,9,3,1,themeTone('#c6c8d0','#a9a1a4'));r(11,9,3,1,themeTone('#c6c8d0','#a9a1a4'));
}
function drawPlayer(ctx,p,moving){
 const x=Math.round(p.x)-11,y=Math.round(p.y)-27,step=moving?Math.floor(p.walk*8)%2:0;
 const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
 const dark=themeTone('#645b6c','#5a5255'),hair=themeTone('#a2a2ab','#8d8588'),shade=themeTone('#83818f','#756d70'),hi=themeTone('#c7c4ca','#a79fa2'),skin=themeTone('#ffe4cd','#daa1a8'),blue=themeTone('#9fbbd4','#b57c83'),blueD=themeTone('#6d8da9','#925960');
 r(5,27,13,2,themeTone('#b8949b65','#a1686f65'));r(7,26,9,3,themeTone('#aa898e55','#99606755'));
 // tiny shoes and coat; step toggles both feet
 r(6,22,4,5+(step?1:0),dark);r(12,22,4,5+(moving&&!step?1:0),dark);
 r(6,22,4,3,themeTone('#c2c7d7','#a8a0a3'));r(12,22,4,3,themeTone('#c2c7d7','#a8a0a3'));
 r(4,16,14,8,dark);r(5,17,12,7,blue);r(8,18,6,6,themeTone('#b7cddd','#c38a91'));r(8,16,6,2,blueD);r(5,20,2,4,blueD);r(15,20,2,4,blueD);
 r(3,18,2,4,skin);r(18,18,2,4,skin);
 // gray cat ears and chibi head silhouette.
 r(3,0,5,6,dark);r(14,0,5,6,dark);r(4,1,3,5,shade);r(15,1,3,5,shade);r(5,2,2,3,themeTone('#d9b2be','#b87f86'));r(15,2,2,3,themeTone('#d9b2be','#b87f86'));
 r(4,4,15,2,dark);r(2,6,19,10,dark);r(4,16,15,2,dark);
 r(4,5,15,2,hair);r(3,7,17,8,hair);r(5,15,13,2,hair);
 if(p.dir==='up'){
   r(5,6,12,2,hi);r(5,8,4,5,shade);r(13,8,5,7,shade);r(8,12,6,5,hair);
 }else{
   const side=p.dir==='left'?-1:p.dir==='right'?1:0;
   r(6+side,9,12,6,skin);r(7+side,15,10,2,skin);
   r(4+side,7,8,3,hair);r(5+side,10,4,4,hair);r(10+side,7,8,2,shade);r(15+side,8,3,4,hair);
   r(5,6,5,1,hi);r(6,7,2,1,hi);
   if(side<=0){r(8,11,2,3,themeTone('#ad7b44','#8e555c'));r(8,11,1,1,themeTone('#fff4cd','#e2a9b0'));}
   if(side>=0){r(14,11,2,3,themeTone('#ad7b44','#8e555c'));r(14,11,1,1,themeTone('#fff4cd','#e2a9b0'));}
   r(7+side,14,2,1,themeTone('#ecaeb1','#b98087'));r(15+side,14,2,1,themeTone('#ecaeb1','#b98087'));r(11+side,15,2,1,themeTone('#a46968','#854c53'));
 }
}
if(typeof module==='object'&&module.exports){module.exports={W,H,spawn,canWalk,move,drawRoom,drawPlayer,drawCat};return;}
const consoleEl=document.querySelector('.collection-console');if(!consoleEl)return;
const modal=document.createElement('dialog');modal.className='pixel-room';modal.setAttribute('aria-label','磁铁 King 的像素卧室');
modal.innerHTML=`<div class="pr-header"><div><small>TKING / LITTLE ROOM</small><strong>磁铁 King 的卧室</strong></div><button type="button" class="pr-close" aria-label="关闭">×</button></div>
<div class="pr-layout"><aside class="pr-note"><div class="pr-note-title"><strong>便签</strong><button type="button" class="pr-note-edit" aria-label="编辑便签">✎</button></div><div class="pr-note-scroll"><canvas class="pr-note-canvas" width="132" height="174" aria-label="便签内容"></canvas><textarea class="pr-note-input" aria-label="编辑便签文字" maxlength="500" hidden></textarea></div><div class="pr-note-footer"><button type="button" class="pr-save" hidden>保存便签</button><small class="pr-note-status" role="status"></small></div></aside>
<div class="pr-scene"><canvas class="pr-room-canvas" width="320" height="240" tabindex="0" aria-label="像素卧室。按上下左右键移动角色。"></canvas><div class="pr-bottom"><span>↑ ↓ ← → 移动</span><button type="button" class="pr-image-edit">✎ 更换游戏机图片</button><input type="file" class="pr-image-file" accept="image/*" hidden><small class="pr-image-status" role="status"></small></div><div class="pr-touch" aria-label="方向键"><button type="button" data-key="ArrowUp" aria-label="上">↑</button><button type="button" data-key="ArrowLeft" aria-label="左">←</button><button type="button" data-key="ArrowDown" aria-label="下">↓</button><button type="button" data-key="ArrowRight" aria-label="右">→</button></div></div></div>`;
document.body.append(modal);
const $=s=>modal.querySelector(s),canvas=$('.pr-room-canvas'),ctx=canvas.getContext('2d'),note=$('.pr-note-canvas'),input=$('.pr-note-input'),save=$('.pr-save'),file=$('.pr-image-file');
const bg=document.createElement('canvas');bg.width=W;bg.height=H;let roomDirty=true;
let p={...spawn},keys=new Set(),frame=0,last=0;
/* Analogue no-signal snow, generated only while the television is open.
   Reuse one image buffer; no external animation files, no flash frames. */
const noiseW=512,noiseH=384;
let noiseFrame=null,noiseSeed=0x1975f31,noiseTick=0,noiseLast=0;
const noiseMotion=matchMedia('(prefers-reduced-motion: reduce)');
function randomBits(){
 noiseSeed^=noiseSeed<<13;noiseSeed^=noiseSeed>>>17;noiseSeed^=noiseSeed<<5;
 return noiseSeed>>>0;
}
function drawNoise(){
 if(!noiseFrame)noiseFrame=ctx.createImageData(noiseW,noiseH);
 const d=noiseFrame.data;
 const sweep=(noiseTick*5)%(noiseH+128)-64;
 let i=0;
 for(let y=0;y<noiseH;y++){
  const r=randomBits(), rowDrift=((r>>>24)&15)-7;
  const band=Math.max(0,1-Math.abs(y-sweep)/42);
  const scan=(y%3===2?-12:0);
  let prev=0;
  for(let x=0;x<noiseW;x++){
   const n=randomBits(), grain=n&255;
   // Fine luminance noise with a little neighbouring-pixel correlation.
   const raw=0.78*grain+0.22*prev;prev=grain;
   const edge=Math.min(1,Math.min(x,noiseW-1-x)/45,Math.min(y,noiseH-1-y)/37);
   const tear=(r&127)===0 ? 17 : 0;
   const value=Math.max(16,Math.min(216,(28+raw*.70+rowDrift+scan+tear+band*18)*(.79+.21*edge)));
   d[i++]=value;d[i++]=value;d[i++]=value;d[i++]=255;
  }
 }
 ctx.putImageData(noiseFrame,0,0);noiseTick++;
}
function noiseLoop(t){
 if(!modal.open||!isScarlet()||noiseMotion.matches){frame=0;return;}
 if(!document.hidden && t-noiseLast>=66){noiseLast=t;drawNoise();}
 frame=requestAnimationFrame(noiseLoop);
}
const isScarlet=()=>window.TKingProfile.mode==='scarlet';
function loop(t){
 if(!modal.open||isScarlet())return;
 const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
 const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
 const moving=move(p,dx,dy,dt);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(bg,0,0);if(p.y<211){drawPlayer(ctx,p,moving);drawCat(ctx,t);}else{drawCat(ctx,t);drawPlayer(ctx,p,moving);}
 frame=requestAnimationFrame(loop);
}
function stop(){cancelAnimationFrame(frame);frame=0;keys.clear();last=0;noiseLast=0;noiseFrame=null;}
const noteKey='tking-pixel-room-note-v1';
const defaultNote='今天也要加油呀！\n\n这里是磁铁的秘密小房间。';let noteText;
function reloadNote(){noteText=defaultNote;try{const saved=window.TKingProfile.storage.getItem(noteKey);if(saved!==null)noteText=saved;}catch(e){}}
reloadNote();
function renderNote(){
 const w=132,pad=7,lineHeight=18,lines=[];
 let c=note.getContext('2d');c.font='13px "Microsoft YaHei", "PingFang SC", sans-serif';
 noteText.split('\n').forEach(part=>{
   let line='';
   for(const char of Array.from(part)){
     if(line&&c.measureText(line+char).width>w-pad*2){lines.push(line);line=char;}else line+=char;
   }
   lines.push(line);
 });
 note.height=Math.max(174,lines.length*lineHeight+14);
 c=note.getContext('2d');c.font='13px "Microsoft YaHei", "PingFang SC", sans-serif';c.textBaseline='top';c.fillStyle=themeTone('#896978','#f2e6e8');
 lines.forEach((line,i)=>c.fillText(line,pad,pad+lineHeight*i));
 // Quantize antialiased glyph edges to produce crisp bitmap text for any editable language.
 const im=c.getImageData(0,0,note.width,note.height);
 for(let i=0;i<im.data.length;i+=4){const a=im.data[i+3];im.data[i]=137;im.data[i+1]=105;im.data[i+2]=120;im.data[i+3]=a>=100?255:0;}
 c.putImageData(im,0,0);note.setAttribute('aria-label',noteText);
}
window.addEventListener('tking:themechange',()=>{
 reloadNote();roomDirty=true;
 $('.pr-image-edit').textContent=window.TKingProfile.mode==='scarlet'?'✎ 更换电视机图片':'✎ 更换游戏机图片';
 if(modal.open){drawRoom(bg.getContext('2d'));roomDirty=false;renderNote();}
});
function editNote(){
 keys.clear();input.value=noteText;input.hidden=false;note.hidden=true;save.hidden=false;input.focus();
}
function saveNote(){
 if(input.hidden)return;
 noteText=input.value;
 try{window.TKingProfile.storage.setItem(noteKey,noteText);$('.pr-note-status').textContent='已保存';}
 catch(e){$('.pr-note-status').textContent='储存失败，请检查浏览器空间';return;}
 input.hidden=true;note.hidden=false;save.hidden=true;renderNote();canvas.focus({preventScroll:true});
}
$('.pr-note-edit').onclick=()=>input.hidden?editNote():saveNote();save.onclick=saveNote;
window.addEventListener('tking:beforethemechange',event=>{if(!input.hidden){saveNote();if(!input.hidden)event.preventDefault();}});
let imageVersion=0;
$('.pr-image-edit').textContent=window.TKingProfile.mode==='scarlet'?'✎ 更换电视机图片':'✎ 更换游戏机图片';
$('.pr-image-edit').onclick=()=>{keys.clear();file.click();};
file.onchange=()=>window.TKingProfile.track((async()=>{
 const selected=file.files?.[0];if(!selected)return;const version=++imageVersion;file.value='';$('.pr-image-status').textContent='保存中…';
 try{const blob=await compressImage(selected);if(version!==imageVersion)return;await imageDbRequest('readwrite','put','collection-console-screen-v1',blob);if(version!==imageVersion)return;await updateOneVisual('collection-console-screen-v1',blob);$('.pr-image-status').textContent='已保存';}
 catch(e){$('.pr-image-status').textContent='保存失败，请重试';}
})());
let consoleEnterToken=0,consoleOpening=false;
function open(){
 if(modal.open||consoleOpening)return;
 consoleOpening=true;
 // Prepaint the first room frame and note before launching the screen animation.
 const broken=isScarlet();
 p={...spawn};keys.clear();last=0;renderNote();
 canvas.classList.toggle('tk-no-signal',broken);
 canvas.width=broken?noiseW:W;canvas.height=broken?noiseH:H;
 ctx.imageSmoothingEnabled=false;
 if(broken){noiseTick=0;noiseLast=0;drawNoise();}
 else {
  if(roomDirty){drawRoom(bg.getContext('2d'));roomDirty=false;}
  ctx.drawImage(bg,0,0);
  if(p.y<211){drawPlayer(ctx,p,false);drawCat(ctx,performance.now());}else{drawCat(ctx,performance.now());drawPlayer(ctx,p,false);}
 }
 $('.pr-bottom span').textContent=broken?'无信号 · 无法操控':'↑ ↓ ← → 移动';
 canvas.setAttribute('aria-label',broken?'电视机无信号，黑白雪花屏，无法操控':'像素卧室。按上下左右键移动角色。');
 const enter=()=>{
  consoleOpening=false;
  if(modal.open)return;
  const token=++consoleEnterToken;modal.classList.add('tk-console-enter','tk-console-ready');modal.showModal();canvas.focus({preventScroll:true});if(!broken)frame=requestAnimationFrame(loop);else if(!noiseMotion.matches)frame=requestAnimationFrame(noiseLoop);
  setTimeout(()=>{if(token===consoleEnterToken)modal.classList.remove('tk-console-enter');},780);
 };
 if(window.TKingCutscene){if(!window.TKingCutscene.play('console',consoleEl,enter,true))consoleOpening=false;}else enter();
}
consoleEl.addEventListener('click',open);
consoleEl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
$('.pr-close').onclick=()=>{if(!input.hidden)saveNote();modal.close();};
modal.addEventListener('close',()=>{consoleEnterToken++;modal.classList.remove('tk-console-enter','tk-console-ready');if(!input.hidden)saveNote();stop();consoleEl.focus({preventScroll:true});});
modal.addEventListener('click',e=>{if(e.target===modal){if(!input.hidden)saveNote();modal.close();}});
document.addEventListener('keydown',e=>{
 if(!modal.open||!e.key.startsWith('Arrow')||e.target===input||e.target===file)return;
 e.preventDefault();e.stopImmediatePropagation();if(!isScarlet())keys.add(e.key);
},true);
document.addEventListener('keyup',e=>{keys.delete(e.key);},true);
noiseMotion.addEventListener?.('change',()=>{
 if(!modal.open||!isScarlet())return;
 cancelAnimationFrame(frame);frame=0;
 if(!noiseMotion.matches)frame=requestAnimationFrame(noiseLoop);
});
window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
modal.querySelectorAll('[data-key]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{if(isScarlet())return;e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>b.addEventListener(type,()=>keys.delete(b.dataset.key)));
});
})();
