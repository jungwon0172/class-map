(function(){
'use strict';
var D=window.CM||{p:[],s:[]},$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var K='classmap.';
function get(k,d){try{var v=JSON.parse(localStorage.getItem(K+k));return v===null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch(e){return false}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function by(s){return D.p.filter(function(x){return x.s===s})[0]}
function ids(k){var a=get(k,[]);return(Array.isArray(a)?a:[]).filter(function(s,i,l){return by(s)&&l.indexOf(s)===i})}
function won(n){return Math.round(n).toLocaleString('ko-KR')+'원'}
// 메뉴, 글자 크기, 화면 모드
var nt=$('.nav-toggle'),nav=$('.main-nav');
if(nt)nt.onclick=function(){var o=nav.classList.toggle('open');nt.setAttribute('aria-expanded',o);nt.textContent=o?'닫기':'메뉴'};
var th=$('#themeBtn');if(th)th.onclick=function(){var d=document.documentElement,n=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=n;set('theme',n)};
var bg=$('#bigBtn');if(bg){bg.setAttribute('aria-pressed',document.documentElement.classList.contains('big'));bg.onclick=function(){var o=document.documentElement.classList.toggle('big');bg.setAttribute('aria-pressed',o);set('big',o)}}
// 통합 검색
var dlg=$('#search'),si=$('#sinput'),sr=$('#sres');
function search(){var q=si.value.trim().toLowerCase().split(/\s+/).filter(Boolean),r=D.s.map(function(x){var t=x.t.toLowerCase(),k=(x.t+' '+x.d+' '+(x.k||'')).toLowerCase(),n=0;for(var i=0;i<q.length;i++){if(k.indexOf(q[i])<0)return null;n+=t.indexOf(q[i])>=0?3:1}return{x:x,n:n}}).filter(Boolean);
r.sort(function(a,b){return b.n-a.n});sr.innerHTML=!q.length?'<p class="empty">플랫폼 이름, 배우고 싶은 것, 궁금한 말을 적어 보세요.</p>':r.length?r.slice(0,20).map(function(o){return'<a href="'+esc(o.x.u)+'"><b>'+esc(o.x.t)+'</b><small>'+esc(o.x.d)+'</small></a>'}).join(''):'<p class="empty">찾는 내용이 없어요. 낱말을 하나만 넣어 다시 찾아보세요.</p>'}
$$('.search-open,.js-search').forEach(function(b){b.onclick=function(){dlg.showModal();si.focus();search()}});
if(si)si.oninput=search;
if($('#sclose'))$('#sclose').onclick=function(){dlg.close()};
// 찜과 비교함
function paint(){var s=ids('saved'),c=ids('compare');$$('[data-save]').forEach(function(b){var o=s.indexOf(b.dataset.save)>=0;b.setAttribute('aria-pressed',o);b.textContent=o?'찜했어요':'찜하기'});$$('[data-cmp]').forEach(function(b){var o=c.indexOf(b.dataset.cmp)>=0;b.setAttribute('aria-pressed',o);b.textContent=o?'비교함에 담음':'비교 담기'});
var bar=$('#cmpbar');if(bar){bar.hidden=!c.length||!!$('#cmpPage');$('span',bar).textContent=c.map(function(x){return by(x).n}).join(', ')+' ('+c.length+'/3)'}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-save],[data-cmp]');if(!b)return;var k=b.dataset.save?'saved':'compare',v=b.dataset.save||b.dataset.cmp,a=ids(k),i=a.indexOf(v);
if(i>=0)a.splice(i,1);else{if(k==='compare'&&a.length>=3){say('비교함에는 3곳까지 담을 수 있어요. 하나를 빼고 다시 담아 주세요.');return}a.push(v)}
if(!set(k,a))say('이 브라우저에서는 저장할 수 없어요. 비공개 창인지 확인해 주세요.');paint();if(window.cmRedraw)window.cmRedraw()});
function say(t){var l=$('#live');l.textContent=t;l.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){l.hidden=true},3500)}
paint();
// 홈: 분야, 조건 필터를 주소에 남김
var grid=$('#platformGrid');
if(grid&&$('#categoryTabs')){
var st={cat:'all',pay:[]};
var read=function(){var q=new URLSearchParams(location.search);var c=q.get('cat')||'all';st.cat=$('[data-filter="'+(/^[a-z]+$/.test(c)?c:'all')+'"]')?c:'all';st.pay=(q.get('pay')||'').split(',').filter(function(x){return['free','sub','one','back','off'].indexOf(x)>=0})};
var draw=function(){var n=0;$$('.card',grid).forEach(function(c){var o=(st.cat==='all'||c.dataset.category.split(' ').indexOf(st.cat)>=0)&&st.pay.every(function(p){return c.dataset.pay.split(' ').indexOf(p)>=0});c.hidden=!o;if(o)n++});
$$('#categoryTabs [data-filter]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.filter===st.cat)});$$('#payFilters [data-pay]').forEach(function(b){b.setAttribute('aria-pressed',st.pay.indexOf(b.dataset.pay)>=0)});
$('#count').textContent=n+'곳이 보입니다';$('#none').hidden=n>0};
var push=function(){var q=new URLSearchParams();if(st.cat!=='all')q.set('cat',st.cat);if(st.pay.length)q.set('pay',st.pay.join(','));var s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash);draw()};
$('#categoryTabs').onclick=function(e){var b=e.target.closest('[data-filter]');if(b){st.cat=b.dataset.filter;push()}};
$('#payFilters').onclick=function(e){var b=e.target.closest('[data-pay]');if(!b)return;var i=st.pay.indexOf(b.dataset.pay);i<0?st.pay.push(b.dataset.pay):st.pay.splice(i,1);push()};
$('#resetF').onclick=function(){st={cat:'all',pay:[]};push()};
read();draw()}
var pr=$('#printBtn');if(pr)pr.onclick=function(){window.print()};
// 진단
var ff=$('#findForm');
if(ff){ff.onsubmit=function(e){e.preventDefault();var g=new FormData(ff),goal=g.get('goal'),bud=g.get('budget'),way=g.get('way'),lv=g.get('level');
if(!goal||!bud||!way||!lv){$('#findRes').innerHTML='<div class="result">네 가지 질문에 모두 답해 주세요.</div>';return}
var r=D.p.filter(function(x){return x.s!=='kmong'||goal==='self'||goal==='talent'}).map(function(x){var n=0,w=[];
if(x.c[0]===goal){n+=8;w.push('고른 분야가 중심인 곳이에요.')}else if(x.c.indexOf(goal)>=0){n+=4;w.push('고른 분야의 강의도 다뤄요.')}else return null;
if(!x.m)n-=1;
if(bud==='free'){if(x.y.indexOf('free')>=0){n+=5;w.push('무료 강의로 시작할 수 있어요.')}else if(x.r[0]>=2){n+=1;w.push('맛보기나 체험이 있어요.')}else n-=3}
if(bud==='low'&&(x.y.indexOf('sub')>=0||x.y.indexOf('one')>=0||x.y.indexOf('free')>=0)&&['fastcampus','megastudy'].indexOf(x.s)<0)n+=2;
if(bud==='high'&&x.y.indexOf('one')>=0)n+=1;
if(way==='pace'&&x.y.indexOf('off')<0){n+=2;w.push('내 속도로 들을 수 있어요.')}
if(way==='push'&&x.s==='taling'){n+=5;w.push('정해진 미션이 있어 미루기 어려워요.')}
if(way==='push'&&x.s==='work24'){n+=3;w.push('출석 기준이 있는 훈련 과정이에요.')}
if(way==='meet'){if(x.y.indexOf('off')>=0){n+=5;w.push('직접 만나서 배우는 수업이 있어요.')}}
if(lv==='new'){n+=x.r[4];if(x.r[4]===3)w.push('입문자를 위한 시작점이 뚜렷해요.')}
return{x:x,n:n,w:w}}).filter(Boolean).sort(function(a,b){return b.n-a.n}).slice(0,3);
$('#findRes').innerHTML='<h2>먼저 볼 곳 '+r.length+'곳</h2><div class="platform-grid">'+r.map(function(o){return'<div class="box"><h3><a href="/p/'+o.x.s+'.html">'+esc(o.x.n)+'</a></h3><ul>'+o.w.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul><p><b>다른 곳이 나은 분</b><br>'+esc(o.x.bad)+'</p><div class="btns"><a class="btn sm" href="/p/'+o.x.s+'.html">자세히 보기</a></div></div>'}).join('')+'</div><div class="btns"><button type="button" class="btn sm" id="toCmp">이 결과를 비교표로 보기</button></div><p>답변에 점수를 매겨 고른 결과이며 광고비를 받은 순서가 아닙니다. 점수 기준은 <a href="/criteria.html">평가 기준</a>에 있습니다.</p>';
$('#toCmp').onclick=function(){set('compare',r.map(function(o){return o.x.s}));location.href='/compare.html'};$('#findRes').scrollIntoView()};
var fg=new URLSearchParams(location.search).get('goal'),fi=fg&&/^[a-z]+$/.test(fg)&&$('input[name=goal][value='+fg+']');if(fi)fi.checked=true}
// 비교함 페이지
if($('#cmpPage')){window.cmRedraw=function(){var a=ids('compare'),h=$('#cmpPage');$$('#cmpPick button').forEach(function(b){b.setAttribute('aria-pressed',a.indexOf(b.dataset.cmp)>=0);b.textContent=by(b.dataset.cmp).n});
if(!a.length){h.innerHTML='<p class="empty">아래에서 비교할 곳을 2~3곳 골라 주세요.</p>';return}
var P=a.map(by),rows=[['결제',function(x){return x.pay}],['가격',function(x){return x.price}],['수강 기간',function(x){return x.per}],['무료로 시작',function(x){return x.tr}],['환불',function(x){return x.ref}],['맞는 사람',function(x){return x.good}],['다른 곳이 나은 사람',function(x){return x.bad}],['강의료 외 비용',function(x){return x.cost}]];
h.innerHTML='<div class="tbl"><table><thead><tr><th>기준</th>'+P.map(function(x){return'<th><a href="/p/'+x.s+'.html">'+esc(x.n)+'</a></th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return'<tr><th>'+r[0]+'</th>'+P.map(function(x){return'<td>'+esc(r[1](x))+'</td>'}).join('')+'</tr>'}).join('')+D.k.map(function(k,i){return'<tr><th>'+esc(k)+' 점수</th>'+P.map(function(x){return'<td>'+(x.r[i]?x.r[i]+'점 / 3점':'확인 못함')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'};window.cmRedraw()}
// 계산기
function num(f,n){var v=parseFloat(f.elements[n].value);return isFinite(v)&&v>=0?v:0}
var f1=$('#subForm');
if(f1){var c1=function(){var m=num(f1,'m'),n=num(f1,'n'),s=num(f1,'s'),k=num(f1,'k'),A=m*n,B=s*k,o=$('#subRes');if(!m||!n||!s){o.innerHTML='구독료, 기간, 강의 하나의 가격을 넣어 주세요.';return}
var be=Math.floor(A/s)+1;o.innerHTML='<strong class="num">'+(A<B?'구독이 '+won(B-A)+' 저렴해요':A>B?'하나씩 사는 편이 '+won(A-B)+' 저렴해요':'두 방법의 금액이 같아요')+'</strong><p>구독 '+won(A)+', 하나씩 사면 '+won(B)+'입니다. 이 기간에 '+be+'개 이상 들을 때부터 구독이 더 저렴합니다.</p>'};f1.oninput=c1;c1()}
var f2=$('#refForm');
if(f2){var c2=function(){var w=f2.elements.rule.value,P=num(f2,'price'),T=num(f2,'total'),E=num(f2,'el'),L=num(f2,'lec'),V=num(f2,'view'),dl=f2.elements.dl.checked,o=$('#refRes');
if(!P||!T||!L){o.innerHTML='결제 금액, 유료 수강 일수, 전체 강의 수를 넣어 주세요.';return}
var pg=Math.min(1,V/L),dr=Math.min(1,E/T),mx=Math.max(pg,dr),r=0,t='',k,e=1e-9;
if(w==='std'){if(E<=7){r=1-pg;t='7일 안의 청약철회로 보고, 들은 만큼만 뺐습니다.'}else if(T<30){r=0;t='1개월 미만 과정은 중도 해지 계산 대상이 아닐 수 있습니다. 약관을 확인하세요.'}else{r=Math.max(0,1-dr-.1);t='지난 기간의 금액과 전체 금액의 10%를 뺐습니다.'}}
if(w==='inflearn'){r=!dl&&E<=7&&pg<.07?1:0;t=r?'7일 안이고 진도율이 7%보다 낮습니다.':'7일이 지났거나, 진도율이 7% 이상이거나, 자료를 내려받은 경우입니다.'}
if(w==='class101'){if(E<=7&&V<=3){r=1;t='7일 안이고 영상을 3개 이하로 들었습니다.'}else{k=Math.max(2,Math.floor(mx*18+e)+1);r=k>15?0:(18-k)/18;t='기간과 진도 가운데 많이 쓴 쪽을 18구간 표에 넣었습니다. 평생소장형은 유료 기간을 180일, 대여형은 90일로 넣으세요.'}}
if(w==='classu'){if(E<=7&&!V){r=1;t='7일 안이고 유료 영상을 듣지 않았습니다.'}else{k=Math.floor(mx*10+e)+1;r=k>9?0:Math.max(0,(10-k)/10-.1);t='10구간 표를 적용하고 위약금 10%를 뺐습니다. 준비물 비용은 따로 계산됩니다.'}}
if(w==='fastcampus'){if(E<=7){r=V<5?1:1-pg;t=V<5?'7일 안이고 5강 미만입니다.':'7일 안이지만 5강 이상이라 들은 비율을 뺐습니다.'}else{r=dr<1/3?2/3:dr<.5?.5:0;t='지난 기간으로 계산했습니다. 구독권과 환급 과정은 기준이 다릅니다.'}}
if(w==='coloso'){r=E<=7?(V<3?1:.5):E<=10?(V<3?.5:0):0;t='결제 뒤 지난 날짜와 열어 본 파일 수로 계산했습니다.'}
if(w==='taling'){if(dl){r=0;t='강의 자료를 이용한 뒤에는 환불되지 않습니다.'}else if(E<=7&&!V){r=1;t='7일 안이고 아직 듣지 않았습니다.'}else{r=mx<1/3?2/3:mx<.5?.5:0;t='기간과 이용 분량 가운데 많이 쓴 쪽으로 계산했습니다.'}}
o.innerHTML='<strong class="num">약 '+won(P*r)+'</strong><p>'+t+'</p><p>사은품, 교재, 배송비, 쿠폰은 빠져 있습니다. 실제 금액은 고객센터 안내가 기준입니다.</p>'};f2.oninput=c2;c2()}
var f3=$('#totForm');
if(f3){var c3=function(){var a=num(f3,'a')+num(f3,'b')+num(f3,'c')+num(f3,'d')*num(f3,'mon')+num(f3,'x'),h=num(f3,'h'),m=num(f3,'mon');$('#totRes').innerHTML='<strong class="num">'+won(a)+'</strong><p>'+(m?'한 달에 '+won(a/m):'')+(m&&h?', ':'')+(h?'한 시간에 '+won(a/h):'')+(m||h?'이 드는 셈입니다.':'수강 개월과 강의 시간을 넣으면 나눠서 보여 드려요.')+'</p>'};f3.oninput=c3;c3()}
// 체크리스트
$$('.checks input').forEach(function(i){var c=get('check',{});if(!c||typeof c!=='object')c={};i.checked=!!c[i.value];i.onchange=function(){var c=get('check',{});if(!c||typeof c!=='object')c={};c[i.value]=i.checked;set('check',c);cnt()}});
function cnt(){var o=$('#ckn');if(o){var a=$$('.checks input'),n=a.filter(function(i){return i.checked}).length;o.textContent=n===a.length?'모두 확인했어요. 이제 결제해도 좋아요.':a.length+'가지 가운데 '+n+'가지를 확인했어요.'}}cnt();
if($('#ckReset'))$('#ckReset').onclick=function(){set('check',{});$$('.checks input').forEach(function(i){i.checked=false});cnt()};
// 내 시간표와 찜
var cf=$('#courseForm');
if(cf){var days=['월','화','수','목','금','토','일'];
var list=function(){var a=get('courses',[]);return(Array.isArray(a)?a:[]).filter(function(c){return c&&typeof c.name==='string'})};
var left=function(d){if(!/^\d{4}-\d\d-\d\d$/.test(d||''))return null;var n=new Date(),p=d.split('-');return Math.round((new Date(p[0],p[1]-1,p[2])-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
var draw2=function(){var a=list(),h='';for(var t=1;t<=6;t++){h+='<tr><th>'+t+'교시</th>';for(var d=0;d<7;d++)h+='<td>'+a.filter(function(c){return Number(c.per)===t&&Array.isArray(c.days)&&c.days.indexOf(d)>=0}).map(function(c){return'<div>'+esc(c.name)+'</div>'}).join('')+'</td>';h+='</tr>'}$('#myBody').innerHTML=h;
$('#courseList').innerHTML=a.length?a.map(function(c,i){var l=left(c.end);return'<div class="box" style="margin-bottom:10px"><h3>'+esc(c.name)+'</h3><p>'+(l===null?'만료일을 적지 않았어요.':l<0?'수강 기간이 끝났어요 ('+esc(c.end)+').':l===0?'오늘까지 들을 수 있어요.':'만료까지 '+l+'일 남았어요 ('+esc(c.end)+').')+'</p><div class="btns"><button type="button" class="btn sm" data-del="'+i+'">지우기</button></div></div>'}).join(''):'<p class="empty">아직 넣은 강의가 없어요.</p>';
var s=ids('saved');$('#savedList').innerHTML=s.length?s.map(function(x){x=by(x);return'<div class="box"><h3><a href="/p/'+x.s+'.html">'+esc(x.n)+'</a></h3><p>'+esc(x.d)+'</p><div class="btns"><button type="button" class="btn sm" data-save="'+x.s+'">찜 빼기</button></div></div>'}).join(''):'<p class="empty">찜한 곳이 없어요. <a href="/">플랫폼 모음</a>에서 찜하기를 눌러 보세요.</p>'};
cf.onsubmit=function(e){e.preventDefault();var g=new FormData(cf),a=list(),n=(g.get('name')||'').trim();if(!n)return;a.push({name:n.slice(0,40),end:g.get('end'),per:Number(g.get('per')),days:g.getAll('day').map(Number)});if(set('courses',a)){cf.reset();say('시간표에 넣었어요.')}else say('이 브라우저에서는 저장할 수 없어요.');draw2()};
$('#courseList').onclick=function(e){var b=e.target.closest('[data-del]');if(b){var a=list(),x=a.splice(Number(b.dataset.del),1)[0];if(confirm(x.name+' 강의를 지울까요?')){set('courses',a);draw2()}}};window.cmRedraw=draw2;draw2()}
// 문의
var mf=$('#mailForm');if(mf)mf.onsubmit=function(e){e.preventDefault();var g=new FormData(mf);location.href='mailto:yjw2172@naver.com?subject='+encodeURIComponent('[클래스맵] '+g.get('type'))+'&body='+encodeURIComponent('이름: '+g.get('name')+'\n답변받을 이메일: '+g.get('email')+'\n\n'+g.get('message'))};
// 광고 쿠키 선택
var cs=$('#consent');if(cs){if(get('consent',null)===null)cs.hidden=false;$$('button',cs).forEach(function(b){b.onclick=function(){set('consent',b.dataset.v==='yes');cs.hidden=true}})}
if($('#consentReset'))$('#consentReset').onclick=function(){try{localStorage.removeItem(K+'consent')}catch(e){}say('선택을 지웠어요. 홈에서 다시 고를 수 있어요.')};
})();
