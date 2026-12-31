/* TKing — a finger-written message on a chilled, condensed glass pane.
   No external services or webfonts are required. */
(() => {
  'use strict';
const themeTone=(normal,scarlet)=>globalThis.TKingTheme?.color(normal,scarlet)??normal;
  const form = document.getElementById('worldChatCompose');
  const input = document.getElementById('worldChatMessage');
  const overlay = document.getElementById('fogWriting');
  if (!form || !input || !overlay) return;
  const close = document.getElementById('fogWritingClose');
  const send = document.getElementById('worldChatSend');
  const surface = document.getElementById('fogGlassSurface');
  const base = document.getElementById('fogMaskBase');
  const maskStrokes = document.getElementById('fogMaskStrokes');
  const wet = document.getElementById('fogWetStrokes');
  const wetSvg = document.getElementById('fogWetWriting');
  const condensation = document.getElementById('fogCondensation');
  const readout = document.getElementById('fogReadout');
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let session = null, animation = 0, fading = 0;
  let composing = false;
  // Original single-line glyph paths in conventional pen order.
  // Each semicolon is one stroke. The coordinates describe a 100x100 writing square.
  const handwriting = {
    '一':'16,50 85,48',
    '二':'25,27 77,26;13,73 88,71',
    '三':'26,18 77,17;30,47 74,46;13,80 87,78',
    '十':'13,42 87,40;51,10 50,90',
    '人':'50,13 48,40 35,66 13,85;51,39 64,64 88,85',
    '大':'15,40 86,39;50,12 50,47 37,70 14,87;51,45 65,70 89,87',
    '小':'51,14 51,79 45,88 34,84;32,42 22,61 12,70;68,42 85,66',
    '中':'20,32 20,66;20,32 81,30 80,65;20,64 80,64;50,10 50,89',
    '王':'20,18 80,17;25,49 76,47;50,18 50,81;12,82 88,80',
    '天':'20,20 80,18;12,43 88,41;50,20 50,46 39,70 16,88;51,48 66,73 88,87',
    '你':'27,12 20,34 9,49;20,34 19,88;53,12 42,32 31,44;43,31 84,29 80,43;58,38 58,81 51,88 41,83;43,52 32,70;71,52 87,71',
    '好':'30,12 22,39 14,60 33,68 44,81;10,40 45,39 39,60 26,77 12,88;55,20 85,18 72,35 69,40;49,53 91,51;68,39 68,82 62,88 52,84',
    '我':'15,22 39,14 53,10;9,44 88,42;34,19 34,80 29,88 18,82;10,69 48,56;58,10 60,43 68,66 80,84 89,78;86,51 67,71 49,84;75,17 85,28',
    '爱':'23,17 51,12 79,9;27,22 33,31;46,20 52,30;70,19 64,31;16,38 12,49;16,38 86,37 83,49;27,52 72,51;46,42 42,61 27,77 11,87;40,65 76,63 63,78 39,88;41,68 61,79 87,89',
    '心':'23,50 18,66 12,73;36,39 35,70 43,81 70,82 78,70;48,24 59,40;73,44 88,63',
    '开':'19,20 81,18;11,46 88,44;39,20 39,55 30,77 16,88;66,20 66,89',
    '加':'27,13 27,44 20,69 10,86;9,35 48,34 44,78 39,84 30,81;60,34 60,76;60,34 87,32 86,75;60,75 86,74',
    '油':'11,15 25,25;7,41 20,48;11,82 24,59;37,30 37,86;37,30 88,29 87,84;62,12 62,84;37,56 87,55;37,84 87,83',
    '磁':'10,19 43,18;28,19 20,45 8,61;16,46 16,77;16,46 40,45 39,76;16,76 39,75;56,14 62,27;80,10 72,27;47,32 91,31;61,37 49,58 64,56;69,43 49,77 72,74;63,66 74,82;82,36 70,57 83,56;91,42 73,77 92,73;85,66 94,82',
    '铁':'26,11 18,31 10,41;20,28 41,27;16,43 38,42;12,58 42,57;27,43 27,82 43,72;60,14 54,30 48,39;56,31 87,30;49,52 92,51;73,11 73,49 66,70 49,87;72,52 82,72 94,86',
    '最':'28,12 28,42;28,12 76,11 75,42;28,27 75,26;28,42 75,41;9,52 91,51;20,52 20,80;20,62 49,61;20,72 49,71;10,82 49,77;49,52 49,90;58,62 87,61 78,76 57,88;60,65 72,78 91,89',
    '棒':'28,11 28,90;8,33 47,32;28,36 17,57 6,67;28,43 41,57;49,20 90,19;53,34 88,33;46,47 94,46;70,11 66,42 56,57 45,67;73,46 82,59 95,67;54,67 88,66;50,79 91,78;71,59 71,91',
    '真':'49,8 49,31;22,20 79,19;28,32 28,70;28,32 72,31 72,69;28,44 72,43;28,56 72,55;11,70 89,69;37,77 18,91;62,77 84,90',
    '的':'23,13 17,28;13,29 13,81;13,29 40,28 39,80;13,54 39,53;13,80 39,79;65,12 55,32 45,42;57,29 86,28 85,76 79,86 65,82;59,46 72,61',
    '很':'23,13 10,30;30,31 20,46 8,56;19,44 19,89;43,17 43,44;43,17 81,16 81,43;43,31 81,30;43,43 81,42;43,43 43,83 61,71;85,50 69,62;55,47 65,68 88,86',
    '可':'14,20 88,19;28,37 28,63;28,37 58,36 58,62;28,62 58,61;78,20 78,81 71,88 58,82',
    '喜':'49,9 49,43;21,20 79,19;27,34 74,33;31,44 31,57;31,44 70,43 70,57;31,56 70,56;38,61 44,70;65,61 59,70;15,71 86,70;25,78 25,93;25,78 76,77 76,93;25,92 76,92',
    '欢':'8,27 42,26 33,50 25,66 10,80;14,41 38,72;61,12 51,32 43,42;52,29 90,28 81,42;69,34 68,56 59,76 43,87;69,56 81,76 93,88',
    '快':'23,11 23,91;12,36 8,57;30,31 40,42;48,34 83,33 83,55;41,55 94,54;62,12 62,55 53,75 40,88;62,57 76,76 94,88',
    '乐':'75,12 45,17 23,22;23,22 17,46 81,45;50,23 50,81 43,88 32,83;32,57 16,78;67,58 86,77',
    '幸':'49,9 49,43;24,20 76,19;15,39 86,38;29,45 37,58;73,45 64,58;17,60 85,59;25,74 77,73;50,60 50,91',
    '福':'13,11 28,23;7,35 34,34 24,50 9,61;22,50 22,90;26,50 36,60;43,18 91,17;49,30 49,46;49,30 85,29 85,45;49,46 85,45;44,57 44,88;44,57 92,56 92,88;68,57 68,88;44,72 92,71;44,88 92,87',
    '今':'49,12 32,32 8,45;50,12 65,32 91,45;43,35 58,44;24,54 76,53 58,87',
    '也':'21,28 21,77 27,84 79,84 90,73;10,43 83,27 81,59 73,67 65,63;50,12 50,69',
    '要':'17,16 83,15;25,27 25,47;25,27 76,26 76,47;42,16 42,47;59,16 59,47;25,47 76,46;46,49 35,64 26,76 64,85 80,91;13,65 86,64;66,65 55,78 32,88 12,92',
    '呀':'9,24 9,72;9,24 34,23 34,71;9,71 34,70;44,22 91,21;53,25 47,44 88,43;73,22 73,81 67,88 54,83;72,43 62,62 43,77',
    '吧':'9,25 9,71;9,25 34,24 34,70;9,71 34,70;47,19 47,76 54,84 85,83 92,72;47,19 82,18 82,48;64,19 64,48;47,48 82,47',
    '啦':'8,26 8,70;8,26 29,25 29,69;8,70 29,69;45,12 45,83 39,89 33,85;32,34 58,33;33,61 58,51;75,14 81,24;62,34 91,33;66,45 71,68;88,44 79,73;60,79 95,78',
    '世':'11,34 90,33;30,13 30,80 85,78;54,9 54,60 75,60;75,13 75,60',
    '界':'24,12 24,51;24,12 77,11 77,50;50,12 50,50;24,30 77,29;24,51 77,50;49,51 33,65 8,75;52,51 67,64 92,74;37,67 36,82 26,92;65,66 65,93',
    '馆':'24,12 16,31 7,41;16,28 39,27 33,42;22,39 22,82 40,71;64,11 72,22;47,28 44,42;47,28 91,27 87,40;53,44 53,89;53,44 82,43 82,61;53,61 82,60;53,70 87,69 87,89;53,88 87,87',
    '收':'17,18 15,72 43,58;43,10 43,90;67,12 58,35 49,46;58,33 92,32;77,32 70,61 61,76 45,88;59,43 71,67 93,88',
    '藏':'15,18 85,17;34,9 34,27;67,9 67,27;18,34 18,69 9,88;18,34 84,33;38,44 38,77;38,44 62,43;38,53 60,53 60,64;38,64 60,64;38,77 64,76;50,44 50,53;50,64 50,77;73,23 73,51 79,73 88,88 94,78;91,45 82,68 66,84;83,25 92,32',
    '奇':'18,29 81,28;49,10 48,29 35,43 18,50;50,29 65,42 83,48;10,58 90,57;26,66 26,83;26,66 55,65 55,82;26,82 55,81;76,58 76,85 70,91 57,86',
    '想':'27,10 27,58;8,28 45,27;27,28 16,44 6,52;27,35 42,49;51,13 51,57;51,13 88,12 88,57;51,27 88,26;51,41 88,40;51,57 88,56;19,66 9,82;35,64 35,83 42,89 72,89 80,80;49,62 58,74;80,63 91,81',
    '梦':'26,8 26,49;9,24 43,23;26,24 16,40 7,46;26,33 42,44;69,8 69,49;51,23 91,22;69,23 55,40 47,46;69,32 88,46;48,48 37,61 22,69;37,60 79,59 63,76 42,87 19,94;39,64 53,75',
    '送':'11,12 26,26;13,42 28,41 28,72;8,86 28,72 46,84 90,85;46,15 54,28;78,13 69,27;39,32 85,31;36,50 90,49;64,32 64,51 52,65 38,73;63,51 78,67 88,72',
    '给':'23,12 10,35 28,33;32,24 9,54 34,50;10,76 35,64;62,12 47,31 38,39;63,12 76,28 92,39;49,43 82,42;48,57 48,85;48,57 85,56 85,85;48,85 85,84',
    '谢':'15,12 28,24;8,39 26,38 26,76 38,68;53,12 47,23;42,23 68,22 68,77 62,84 54,80;42,23 42,65;42,36 68,35;42,49 68,48;36,64 71,60;63,55 48,75 34,83;79,35 96,34;89,13 89,82 84,88 77,84;76,46 82,60',
    '风':'22,18 22,55 16,76 7,88;22,18 79,17 79,54 85,78 93,86 98,73;35,31 63,65;66,31 54,52 34,74',
    '雪':'20,13 80,12;13,28 10,43;13,28 88,27 85,42;50,13 50,52;23,36 36,40;23,46 36,51;64,36 78,40;64,46 78,51;25,62 79,61 78,87;25,74 78,73;25,87 78,86',
    '好':'30,12 22,39 14,60 33,68 44,81;10,40 45,39 39,60 26,77 12,88;55,20 85,18 72,35 69,40;49,53 91,51;68,39 68,82 62,88 52,84',
    '说':'13,13 28,25;7,42 26,41 26,80 40,69;48,15 56,27;81,13 73,27;44,33 44,56;44,33 87,32 87,55;44,56 87,55;57,56 54,73 42,87;75,57 75,82 80,87 90,85 94,75',
    '在':'15,30 88,29;43,11 35,40 20,60 7,70;28,48 28,91;43,57 83,56;63,40 63,83;38,84 90,83',
    '这':'11,12 26,26;8,41 27,40 27,72;8,87 27,72 47,84 91,84;60,12 68,24;42,29 89,28;77,30 66,50 46,65;51,39 72,57 89,68',
    '里':'22,12 22,53;22,12 79,11 78,53;22,32 78,31;22,53 78,52;50,12 50,83;15,69 85,68;9,84 92,83',
    '留':'16,17 39,10;16,17 15,46 43,33;30,25 43,42;51,17 88,16 85,44 79,48 68,43;62,17 59,35 48,46;22,57 22,89;22,57 80,56 80,89;50,57 50,89;22,73 80,72;22,89 80,88',
    '晚':'11,21 11,77;11,21 37,20 37,77;11,49 37,48;11,77 37,76;62,11 50,32 42,39;54,27 81,26 70,41;49,41 49,62;49,41 87,40 87,61;49,62 87,61;66,45 65,65 53,80 39,88;76,62 76,84 82,89 91,87 95,78',
    '安':'48,9 57,21;19,28 14,42;19,28 85,27 82,41;45,41 35,60 25,73 61,84 83,92;12,60 89,59;67,60 56,77 36,88 12,92',
    '日':'24,15 24,84;24,15 76,14 76,84;24,49 76,48;24,84 76,83',
    '明':'11,20 11,77;11,20 41,19 41,77;11,49 41,48;11,77 41,76;55,15 55,54 49,74 38,89;55,15 86,14 86,81 79,88 66,83;55,37 86,36;55,59 86,58',
    '月':'30,14 30,54 23,75 12,88;30,14 77,13 77,80 70,88 58,84;30,36 77,35;30,58 77,57',
    '星':'26,12 26,49;26,12 75,11 75,48;26,30 75,29;26,49 75,48;36,51 27,65 13,72;29,63 84,62;53,51 53,85;29,74 78,73;12,87 89,86',
    '光':'50,10 50,43;23,18 36,36;77,16 64,36;12,46 88,45;37,47 34,69 18,84;64,47 64,79 70,85 86,85 93,74',
    '真':'49,8 49,31;22,20 79,19;28,32 28,70;28,32 72,31 72,69;28,44 72,43;28,56 72,55;11,70 89,69;37,77 18,91;62,77 84,90',
    '不':'13,21 87,20;53,21 38,42 15,61;49,39 49,90;62,44 88,70',
    '是':'26,12 26,45;26,12 74,11 74,44;26,28 74,27;26,45 74,44;12,56 88,55;50,56 50,84;50,70 77,69;35,63 32,76 14,89;33,76 54,84 89,87',
    '有':'14,26 86,25;48,10 37,38 18,59 8,65;32,43 32,90;32,43 78,42 78,82 72,88 62,84;32,59 78,58;32,75 78,74',
    '没':'12,13 26,24;8,37 22,47;12,82 25,60;46,16 46,30 38,43;46,16 75,15 75,33 81,39 89,38;39,51 85,50 72,70 53,81 36,88;44,57 58,73 91,87',
    '事':'10,20 90,19;50,9 50,84 44,91 32,86;23,31 23,47;23,31 77,30 77,46;23,47 77,46;24,56 76,55 76,80;11,68 91,67;23,80 76,79',
    '恭':'18,19 81,18;36,10 36,37;64,10 64,37;9,38 91,37;37,38 26,51 8,62;65,38 77,51 94,61;50,53 50,84 44,91 33,86;27,64 15,81;65,63 77,79;79,60 92,73',
    '强':'11,17 38,16 38,38;12,38 38,37;12,38 10,56 39,55 37,82 31,88 22,85;51,15 51,36;51,15 88,14 88,35;51,36 88,35;47,47 47,68;47,47 92,46 92,68;69,36 69,84;47,68 92,67;44,86 90,79;82,72 94,90',
    '帅':'13,22 13,62;32,10 32,49 25,74 11,88;48,30 48,70;48,30 88,29 88,69 82,75 75,71;68,12 68,91',
    '比':'22,16 22,80 44,67;22,42 43,41;59,12 59,76 65,84 85,84 93,72;88,32 74,43 59,47',
    '赛':'49,9 57,20;19,26 15,38;19,26 84,25 81,38;25,40 76,39;39,29 39,56;62,29 62,56;15,56 86,55;39,56 27,66 10,71;62,56 75,66 91,72;28,67 28,84;28,67 73,66 73,83;50,72 50,83 36,89 18,94;61,84 80,94',
    '棒':'28,11 28,90;8,33 47,32;28,36 17,57 6,67;28,43 41,57;49,20 90,19;53,34 88,33;46,47 94,46;70,11 66,42 56,57 45,67;73,46 82,59 95,67;54,67 88,66;50,79 91,78;71,59 71,91',
    '！':'50,15 50,68;50,84 50,86',
    '!':'50,15 50,68;50,84 50,86',
    '。':'42,73 50,70 59,75 60,84 52,89 43,86 42,73',
    '♡':'50,30 36,16 22,16 13,28 16,47 32,65 50,84 68,65 84,47 87,28 78,16 64,16 50,30',
    '❤':'50,30 36,16 22,16 13,28 16,47 32,65 50,84 68,65 84,47 87,28 78,16 64,16 50,30',
    'T':'18,18 82,18;50,18 50,86',
    'K':'24,14 24,87;78,17 24,53;47,40 80,86',
    'k':'28,13 28,87;73,37 28,62;47,49 76,87',
    'i':'51,18 51,21;51,39 51,87',
    'n':'26,40 26,87;26,57 36,42 53,37 68,42 74,58 74,87',
    'g':'72,50 63,39 47,36 33,44 27,58 32,73 47,80 62,73 72,62;72,39 72,88 65,96 48,98 34,91',
    'a':'72,48 62,37 47,36 33,44 28,60 33,76 49,82 63,75 72,62;72,37 72,86',
    'o':'50,35 35,39 26,54 26,68 36,81 50,85 65,80 74,67 74,52 64,39 50,35',
    'y':'25,37 49,76;75,36 49,76 39,92 26,98',
    'e':'26,61 73,61 71,46 60,36 46,38 33,47 27,62 34,76 48,83 65,81 75,73',
    'u':'26,37 26,67 34,80 48,83 65,76 74,64;74,37 74,86',
    'l':'50,12 50,86',
    'v':'25,37 50,86 76,37',
    'm':'18,37 18,86;18,54 30,39 42,38 50,54 50,86;50,54 61,39 73,39 82,54 82,86'
  };
  const pathCache = new Map();
  function manualPaths(value) {
    return value.split(';').map(s => s.trim().split(/\s+/).map(pair => pair.split(',').map(Number)));
  }
  // For characters absent from the small handwritten dataset, trace a local
  // font skeleton into connected pen-like paths (approximate stroke order).
  function fontPaths(ch) {
    const size=84, c=document.createElement('canvas');
    c.width=c.height=size; const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.font='67px "Microsoft YaHei","Noto Sans CJK SC","PingFang SC",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#000';
    ctx.fillText(ch,size/2,size/2+2,size-7);
    const data=ctx.getImageData(0,0,size,size).data;
    const a=new Uint8Array(size*size);
    for(let i=0;i<a.length;i++) a[i]=data[4*i+3]>105?1:0;
    // Zhang–Suen thinning keeps the connected centerline of a glyph.
    const n=[-size,-size+1,1,size+1,size,size-1,-1,-size-1];
    for(let round=0;round<18;round++){
      let changed=false;
      for(let pass=0;pass<2;pass++){
        const remove=[];
        for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
          const i=y*size+x;if(!a[i])continue;
          const p=n.map(d=>a[i+d]), sum=p.reduce((r,v)=>r+v,0);
          if(sum<2||sum>6)continue;
          let transitions=0;for(let j=0;j<8;j++)if(!p[j]&&p[(j+1)%8])transitions++;
          if(transitions!==1)continue;
          if(pass===0?(p[0]*p[2]*p[4]||p[2]*p[4]*p[6]):(p[0]*p[2]*p[6]||p[0]*p[4]*p[6]))continue;
          remove.push(i);
        }
        if(remove.length)changed=true;
        remove.forEach(i=>a[i]=0);
      }
      if(!changed)break;
    }
    const points=[];
    for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++)if(a[y*size+x])points.push(y*size+x);
    if(!points.length)return {paths:[[[49,49],[51,51]]],width:7};
    const near=i=>n.map(d=>i+d).filter(j=>a[j]);
    const seen=new Set(), paths=[];
    const degree=i=>near(i).length;
    const priority=i=>Math.floor(i/size)+i%size*.43;
    const ordered=points.slice().sort((i,j)=>(degree(i)===1?0:1)-(degree(j)===1?0:1)||priority(i)-priority(j));
    const getXY=i=>[i%size*100/size,Math.floor(i/size)*100/size];
    for(const start of ordered){
      if(seen.has(start))continue;
      let line=[start], curr=start, prev=-1;seen.add(curr);
      while(true){
        const choices=near(curr).filter(i=>!seen.has(i));
        if(!choices.length)break;
        if(prev!==-1){
          const px=curr%size-prev%size,py=Math.floor(curr/size)-Math.floor(prev/size);
          choices.sort((i,j)=>{
            const score=v=>px*(v%size-curr%size)+py*(Math.floor(v/size)-Math.floor(curr/size));
            return score(j)-score(i);
          });
        }else choices.sort((i,j)=>priority(i)-priority(j));
        prev=curr;curr=choices[0];line.push(curr);seen.add(curr);
      }
      const poly=line.filter((_,i)=>i%3===0||i===line.length-1).map(getXY);
      if(poly.length===1)poly.push([poly[0][0]+.5,poly[0][1]+.5]);
      paths.push(poly);
    }
    // Drop redundant isolated pixels adjacent to longer paths, not legitimate dots.
    const long=paths.filter(p=>p.length>2), short=paths.filter(p=>p.length<=2);
    const keep=short.filter(p=>!long.some(q=>q.some(v=>Math.hypot(v[0]-p[0][0],v[1]-p[0][1])<3.4)));
    const clean=[...long,...keep].sort((a,b)=>(a[0][1]+a[0][0]*.45)-(b[0][1]+b[0][0]*.45));
    return {paths:clean.length?clean:paths,width:6.4};
  }
  function glyph(ch) {
    if(pathCache.has(ch))return pathCache.get(ch);
    const g=handwriting[ch]?{paths:manualPaths(handwriting[ch]),width:7.6}:fontPaths(ch);
    if(pathCache.size>150)pathCache.clear();
    pathCache.set(ch,g);return g;
  }
  function node(tag,attrs={}){
    const n=document.createElementNS(SVG_NS,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    return n;
  }
  function smoothPath(points) {
    if(points.length===2)return 'M'+points[0].join(' ')+'L'+points[1].join(' ');
    // Gentle hand-drawn easing without rounding sharp Chinese stroke junctions.
    let d='M'+points[0].join(' ');
    for(let i=1;i<points.length-1;i++){
      const a=points[i-1],b=points[i],c=points[i+1];
      const inP=[b[0]+(a[0]-b[0])*.14,b[1]+(a[1]-b[1])*.14];
      const outP=[b[0]+(c[0]-b[0])*.14,b[1]+(c[1]-b[1])*.14];
      d+='L'+inP.join(' ')+'Q'+b.join(' ')+' '+outP.join(' ');
    }
    return d+'L'+points.at(-1).join(' ');
  }
  function getLines(chars,w,h) {
    const maxCols=Math.max(4,Math.min(12,Math.floor(w/88)));
    const cols=Math.min(maxCols,Math.max(1,chars.length));
    const rows=Math.max(1,Math.ceil(chars.length/cols));
    const size=Math.max(29,Math.min(144,(w*.90)/(cols*1.10), (h*.66)/(rows*1.22)));
    return {cols,rows,size,spacing:size*1.10,lineHeight:size*1.25};
  }
  function buildWriting(message,w,h){
    maskStrokes.replaceChildren();wet.replaceChildren();
    const chars=Array.from(message), layout=getLines(chars,w,h);
    const {cols,rows,size,spacing,lineHeight}=layout;
    const top=(h-rows*lineHeight)/2+size*.12;
    let paths=[];
    for(let i=0;i<chars.length;i++){
      const ch=chars[i];if(/\s/.test(ch))continue;
      const row=Math.floor(i/cols), col=i%cols;
      const rowCount=Math.min(cols,chars.length-row*cols);
      const rowChars=chars.slice(row*cols,row*cols+rowCount);
      const advance=c=>size*(/^[A-Za-z0-9]$/.test(c)?.68:/^[!！。,.，?？]$/.test(c)?.60:/\s/.test(c)?.45:1.1);
      const rowWidth=rowChars.reduce((sum,c)=>sum+advance(c),0);
      const left=(w-rowWidth)/2;
      const ox=left+rowChars.slice(0,col).reduce((sum,c)=>sum+advance(c),0)+(advance(ch)-size)/2;
      const oy=top+row*lineHeight+(Math.sin(i*2.4)*size*.026);
      const g=glyph(ch);
      g.paths.forEach((p,index)=>{
        const points=p.map(([x,y])=>[ox+x*size/100,oy+y*size/100]);
        const d=smoothPath(points);
        const strokeWidth=Math.max(3.6,g.width*size/100)*(1+.095*Math.sin(i*2.5+index*3.7));
        const mask=node('path',{d,'stroke-width':strokeWidth});
        const shade=node('path',{d,'stroke-width':strokeWidth*.82,stroke:themeTone('#79545d','#b33147'),'stroke-opacity':'.16'});
        const edge=node('path',{d,'stroke-width':Math.max(1,strokeWidth*.14),stroke:themeTone('#fffcf6','#f8d6db'),'stroke-opacity':'.32',transform:'translate(-.9 -1.2)'});
        maskStrokes.append(mask);wet.append(shade,edge);
        const len=Math.max(1,mask.getTotalLength());
        for(const p of [mask,shade,edge]){p.style.strokeDasharray=len+' '+(len+2);p.style.strokeDashoffset=len+1}
        paths.push({mask,shade,edge,len,end:points.at(-1),width:strokeWidth,index:i});
      });
    }
    return paths;
  }
  function fitCanvas(el,w,h){
    const dpr=Math.min(1.5,window.devicePixelRatio||1);
    el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
    const ctx=el.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    return ctx;
  }
  // Still condensation beads render once, with a subtle highlight and refracted tint.
  function bead(ctx,x,y,r,alpha=1,stretch=1){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(1,stretch);
    ctx.beginPath();ctx.ellipse(0,0,r,r*.91,0,0,Math.PI*2);
    const g=ctx.createRadialGradient(-r*.38,-r*.43,.05,0,0,r);
    g.addColorStop(0,'rgba(255,255,255,.92)');g.addColorStop(.27,themeTone('rgba(255,250,246,.34)','rgba(246,190,200,.34)'));
    g.addColorStop(.66,themeTone('rgba(174,137,136,.12)','rgba(168,61,78,.12)'));g.addColorStop(.88,themeTone('rgba(132,99,107,.34)','rgba(83,27,39,.34)'));g.addColorStop(1,'rgba(255,255,255,.68)');
    ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=.42;ctx.stroke();
    ctx.beginPath();ctx.ellipse(-r*.27,-r*.36,Math.max(.3,r*.25),Math.max(.2,r*.13),-.45,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.8)';ctx.fill();ctx.restore();
  }
  function seeded(seed){let s=seed>>>0;return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
  function drawFogTexture(w,h){
    const ctx=fitCanvas(condensation,w,h),rand=seeded(71729);
    ctx.clearRect(0,0,w,h);
    const count=Math.min(13000,Math.round(w*h/87));
    // Micro-droplets reproduce the irregular frost grain, not a pattern of dots.
    for(let i=0;i<count;i++){
      const x=rand()*w,y=rand()*h,r=.22+Math.pow(rand(),3)*1.15;
      const edge=Math.min(x/w,1-x/w,y/h,1-y/h);
      ctx.fillStyle=rand()>.43?'rgba(255,255,255,'+(.06+rand()*.17)+')':themeTone('rgba(165,130,140,','rgba(146,44,65,')+(.025+rand()*.085+(1-Math.min(1,edge*5))*.02)+')';
      ctx.beginPath();ctx.ellipse(x,y,r,r*(.65+rand()*.6),rand()*6,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<Math.min(410,Math.round(w*h/2500));i++){
      const x=rand()*w,y=rand()*h,r=.43+Math.pow(rand(),3)*3.9;
      bead(ctx,x,y,r,.30+rand()*.40,1+rand()*.45);
    }
    for(let i=0;i<17;i++) {
      const x=rand()*w,y=rand()*h;
      bead(ctx,x,y,1.7+rand()*2.9,.38+rand()*.30,1.2);
    }
  }
  function prepare(s){
    const box=overlay.getBoundingClientRect();s.w=box.width;s.h=box.height;
    base.setAttribute('width',s.w);base.setAttribute('height',s.h);
    const mask=base.parentElement;mask.setAttribute('x','0');mask.setAttribute('y','0');mask.setAttribute('width',s.w);mask.setAttribute('height',s.h);
    wetSvg.setAttribute('viewBox','0 0 '+s.w+' '+s.h);
    drawFogTexture(s.w,s.h);
    s.paths=buildWriting(s.message,s.w,s.h);
    const total=s.paths.reduce((n,p)=>n+45+Math.min(115,p.len*.72),0);
    const desired=Math.min(11500,Math.max(1200,total));
    let cursor=0;
    const factor=total?desired/total:1;
    for(const p of s.paths){
      p.start=cursor;p.duration=(45+Math.min(115,p.len*.72))*factor;cursor+=p.duration;
    }
    s.writeDuration=cursor;
    s.hold=2500;
  }
  function renderStroke(p,progress){
    const offset=(1-progress)*(p.len+1);
    p.mask.style.strokeDashoffset=offset;
    p.shade.style.strokeDashoffset=offset;
    p.edge.style.strokeDashoffset=offset;
  }
  function tick(now){
    const s=session;if(!s||s.closing)return;
    if(s.start===null){s.start=now;s.last=now;}
    const elapsed=now-s.start;
    const writingTime=elapsed-430;
    while(s.done<s.paths.length){
      const p=s.paths[s.done];
      if(writingTime<p.start)break;
      const progress=Math.min(1,Math.max(0,(writingTime-p.start)/p.duration));
      renderStroke(p,progress);
      if(progress<1)break;
      s.done++;
    }
    if(writingTime>=s.writeDuration+s.hold){finish();return}
    animation=requestAnimationFrame(tick);
  }
  function finish(){
    const s=session;if(!s||s.closing)return;
    s.closing=true;cancelAnimationFrame(animation);
    overlay.classList.remove('is-visible');
    fading=setTimeout(()=>{
      overlay.hidden=true;document.body.classList.remove('fog-writing-active');
      maskStrokes.replaceChildren();wet.replaceChildren();
      session=null;send.disabled=false;
      input.focus({preventScroll:true});
    },reduced.matches?50:620);
  }
  function begin(message){
    if(session)return;
    clearTimeout(fading);input.value='';send.disabled=true;
    const s=session={message,start:null,last:0,done:0,delivered:false,closing:false};
    overlay.hidden=false;document.body.classList.add('fog-writing-active');
    prepare(s);readout.textContent='正在雾气上写下：'+message;
    close.focus({preventScroll:true});
    requestAnimationFrame(()=>{
      if(session!==s||s.closing)return;
      overlay.classList.add('is-visible');
      if(reduced.matches){s.paths.forEach(p=>renderStroke(p,1));setTimeout(()=>{if(session===s)finish()},1800);}
      else animation=requestAnimationFrame(tick);
    });
  }
  input.addEventListener('compositionstart',()=>{composing=true});
  input.addEventListener('compositionend',()=>{composing=false});
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229)) e.preventDefault();
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(composing||session)return;
    const message=input.value.trim();
    if(!message){input.focus();return;}
    begin(Array.from(message).slice(0,48).join(''));
  });
  close.addEventListener('click',finish);
  overlay.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  document.addEventListener('keydown',e=>{
    if(session&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish();}
    else if(session&&e.key==='Tab'){e.preventDefault();close.focus({preventScroll:true});}
    else if(session&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key)) e.preventDefault();
  },true);
  window.addEventListener('tking:themechange',()=>{
    const s=session;if(!s||s.closing)return;
    drawFogTexture(s.w,s.h);
    for(const p of s.paths){
      p.shade.setAttribute('stroke',themeTone('#79545d','#b33147'));
      p.edge.setAttribute('stroke',themeTone('#fffcf6','#f8d6db'));
    }
  });
  window.addEventListener('resize',()=>{
    if(!session||session.closing)return;
    const s=session;
    const previousProgress=s.paths.length?s.done/s.paths.length:0;
    prepare(s);
    const n=Math.floor(s.paths.length*previousProgress);
    s.done=n;
    for(let i=0;i<n;i++)renderStroke(s.paths[i],1);
    s.start=performance.now()-430-(s.paths[n]?.start||s.writeDuration);
  });
})();
