// Copyright © 2026 Nankong. 保留所有权利
import {spin} from '../turn.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'),canvas=$('#model'),status=$('#status'),poster=$('#poster'),retry=$('#retry');
const captions={"hero":["雕件全貌","从低伏的鳞背到仰起的鼻端，沿石雕侧影观察双角的走向。","沿眼眶、唇缘和角脊的残线补形，保留低伏身段与仰首姿态。"],"front":["正面与口缘","对照鼻翼、口沿和下颌的刻痕，注意两侧的磨损。","沿鼻梁补齐两翼和外翻的口缘，低门齿之后留出石球的位置。"],"side":["侧影与角孔","从眉后向鳞背看，角下的小孔与眼窝分别位于头部后方和前方。","双角贴颈后收，角下保留透孔。孔内深处的走向依据外部轮廓推定。"],"top":["双角走向","俯看两角之间的间隙和头颈宽度，观察两侧残存的轮廓。","两角从额后延伸，顺着鳞背逐渐收细。远侧轮廓借鉴近侧断面。"],"horn":["龙角与角枝","追踪眉后到角身的连续上缘，断前的角尖和分枝数量无法从残面确定。","角根保留厚度，末端略微反曲。每侧试补一枚低短角枝，长度和数量尚无定论。"],"eye":["眉弓与石眼","石眼位于眉弓与下眼睑之间。往后可见独立的角下留孔。","补圆石眼，上缘藏入眉弓，下缘由眼睑承托。眼面与面颊沿用同一种石质。"],"mouth":["齿舌与石球","口沿可见弧形犬齿和较低的门齿，圆球位于齿列后方。","续补齿冠、舌面和下颌竖刻。石球与口腔的隐蔽连接为推定，原来能否转动仍未知。"],"rear":["鳞背与身段","从后侧观察鳞片和低伏身段的衔接。背面缺少完整实景覆盖。","顺可见鳞片的走向续接至背部，背底的轮廓和纹路仍有不确定性。"]};
const versions=['E2a','R2'];
let model,shot='hero',control;
function present(version,key,preserve=false){
 const view=preserve?control?.state():null;
 control?.dispose();model=version;shot=key;stage.setAttribute('aria-busy','true');
 status.textContent='正在载入环视画面…';retry.hidden=true;
 const overview=key==='hero';
 control=spin(canvas,{count:overview?24:1,initial:0,state:view,
  image:i=>'frames/'+version+'-'+(overview?i:key)+'.webp',
  onready:()=>{
   stage.setAttribute('aria-busy','false');poster.hidden=true;status.textContent='';retry.hidden=true;
   canvas.dataset.version=version;canvas.dataset.view=key;
   all('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===version));
   all('[data-shot]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shot===key));
   $('#feature').textContent=captions[key][0];$('#note').textContent=captions[key][version==='E2a'?1:2];
   $('.hint').textContent=overview?'拖动旋转 · 滚轮或双指缩放 · 切换版本保留视角':'拖动平移 · 滚轮或双指缩放 · 切换版本保留视角';
   if(location.hash!=='#'+version)history.replaceState(null,'','#'+version)
  },onerror:()=>{
   stage.setAttribute('aria-busy','false');status.textContent='画面未能载入，已保留上一视图。';retry.hidden=false
  }})
}
$('#plus').onclick=()=>control.action('in');$('#minus').onclick=()=>control.action('out');
$('#reset').onclick=()=>present(model,'hero');
retry.onclick=()=>control.again();
all('[data-shot]').forEach(b=>b.onclick=()=>present(model,b.dataset.shot));
all('[data-model]').forEach(b=>b.onclick=()=>present(b.dataset.model,shot,true));
function fromHash(){present(location.hash.toLowerCase()==='#e2a'?'E2a':'R2',shot,true)}
addEventListener('hashchange',fromHash);fromHash();
