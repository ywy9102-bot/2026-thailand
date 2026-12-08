// PWA 설치 프롬프트 조기 캡처 (이벤트가 스크립트보다 먼저 뜰 수 있음)
window.__bip = null;
addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); window.__bip = e; dispatchEvent(new Event('bip')); });
addEventListener('appinstalled', ()=>{ window.__bip = null; dispatchEvent(new Event('bip')); });

const $=id=>document.getElementById(id);
const won=n=>n==null?'—':n.toLocaleString();
// ── 로컬 저장 (체크·필터·접힘 상태를 이 기기에 자동 저장 — 정산탭의 "정산완료" 표시도 이 스토어를 그대로 읽음, 별도 저장소 없음) ──
const LS_KEY = 'thai2026_todo_v1';
const store = (()=>{ try{ return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }catch(e){ return {}; } })();
store.done = store.done || {};          // { "<항목 텍스트>": true }
store.collapsed = store.collapsed || {}; // { "<그룹 index>": true }
store.myName = store.myName || null;    // 정산탭 "이 중에 나예요" 선택 — 내 항목 강조·상단 고정용
store.hideDone = !!store.hideDone;
function saveStore(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){} }
const APP_VER = 'v' + ((document.currentScript && new URL(document.currentScript.src).searchParams.get('v')) || '0');   // index.html의 app.js?v= 값에서 읽음 → 푸터 + "이번 업데이트" 시트가 이 값을 씀 (배포마다 index.html의 style.css?v= 와 app.js?v= 두 곳만 같이 올리면 돼요. scripts/check.py가 확인해요)

/* ── 햅틱 피드백 (Android 지원 · iOS 미지원 · reduced-motion 시 비활성) ── */
const HAPTIC_OK = ('vibrate' in navigator) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
function haptic(kind){
  if(!HAPTIC_OK) return;
  if(navigator.userActivation && !navigator.userActivation.isActive) return; // 사용자 제스처 없을 땐 무시
  try{ navigator.vibrate(kind==='ok' ? [11,26,15] : kind==='combo' ? [10,24,10,24,10,24,28] : kind==='wrong' ? 38 : kind==='strong' ? 20 : 9); }catch(e){}   // 정답 · 연속 정답 · 오답은 느낌이 달라요
}
/* ── 키 입력: 창 전체 keydown 듣기는 한 곳에서만 하고, 각 시트는 onKey로 등록해요 ── */
const KEY_HANDLERS = [];
function onKey(fn){ KEY_HANDLERS.push(fn); }
addEventListener('keydown', e => { for(const h of KEY_HANDLERS){ try{ h(e); }catch(err){ console.error(err); } } });
/* ═══ 여행 기준일 (여기만 고치면 카운트다운·현지 위치 자동 반영) ═══ */
const TRIP = {
  planStart: '2026-08-06', // 최초 일정 구성일 = 카운트다운 링 시작점
  depart:    '2026-12-16', // 파타야 도착
  bkkFrom:   '2026-12-26', // 방콕 이동
  mainReturn:'2027-01-02', // 가족1·가족2 귀국(KE662) — 대다수 귀국일
  end:       '2027-01-04', // 마지막 귀국
};
const tripDate = (k, endOfDay) => new Date(TRIP[k] + (endOfDay ? 'T23:59:59+07:00' : 'T00:00:00+07:00'));

/* ═══ DATA ═══ */
const GOLF=[
 {d:'12/17',w:'목',loc:'pat',c:'Chee Chan Golf Resort',p:['윤우열','김태기','윤성욱','정영삼'],tee:'08:26 확정',amt:926794,per:231698,adj:{'정영삼':231700},st:'ok',
  book:'200693563',pid:'chee',
  char:'2019년 개장, David Dale(Golfplan) 설계. 빅부다(카오 치찬) 옆 구릉지에 스코틀랜드 하이랜드풍 — 넓은 페어웨이에 오르내림이 큼. 조이시아 페어웨이 + 초고속 티프이글 그린. 카트는 카트도로만 이용(페어웨이 진입 제한). 파타야 비치에서 40분. 2020 골프다이제스트 태국 코스 1위.',
  van:{book:'200744755',amt:115452,per:28863,time:'06:30',
       route:'06:30 홀리데이인 파타야(베이타워) 출발(윤성욱) → 빌라 통부라 경유(윤우열·김태기·정영삼 승차) → 08:00 골프장 도착 · 08:26 티오프 → 라운드 후 빌라 통부라에서 짐만 내리고(윤우열·김태기·정영삼은 그대로 탑승) → 홀리데이인 파타야(베이타워)에서 전원 하차 · 17:00 스파는 홀리데이인에서 도보 이동',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/18',w:'금',loc:'pat',c:'Siam CC Rolling Hills',p:['윤우열','김태기','윤성욱','정영삼'],tee:'07:56 확정',amt:926794,per:231698,adj:{'정영삼':231699},st:'ok',
  book:'200691954',pid:'siam',
  char:'시암CC 파타야의 <b>가장 최근 코스(2020년 개장)</b>, Schmidt-Curley 설계. 2025 SEA Games 골프가 여기서 열렸음. 이름대로 구르는 언덕 지형이라 평지 라이가 드물고 경사·거리 계산이 까다로움.',
  van:{book:'200744758',amt:115452,per:28863,time:'05:50',
       route:'05:50 홀리데이인 파타야(베이타워) 출발(윤성욱) → 빌라 통부라 경유(윤우열·김태기·정영삼 승차) → 07:20 골프장 도착 · 07:56 티오프 → 라운드 후 빌라 통부라에서 짐만 내리고(윤우열·김태기·정영삼은 그대로 탑승) → 홀리데이인 파타야(베이타워)에서 전원 하차 · 17:00 스파는 홀리데이인에서 도보 이동',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/19',w:'토',loc:'pat',c:'Phoenix Gold Golf & CC',p:['윤성욱','정영삼','김태기'],tee:'12:08 확정',amt:420341,per:140114,adj:{'정영삼':140113},st:'ok',
  book:'200917306',pid:'phoenix',
  van:{book:'200917785',amt:110889,per:36963,time:'10:00',riders:['윤성욱','정영삼','김태기'],label:'왕복밴 확정 (3인 탑승)',
       route:'10:00 홀리데이인 파타야(베이타워) 출발(윤성욱) → 빌라 통부라 경유(정영삼·김태기 승차) → 약 11:15 골프장 도착 · 12:08 티오프 → 라운드 후 빌라 통부라 경유 → 홀리데이인 파타야(베이타워) 복귀',
       note:'📄 최신 예약확정서 확인 — 일일 렌탈 9시간(파타야 시내 한정, 방콕 이동 불가) · 유류·톨비 포함 · 팁·주차·추가시간 불포함. 9시간 초과 시 기사님께 1시간당 200바트. 이용 1~2일 전 기사 배정 후 확정서가 다시 발송돼요. 팁은 200~300바트 권장',
       pay:'완료 · 윤우열 선결제'},
  char:'12/24와 같은 코스 — 1993년 개장한 27홀 클래식(마운틴·오션·레이크), Dennis Griffiths 설계. 망고·유칼립투스가 늘어선 파크랜드 구릉. 이번엔 18홀, 그린피+캐디+카트 포함. 12/19(토)는 요청 10:00 → 티오프 12:08 확정이라 한낮 라운드예요(더위·물 챙기기).'},
 {d:'12/21',w:'월',loc:'pat',c:'Siam CC Plantation',p:['윤우열','김태기','윤성욱','정영삼'],tee:'08:36 확정',amt:926794,per:231699,st:'ok',
  book:'200692610',pid:'siam',
  char:'2008년 개장, Schmidt-Curley 설계. 옛 농장(파인애플·타피오카) 부지라 <b>고저차가 크고 페어웨이는 넓으며 벙커가 거칠게</b> 놓여 있음 — 시암CC 4코스 중 언듈레이션이 가장 큰 편. 2015 타일랜드 오픈 개최. 티 선택이 스코어를 가름.',
  van:{book:'200751875',amt:89544,per:29848,time:'06:20',riders:['윤우열','김태기','정영삼'],label:'왕복밴 확정 (4인 좌석 · 3인 탑승)',
       route:'06:20 빌라 통부라 출발 → 시암CC 플랜테이션 도착 · 08:36 티오프 → 라운드 후 빌라 통부라 복귀 · 윤성욱은 별도 이동 (밴 미탑승)',
       note:'📄 최신 예약확정서 확인 — 성인 4명 좌석으로 변경됨(탑승은 3명, 1석은 여유분). 미팅 06:20 통부라 1층 로비 · 유류·톨비 포함 · 팁·주차·추가시간 불포함. 이용 1~2일 전 기사 배정 후 확정서가 다시 발송돼요',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/22',w:'화',loc:'pat',c:'Siam CC Waterside',p:['윤우열','김태기','윤성욱','정영삼','정유현'],tee:'08:36 확정',amt:1158492,per:231698,st:'ok',
  book:'200693565',pid:'siam',
  char:'2014년 개장, IMG 설계. 이름대로 <b>물이 자주 등장</b>하는 코스 — 워터캐리·연못 옆 그린이 많아 클럽 선택이 중요하고, 바람 불면 난이도가 확 오름. 아마추어 아시아태평양 여자선수권(2022·2024) 개최.',
  van:{book:'200751880',amt:89544,per:22386,time:'06:20',riders:['윤우열','김태기','정영삼','정유현'],label:'왕복밴 확정 (5인 좌석 · 4인 탑승)',
       note:'📄 최신 예약확정서 확인 — 성인 5명 좌석으로 변경됨(탑승은 4명, 1석은 여유분). 미팅 06:20 통부라 1층 로비 · 유류·톨비 포함 · 팁·주차·추가시간 불포함',
       route:'06:20 빌라 통부라 출발 → 시암CC 워터사이드 도착 · 08:36 티오프 → 라운드 후 빌라 통부라 복귀 · 윤성욱은 별도 이동 (밴 미탑승)',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/23',w:'수',loc:'pat',c:'Siam CC Plantation',p:['윤우열','김태기','윤성욱','정유경','정영삼'],tee:'08:28 확정',amt:1153600,per:230720,st:'ok',
  book:'200694123',pid:'siam',
  char:'12/21과 같은 Plantation 코스, 둘째 라운드. 첫날 감을 살려 티·클럽 전략을 조정하기 좋음. 고저차 크고 넓은 페어웨이 + 거친 벙커.',
  van:{book:'200751884',amt:89544,per:22386,time:'06:20',riders:['윤우열','김태기','정유경','정영삼'],label:'왕복밴 확정 (5인 좌석 · 4인 탑승)',
       note:'📄 최신 예약확정서 확인 — 성인 5명 좌석으로 변경됨(탑승은 4명, 1석은 여유분). 미팅 06:20 통부라 1층 로비 · 유류·톨비 포함 · 팁·주차·추가시간 불포함',
       route:'06:20 빌라 통부라 출발 → 시암CC 플랜테이션 도착 · 08:28 티오프 → 라운드 후 빌라 통부라 복귀 · 윤성욱은 별도 이동 (밴 미탑승)',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/24',w:'목',loc:'pat',c:'Phoenix Gold Golf & CC',p:['윤우열','윤성욱','정유경','정유현'],tee:'08:24 확정',amt:523448,per:130862,st:'ok',
  book:'200706977',pid:'phoenix',
  char:'1993년 개장한 27홀 클래식(마운틴·오션·레이크), Dennis Griffiths 설계. 망고·유칼립투스가 늘어선 파크랜드 구릉. 오션 코스 마지막 홀 티에서 파타야 시내·태국만 전망. 최근 리뷰는 페어웨이가 다소 무르고 그린이 느린 편.',
  van:{book:'200781406',amt:90951,per:30317,time:'06:30',riders:['윤우열','정유경','정유현'],label:'왕복밴 확정 (3인 탑승)',
       route:'06:30 빌라 통부라 로비 출발 → 피닉스 골드 도착 · 08:24 티오프 → 라운드 후 빌라 통부라 복귀 · 윤성욱은 직접 골프장으로 이동 (밴 미탑승)',
       note:'📄 예약확정서 확인 — 유류·톨비 포함 · 팁·주차·추가시간 불포함. 골프장 도착 후 6시간까지 대기(초과 시 시간당 200바트). 라운딩 전 기사님 번호를 받아 캐디에게 전달, 가방은 직접 싣기, 팁은 200~300바트 권장',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/29',w:'화',loc:'bkk',c:'Nikanti Golf Club',p:['윤우열','이준영','윤성욱','정유현'],tee:'08:30 확정',amt:1023096,per:255774,st:'ok',
  book:'200698940',bid:'eec215',pid:'nikanti',
  char:'방콕 서쪽 1시간, 옛 논 위에 조성한 링크스풍. 파3·4·5를 2개씩 묶은 6홀 3루프(아시아 최초). 그린피에 캐디·캐디팁·현지 음료·식사 2회가 포함된 올인클루시브 — 라운드 중 따로 낼 현금이 거의 없음. 클럽하우스·서비스 평이 매우 좋음.',
  van:{book:'200781733',amt:160247,per:40062,time:'05:30',riders:['윤우열','정유현','윤성욱','이준영'],label:'왕복밴 확정 (12시간 렌탈 · 4인 탑승)',
       route:'05:30 오크우드 스위트 방콕(윤성욱) 출발 → 티니디 트렌디 카오산(윤우열·정유현·이준영) → 니칸티 (07:00 도착 목표, 약 1시간 30분 소요) · 08:30 티오프 → 라운드 후 각 호텔 하차',
       note:'📄 예약확정서 확인 — 일일 렌탈(방콕→방콕 외곽·골프장 포함, 12시간) · 유류·톨비 포함, 팁·주차·추가시간 불포함. 12시간 초과·자정 이후는 시간당 200바트(교통체증 시간 포함). 확정서 하차 장소는 오크우드 1곳으로만 표기 — 라운드 후 각 호텔 하차는 루트(요청사항) 기준으로 기사님께 재확인. 이용 1~2일 전 기사 배정 후 확정서 재발송',
       pay:'완료 · 윤우열 선결제'}},
 {d:'12/31',w:'목',loc:'bkk',c:'Royal Bang Pa-In Golf Club',p:['윤우열','이준영','윤성욱','정유경'],tee:'08:30 확정',amt:881496,per:220374,st:'ok',
  book:'200698946',pid:'bangpain',
  char:'Schmidt-Curley 설계, 2017년 개장. 아유타야 옛 늪지·논을 매립한 파크랜드로 방콕에서 1시간, 돈므앙 공항 30분. 챔피언 버뮤다 초대형·초고속 그린이 관건이라 퍼팅 승부, 파스팔룸 페어웨이는 거리가 잘 남. 월요일 휴장.',
  van:{book:'200781751',amt:160247,per:40062,time:'05:00',riders:['윤우열','정유경','윤성욱','이준영'],label:'왕복밴 확정 (12시간 렌탈 · 4인 탑승)',
       route:'05:00 오크우드 스위트 방콕(윤성욱) 출발 → 그랜드 센터 포인트 랏차담리(이준영) → 티니디 트렌디 카오산(윤우열·정유경) → 로열 방파인 (07:00 도착 목표, 약 2시간 소요) · 08:30 티오프 → 라운드 후 오크우드 → 랏차담리 → 티니디 순 하차 · 12/31 행사로 센트럴월드 인근 통제·정체 예상, 픽업 시각 변동 시 기사님 연락',
       note:'📄 예약확정서 확인 — 일일 렌탈(방콕→방콕 외곽·골프장 포함, 12시간) · 유류·톨비 포함, 팁·주차·추가시간 불포함. 12시간 초과·자정 이후는 시간당 200바트(교통체증 시간 포함). 확정서 하차 장소는 마지막 하차지인 티니디로 표기(순서는 루트에 기재). 이용 1~2일 전 기사 배정 후 확정서 재발송',
       pay:'완료 · 윤우열 선결제'}},
];
const GOLFERS=['윤우열','윤성욱','김태기','정영삼','정유경','정유현','이준영'];
// 렛츠 릴랙스 스파 북파타야 — 골프 후 17:00 마사지 (윤우열 선결제). 프로그램별 가격에서 할인(인당 2,053.5원)을 뺀 금액을 각자 부담, 반올림 1원은 윤우열이 흡수
const SPA = {
  name:"Let's Relax Spa - Pattaya North", ko:'렛츠 릴렉스 스파 북파타야', addr:'240/9 Mu5 Nakluar, Banglamung, Chonburi Pattaya 20150', tel:'038 488 591 · 095 364 8277',
  progs:{'드림':'드림 패키지 90분','골퍼스':'골퍼스 헤븐 135분'},
  days:[
   {d:'12/17',w:'목',time:'17:00',book:'200918366',amt:241408,free:'12/15(화) 18:00',p:{'윤우열':['드림',44026],'정영삼':['드림',44027],'김태기':['드림',44027],'윤성욱':['골퍼스',109328]}},
   {d:'12/18',w:'금',time:'17:00',book:'200918369',amt:306710,free:'12/16(수) 18:00',p:{'윤우열':['드림',44027],'윤성욱':['드림',44027],'정영삼':['골퍼스',109328],'김태기':['골퍼스',109328]}},
  ]};
const PCOLOR={'윤우열':'#7FBFA6','윤성욱':'#B6A6D9','김태기':'#8AC0E4','정유경':'#E8C27A','정유현':'#EFA895','이준영':'#8FCFC2','정영삼':'#A9CF8E'};
// 탭 접근성(WAI-ARIA): 선택한 탭만 Tab 키로 들어가고, 좌우 화살표·Home·End로 탭을 옮겨요. 반환값은 선택이 바뀔 때마다 부르는 동기화 함수
function wireTabs(tabsEl, panelEl){
  const tabs = () => [...tabsEl.querySelectorAll('[role="tab"]')];
  const sync = () => tabs().forEach((b, i) => {
    const on = b.getAttribute('aria-selected') === 'true';
    if(!b.id) b.id = (tabsEl.id || 'tabs') + '-t' + i;
    b.tabIndex = on ? 0 : -1; b.setAttribute('aria-controls', panelEl.id);
    if(on) panelEl.setAttribute('aria-labelledby', b.id);
  });
  tabsEl.addEventListener('keydown', e => {
    const t = tabs(), i = t.indexOf(document.activeElement); if(i < 0) return;
    const n = e.key === 'ArrowRight' ? (i + 1) % t.length : e.key === 'ArrowLeft' ? (i - 1 + t.length) % t.length : e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : -1;
    if(n < 0) return; e.preventDefault(); t[n].focus(); t[n].click();
  });
  return sync;
}
function pc(name){return PCOLOR[name]||'#B7C4BC';}
function pcBg(name){return pc(name)+'2E';}  // 아주 옅은 배경톤
function dot(name){return `<span class="pdot" style="background:${pc(name)}"></span>`;}

// ── 이동정보: 주요 장소 (구글맵 링크 + Grab/Bolt 붙여넣기용 영문 주소) ──
//   주소·이름은 이동앱·구글맵 인식을 위해 영문 로마자 유지. 출처: 각 골프장 공식 / Golfasian / GolfPass (2025–2026 확인)
const PLACES = {
  chee:     {ko:'치찬 골프 리조트',        en:'Chee Chan Golf Resort',            tel:'038-196-555',
             addr:'108/18 Moo 6, Na Jom Tien, Sattahip, Chon Buri 20250',                 ll:'12.7724,100.9644'},
  siam:     {ko:'시암 컨트리클럽 (파타야)', en:'Siam Country Club Pattaya',         tel:'038-909-700',
             addr:'50/10 Moo 9, Pong, Bang Lamung, Chon Buri 20150',                      ll:'12.9181,100.9877'},
  phoenix:  {ko:'피닉스 골드 GCC',          en:'Phoenix Gold Golf & Country Club',  tel:'038-239-391',
             addr:'111 Moo 9, Sukhaphiban 2 Rd, Huai Yai, Bang Lamung, Chon Buri 20150',  ll:''},
  nikanti:  {ko:'니칸티 골프클럽',          en:'Nikanti Golf Club',                tel:'034-965-666',
             addr:'333 Moo 2, Thammasala, Mueang, Nakhon Pathom 73000',                   ll:''},
  bangpain: {ko:'로열 방파인 골프클럽',     en:'Royal Bang Pa-In Golf Club',       tel:'063-195-2286',
             addr:'19 Moo 14, Bang Krasan, Bang Pa-in, Phra Nakhon Si Ayutthaya 13160',   ll:'14.1693,100.5383'},
  // 파타야 숙소 (골프 왕복밴 탑승 지점 — 골프장은 밴으로 이동하므로 숙소 주소가 더 실용적)
  holidayinn: {ko:'홀리데이인 파타야 (베이타워)', en:'Holiday Inn Pattaya (Bay Tower)', tel:'038-725-555',
             addr:'463/68 Moo 9, Pattaya Sai 1 Rd, Nongprue, Bang Lamung, Chon Buri 20150', ll:''},
  thongbura:  {ko:'빌라 통부라',            en:'Villa Thongbura',                  tel:'',
             addr:'221/100 Moo 12, Soi Thepprasit 17, Thepprasit Rd, Nongprue, Bang Lamung, Chon Buri 20150', ll:''},
  // 방콕 숙소 (골프장 주소와 함께 표시 — 12/29는 티니디, 12/31은 체크아웃/체크인 전환일이라 둘 다)
  tinidee:  {ko:'티니디 트렌디 카오산',      en:'Tinidee Trendy Khaosan',           tel:'',
             addr:'42 Ram Buttri Alley, Bangkok 10200', ll:''},
  oakwood:  {ko:'오크우드 스위트 방콕 (윤성욱)',    en:'Oakwood Suites Bangkok',           tel:'+66 2 059 2888',
             addr:'20 Sukhumvit 24 Alley, Khlong Tan, Khlong Toei, Bangkok 10110', ll:''},
  gcp:      {ko:'그랜드 센터 포인트 랏차담리', en:'Grande Centre Point Ratchadamri', tel:'',
             addr:'153/2 Mahatlek Luang 1, Ratchadamri Rd, Lumphini, Pathum Wan, Bangkok 10330', ll:''},
  // 방콕·파타야 관광 (2025–2026)
  iconsiam:    {ko:'아이콘시암',            en:'ICONSIAM',
                addr:'299 Charoen Nakhon Rd, Khlong San, Bangkok 10600',                  ll:'13.7266,100.5100'},
  joddfairs:   {ko:'JODD FAIRS 야시장',     en:'Jodd Fairs Night Market (Rama IX)',
                addr:'Rama IX Rd, Huai Khwang, Bangkok 10310',                            ll:'13.7576,100.5657'},
  grandpalace: {ko:'왕궁·왓 프라깨우',      en:'The Grand Palace Bangkok',
                addr:'Na Phra Lan Rd, Phra Nakhon, Bangkok 10200',                        ll:'13.7500,100.4914'},
  watarun:     {ko:'왓 아룬 (새벽 사원)',   en:'Wat Arun',
                addr:'158 Thanon Wang Doem, Bangkok Yai, Bangkok 10600',                  ll:'13.7437,100.4889'},
  asiatique:   {ko:'아시아티크',            en:'Asiatique The Riverfront',
                addr:'2194 Charoen Krung Rd, Wat Phraya Krai, Bang Kho Laem, Bangkok 10120', ll:'13.7043,100.5041'},
};
// 구글맵 링크: 좌표 있으면 정확한 핀, 없으면 이름 검색 — 둘 다 크롬/구글맵 앱에서 열림
function gmap(p){
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.ll || (p.en + ', Thailand'));
}
// Grab/Bolt 목적지 입력용: "영문이름, 영문주소"
function grabAddr(p){ return p.addr ? (p.en + ', ' + p.addr) : p.en; }
// 일정 추천 텍스트 안에서 쓰는 구글맵 링크 (PLACES id → <a>)
const gm = (id,label) => { const p = PLACES[id]; return p ? `<a href="${gmap(p)}" target="_blank" rel="noopener">${label||p.ko} ↗</a>` : (label||id); };
const telClean = t => (t||'').replace(/[^0-9+]/g,'');
const qesc = s => String(s).replace(/"/g,'&quot;');
// 골프장·관광지 공통 이동정보 블록
function triplocHTML(o){
  const pids = o.pids || (o.pid ? [o.pid] : []);
  const places = pids.map(id=>PLACES[id]).filter(Boolean);
  let h = o.char ? `<p class="tl-char">${o.char}</p>` : '';
  if(places.length){
    places.forEach(p=>{
      h += `<div class="tl-name">📍 ${p.ko}</div>`
        +  `<a class="tl-addr" href="${gmap(p)}" target="_blank" rel="noopener">${p.addr} <span class="mico">지도 ↗</span></a>`
        +  (p.tel ? `<a class="tl-tel" href="tel:${telClean(p.tel)}">📞 ${p.tel}</a>` : '')
        +  `<button class="tl-copy" type="button" data-copy="${qesc(grabAddr(p))}">📋 영문 주소 복사 · Grab·Bolt용</button>`
        +  `<button class="tl-copy tl-drv" type="button" data-driver data-name="${qesc(p.en)}" data-addr="${qesc(grabAddr(p))}">🚕 기사님께 보여주기</button>`;
    });
  } else if(o.addr){
    // 안전망: pid 없이 addr만 있는 경우(PLACES 항목 누락 등) — 현재 모든 GOLF는 pid 보유
    h += `<a class="tl-addr" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.addr)}" target="_blank" rel="noopener">${o.addr} <span class="mico">지도 ↗</span></a>`
      +  (o.tel ? `<a class="tl-tel" href="tel:${telClean(o.tel)}">📞 ${o.tel}</a>` : '')
      +  `<button class="tl-copy" type="button" data-copy="${qesc(o.addr)}">📋 주소 복사 · Grab·Bolt용</button>`;
  }
  return h ? `<div class="triploc">${h}</div>` : '';
}
// 왕복밴 정보 — 코스·위치·바우처와 섞이지 않도록 별도 박스로 분리 (골프·일정탭 공통)
function vanBoxHTML(van){
  return `<div class="van-box">
    <div class="van-box-h"><span>🚐 ${van.label||'왕복밴 확정'} <span class="mono">#${van.book}</span></span>${van.per!=null?`<span class="van-per">인당 ${won(van.per)}원</span>`:''}</div>
    <p class="van-route">${van.route}</p>
    ${van.note?`<p class="van-route">${van.note}</p>`:''}
    <div class="van-pay">💳 결제 ${van.pay}</div>
  </div>`;
}
// .tl-copy 클립보드 (골프·일정 공통, 위임)
document.addEventListener('click', async e=>{
  const b = e.target.closest('.tl-copy'); if(!b) return;
  e.stopPropagation();
  const txt = b.dataset.copy || '';
  try{ await navigator.clipboard.writeText(txt); }
  catch(_){ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(e2){} ta.remove(); }
  const o = b.textContent; b.textContent = '✅ 복사됨 · Grab·Bolt 목적지에 붙여넣기'; b.classList.add('copied');
  haptic('ok');
  if(typeof window.__confettiAt === 'function') window.__confettiAt(b);
  if(typeof window.__toast === 'function') window.__toast('📋', '영문 주소 복사 완료', 2400);
  setTimeout(()=>{ b.textContent = o; b.classList.remove('copied'); }, 1900);
});

// ── 일정 탭 "여정 스트립": 파타야→방콕 구간과 오늘 위치(비행기) / 제목을 누르면 태국어 인사 ──
(function(){
  const plane = $('jrPlane'), txt = $('jrTxt'); if(!plane || !txt) return;
  const D = 864e5, start = Date.UTC(2026, 11, 16), mid = Date.UTC(2026, 11, 26), end = Date.UTC(2027, 0, 2), total = Math.round((end - start) / D);
  function paint(){
    const k = new Date(Date.now() + 9 * 36e5), today = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate());
    const d = Math.round((today - start) / D);
    let pct = 0, msg;
    if(d < 0){ pct = 0; msg = `출발까지 D-${-d} · 12/16 파타야 도착 ✈️`; }
    else if(today > end){ pct = 100; msg = '여행이 끝났어요. 수고하셨어요! 🎉'; }
    else { pct = Math.min(100, Math.max(0, (d + .5) / total * 100)); msg = `여행 ${d + 1}일차 · ${today < mid ? '파타야' : '방콕'}${today === end ? ' · 귀국일' : ''} (총 ${total + 1}일)`; }
    plane.style.left = pct + '%'; plane.style.transform = `translateX(-${pct}%)`; txt.textContent = msg;
    $('jr').setAttribute('aria-label', '여정: 파타야 12/16~26, 방콕 12/26~1/2. ' + msg);
  }
  paint(); setInterval(paint, 6e4);
  const t = document.querySelector('h1.title'); if(!t) return;
  const HI = ['사와디 캅 🙏 (안녕하세요)', '컵쿤 캅 😊 (고맙습니다)', '아러이 마크! 🍜 (아주 맛있어요)', '싸눅 마크! 🎉 (아주 즐거워요)', '마이 뺀 라이 🌴 (괜찮아요)'];
  let hi = 0; t.style.cursor = 'pointer';
  t.addEventListener('click', () => {
    const m = HI[hi++ % HI.length]; haptic('ok');
    if(typeof window.__toast === 'function') window.__toast('🇹🇭', m, 2600);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const r = t.getBoundingClientRect(), em = ['🐘', '🥭', '🌴', '🍜', '🪷', '⛳', '✨'];
      for(let i = 0; i < 8; i++){ const e = document.createElement('span'); e.className = 'hi-pop'; e.textContent = em[(Math.random() * em.length) | 0]; e.setAttribute('aria-hidden', 'true'); e.style.left = (r.left + Math.random() * r.width) + 'px'; e.style.top = (r.top + r.height / 2) + 'px'; e.style.animationDelay = (i * 60) + 'ms'; document.body.appendChild(e); setTimeout(() => e.remove(), 1500 + i * 60); }
    }
  });
})();

const FAMS=[
 {tag:'가족 1',cnt:'4명',rows:[
   {n:'윤우열',p:'12/16–1/2',g:1},{n:'정유경',p:'12/18밤–1/2',g:1},
   {n:'정유현',p:'12/18밤–1/2',g:1},{n:'장모님',p:'12/18밤–1/2',g:0},
 ]},
 {tag:'가족 2',cnt:'3명',rows:[
   {n:'이준영',p:'12/27–1/2',g:1},{n:'박지해',p:'12/27–1/2',g:0},{n:'이동현',p:'12/27–1/2',g:0},
 ]},
 {tag:'가족 3',cnt:'3명',rows:[
   {n:'김태기',p:'12/16–12/23',g:1},{n:'정영삼',p:'12/16–12/23',g:1},{n:'윤성욱',p:'12/1–1/4(미정)',g:1},
 ]},
];
$('famsWrap').innerHTML = FAMS.map(f=>`
  <div class="fam">
    <div class="fam-h"><span class="fam-t">${f.tag}</span><span class="fam-c">${f.cnt}</span></div>
    <ul>${f.rows.map(r=>`<li data-n="${r.n}"><button class="fam-btn" type="button" aria-label="${r.n} ${r.p} 정보 보기"><span class="nm">${r.g?dot(r.n):''}${r.n}</span><span class="pd">${r.p}</span></button></li>`).join('')}</ul>
  </div>`).join('');

// 가족 이름 탭 → 골프 참여·정산 정보 미니 요약 (실데이터, OWE/GOLF는 아래에서 정의되지만 클릭 시점엔 이미 로드 완료)
(function(){
  const wrap = $('famsWrap');
  function showInfo(name){
    const golfCnt = GOLF.filter(g=>g.p.includes(name)).length;
    const owe = OWE.find(o=>o.n===name);
    let msg = golfCnt ? `⛳ 골프 ${golfCnt}라운드 참여` : '';
    if(owe){
      const paid = !!store.done[paidKey(owe)];
      msg += (msg?' · ':'') + `💰 정산 ${won(owe.t)}원${paid?' (완료)':RECEIVED[owe.n]?` (추가 ${won(oweLeft(owe))}원 대기)`:' (대기)'}`;
    } else if(name==='윤우열'){
      msg += (msg?' · ':'') + '💰 정산금 수금 담당';
    }
    if(!msg) msg = '함께한 소중한 팀원이에요 🙌';
    if(typeof window.__toast === 'function') window.__toast(name, msg);
    haptic('tap');
  }
  wrap.addEventListener('click', e=>{ const row = e.target.closest('li[data-n]'); if(row) showInfo(row.dataset.n); });
})();

// 방콕 골프일 숙소: 12/29는 전원 티니디 체류중, 12/31은 티니디→GCP 체크아웃/체크인 전환일이라 둘 다 표시
const BKK_GOLF_STAY = {'12/29':['oakwood','tinidee'], '12/31':['oakwood','gcp','tinidee']};   // 밴 픽업 순서
const hl=(n,t)=>`<button class="hist-link" type="button" data-hist="${n}">${t}</button>`; // 역사·공부 시트의 해당 여행지로 이동
function gday(dk,l,extra){ // dk: GOLF의 d 필드('12/17' 등), l: 지역표시
  const g = GOLF.find(x=>x.d===dk);
  const names = g.p.map(p=>`${dot(p)}${p}`).join(' ');
  const status = g.st==='todo' ? `+1인 미정 · ${g.note||'견적 재요청'}` : `· ${g.tee}`;
  // 파타야는 골프장 대신 탑승 숙소, 방콕은 골프장+체류 숙소 (골프 탭과 동일 로직)
  const pids = g.loc==='pat' ? ['holidayinn','thongbura'] : [g.pid, ...(BKK_GOLF_STAY[dk]||[])];
  return {d:dk.split('/')[1], w:g.w, l, e:'⛳', s:g.st, t:g.c, n:`${names} ${status}`, x:extra,
    book:g.book, pid:g.pid, pids, van:g.van};
}
const ITIN_A=[
 {d:'16',w:'수',l:'BKK→파타야',e:'✈️',t:'윤우열·김태기·정영삼 도착',n:'OZ743(윤우열) 07:10–11:15 · KE657(김태기·정영삼) 09:15–13:25',x:'파타야 이동(~16시) · 통부라 체크인 · 윤성욱 합류',
  van:{book:'200673718',per:38844,route:'13:35 수완나품 공항 출발(KE657 도착 후 윤우열·김태기·정영삼 동승, 성인 3명) → 경유지에서 생수·간식 구매(2시간 레이오버) → 빌라 통부라 도착',pay:'정산완료',label:'이동 밴 확정'},
  rec:'도착 · 통부라(나 좀티엔) 근처 저녁',
  recd:[
   ['참고','수완나품 → 파타야 ~16시 도착·체크인 → 첫날은 숙소 근처에서 가볍게. 통부라는 나 좀티엔(좀티엔 남쪽) 위치'],
   ['단골','윤우열 파타야 단골 — <a href="https://maps.app.goo.gl/xYRwmGCkng3GM44i8" target="_blank" rel="noopener">좀티엔 야시장 ↗</a> (해변 야시장, 17시~, 러시아·한식·타이·멕시칸 등 먹거리 다양·가성비) · <a href="https://maps.app.goo.gl/YvzrqPEMXuBsqgvt6" target="_blank" rel="noopener">파타야 푸드코트 ↗</a> (세컨로드, 로컬 타이·저렴, 늦게까지)'],
   ['Plan A','림파 라팡(Rimpa Lapin) — 나 좀티엔 절벽·일몰 뷰 타이 레스토랑, 통부라 차 5~10분. 일몰(18시경) 예약 권장. <a href="https://maps.google.com/?q=Rimpa+Lapin+Restaurant+Pattaya" target="_blank" rel="noopener">지도 ↗</a>'],
   ['Plan B','좀티엔 비치로드 해산물 — 낭누안(Nang Nual) 등, 로컬 분위기. 차 10~15분'],
   ['Plan C','간단히 — Makro/Lotus 나 좀티엔에서 장보기 후 숙소'],
  ]},
 {...gday('12/17','파타야'),
  rec:'성인 4인 라운드 → 17:00 스파 → 저녁',
  recd:[
   ['💆 스파','17:00 렛츠 릴렉스 스파 북파타야 · 드림 패키지 90분(윤우열·정영삼·김태기) + 골퍼스 헤븐 135분(윤성욱) · 예약확정서 수신 #200918366 · 윤우열 선결제 · 4명이 같은 시각(17:00)에 시작하도록 요청함 · 변경·취소는 이용 48시간 전까지만 · 15분 이상 늦으면 노쇼(환불 불가) · 라운드 후 골프밴이 통부라에 짐만 내려주고 홀리데이인까지 가서, 스파는 홀리데이인에서 걸어가요'],
   ['참고','이 날은 윤우열·김태기·윤성욱·정영삼 모두 라운드 → 별도 낮 일정 없음'],
   ['단골','가볍게 — <a href="https://maps.app.goo.gl/xYRwmGCkng3GM44i8" target="_blank" rel="noopener">좀티엔 야시장 ↗</a>(17시~) 또는 <a href="https://maps.app.goo.gl/YvzrqPEMXuBsqgvt6" target="_blank" rel="noopener">세컨로드 푸드코트 ↗</a>'],
   ['Plan A','반 암퍼(Baan Amphur) 해변 해산물 — 사따힙 방향, 통부라 남쪽 10~15분. 현지인 픽·가성비'],
   ['Plan B','방사래(Bang Saray) 어촌 — 선착장 따라 해산물 식당 밀집·노을. <a href="https://maps.google.com/?q=Bang+Saray+Seafood" target="_blank" rel="noopener">지도 ↗</a>'],
  ]},
 {...gday('12/18','파타야','가족1 도착 KE667 18:05–22:00 · 공항픽업 확정'),
  van:{book:'200706954',per:32531,route:'22:00 수완나품 공항 입국장 2층 3·4번 게이트 사이 미팅(KE667 · 짐 찾고 나온 뒤 이동) → 빌라 통부라 (성인 4인 좌석 · 윤우열 명의)',note:'📄 예약확정서 확인 — 기사님이 차를 가져오느라 10~15분 기다릴 수 있어요. 공항 연락처 095-772-3924(19:00~05:00), 비상 086-902-0011. 팁 100바트 권장',pay:'인당 32,531원 · 정산 포함',label:'공항 픽업 밴 확정'},
  rec:'골프 후 17:00 스파 · 가족1 심야 합류',
  recd:[
   ['💆 스파','17:00 렛츠 릴렉스 스파 북파타야 · 드림 패키지 90분(윤우열·윤성욱) + 골퍼스 헤븐 135분(정영삼·김태기) · 예약확정서 수신 #200918369 · 윤우열 선결제 · 변경·취소는 이용 48시간 전까지만 · 15분 이상 늦으면 노쇼(환불 불가) · 라운드 후 골프밴이 통부라에 짐만 내려주고 홀리데이인까지 가서, 스파는 홀리데이인에서 걸어가요'],
   ['낮','성인 4인 라운드(Siam CC Rolling Hills, 방람룽 방면)'],
   ['저녁','골퍼끼리 이른 저녁 — The Glass House(나 좀티엔·해변 테라스) 또는 림파 라팡(16일 미방문 시). <a href="https://maps.google.com/?q=The+Glass+House+Beach+Restaurant+Pattaya" target="_blank" rel="noopener">지도 ↗</a>'],
   ['참고','Wonderfruit — 매년 12월 중순 파타야 인근 The Fields(시암CC 옆)에서 열리는 음악·예술 페스티벌. 우리 라운드 기간과 겹치면 시암CC 주변 교통·숙박 수요 증가 가능 → 12/18·21~23 이동 시 참고'],
   ['심야','가족1 3인 22:00 수완나품 도착 → 공항픽업(확정) → 통부라 ~00:30. 물·야식 미리 준비'],
  ]},
 {d:'19',w:'토',l:'파타야',e:'🏝️',t:'꼬란섬 (Koh Larn)',n:'가족1 통부라 도착 ~00:30 · ⛳ 골프 12:08 (윤성욱·정영삼·김태기)',x:'꼬란섬 이동은 예약된 차량 없이 현지 이동(Grab·택시·페리)',
  rec:'꼬란 반나절 + 파타야 저녁',
  recd:[
   ['⛳ 골프','피닉스 골드 12:08 티오프(18홀) · 윤성욱·정영삼·김태기 3명 · 예약 #200917306 · 윤우열 선결제. 왕복밴 확정 #200917785 (10:00 홀리데이인 파타야 출발 → 통부라 경유 → 골프장 · 윤우열 선결제)'],
   ['가는 법','발리하이 선착장 일반 페리 30밧·45분 → 나반 선착장(요금 배에서). 스피드보트는 20분(왕복 대절 별도). 토·성수기엔 오전 배·막배 혼잡 → 늦은 오전 출발, 16:30경 복귀'],
   ['Plan A','사매(Samae) 비치 — 조용·물 맑음, 장모님에 적합. 나반에서 썽태우 약 40밧, 선베드+파라솔 100~150밧'],
   ['Plan B','따웬(Tawaen) 비치 — 편의시설·수상액티비티 풍부(제트스키·패러세일링·바나나보트·씨워킹). 활기차고 붐빔'],
   ['저녁','Plan A The Sky Gallery(쁘라뚬낙 절벽·전망) · Plan B Rimpa Lapin(나 좀티엔·일몰 명소) · Plan C Mum Aroi(나끌루아 해변·현지 정통). 일몰 18시경 → 17시 예약'],
   ['참고','태국관광청 파타야 안내 <a href="https://visitthailand.or.kr:46895/thai/?r=home&m=info&cat=74" target="_blank" rel="noopener">TAT 촌부리 ↗</a>'],
  ]},
 {d:'20',w:'일',l:'파타야',e:'🌴',t:'자유 일정 (가족1+윤우열)',n:'당일 결정 · 예약된 투어·차량 없음',
  rec:'당일 자유 — 현지에서 정하기',
  recd:[
   ['참고','미리 잡아 둔 일정과 차량이 없어요. 그날 컨디션을 보고 현지에서 Grab·택시로 정하면 돼요'],
  ]},
 {...gday('12/21','파타야','정유경·정유현·장모님 별도 일정'),
  rec:'비골퍼 3인(정유경·정유현·장모님) — 쿠킹 클래스 등',
  recd:[
   ['Plan A','타이 쿠킹 클래스(시장투어 포함 반나절) — 초보도 따라 하기 쉬운 곳으로'],
   ['Plan B','파타야 수상시장(배·간식·공예) + 스파(Let’s Relax·Health Land 등)'],
   ['Plan C','언더워터월드 파타야(아쿠아리움, 실내) + Terminal 21'],
  ]},
 {...gday('12/22','파타야'),
  rec:'비골퍼(정유경·장모님) — 실내·저강도',
  recd:[
   ['Plan A','Art in Paradise(3D 트릭아트) + Frost Magical Ice of Siam — 실내·짧음'],
   ['Plan B','카오 프라 야이(Big Buddha, 부다힐) + 카오 프라 땀낙 전망대, 또는 파타야 파크 타워 전망대 — TAT 추천'],
   ['Plan C','스위스 십 팜 / 파타야 십 팜(양·알파카) 또는 언더워터월드'],
   ['참고','한낮 더위 → 실내·그늘 위주'],
  ]},
 {...gday('12/23','파타야','김태기·정영삼 귀국 · 통부라 17시 출발 (KE658 21:40)'),
  van:{book:'200675397',route:'17:00 빌라 통부라 1층 로비 출발 → 수완나품 공항 출국장 (SUV 1대 · 김태기·정영삼 성인 2명, KE658)',note:'📄 최신 예약확정서 확인 — 성인 2명으로 변경됨(총액 그대로). 이용 1~2일 전 기사 배정 후 확정서가 다시 발송돼요. 편도 팁 100바트 권장. 바우처 항공편 시각이 21:30으로 적혀 있지만 항공권은 21:40이에요',pay:'총액 80,676원 · 인당 40,338원 (김태기 사전 송금 · 정영삼 정산)',label:'공항 샌딩 확정 · 김태기·정영삼'},
  rec:'비골퍼(정유현·장모님) 오전 + 김태기·정영삼 배웅',
  recd:[
   ['Plan A','실버레이크 포도농원(20일 미방문 시)'],
   ['Plan B','Frost Magical Ice + Art in Paradise — 짧게'],
   ['오후','통부라 17시 출발 → 김태기·정영삼 공항 샌딩 (KE658 21:40)'],
  ]},
 {...gday('12/24','파타야'),
  rec:'비골퍼(장모님) — 농눅빌리지',
  recd:[
   ['Plan A','농눅빌리지 — 코끼리쇼·전통쇼 + 정원(카트 필수). 반나절, 입장 약 600밧. <a href="https://www.nongnoochpattaya.com" target="_blank" rel="noopener">공식 ↗</a>'],
   ['Plan B','카오키여우 오픈주(20일 미방문 시). <a href="https://maps.google.com/?q=Khao+Kheow+Open+Zoo+Chonburi" target="_blank" rel="noopener">지도 ↗</a>'],
   ['Plan C','백만년 바위공원 & 악어농장(TAT 소개) — 짧게 둘러보기 좋음'],
  ]},
 {d:'25',w:'금',l:'파타야',e:'🎄',t:'크리스마스',n:'파타야 마지막 날',
  rec:'크리스마스 · 26일 이동 준비',
  recd:[
   ['Plan A','오전 수영 → Central Festival Pattaya Beach(크리스마스 장식·쇼핑·오션뷰)'],
   ['Plan B','좀티엔 비치 반나절 + 카오 프라 땀낙 전망대 일몰'],
   ['저녁','호텔 크리스마스 디너 뷔페(힐튼 Edge / 하드록 / 두짓타니 Cascade 등) — 예약'],
   ['정리','26일 방콕 이동 짐 싸기'],
  ]},
];
const ITIN_B=[
 {d:'26',w:'토',l:'파타야→BKK',e:'🚐',t:'방콕 이동 · 무앙보란',n:'통부라 10:00 출발 → 무앙보란 관광 5시간 → 티니디 체크인',
  van:{book:'200754271',route:'10:00 빌라 통부라 로비 미팅 → 10:00–11:30 무앙보란(The Ancient City) 이동 → 11:30–16:30 관광 약 5시간(기사 대기·짐은 차에 보관) → 16:30–17:30 티니디 트렌디 카오산 도착 · 성인 4인 탑승(윤우열·정유경·정유현·장모님) · 5석 중 1석 여유분 · 12시간 렌탈',note:'📄 예약확정서 확인 — 유류·톨비 포함. 팁·시간 초과(12시간 넘으면 1시간 200바트)·주차비 불포함. 렌탈은 팁 200~300바트 권장',pay:'완료 · 윤우열 선결제 · 총 157,472원 (기존 89,376 + 변경 추가 68,096) · 추가분은 윤우열 22,698 · 정유경 22,699 · 정유현 22,699 (장모님은 기존 22,344만)',label:'이동 밴 확정 · 무앙보란 경유'}},
 {d:'27',w:'일',l:'BKK',e:'✈️',t:'가족1 낮 · 가족2 합류',n:'OZ741 19:35–23:20 · 티니디 ~24시 도착',
  van2:{book:'200675627',route:'가족2 · 23:20 수완나품 공항 입국장 2층 3·4번 게이트 사이 미팅(OZ741 인천 19:35 → 방콕 23:20) → 티니디 트렌디 카오산 (성인 3인: 이준영·박지해·이동현)',note:'📄 예약확정서 확인 — 야간 연락처 095-772-3924(19:00~05:00), 비상 086-902-0011. 기사가 차를 가져오느라 10~15분 기다릴 수 있어요. 호텔 옛 이름: Ibis Styles Bangkok Khaosan Viengtai',pay:'이준영 님 개별 예약·결제 (정산 제외)',label:'공항 픽업 밴 확정 · 가족2'},
  rec:'가족1 낮 · 가족2 밤 도착',
  recd:[
   ['Plan A','짜뚜짝 주말시장(일요일 한정, 1.5만+ 점포, 09~18시) — 관심 있는 분들만'],
   ['Plan B','짐 톰슨 하우스(전통 티크 가옥·실크, 09~18시) + 시암 파라곤·MBK 쇼핑. <a href="https://www.jimthompsonhouse.org" target="_blank" rel="noopener">공식 ↗</a>'],
   ['Plan C','장모님 — 왓 포 마사지 본원 + 구시가(타논 카오산) 산책. <a href="https://www.watpho.com" target="_blank" rel="noopener">왓 포 ↗</a>'],
   ['밤','가족2 도착 → 티니디 합류 (이동은 이준영 님 개별 진행)'],
  ]},
 {d:'28',w:'월',l:'BKK',e:'🛕',t:'방콕 대표 사원 (전원)',x:'예약된 차량 없이 현지 이동(Grab·택시·보트)',
  rec:'방콕 3대 사원 · 짜오프라야',
  recd:[
   ['코스',`${gm('grandpalace','왕궁·왓 프라깨우')}(에메랄드 불상, 08:30~15:30) → 도보 5분 왓 포(길이 46m 와불) → 타 띠안서 나룻배(4밧) → ${gm('watarun','왓 아룬')}(새벽사원, 프라 쁘랑 탑) → 일몰`],
   ['복장·팁','어깨·무릎 가림 필수(왕궁 엄격) · 오전 일찍 · 개장 08:30~16:30(티켓 판매 ~15:30) · 외국인 입장 500밧(왓 프라깨우 + 시리낏 왕비 섬유박물관 포함) · 입구 앞 호객·"오늘 휴무" 사기 주의(정문으로 직진)'],
   ['장모님','왕궁+왓 포까지만, 왓 아룬은 강 건너 조망 · 중간중간 카페 휴식'],
   ['미리 읽기',hl('왕궁','📜 왕궁 · 왓 포 · 왓 아룬 이야기 읽기')],
   ['공식','<a href="https://www.royalgrandpalace.th" target="_blank" rel="noopener">왕궁 ↗</a> · <a href="https://www.watpho.com" target="_blank" rel="noopener">왓 포 ↗</a>'],
   ['저녁 A','야오와랏(차이나타운) 길거리 음식 — 미쉐린 노점 다수, 18시 이후'],
   ['저녁 B','왓 아룬 뷰 리버사이드 — Supanniga Eating Room(타 띠안) 또는 The Deck by Arun Residence'],
  ]},
 {...gday('12/29','BKK','골프 밴 05:30 출발 (오크우드→티니디)'),
  rec:'비골퍼 4인 (정유경·장모님·박지해·이동현)',
  recd:[
   ['Plan A','수상시장 — 담넌사두억 수상시장 + 매끌렁 기찻길 시장(반일). 07:30~08:00 출발, 점심 무렵 복귀. 가볍게 즐기기 좋음 · TAT 소개 유형'],
   ['Plan B','동물 — 사파리월드 & 마린파크. 드라이브 사파리 + 돌고래·오랑우탄·물개 쇼. 종일, 시내서 편도 40~60분. <a href="https://maps.google.com/?q=Safari+World+Bangkok" target="_blank" rel="noopener">지도 ↗</a>'],
   ['Plan C',`강+실내 — ${gm('iconsiam','아이콘시암')}(쑥시암 실내 수상시장·18시 분수쇼) + 짜오프라야 셔틀보트. 냉방·전 연령. <a href="https://www.iconsiam.com" target="_blank" rel="noopener">공식 ↗</a>`],
   ['야시장',`밤 — ${gm('joddfairs','JODD FAIRS')}(라마9·MRT 프라람9역 인근, 레트로 테마 야시장, 약 16시~24시). 옛 기차 야시장이 옮겨온 곳으로 거대 해산물·렝쌉(매운 돼지등뼈)이 유명`],
   ['이동','방콕 시내 대중교통(BTS·MRT·보트)·Grab으로 이동 — 예약된 차량 없음'],
  ]},
 {d:'30',w:'수',l:'BKK',e:'🏬',t:'자유일정 (전원)',n:'가족2 티니디 체크아웃 → GCP 체크인',
  van2:{book:'200859534',route:'가족2 · 10:30 티니디 트렌디 카오산 출발 → 그랜드 센터 포인트 랏차담리 (성인 3인: 이준영·박지해·이동현)',note:'📄 예약확정서 확인 — 이용 1~2일 전 기사 배정 후 확정서가 다시 발송돼요. GCP 체크인은 14:00부터(점심 후 입실)',pay:'이준영 님 개별 예약·결제 (정산 제외)',label:'이동 밴 확정 · 가족2'},
  rec:'가족2 GCP 이동 · 라차프라송',
  recd:[
   ['오전','가족2 10:30 티니디 출발 → GCP(랏차담리, 센트럴월드 옆) 이동·정착 (밴 #200859534, 이준영 님 개별 진행)'],
   ['Plan A','쇼핑+아쿠아리움 — 에라완 사당 + 센트럴월드·시암파라곤 + 씨라이프 방콕(시암파라곤 지하 아쿠아리움)'],
   ['Plan B',`전망 — <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('King Power Mahanakhon SkyWalk, Bangkok')}" target="_blank" rel="noopener">킹파워 마하나콘 스카이워크 ↗</a>(310m, 유리 바닥, 일몰). <a href="https://kingpowermahanakhon.co.th" target="_blank" rel="noopener">공식 ↗</a>`],
   ['Plan C','문화 — 짐 톰슨 하우스(27일 미방문 시) + BACC(방콕예술문화센터, 무료·냉방)'],
   ['미리 읽기',hl('에라완 사당','📜 에라완 사당 이야기 읽기')],
   ['저녁','쏨분시푸드 ② @ 센트럴월드 — 가족1+가족2(윤성욱 제외), GCP 도보 5분'],
  ]},
 {...gday('12/31','BKK','골프 밴 05:00 출발 (오크우드→GCP→티니디)'),
  rec:'비골퍼 낮 + NYE 카운트다운',
  recd:[
   ['낮','NYE라 오후 도심 혼잡 → 오전 가볍게: 짐 톰슨 하우스·시암·BACC 또는 룸피니 공원 산책+스파, 저녁 전 복귀'],
   ['Plan A','센트럴월드 카운트다운 — 공연·자정 불꽃, GCP 도보/고층뷰. 극혼잡 → 매우 일찍 자리'],
   ['Plan B',`${gm('iconsiam','아이콘시암')} — 12/29~31 리버사이드 파크 카운트다운, 차오프라야강 대형 불꽃(방콕 최대 스케일). <a href="https://www.iconsiam.com" target="_blank" rel="noopener">공식 ↗</a>`],
   ['Plan C','짜오프라야 NYE 디너크루즈 — 배 위 불꽃, 인파 크러시 없음. 조기 매진 → 지금 예약'],
   ['미리 읽기',hl('룸피니 공원','📜 룸피니 공원 이야기 읽기')],
   ['추천','오전 골프 + 비골퍼(정유현·장모님·박지해·이동현) → Plan C 크루즈 또는 GCP 고층 조망'],
  ]},
];
const ITIN_C=[
 {d:'1',w:'금',l:'BKK',e:'🎊',t:'신정 · 회복형 (전원)',n:'자유일정',
  rec:'전원 회복형 (1/2 08시 출발)',
  recd:[
   ['Plan A','짜오프라야 런치크루즈 — 다 같이 앉아서 강변 명소 조망, 저강도'],
   ['Plan B','아유타야 당일 투어 — 옛 수도 유적(왓 마하탓 나무뿌리 불상머리, 왓 차이왓타나람). 방콕서 편도 1.5h'],
   ['Plan C','고대도시(Ancient Siam / 므앙보란) — 태국 전역 유적 축소판 대공원, 자전거·카트 + 에라완 박물관. <a href="https://www.ancientsiam.com" target="_blank" rel="noopener">공식 ↗</a>'],
   ['미리 읽기',hl('아유타야와 방파인 궁전','📜 아유타야 이야기 읽기')],
   ['참고','1/2 호텔 08:00 출발 → 밤 늦지 않게'],
  ]},
 {d:'2',w:'토',l:'BKK',e:'✈️',t:'가족1·가족2 귀국',n:'KE662 12:25–19:50',x:'08:30 출발 — 윤우열/가족1: 티니디 · 가족2: GCP (별도 차량)',
  van:{book:'200754276',per:11704,route:'윤우열/가족1 · 08:30 티니디 트렌디 카오산 출발 → 수완나품 공항 (KE662 12:25 BKK, 성인 5석 · 4인 탑승: 윤우열·정유경·정유현·장모님, 1석은 여유분) · 가족2는 별도 차량(#200789323)',pay:'완료 · 윤우열 선결제',label:'이동 밴 확정 · 윤우열/가족1 (5석 · 4인 탑승)'},
  van2:{book:'200789323',route:'가족2 · 08:30 그랜드 센터 포인트 랏차담리 1층 로비 출발 → 수완나품 공항 (KE662 12:25 BKK, 성인 3인: 이준영·박지해·이동현) · 유류·톨비 포함',note:'📄 예약확정서 확인 — 팁·추가시간·주차 불포함. 이용 1~2일 전 기사 배정 후 확정서가 다시 발송돼요. 편도 팁 100바트 권장',pay:'이준영 님 개별 예약·결제 (정산 제외)',label:'공항 샌딩 밴 확정 · 가족2'}},
 {d:'4',w:'월',l:'BKK',e:'✈️',t:'윤성욱 귀국',n:'일자 미정 · 본인 자체 해결'},
];

// 금액이 아직 확정 전이라 "임시"로 표시할 사람 — 확정되면 이 줄에서 지우세요 (예: 'OO':'12/17 요금 확정 전'. 현재는 모두 확정이라 비어 있어요 — 정영삼 12/17 치찬 요금은 231,700원으로 확정)
const TENTATIVE={};
const OWE=[
 {n:'정유경',t:1699424,b:'숙박 935,425 + 골프 581,956 + 차량 182,043'},
 {n:'정유현',t:1735802,b:'숙박 935,425 + 골프 618,334 + 차량 182,043'},
 {n:'윤성욱',t:2232805,b:'골프 1,904,637 + 차량 174,813 + 스파 153,355'},
 {n:'김태기',t:1620291,b:'골프 1,297,627 + 차량 169,309 + 스파 153,355'},
 {n:'정영삼',t:1699475,b:'골프 1,297,629 + 차량 248,491 + 스파 153,355'},
 {n:'장모님',t:1002003,b:'숙박 935,424 + 차량 66,579'},
 {n:'이준영',t:556272,b:'골프 476,148 + 차량 80,124'},
];
// 청구액이 바뀌기 전에 이미 받은 금액 — 금액이 바뀌어 "정산완료"가 풀려도 남은 금액은 (청구액 − 받은 금액)만 보여요.
// 새 금액을 전액 받아 정산완료를 누르면 자동으로 전액 완료로 계산돼요. 이미 정산완료인 분은 여기에 적지 않아도 돼요.
const RECEIVED={};   // 부분 수령 중인 사람만 (현재 없음 — 12/17·18 스파 추가분까지 전원 정산 완료)
const oweLeft = o => Math.max(0, o.t - (RECEIVED[o.n]||0));            // 아직 받을 금액
const payText = o => RECEIVED[o.n] ? `${o.n} → 윤우열 추가 ${won(oweLeft(o))}원 (총 ${won(o.t)}원 중 받은 ${won(RECEIVED[o.n])}원 제외)` : `${o.n} → 윤우열 ${won(o.t)}원`;

const T_STAY=[
 ['통부라 2BR','1,802,000','720,500','360,500','360,500','360,500'],
 ['티니디 5박','1,672,248','418,062','418,062','418,062','418,062'],
 ['티니디 2박','627,451','156,863','156,863','156,863','156,862'],
];
const T_CAR=[
 ['① 12/16','수완나품→파타야 (Big C 경유 · 윤우열·김태기·정영삼 3인)','116,532','ok','인당 38,844 · 김태기 송금완료'],
 ['① 12/18','가족1 공항 픽업 (3인, 22:00 수완나품 → 통부라, #200706954)','97,592','ok','인당 32,531'],
 ['③ 12/17','치찬 골프 왕복밴 (4인)','115,452','ok','인당 28,863'],
 ['③ 12/18','롤링힐스 골프 왕복밴 (4인)','115,452','ok','인당 28,863'],
 ['③ 12/19','피닉스골드 골프 왕복밴 (3인: 윤성욱·정영삼·김태기, 10:00 홀리데이인 출발, #200917785)','110,889','ok','인당 36,963'],
 ['③ 12/21','플랜테이션 골프 왕복밴 (3인, 윤성욱 별도)','89,544','ok','인당 29,848'],
 ['③ 12/22','워터사이드 골프 왕복밴 (4인, 윤성욱 별도)','89,544','ok','인당 22,386'],
 ['③ 12/23','플랜테이션 골프 왕복밴 (4인, 윤성욱 별도)','89,544','ok','인당 22,386'],
 ['③ 12/24','피닉스골드 골프 왕복밴 (3인, 윤성욱 별도 도착)','90,951','ok','인당 30,317'],
 ['② 12/23','통부라→공항 (김태기·정영삼 2명, 17:00 출발, #200675397)','80,676','ok','인당 40,338 · 김태기 송금완료'],
 ['④ 12/26','파타야→방콕 · 무앙보란 5시간 경유 (12시간 렌탈, 4인 탑승·5석, 10:00 출발)','157,472','ok','기존 89,376 + 추가 68,096 · 추가분 윤우열 22,698·정유경 22,699·정유현 22,699'],
 ['① 12/27','가족2 공항 픽업 (3인, 23:20 수완나품 → 티니디, 예약 #200675627 · 이준영 님 개별 결제)','–','info','개별 이용'],
 ['③ 12/29','니칸티 골프 왕복밴 (4인·12시간 렌탈)','160,247','ok','인당 40,062'],
 ['③ 12/31','로열 방파인 골프 왕복밴 (4인·12시간 렌탈)','160,247','ok','인당 40,062'],
 ['④ 12/30','티니디→GCP (가족2·3인, 10:30 티니디 출발, 예약 #200859534 · 이준영 님 개별 결제)','–','info','개별 이용'],
 ['② 1/2','공항 샌딩 (윤우열/가족1·4인 탑승·5석, 티니디출발)','46,816','ok','인당 11,704'],
 ['② 1/2','공항 샌딩 (가족2·3인, GCP 08:30 출발, 예약 #200789323 · 이준영 님 개별 결제)','–','info','개별 이용'],
];

const TODO=[
 {g:'🧳 출발 준비',items:[
  'D-60 — 전 참가자(10명) 여행자보험 가입',
  'D-45 — 항공권·숙소 바우처 PDF 미리 저장 (오프라인 대비)',
  'D-30 — 골프백 항공 위탁수하물 규정 확인 (OZ·KE 항공사별 상이)',
  'D-14 — 여권 유효기간 6개월 이상 확인',
  'D-14 — eSIM/로밍 준비',
  'D-7 — 환전(밧) 준비',
  'D-3 — 짐싸기 · 상비약·보조배터리 챙기기',
 ]},
 {g:'💸 정산 회수',items:OWE.map(payText)},
];

/* ═══ RENDER ═══ */

// count-up
(function(){
  const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-to]').forEach(el=>{
    const to=+el.dataset.to;
    el.textContent=to;  // 최종값 먼저 — 백그라운드 탭에서 rAF 멈춰도 정확
    if(rm)return;
    const dur=700, t0=performance.now();
    function tick(t){
      const p=Math.min(1,(t-t0)/dur), eased=1-Math.pow(1-p,3);
      el.textContent=Math.round(eased*to);
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})();

// D-day 카운트다운 — 기다림 링(최초 계획일 → 출발), 남은 일수에 따라 단계 전환
(function(){
  const start=tripDate('planStart'), dep=tripDate('depart');
  const endT=tripDate('end',true), now=new Date(), D=864e5;
  const cd=$('cd'), numEl=$('cdNum'), headEl=$('cdHead'), prog=$('cdProg');
  const C=307.9, rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setRing=p=>{ prog.style.strokeDashoffset = C*(1-Math.max(0,Math.min(1,p))); };
  const WD=['일','월','화','수','목','금','토'];
  $('cdSub').textContent = `${dep.getFullYear()}.${dep.getMonth()+1}.${dep.getDate()}(${WD[dep.getDay()]}) 출발`;
  let ringP, headHTML, mini=false, cls='';

  if(now<dep){
    const days=Math.ceil((dep-now)/D);
    ringP=(now-start)/(dep-start);
    if(days===1)      { headHTML='일 뒤 — 내일이에요! <span class="plane">✈️</span>'; cls='imminent'; }
    else if(days<=7)  { headHTML='일 뒤, 곧 출발이에요 <span class="plane">✈️</span>'; cls='imminent'; }
    else if(days<=30) { headHTML='일 뒤, 한 달 안이에요'; cls='soon'; }
    else              { headHTML='일 뒤, 파타야로'; }
    numEl.textContent=days;  // 최종값 먼저 — rAF가 멈춘 탭(백그라운드)에서도 정확
    if(!rm){
      const t0=performance.now(), dur=900;
      requestAnimationFrame(function tick(t){
        const q=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-q,3);
        numEl.textContent=Math.round(e*days);
        if(q<1) requestAnimationFrame(tick);
      });
    }
  } else if(now<=endT){
    ringP=1; cls='done';
    const sameDay = now.toDateString()===dep.toDateString();
    headHTML = sameDay ? '일차 — 오늘 출발! <span class="plane">🎉</span>' : '일차 · 여행 중 🌴';
    if(sameDay) cls='imminent';
    numEl.textContent=Math.floor((now-dep)/D)+1;
  } else {
    ringP=1; cls='done'; mini=true; headHTML='여행 완료 · 수고하셨습니다';
    numEl.textContent='✓';
  }
  headEl.innerHTML=headHTML;
  if(mini) numEl.classList.add('mini');
  if(cls) cd.classList.add(cls);
  // CSS 초기값(빈 링)에서 최종값으로 transition. setTimeout은 백그라운드 탭에서도 실행됨
  if(rm) setRing(ringP);
  else setTimeout(()=>setRing(ringP), 200);

  // ── 여정 진행 비행기: 링 위 진행률 지점에 ✈ 배치 (12시 방향 출발, 시계방향) ──
  (function(){
    const plane = $('cdPlane'), wrap = plane && plane.parentElement;
    if(!plane || !wrap) return;
    if(now > endT){ cd.classList.add('trip-over'); return; }   // 여행 끝나면 숨김
    const place = (p)=>{
      const rad = Math.max(0,Math.min(1,p)) * 2*Math.PI - Math.PI/2;
      const R = (wrap.offsetWidth || 78) * 0.42;
      const x = (Math.cos(rad)*R).toFixed(1), y = (Math.sin(rad)*R).toFixed(1);
      const deg = (rad*180/Math.PI + 90).toFixed(0);
      plane.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${deg}deg)`;
    };
    place(rm ? ringP : 0);
    if(!rm){
      const t0 = performance.now(), dur = 1600;
      requestAnimationFrame(function tick(t){
        const q = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-q,3);
        place(ringP*e);
        if(q<1) requestAnimationFrame(tick);
      });
      setTimeout(()=> place(ringP), 1700);   // rAF가 멈춘 백그라운드 탭 대비 최종값 보정
    }
    addEventListener('resize', ()=> place(ringP), {passive:true});
  })();
})();

// ── 날짜 특수 연출 (12/24–25 크리스마스 · 12/31–1/1 신정) ──
(function(){
  const hero = document.querySelector('header.hero'), occEl = $('heroOcc'), emo = $('occEmoji');
  if(!hero || !occEl) return;
  const now = new Date(), m = now.getMonth()+1, d = now.getDate();
  let occ=null, emoji='', n=0;
  if(m===12 && (d===24 || d===25)){ occ='christmas'; emoji='🎄'; n=13; }
  else if((m===12 && d===31) || (m===1 && d===1)){ occ='newyear'; emoji='🎆'; n=6; }
  if(!occ) return;
  hero.dataset.occasion = occ;
  if(emo){ emo.textContent = emoji; emo.hidden = false; }
  let html='';
  for(let i=0;i<n;i++){
    if(occ==='christmas'){
      html += `<i style="left:${((i+0.5)/n*100).toFixed(1)}%;animation-delay:${(i*0.27).toFixed(2)}s"></i>`;
    } else {
      html += `<i style="left:${(10+Math.random()*78).toFixed(1)}%;top:${(12+Math.random()*44).toFixed(1)}%;animation-delay:${(i*0.95).toFixed(2)}s"></i>`;
    }
  }
  occEl.innerHTML = html;
})();

// ── 콩로이(풍등): 태국 현지(UTC+7) 저녁 18시~새벽 1시엔 히어로에 풍등이 천천히 떠오름 ──
(function(){
  const hero = document.querySelector('header.hero');
  if(!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'hero-lanterns'; layer.setAttribute('aria-hidden','true');
  hero.appendChild(layer);
  let lit = false;
  function tick(){
    const h = (new Date().getUTCHours() + 7) % 24;
    const want = (h >= 18 || h < 1);
    if(want === lit) return;
    lit = want;
    if(!want){ layer.innerHTML = ''; return; }
    let html = '';
    for(let i=0;i<4;i++){
      const left  = (10 + Math.random()*78).toFixed(0);
      const dur   = (13 + Math.random()*7).toFixed(1);
      const delay = (i*3.6 + Math.random()*2).toFixed(1);
      const lx    = (Math.random()*30 - 8).toFixed(0);
      const w     = (7 + Math.random()*3).toFixed(1);
      html += `<i class="hero-lantern" style="left:${left}%;width:${w}px;height:${(w*1.35).toFixed(1)}px;`
            + `--lr:${dur}s;--ld:-${delay}s;--lx:${lx}px"></i>`;
    }
    layer.innerHTML = html;
  }
  tick();
  setInterval(tick, 6e5);   // 10분마다 재확인
})();

// ── 히어로 요약(가족·골프·숙소)은 이 기기 최초 1회만 노출 ──
(function(){
  const stats = document.querySelector('.stats');
  if(!stats) return;
  let seen; try{ seen = localStorage.getItem('thai2026_statseen'); }catch(e){ seen = '1'; }
  if(seen){ stats.hidden = true; document.querySelector('header.hero').classList.add('no-stats'); return; }
  try{ localStorage.setItem('thai2026_statseen','1'); }catch(e){}
})();

// ── 히어로 비 연출: 개별 빗방울 <b> — 첫 비/뇌우일 때 한 번만 생성 (평소엔 DOM 비움) ──
window.__ensureRain = (function(){
  let built = false;
  return function(){
    if(built) return;
    const r = document.querySelector('.fx-rain');
    if(!r) return;
    built = true;
    const N = matchMedia('(max-width:760px)').matches ? 64 : 90;
    let h = '';
    for(let i=0;i<N;i++){
      const dur   = (0.55 + Math.random()*0.55).toFixed(2);   // 0.55~1.10s
      const delay = (-Math.random()*1.6).toFixed(2);
      const left  = (Math.random()*112 - 6).toFixed(1);       // -6%~106%
      const len   = (30 + Math.random()*46)|0;                // 30~76px
      const op    = (0.28 + Math.random()*0.42).toFixed(2);
      h += `<b style="left:${left}%;height:${len}px;--o:${op};animation-duration:${dur}s;animation-delay:${delay}s"></b>`;
    }
    r.innerHTML = h;
  };
})();

// ── 태국 현지 정보 위젯 (시각·위치·날씨) ──
(function(){
  const CITIES={ '파타야':{lat:12.93,lon:100.88,q:'파타야 날씨'}, '방콕':{lat:13.75,lon:100.50,q:'방콕 날씨'} };
  const LS='thai2026_wx_v1';
  const wx=$('wx'), timeEl=$('wxTime'), icoEl=$('wxIco'),
        textEl=$('wxText'), tempEl=$('wxTemp'), subEl=$('wxSub'), moreEl=$('wxMore'), agoEl=$('wxAgo');
  if(!wx) return;

  function autoCity(){
    const now=new Date(), bkk=tripDate('bkkFrom'), end=tripDate('end',true);
    return (now>=bkk && now<=end) ? '방콕' : '파타야';
  }
  let state=(()=>{ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } })();
  let city = (state.city && CITIES[state.city]) ? state.city : autoCity();

  function wmo(c){
    if(c===0) return {i:'☀️',t:'맑음'};
    if(c===1) return {i:'🌤️',t:'대체로 맑음'};
    if(c===2) return {i:'⛅',t:'구름 조금'};
    if(c===3) return {i:'☁️',t:'흐림'};
    if(c===45||c===48) return {i:'🌫️',t:'안개'};
    if(c>=51&&c<=57) return {i:'🌦️',t:'이슬비'};
    if(c>=61&&c<=67) return {i:'🌧️',t:'비'};
    if(c>=71&&c<=77) return {i:'🌨️',t:'눈'};
    if(c>=80&&c<=82) return {i:'🌧️',t:'소나기'};
    if(c>=95) return {i:'⛈️',t:'뇌우'};
    return {i:'·',t:'—'};
  }
  function fmtTime(){
    const p=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Bangkok',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    const g=t=>(p.find(x=>x.type===t)||{}).value||'';
    return `${g('weekday')} ${g('hour')}:${g('minute')}`;
  }
  function fmtAgo(ts){
    if(!ts) return '↻ 동기화';
    const m=Math.floor((Date.now()-ts)/6e4);
    if(m<1) return '방금';
    if(m<60) return `${m}분 전`;
    const h=Math.floor(m/60);
    if(h<24) return `${h}시간 전`;
    return `${Math.floor(h/24)}일 전`;
  }
  function fmtBasis(ts){        // 환율 위젯과 동일한 "MM/DD HH:MM" 형식
    if(!ts) return '';
    const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ts));
    const g=t=>(p.find(x=>x.type===t)||{}).value||'';
    return `${g('month')}/${g('day')} ${g('hour')}:${g('minute')}`;
  }
  function renderCity(){
    wx.querySelectorAll('#wxLoc .wx-c').forEach(el=>el.classList.toggle('on', el.dataset.city===city));
    $('wxLoc').setAttribute('aria-label', (city==='파타야'?'방콕':'파타야')+' 날씨로 전환');
    moreEl.href='https://m.search.naver.com/search.naver?query='+encodeURIComponent(CITIES[city].q);
    moreEl.setAttribute('aria-label', CITIES[city].q+' 상세 (네이버)');
  }
  function wxGroup(c){
    if(c==null) return '';
    if(c<=1) return 'sunny';
    if(c>=95) return 'storm';
    if(c>=51) return 'rain';
    return 'cloudy';
  }
  function renderWx(){
    const w=state[city];
    if(w){
      const m=wmo(w.code);
      icoEl.textContent=m.i; textEl.textContent=m.t; tempEl.textContent=Math.round(w.temp)+'°C';
      wx.classList.toggle('stale', Date.now()-w.ts > 3*36e5);
      wx.classList.remove('needs-sync');
      subEl.textContent = (fmtBasis(w.ts)+' Open-Meteo').trim();
      const grp = wxGroup(w.code);
      document.querySelector('header.hero').dataset.wx = grp;  // 날씨 반응형 히어로
      if((grp==='rain'||grp==='storm') && window.__ensureRain) window.__ensureRain();
    } else {
      icoEl.textContent=''; textEl.textContent='날씨 정보 없음'; tempEl.textContent='';
      wx.classList.remove('stale'); wx.classList.add('needs-sync');   // 데이터 없음 → 탭 재시도 유도
      subEl.textContent='눌러서 재시도';
    }
    agoEl.textContent=fmtAgo(w&&w.ts);
    try{ document.dispatchEvent(new CustomEvent('wx:updated')); }catch(e){}
  }
  // 당겨서 새로고침 연출용 현재 날씨 스냅샷
  window.wxSnapshot = ()=>{
    const w=state[city], m = w ? wmo(w.code) : null;
    return { city, temp: w ? Math.round(w.temp)+'°C' : '', text: m ? m.t : '', icon: m ? m.i : '', group: w ? wxGroup(w.code) : '' };
  };
  let fetching=false;
  async function sync(userInitiated){
    if(fetching) return;
    fetching=true; wx.classList.add('loading');
    const {lat,lon}=CITIES[city]; let ok=false;
    try{
      const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FBangkok`,{cache:'no-store'});
      const j=await r.json();
      if(j&&j.current){
        state[city]={temp:j.current.temperature_2m, code:j.current.weather_code, wind:j.current.wind_speed_10m, ts:Date.now()};
        state.city=city; ok=true;
        try{ localStorage.setItem(LS,JSON.stringify(state)); }catch(e){}
      }
    }catch(e){/* 실패 시 캐시 유지 */}
    finally{
      fetching=false; wx.classList.remove('loading'); renderWx();
      if(userInitiated){
        haptic(ok ? 'ok' : 'strong');
        if(!ok){
          wx.classList.add('err'); agoEl.textContent='↻ 다시 시도';
          setTimeout(()=>{ wx.classList.remove('err'); renderWx(); }, 2600);
        }
      }
    }
  }

  function setCity(c){
    if(c===city || !CITIES[c]) return;
    city=c; state.city=c;
    try{ localStorage.setItem(LS,JSON.stringify(state)); }catch(e){}
    renderCity(); renderWx(); haptic('tap');
    if(!state[city] || Date.now()-state[city].ts > 30*6e4) sync();
  }
  // 내용을 탭 → 지금 시점으로 동기화 · ↗ 는 상세페이지 이동만 · 도시명은 그 도시 선택
  wx.addEventListener('click', e=>{
    if(e.target.closest('#wxMore')){ haptic('tap'); return; }
    if(e.target.closest('#wxLoc')){
      const c=e.target.closest('.wx-c');
      setCity(c ? c.dataset.city : (city==='파타야'?'방콕':'파타야'));
      return;
    }
    haptic('tap'); sync(true);
  });
  window.wxRefresh = ()=> sync(true);   // 당겨서 새로고침에서 호출

  renderCity(); timeEl.textContent=fmtTime(); renderWx();
  window.__wxNow = () => state[city];   // 히어로 연출(바람 구름)이 읽어요
  setInterval(()=>{ timeEl.textContent=fmtTime(); agoEl.textContent=fmtAgo(state[city]&&state[city].ts); }, 3e4);
  if(!state[city] || Date.now()-(state[city].ts||0) > 30*6e4) sync();
})();

// ── 환율 위젯 (THB·USD → KRW) ──
(function(){
  const LS='thai2026_fx_v2';
  const fx=$('fx'), thbEl=$('fxThb'), usdEl=$('fxUsd'), basisEl=$('fxBasis'), agoEl=$('fxAgo');
  if(!fx) return;
  try{ localStorage.removeItem('thai2026_fx_v1'); }catch(e){}
  let state=(()=>{ try{ return JSON.parse(localStorage.getItem(LS))||{}; }catch(e){ return {}; } })();
  function fmtAgo(ts){        // 날씨 위젯과 동일 표기
    if(!ts) return '↻ 조회';
    const m=Math.floor((Date.now()-ts)/6e4);
    if(m<1) return '방금';
    if(m<60) return `${m}분 전`;
    const h=Math.floor(m/60);
    if(h<24) return `${h}시간 전`;
    return `${Math.floor(h/24)}일 전`;
  }
  function fmtKST(iso){
    const d=new Date(iso);
    if(isNaN(d)) return '';
    const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d);
    const g=t=>(p.find(x=>x.type===t)||{}).value||'';
    return `${g('month')}/${g('day')} ${g('hour')}:${g('minute')}`;
  }
  const nf2 = new Intl.NumberFormat('ko-KR',{minimumFractionDigits:2, maximumFractionDigits:2});
  const fmt2 = n => nf2.format(n);
  function renderBasis(){
    agoEl.textContent = state.ts ? fmtAgo(state.ts) : '↻ 조회';
    if(!state.ts){
      fx.classList.add('needs-sync');
      basisEl.textContent = fx.classList.contains('loading') ? '환율 불러오는 중…' : '눌러서 다시 시도';
      return;
    }
    fx.classList.remove('needs-sync');
    const kst=fmtKST(state.src), prov = state.prov || '기준';
    basisEl.textContent = (kst ? `${kst} ${prov}` : prov);
  }
  function render(){
    if(state.thb && state.usd){
      thbEl.textContent = fmt2(state.thb);
      usdEl.textContent = fmt2(state.usd);
      fx.classList.toggle('stale', Date.now()-state.ts > 24*36e5);
    } else {
      thbEl.textContent='–'; usdEl.textContent='–';
    }
    renderBasis();
  }
  const tf=(u,ms=5000)=>{ const c=new AbortController(); const id=setTimeout(()=>c.abort(),ms);
    return fetch(u,{cache:'no-store',signal:c.signal}).finally(()=>clearTimeout(id)); };
  const jget=async u=> (await tf(u)).json();
  function commit(usd,thb,src,prov){
    if(!(usd>0 && thb>0 && usd<100000 && thb<100000)) return false;
    state={ usd, thb, src: (/^\d{4}-\d{2}-\d{2}/.test(src||'')?src:new Date().toISOString()), prov, ts:Date.now() };
    try{ localStorage.setItem(LS,JSON.stringify(state)); }catch(e){}
    return true;
  }
  // 두나무 forex (하나은행 매매기준율 = 네이버 환율과 동일 값 · 회사망 등에서 차단될 수 있음)
  async function fromDunamu(){
    const arr = await jget('https://quotation-api-cdn.dunamu.com/v1/forex/recent?codes=FRX.KRWUSD,FRX.KRWTHB');
    const g = c => Array.isArray(arr) && arr.find(x=>x.code===c);
    const u = g('FRX.KRWUSD'), t = g('FRX.KRWTHB');
    if(!(u && t)) return false;
    return commit(u.basePrice/(u.currencyUnit||1), t.basePrice/(t.currencyUnit||1),
      (u.localTradeDate||'').replace(/\./g,'-')+'T'+(u.localTradeTime||'00:00:00')+'+09:00', '매매기준율');
  }
  // manana.kr (야후 파이낸스 실시간 · KRW 통화쌍 · CORS 허용) — 국내 API 차단 시 가장 근접
  async function fromManana(){
    const arr = await jget('https://api.manana.kr/exchange/rate/KRW/USD,THB.json');
    const g = n => Array.isArray(arr) && arr.find(x=>x.name===n);
    const u = g('USDKRW=X'), t = g('THBKRW=X');
    if(!(u && t && u.rate>0 && t.rate>0)) return false;
    return commit(u.rate, t.rate, (u.date||'').replace(' ','T')+'+09:00', '실시간 환율');
  }
  // currency-api (jsdelivr CDN · 폴백 · mid-rate) — 코드 CDN이라 차단될 확률 낮음
  async function fromCdnApi(){
    let j;
    try{ j = await jget('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json'); }
    catch(e){ j = await jget('https://latest.currency-api.pages.dev/v1/currencies/usd.json'); }
    const u = j && j.usd;
    if(!(u && u.krw && u.thb)) return false;
    return commit(u.krw, u.krw/u.thb, (j.date||'')+'T00:00:00Z', '참고환율');
  }
  // exchangerate-api (폴백 · mid-rate)
  async function fromErApi(){
    const j = await jget('https://open.er-api.com/v6/latest/USD');
    if(!(j && j.result==='success' && j.rates && j.rates.KRW && j.rates.THB)) return false;
    let iso=''; try{ iso=new Date(j.time_last_update_utc).toISOString(); }catch(e){}
    return commit(j.rates.KRW, j.rates.KRW/j.rates.THB, iso, '참고환율');
  }
  let fetching=false;
  async function sync(userInitiated){
    if(fetching) return;
    fetching=true; fx.classList.add('loading'); renderBasis();
    let ok=false;
    for(const src of [fromDunamu, fromManana, fromCdnApi, fromErApi]){
      try{ if(await src()){ ok=true; break; } }catch(e){}
    }
    fetching=false; fx.classList.remove('loading'); render();
    if(userInitiated){
      haptic(ok ? 'ok' : 'strong');
      if(!ok){
        fx.classList.add('err'); basisEl.textContent='조회 실패 — 탭하여 재시도'; agoEl.textContent='↻ 다시 시도';
        setTimeout(()=>{ fx.classList.remove('err'); render(); }, 2600);
      }
    }
  }
  // 내용 탭 → 지금 시점으로 동기화 · ↗ 는 상세페이지 이동만 · 숫자(฿/$) 탭 → THB 환산표
  fx.addEventListener('click', e=>{
    if(e.target.closest('#fxNav')){ haptic('tap'); return; }
    if((e.target.closest('#fxThb') || e.target.closest('#fxUsd')) && state.thb && typeof window.__toast === 'function'){
      const kick = '฿1 ≈ '+fmt2(state.thb)+'원' + (state.usd ? '  ·  $1 ≈ '+fmt2(state.usd)+'원' : '');
      const b = [100,1000,5000,10000].map(a=>`฿${a.toLocaleString()} = ${Math.round(a*state.thb).toLocaleString()}`);
      window.__toast(kick, b[0]+'  ·  '+b[1]+'<br>'+b[2]+'  ·  '+b[3]+' <span style="opacity:.6">원</span>', 5600);
      haptic('tap'); return;
    }
    haptic('tap'); sync(true);
  });
  window.fxRefresh = ()=> sync(true);   // 당겨서 새로고침에서 호출
  render();
  setInterval(renderBasis, 6e4);
  // 접속 시 캐시가 30분 이상 됐으면 새로고침 (환율은 자주 바뀜)
  if(!state.ts || Date.now()-state.ts > 30*6e4) sync();
})();

// 최종수정 일시 — 배포 시각(document.lastModified)에서 자동 산출, 히어로 우측 상단 표시
// 데스크톱: "최종 반영 2026-09-03 17:06" / 모바일: "2026-09-03 17시 최종"
(function(){
  const d = new Date(document.lastModified), p = n => String(n).padStart(2,'0');
  if(isNaN(d)){ $('updFull').textContent = $('updMini').textContent = '–'; return; }
  const date = `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
  $('updFull').textContent = `최종 반영 ${date} ${p(d.getHours())}:${p(d.getMinutes())}`;
  $('updMini').textContent = `${date} ${d.getHours()}시 최종`;
})();

// 오늘/다음 일정 프리뷰 카드
(function(){
  const stripTag = s => (s||'').replace(/<[^>]*>/g,'');
  const mkDate = (mon,day,year) => new Date(`${year}-${String(mon).padStart(2,'0')}-${String(day).padStart(2,'0')}T00:00:00+07:00`);
  const all = [
    ...ITIN_A.map(x=>({...x, mon:12, yr:2026})),
    ...ITIN_B.map(x=>({...x, mon:12, yr:2026})),
    ...ITIN_C.map(x=>({...x, mon:1, yr:2027})),
  ].map(x=>({...x, date:mkDate(x.mon,+x.d,x.yr)}));
  // "오늘"은 태국(UTC+7) 날짜 기준: 일정 날짜와 같은 방식으로 비교해요(예전엔 UTC 날짜라 낮 시간에 다음 날 일정이 "오늘"로 나왔어요)
  const now = new Date(), todayKey = new Date(Date.now() + 7 * 36e5).toISOString().slice(0,10);
  const keyOf = x => `${x.yr}-${String(x.mon).padStart(2,'0')}-${String(x.d).padStart(2,'0')}`;
  let match = all.find(x=>keyOf(x)===todayKey);
  let tag = match ? '📍 오늘 일정' : null;
  if(!match){ match = all.find(x=>x.date>now); tag = match ? '다음 일정' : null; }
  const card = $('nextCard');
  if(match){
    $('ncTag').textContent = tag;
    $('ncE').textContent = match.e||'📌';
    $('ncT').textContent = `${match.mon}/${match.d}(${match.w}) ${stripTag(match.t)}`;
    card.style.display='flex';
    const isTodayMatch = tag && tag.indexOf('오늘') > -1;
    card.addEventListener('click', ()=>{
      haptic('tap'); go($('tb-itin'));
      if(isTodayMatch) setTimeout(()=>{ const td=document.querySelector('#itin .day.today');
        if(td) td.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}); }, 420);
    });
  } else {
    $('ncTag').textContent='🎉';
    $('ncE').textContent='';
    $('ncT').textContent='여행 완료! 다들 수고하셨습니다';
    card.style.display='flex';
    card.style.cursor='default';
  }
})();

// 출발 전 준비물 프리뷰 카드 — 출발 전까지만 노출 (여행 중엔 확인용이라 숨김), D-day에 맞는 다음 준비물 안내
(function(){
  const card = $('prepCard'); if(!card) return;
  const now = new Date(), dep = tripDate('depart');
  if(now >= dep) return;  // 출발 후에는 표시하지 않음
  const grp = TODO.find(g=>g.g==='🧳 출발 준비'); if(!grp) return;
  const daysLeft = Math.ceil((dep - now)/864e5);
  const parsed = grp.items.map(s=>{ const m=s.match(/^D-(\d+)\s*—\s*(.+)$/); return m?{s, d:+m[1], txt:m[2]}:null; }).filter(Boolean);
  const unchecked = parsed.filter(x=>!store.done[x.s]);
  if(!unchecked.length){
    $('pcTag').textContent='🎒 출발 준비';
    $('pcT').textContent='다 챙겼어요! 이제 설레는 일만 남았어요';
    card.style.display='flex'; card.style.cursor='default';
    return;
  }
  const due = unchecked.filter(x=>daysLeft<=x.d).sort((a,b)=>a.d-b.d);
  const upcoming = unchecked.filter(x=>daysLeft>x.d).sort((a,b)=>b.d-a.d);
  const pick = due[0] || upcoming[0];
  $('pcTag').textContent = due[0] ? `🎒 D-${pick.d} 준비` : `🎒 D-${pick.d}까지`;
  $('pcT').textContent = pick.txt;
  card.style.display='flex';
  card.addEventListener('click', ()=>{ haptic('tap'); go($('tb-todo')); });
})();

// golf cards
function golfCard(g){
  // 파타야 라운드는 왕복밴으로 이동 → 골프장 주소보다 탑승 숙소(홀리데이인·통부라) 주소가 실용적
  // 방콕 라운드는 골프장 주소 + 그날 체류중인 숙소 주소를 함께 표시
  const triploc = g.loc==='pat'
    ? triplocHTML({char:g.char, pids:['holidayinn','thongbura']})
    : triplocHTML({char:g.char, pids:[g.pid, ...(BKK_GOLF_STAY[g.d]||[])]});
  const hasDetail = !!(g.book || triploc);
  return `<div class="gcard s-${g.st}" data-d="${g.d}" data-p="${g.p.join(',')}">
    <div class="gcard-head" role="button" tabindex="0" aria-expanded="false">
      <div class="g-top">
        <div><div class="g-dt">${g.d} (${g.w})</div><div class="g-nm">${g.c}</div></div>
        <div class="g-price">${g.amt?won(g.amt)+'원':'<span class="chip todo">견적대기</span>'}
          ${g.per?`<small>인당 ${won(g.per)}</small>`:''}</div>
      </div>
      <div class="g-bird" hidden></div>
      <div class="g-meta">
        <div class="ppl">${g.p.map(p=>`<span class="av" style="background:${pcBg(p)}">${dot(p)}${p}</span>`).join('')}${g.note?`<span class="av" style="background:var(--coral-s);color:var(--coral)">${g.note}</span>`:''}</div>
        <span class="tee">${g.van?`🚐 ${g.van.time} 출발 · `:''}⏱ ${g.tee}</span>
      </div>
      ${hasDetail?'<div class="g-toggle"><span class="chev">▾</span> 코스 · 위치 · 바우처</div>':''}
    </div>
    ${hasDetail?`<div class="gcard-detail"><div class="dtl-in">
      ${g.book?`<div class="gd-row"><span class="gd-k">예약번호</span><span class="gd-v">#${g.book}</span></div>`:''}
      ${g.bid?`<div class="gd-row"><span class="gd-k">Booking ID</span><span class="gd-v">${g.bid}</span></div>`:''}
      ${g.van?vanBoxHTML(g.van):''}
      ${triploc}
    </div></div>`:''}
  </div>`;
}
$('golfPat').innerHTML = GOLF.filter(g=>g.loc==='pat').map(golfCard).join('');
$('golfBkk').innerHTML = GOLF.filter(g=>g.loc==='bkk').map(golfCard).join('');
{ const gs = $('gSum'); if(gs) gs.textContent = (GOLF.reduce((a,g)=>a+(g.amt||0),0)/10000).toFixed(0)+'만'; }

// 골프 다음 라운드 포인터
(function(){
  const el = $('nextRound'); if(!el) return;
  const now = new Date(); now.setHours(0,0,0,0);
  const next = GOLF.map(g=>{ const [m,d]=g.d.split('/').map(Number); return {...g, date:new Date(2026,m-1,d)}; })
                   .find(g=> g.date >= now);
  if(!next){ el.hidden = true; return; }
  const dday = Math.round((next.date - now)/864e5);
  $('nrCourse').textContent = next.c;
  $('nrMeta').textContent = `${next.d}(${next.w}) · ⏱ ${next.tee}`;
  $('nrDday').textContent = dday === 0 ? '오늘' : 'D-'+dday;
  el.hidden = false;
  el.addEventListener('click', ()=>{
    haptic('tap');
    const t = document.querySelector(`.gcard[data-d="${next.d}"]`) || $('golfPat');
    t && t.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
})();

// 카드 탭-확장 공통 배선 (골프/숙소/일정 바우처 상세 — 지도·전화 링크, 주소복사 버튼은 그대로 동작)
function wireExpand(ids, headSel, openSel){
  const headCls = headSel.slice(1);
  ids.forEach(id=>{
    const el = $(id); if(!el) return;
    el.addEventListener('click', e=>{
      if(e.target.closest('a, .tl-copy')) return;
      const head = e.target.closest(headSel); if(!head) return;
      const item = head.closest(openSel), opened = item.classList.toggle('open');
      head.setAttribute('aria-expanded', opened); haptic('tap');
    });
    el.addEventListener('keydown', e=>{
      if((e.key===' '||e.key==='Enter') && e.target.classList.contains(headCls)){
        e.preventDefault(); e.target.click();
      }
    });
  });
}
wireExpand(['golfPat','golfBkk'], '.gcard-head', '.gcard');

// 티오프 가이드 접이식
(function(){
  const g = $('gGuide'); if(!g) return;
  const head = g.querySelector('.gguide-head');
  head.addEventListener('click', ()=>{
    const open = g.classList.toggle('open');
    head.setAttribute('aria-expanded', open);
    haptic('tap');
  });
})();

wireExpand(['stay'], '.lg-head', '.lg');

// matrix
(function(){
  const rows = GOLFERS.map(p=>{
    const cells = GOLF.map(g=>g.p.includes(p)
      ? `<td title="${g.d} ${g.c}"><span class="mdot" style="background:${pc(p)}"></span></td>` : `<td class="no"><span aria-hidden="true">·</span></td>`).join('');
    const cnt = GOLF.filter(g=>g.p.includes(p)).length;
    const perfect = cnt === GOLF.length;
    return `<tr><td>${dot(p)}${p}${perfect?' <span class="mx-crown" title="전 라운드 개근">👑</span>':''}</td><td class="mx-cnt">${cnt}</td>${cells}</tr>`;
  }).join('');
  $('mxTable').innerHTML =
    `<thead><tr><th>참여자</th><th class="mx-cnt">계</th>${GOLF.map(g=>`<th>${g.d.replace('12/','')}</th>`).join('')}</tr></thead>
     <tbody>${rows}</tbody>
     <tfoot><tr><td>인원</td><td class="mx-cnt">–</td>${GOLF.map(g=>`<td>${g.p.length}${g.st==='todo'?'+':''}</td>`).join('')}</tr></tfoot>`;
})();

// itinerary
// 일정 상세(recd) 렌더링 — "Plan A/B/C" 같은 선택지는 참고 정보와 시각적으로 분리
function recdHTML(recd){
  const row = r => `<div class="recd-row"><span class="recd-k${/^Plan /.test(r[0])?' p':''}">${r[0]}</span><span class="recd-v">${r[1]}</span></div>`;
  const plans = recd.filter(r=>/^Plan /.test(r[0]));
  const refs = recd.filter(r=>!/^Plan /.test(r[0]));
  return `<div class="recd">
    ${plans.length?`<div class="recd-plans">${plans.map(row).join('')}</div>`:''}
    ${refs.length?(plans.length?'<div class="recd-ref-lbl">참고</div>':'')+refs.map(row).join(''):''}
  </div>`;
}
function days(list,el,mon,yr){
  const now = new Date();
  const isToday = x => mon===now.getMonth()+1 && +x.d===now.getDate() && yr===now.getFullYear();
  $(el).innerHTML = list.map(x=>{
    const hasDetail = !!(x.book||x.pid||x.van||x.van2);
    const hasRec = Array.isArray(x.recd) && x.recd.length;
    const expandable = hasDetail || hasRec;
    const today = isToday(x);
    const toggleTxt = hasRec && hasDetail ? '추천 코스 · 위치 · 바우처' : hasRec ? '추천 코스 자세히' : '위치 · 바우처';
    const vsec = hasDetail ? triplocHTML(x.pids ? {pids:x.pids} : {pid:x.pid}) : '';
    return `
   <div class="day ${x.s?'s-'+x.s:''} ${today?'today':''}">
     <div class="dbox"><div class="dn">${x.d}</div><div class="dw">${x.w}</div>${today?'<span class="day-today-tag">오늘</span>':''}</div>
     <div class="de" aria-hidden="true">${x.e||''}</div>
     <div class="day-col">
       <div class="${expandable?'day-head':''}" ${expandable?'role="button" tabindex="0" aria-expanded="false"':''}>
         <div class="dloc">${x.l}</div>
         <div class="dt">${x.t}</div>
         ${x.n?`<div class="dnote">${x.n}</div>`:''}
         ${x.x?`<div class="dx">${x.x}</div>`:''}
         ${x.rec?`<div class="rec-sum">${x.rec}</div>`:''}
         ${expandable?`<div class="g-toggle"><span class="chev">▾</span> ${toggleTxt}</div>`:''}
       </div>
       ${expandable?`<div class="day-detail"><div class="dtl-in">
         ${hasRec?recdHTML(x.recd):''}
         ${hasDetail?`<div class="vsec">
           ${x.book?`<div class="gd-row"><span class="gd-k">예약번호</span><span class="gd-v">#${x.book}</span></div>`:''}
           ${x.van?vanBoxHTML(x.van):''}
           ${x.van2?vanBoxHTML(x.van2):''}
           ${vsec}
         </div>`:''}
       </div></div>`:''}
     </div>
   </div>`;
  }).join('');
}
days(ITIN_A,'iA',12,2026); days(ITIN_B,'iB',12,2026); days(ITIN_C,'iC',1,2027);

// 여행 기간엔 "오늘 일정으로" 칩 표시
(function(){
  const btn = $('todayJump'); if(!btn) return;
  const now = new Date(), dep = tripDate('depart'), end = tripDate('end', true);
  const td = () => document.querySelector('#itin .day.today');
  if(now < dep || now > end || !td()){ btn.hidden = true; return; }
  btn.hidden = false;
  btn.addEventListener('click', ()=>{
    haptic('tap');
    const t = td();
    t && t.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
})();

// ── 태국 O X 퀴즈 카드: 골프 / 문화 ──
//    [문장, 정답('O'|'X'), 힌트(틀리면), 해설(맞으면/정답공개)]
(function(){
  const GOLF_Q = [
    ['태국 골프장은 캐디에게 주는 팁이 따로 없다.','X','캐디피 말고 라운드가 끝난 뒤 캐디에게 건네는 걸 떠올려 보세요.','그린피·캐디피·카트비는 예약 때 미리 결제(골프장 몫)하지만, <b>캐디 팁은 별도</b>로 라운드 후 캐디에게 직접 현금 400~600밧. 한국엔 없는 문화라 100밧권을 넉넉히 챙기세요.'],
    ['태국은 플레이어 한 명마다 캐디가 한 명씩 붙는다.','O','한국이 "4인 1캐디"인 것과 비교해 보세요.','태국은 <b>1인 1캐디</b>. 클럽·라인·거리는 물론 파라솔·얼음물까지 각자 챙겨줍니다. 그래서 팁도 개인별로 냅니다.'],
    ['태국 골프장에선 반바지를 입고 라운드할 수 없다.','X','상의 규정과 하의 규정을 나눠서 생각해 보세요.','카라 티셔츠는 필수지만 <b>반바지는 허용</b>하는 코스가 많습니다. 대신 청바지·민소매·러닝 차림은 안 돼요.'],
    ['태국 골프장 워터해저드엔 실제로 악어가 사는 곳이 있다.','O','태국의 기후와 야생동물을 떠올려 보세요.','<b>악어·물뱀·모니터도마뱀</b>이 흔합니다. 해저드에 빠진 공은 미련 없이 포기하는 게 안전해요.'],
    ['태국은 골프 성수기가 장마철인 6~8월이다.','X','태국의 우기와 건기를 생각해 보세요.','<b>12~2월(건기)</b>이 성수기입니다. 비가 거의 없고 아침저녁이 선선해요. 6~8월은 우기라 스콜이 잦습니다.'],
    ['태국 리조트 코스는 페어웨이 어디든 카트를 몰아도 된다.','X','"STOP" 사인과 그린 근처를 떠올려 보세요.','페어웨이 진입은 되지만, <b>그린 근처나 "STOP" 사인 구간은 정해진 카트도로</b>로만. 나머지 페어웨이는 자유롭게 몰 수 있어요.'],
    ['태국 골프장은 그늘집이 3~6홀마다 있다.','O','한국보다 자주 있을까요, 드물까요?','<b>3~6홀마다</b> 있어 간식·음료·간단한 태국 음식을 자주 살 수 있습니다. 대부분 현금 결제예요.'],
    ['태국 골프장 그린피는 내국인과 외국인이 같은 요금이다.','X','"비지터 레이트"라는 말을 들어보셨나요?','외국인은 현지인보다 비싼 <b>"비지터 레이트"</b>를 냅니다. 명문 코스는 한국과 비슷하거나 더 비싸기도 하니, 여행사로 예약해 픽업까지 묶는 게 유리해요.'],
    ['태국 골프장은 한국보다 라운드 진행이 빠른 편이다.','X','뒷팀 압박, 그늘집 휴식을 떠올려 보세요.','<b>5시간 라운드도 흔합니다.</b> 뒷팀 압박이 덜하고 그늘집에서 쉬어 가는, 서두르지 않는 분위기예요.'],
    ['골프백은 대부분 국적기에서 무료 또는 스포츠장비로 별도 허용된다.','O','항공사 수하물 규정의 "스포츠장비" 항목을 떠올려 보세요.','국적기는 보통 <b>15~20kg까지 별도 또는 무료</b>로 실어줍니다. 항공사·요금제마다 다르니 미리 확인하세요.'],
    ['태국 캐디는 영어가 전혀 통하지 않는다.','X','간단한 클럽 이름과 숫자를 떠올려 보세요.','간단한 영어는 통합니다. <b>"세븐 아이언", 거리는 숫자로.</b> 그린 경사와 라이도 읽어줘요.'],
    ['파타야 인근 촌부리 지역에 태국 명문 코스가 몰려 있다.','O','시암 CC, 피닉스 골드, 차이찬…','<b>촌부리 지역에 명문이 밀집</b>해 있습니다. 방콕은 니칸티처럼 도심 접근성 좋은 코스가 있어요.'],
    ['태국 골프장은 티오프가 보통 한낮(12~2시)이다.','X','태국의 한낮 더위를 생각해 보세요.','더위를 피해 <b>06:30~08:30 출발</b>이 일반적입니다. 선크림·모자·전해질 음료는 필수예요.'],
    ['태국 골프 코스는 대부분 산악 지형이다.','X','"리조트형"이라는 말을 떠올려 보세요.','대부분 <b>평탄한 리조트형</b>입니다. 대신 홀 간 이동이 길어 카트가 사실상 필수예요.'],
    ['천둥이 치면 태국 골프장은 사이렌을 울리고 플레이를 중단시킨다.','O','스콜은 잠깐이지만 낙뢰는?','<b>낙뢰는 위험</b>해서 사이렌이 울리면 즉시 대피, 플레이 중단입니다. 스콜 자체는 20~30분이면 지나가요.'],
    ['이번에 가는 니칸티 골프클럽은 캐디 팁까지 그린피에 포함돼 라운드 중 따로 낼 현금이 거의 없다.','O','"올인클루시브"라는 말을 떠올려 보세요.','니칸티는 <b>올인클루시브</b> — 그린피에 캐디피·<b>캐디 팁</b>·현지 음료·식사 2회까지 포함됩니다. 태국 코스 중에서도 예외적이라, 다른 코스(치찬·시암CC 등)에선 캐디 팁 현금(400~600밧)을 따로 챙겨야 해요.'],
    ['이번에 5번 가는 파타야 시암 컨트리클럽은 코스가 하나뿐이다.','X','Old·Plantation·Waterside·Rolling Hills…','시암CC 파타야는 <b>4개 챔피언십 코스</b> 단지입니다. 우리는 Plantation(12/21·23)·Waterside(12/22)·Rolling Hills(12/18) 세 코스를 도는데, 클럽하우스·주소·연락처는 모두 같아요.'],
    ['우리가 시암CC에서 도는 세 코스(Plantation·Waterside·Rolling Hills)는 개장 연도도 설계사도 제각각인 별개 코스다.','O','같은 클럽이라도 코스마다 만든 시기가 달라요.','Plantation(2008·Schmidt-Curley), Waterside(2014·IMG), Rolling Hills(2020·Schmidt-Curley)로 <b>서로 다른 설계</b>입니다. LPGA(Honda LPGA Thailand)가 열리는 건 우리가 안 가는 <b>Old Course</b>예요. 클럽하우스·주소·연락처는 네 코스 공통.'],
    ['태국은 오후 늦게 시작하는 "트와일라잇" 라운드가 그린피를 크게 깎아준다.','O','해 지기 전 몇 홀을 돌 수 있느냐를 생각해 보세요.','보통 <b>13~15시 이후 티오프</b>를 트와일라잇으로 부르고, 정규 요금의 40~60%까지 싸집니다. 12월 파타야는 18시쯤 해가 지니 완주하려면 13시 전에는 시작해야 해요.'],
    ['태국 명문 코스 그린은 대부분 한국처럼 벤트그라스다.','X','더위에 강한 잔디가 뭘까요?','태국 그린은 더위에 강한 <b>버뮤다 계열</b>(티프이글·챔피언 울트라드워프 등)입니다. 치찬은 티프이글, 방파인은 챔피언 버뮤다 — 벤트보다 결이 강하고 빠르게 세팅되는 편이라 첫 홀에서 스피드를 꼭 확인하세요.'],
    ['성수기(12~2월) 태국 인기 코스는 예약 없이 가도 그린피만 내면 바로 라운드할 수 있다.','X','건기 성수기의 수요를 생각해 보세요.','12~2월은 <b>1년 중 가장 붐비는 시즌</b>이라 인기 코스는 사전 예약이 사실상 필수입니다. 여행사로 픽업·티타임을 묶어 예약하면 비지터 요금·이동까지 한 번에 정리돼요.'],
    ['태국 골프장에서는 캐디가 스코어카드를 대신 기록해주는 경우가 많다.','O','캐디의 역할이 클럽 전달·라인 조언만은 아니에요.','1인 1캐디 문화 덕분에 <b>스코어·퍼트 수까지 캐디가 기록</b>해주는 경우가 흔합니다. 그래도 본인 스코어는 직접 확인하는 습관을 들이세요.'],
    ['태국 골프 리조트는 클럽 렌탈 서비스가 없어 반드시 개인 클럽을 가져가야 한다.','X','여행 가방을 가볍게 하고 싶다면?','대부분 리조트 코스는 유료 <b>렌탈 클럽</b>을 갖추고 있습니다. 우리는 개인 클럽을 가져가지만, 급할 땐 현지에서도 빌릴 수 있어요.'],
    ['12월 이른 아침 파타야 골프장 티오프 때는 긴팔이나 바람막이가 필요할 수 있다.','O','건기 아침의 기온을 떠올려 보세요.','12월 아침 6~7시는 22~24도까지 내려가 선선합니다. 해가 뜨면 금방 더워지니 <b>얇은 바람막이</b>를 챙겨 벗었다 입었다 하세요.'],
  ];
  const CULT_Q = [
    ['태국에서 국왕·왕실을 비하하면 실제로 형사처벌을 받을 수 있다.','O','"불경죄"라는 말을 들어보셨나요?','왕실 모독은 <b>형사처벌 대상(불경죄)</b>입니다. 지폐·동전에도 국왕 초상이 있어 밟거나 함부로 다루지 않아요.'],
    ['태국 극장에서는 영화 본편 전에 관객이 모두 일어선다.','O','국왕 찬가를 떠올려 보세요.','본편 전 <b>국왕 찬가</b>가 나오면 관객 전원 기립합니다. 관광객도 따라 일어서는 게 예의예요.'],
    ['태국에서 아이 머리를 쓰다듬는 건 친근함의 표시로 환영받는다.','X','머리를 어떤 부위로 여기는지 생각해 보세요.','머리는 <b>영혼이 깃든 신성한 부위</b>로 봅니다. 아무리 귀여워도 아이 머리를 만지지 마세요.'],
    ['태국에서는 발로 물건을 가리키거나 사람 쪽으로 발을 뻗지 않는다.','O','발을 어떤 부위로 여길까요?','발은 <b>가장 낮고 부정한 부위</b>입니다. 사람·불상 쪽으로 발을 뻗거나 발로 문을 닫지 않아요.'],
    ['반바지·민소매 차림으로도 태국 사원에 들어갈 수 있다.','X','어깨와 무릎을 생각해 보세요.','<b>어깨와 무릎을 가려야</b> 입장하고 신발은 벗습니다. 왕궁은 특히 엄격해서 얇은 긴바지·스카프를 챙기면 좋아요.'],
    ['태국에서 여성은 승려에게 물건을 직접 건네지 않는다.','O','신체 접촉 규범을 떠올려 보세요.','여성은 승려와 <b>접촉이 금지</b>됩니다. 물건은 바닥이나 천 위에 놓으면 승려가 집어요. 남성은 괜찮습니다.'],
    ['불상 앞에서 등지거나 올라타는 포즈로 사진 찍어도 괜찮다.','X','태국의 "불상은 장식품이 아니다" 캠페인을 떠올려 보세요.','함께 찍는 건 괜찮지만 <b>등지거나 올라타거나 장난스러운 포즈는 큰 결례</b>입니다.'],
    ['태국 인사 "와이"는 손을 높이 들수록 더 큰 존경의 표시다.','O','손 높이가 무엇을 나타낼까요?','손 높이가 <b>상대의 지위·존경 정도</b>를 나타냅니다. 외국인이 먼저 안 해도 되지만 받으면 가볍게 답례하세요.'],
    ['태국에서 언성을 높여 화를 내면 오히려 내가 불리해진다.','O','"체면"과 "마이 뻰 라이"를 떠올려 보세요.','언성을 높이면 <b>"체면을 잃은" 사람</b>이 됩니다. "마이 뻰 라이(괜찮아요)" 정신으로 웃으며 침착하게가 답이에요.'],
    ['태국 사람이 웃으며 답하면 항상 "좋다"는 긍정의 뜻이다.','X','당황·거절·미안함일 수도 있지 않을까요?','미소로 <b>당황·거절·미안함</b>도 표현합니다. 중요한 건 웃으며 넘기지 말고 한 번 더 확인하세요.'],
    ['태국에서 안전한 얼음은 구멍이 뚫린 원통형 얼음이다.','O','공장에서 만든 것과 직접 만든 것.','<b>원통형(구멍 있는) 얼음은 공장 제품</b>이라 안전합니다. 불투명한 각얼음은 피하고 물은 브랜드 생수를 드세요.'],
    ['태국 식당에서 "마이 펫"이라고 하면 아주 맵게 해달라는 뜻이다.','X','"펫"이 매운맛인데 앞의 "마이"는?','<b>"마이 펫"은 "안 맵게"</b>입니다. 조금 맵게는 "펫 닛노이". 쏨땀·태국 카레는 기본이 한국인 기준 꽤 매워요.'],
    ['태국에서는 밥을 젓가락으로 먹는다.','X','스푼과 포크를 떠올려 보세요.','밥은 <b>스푼</b>으로, 포크는 스푼에 음식을 밀어 담는 보조 도구입니다. 포크를 입에 직접 넣지 않고, 젓가락은 국수류에만 써요.'],
    ['태국 커피·차는 기본이 아주 달게 나온다.','O','연유와 설탕을 떠올려 보세요.','<b>연유·설탕이 듬뿍</b> 들어갑니다. 덜 달게 원하면 "완 닛노이"라고 요청하세요.'],
    ['태국에서 물건을 건넬 땐 왼손을 쓰는 게 정중하다.','X','왼손을 어떻게 여길까요?','<b>왼손은 부정하게</b> 여깁니다. 오른손, 또는 두 손으로 건네는 게 정중해요.'],
    ['태국에서는 백화점·편의점에서도 흥정하는 게 일반적이다.','X','정찰제인 곳과 아닌 곳을 나눠 보세요.','흥정은 <b>시장·뚝뚝에서만</b>. 부르는 값의 반쯤에서 시작합니다. 백화점·편의점·마트는 정찰제예요.'],
    ['태국 세븐일레븐에서는 심카드 충전·공과금 납부까지 된다.','O','태국에서 편의점의 위상을 떠올려 보세요.','심카드 충전, 공과금, 택배, 간편식까지 됩니다. 봉투는 <b>환경정책으로 유료</b>라 장바구니를 챙기세요.'],
    ['문장 끝에 "캅(남)/카(여)"를 붙이면 더 공손하게 들린다.','O','"컵쿤 캅/카"를 떠올려 보세요.','<b>"컵쿤 캅/카(감사합니다)"</b>처럼 문장 끝에 붙이면 훨씬 공손합니다.'],
    ['태국 대중교통에는 승려 전용석이 있다.','O','승려에 대한 예우를 떠올려 보세요.','<b>승려 전용석</b>이 있고, 승려 앞을 가로지르거나 손으로 만지지 않습니다. 길도 양보해요.'],
    ['요즘 태국 여행에서 코끼리는 타는 것보다 먹이주기·목욕이 권장된다.','O','동물 윤리 이슈를 떠올려 보세요.','코끼리 타기는 논란이 있어, <b>윤리적 생추어리</b>에서 먹이주기·목욕을 하는 프로그램이 권장됩니다.'],
    ['태국에는 요일마다 상징하는 색이 있다.','O','국왕 생일 요일 색 옷을 입는 문화.','<b>일요일 빨강, 월요일 노랑, 화요일 분홍…</b> 특별한 날 그 요일의 색 옷을 입기도 합니다.'],
    ['태국에서 미터 없는 택시·뚝뚝은 타기 전에 요금을 정하는 게 좋다.','O','그랩(Grab)과 비교해 보세요.','뚝뚝·미터 없는 택시는 <b>타기 전 요금 합의</b>가 필수. 그랩 앱은 요금이 미리 떠서 편하고 투명해요.'],
    ['태국에서는 횡단보도가 있으면 차가 알아서 멈춰준다.','X','현지인이 어떻게 건너는지 관찰해 보세요.','횡단보도가 있어도 <b>차가 잘 서지 않습니다.</b> 현지인 뒤에 붙어 함께 건너는 게 안전해요.'],
    ['태국의 진짜 새해 축제 "송끄란"은 12월에 열린다.','X','물총 축제, 더운 계절을 떠올려 보세요.','송끄란은 <b>4월 물축제</b>입니다. 12~1월 여행이면 방콕·파타야의 연말 불꽃놀이와 카운트다운을 즐길 수 있어요.'],
    ['2025년부터 태국에서 대마초는 의사 처방 없이 사거나 피우면 불법이다.','O','2022년과 2025년의 규정이 바뀌었어요.','<b>2025년 6월부터</b> 대마는 의료용으로만 허용 — 처방전 없이 구매·공공장소 흡연·비인가 판매는 불법이고, 벌금 최대 2.5만밧 + 징역 3개월까지 가능합니다. 한국·해외 의료용 카드는 <b>효력이 없어요</b>. 거리 매장이 남아 있어도 손대지 않는 게 안전합니다.'],
    ['2025년 10월부터 방콕 전철이 20밧 균일요금이 됐으니, 외국인 관광객도 20밧만 내면 된다.','X','누구를 위한 정책인지 생각해 보세요.','20밧 균일요금은 <b>태국 국민(앱 등록자) 한정</b>입니다. 외국인 관광객은 기존 거리 비례 요금(1역 약 17밧부터). 래빗카드·MRT 카드를 충전해 쓰면 편해요.'],
    ['태국에서 Bolt는 보통 Grab보다 요금이 싸지만, 기사가 배차를 취소하는 일이 더 잦다.','O','싼 만큼의 트레이드오프를 생각해 보세요.','<b>Bolt가 15~35% 저렴</b>하지만 취소가 잦아 몇 번 다시 잡아야 할 수 있습니다. Grab은 비싼 대신 배차가 안정적이라, 공항 픽업처럼 실패하면 곤란한 이동엔 Grab이 무난해요. 방콕↔파타야는 Bolt 약 1,700~2,200밧, Grab 2,000~2,500밧.'],
    ['방콕 라차다 기차 야시장은 지금도 예전 그 자리에서 열린다.','X','팬데믹 이후 자리를 옮겼어요.','기차 야시장은 문을 닫았고, 지금은 <b>JODD FAIRS</b>라는 이름으로 라마9(Rama IX)·시내 등에서 열립니다. 레트로·빈티지카 감성으로 재단장해 방콕의 새 명소가 됐어요.'],
    ['파타야 워킹스트리트는 저녁 6시부터 차량이 통제되고, 밤 11시 이후에 가장 붐빈다.','O','낮과 밤의 분위기가 완전히 달라요.','저녁 6시쯤 차량이 막히며 보행자 거리로 바뀌고, <b>9시부터 달아오르다 11시 이후 절정</b>입니다. 예전보다는 조용하고 물가는 올랐지만 네온 야경은 한 번 볼 만해요.'],
    ['방콕에서 공항 택시는 미터 요금만 내면 되고 통행료는 기사가 부담한다.','X','고속도로 요금소를 지나면 누가 낼까요?','미터 요금 외에 <b>고속도로 통행료(2~3구간, 각 25~75밧)와 공항 승차 수수료 50밧</b>을 승객이 따로 냅니다. Grab·Bolt는 앱에 요금이 미리 떠서 이런 승강이가 없어요.'],
    ['방콕에서 파타야까지는 대중교통이 없어 택시나 렌터카로만 갈 수 있다.','X','에까마이·모칫 터미널을 떠올려 보세요.','에까마이(동부)·모칫(북부) 터미널에서 <b>파타야행 버스·미니밴</b>이 자주 다니고 1인 130~250밧 수준입니다. 짐 많은 일행은 Grab/Bolt 밴이나 사설 픽업이 편해요. 소요 1시간 30분~2시간.'],
    ['파타야 시내를 다니는 빨간 트럭(썽태우)은 손을 흔들어 세우고, 내릴 때 벨을 눌러 기사에게 요금을 낸다.','O','정해진 정류장이 없다는 점을 생각해 보세요.','<b>바트버스</b>라 불리는 썽태우는 노선 위 아무 데서나 손 흔들어 타고, 내릴 때 천장 벨을 누른 뒤 기사 창으로 요금을 냅니다. 기본 10~20밧, 대절은 타기 전 흥정. 외국인에게 더 부르면 정상 요금만 주고 내려도 돼요.'],
    ['태국은 영국·일본처럼 차가 좌측통행이다.','O','오른쪽 차선일까요, 왼쪽 차선일까요?','태국은 <b>좌측통행</b>입니다. 길 건널 때 차가 오는 방향을 착각하기 쉬우니 양쪽을 다 살피고 건너세요.'],
    ['태국 전압은 한국과 달라 대부분의 한국 전자제품에 변압기가 꼭 필요하다.','X','전압 숫자와 플러그 모양을 나눠서 생각해 보세요.','태국 전압은 <b>220V(50Hz)</b>로 한국과 동일합니다. 콘센트도 우리 돼지코 플러그가 대부분 그대로 들어가는 타입이라 변압기 없이 쓸 수 있어요.'],
    ['태국 화장실 변기 옆에는 뒤처리용 물 호스가 달려 있는 경우가 많다.','O','화장지가 없는 화장실도 있어요.','"붐건"이라 불리는 <b>물 호스</b>가 변기 옆에 흔히 있습니다. 화장지가 비치돼 있지 않은 곳도 있으니 휴대용 티슈를 챙기면 편해요.'],
    ['태국 일반 식당·편의점에서도 미국 달러 현금을 그대로 받아준다.','X','관광지 환전소 말고 일반 상점은 어떨까요?','일반 매장·식당은 <b>태국 밧(THB)</b>만 받습니다. 달러는 일부 큰 호텔 정도에서만 제한적으로 통용돼요. 공항·시내 환전소나 ATM에서 밧을 미리 확보하세요.'],
  ];
  const HAP = haptic;
  function shuffle(src){
    const a = src.slice();
    for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; const t=a[i]; a[i]=a[j]; a[j]=t; }
    return a;
  }
  function mount(id, pool, label){
    const el = document.getElementById(id); if(!el) return;
    const K = el.querySelector('.tb-kicker'), Q = el.querySelector('.tb-q'), R = el.querySelector('.tb-result');
    const oxBtns = [...el.querySelectorAll('.tb-ox')], nextBtn = el.querySelector('.tb-next');
    let bag = shuffle(pool), i = 0, tries = 0, streak = 0, done = false;

    function kicker(){
      K.innerHTML = streak >= 2
        ? '<span class="fire">🔥 ' + streak + '연속 정답</span>'
        : String(i+1).padStart(2,'0') + ' / ' + pool.length + ' 문항';
    }
    function loadQ(){
      if(i >= bag.length){
        if(typeof window.__toast === 'function'){
          window.__toast('🎓 완주', `${label} 퀴즈 ${pool.length}문항을 다 풀었어요! 다시 섞어서 드릴게요`);
          haptic('ok');
        }
        const last = bag[bag.length-1];
        do { bag = shuffle(pool); } while(pool.length > 1 && bag[0] === last);
        i = 0;
      }
      tries = 0; done = false;
      el.classList.remove('answered','correct','wrong','reveal');
      oxBtns.forEach(b=>{ b.classList.remove('pick-ok','pick-no'); b.hidden = false; });
      nextBtn.hidden = true;
      R.innerHTML = '';
      Q.textContent = bag[i][0];
      kicker();
      el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
    }
    function answer(v){
      if(done) return;
      const [q, ans, hint, explain] = bag[i];
      if(v === ans){
        done = true;
        const firstTry = tries === 0;
        if(firstTry) streak++; else streak = 0;
        el.classList.add('answered','correct','reveal');
        oxBtns.forEach(b=>{ if(b.dataset.v === v) b.classList.add('pick-ok'); });
        R.innerHTML = (firstTry ? '<b>정답! ✅</b> ' : '<b>맞았어요! 🙂</b> ') + explain;
        nextBtn.hidden = false; nextBtn.textContent = '다음 문제 →';
        kicker(); HAP('ok');
      } else {
        streak = 0; tries++;
        if(tries === 1){
          el.classList.add('reveal');
          R.innerHTML = '<b>땡! ❌</b> 힌트 — ' + hint + '<br><span style="opacity:.7">한 번 더 골라보세요.</span>';
          el.classList.remove('reveal'); void el.offsetWidth; el.classList.add('reveal');
          kicker(); HAP('strong');
        } else {
          done = true;
          el.classList.add('answered','wrong','reveal');
          oxBtns.forEach(b=>{
            if(b.dataset.v === v) b.classList.add('pick-no');
            if(b.dataset.v === ans) b.classList.add('pick-ok');
          });
          R.innerHTML = '<b>정답은 ' + ans + '.</b> ' + explain;
          nextBtn.hidden = false; nextBtn.textContent = '다음 문제 →';
          kicker(); HAP('strong');
        }
      }
    }
    oxBtns.forEach(b=> b.addEventListener('click', ()=> answer(b.dataset.v)));
    nextBtn.addEventListener('click', ()=>{ i++; loadQ(); HAP('tap'); });
    loadQ();
  }
  mount('golfTidbit', GOLF_Q, '태국 골프');
  mount('cultureTidbit', CULT_Q, '태국 문화');

  // 일정탭: 퀴즈 + 지식백과를 일정(날짜) 아래로 이동 — 일정이 먼저 보이도록
  (function(){
    const itin = document.getElementById('itin');
    const quiz = document.getElementById('cultureTidbit');
    const know = itin && itin.querySelector('.mt-topics');
    if(!itin || !quiz || !know) return;
    const h = document.createElement('h3');
    h.className = 'learn-h';
    h.innerHTML = '<span class="i">🇹🇭</span>태국 문화 알아보기';
    itin.appendChild(h); itin.appendChild(quiz); itin.appendChild(know);
  })();
})();

// 일정탭 골프 바우처 탭-확장
wireExpand(['iA','iB','iC'], '.day-head', '.day');

// cost
const oweSum = OWE.reduce((a,o)=>a+o.t,0);

const oweMax = Math.max(...OWE.map(o=>o.t));

// 사람별 정산 항목 상세 (골프+숙박+차량 원본 데이터에서 동적 산출)
function owedItems(name){
  const items=[];
  GOLF.forEach(g=>{
    if(g.amt && !g.later && g.p.includes(name) && name!=='윤우열'){
      items.push({label:`⛳ ${g.d} ${g.c}${g.d==='12/17'&&TENTATIVE[name]?' (임시)':''}`, amt:(g.adj&&g.adj[name])||g.per});
      if(g.van && !g.van.pending && (!g.van.riders || g.van.riders.includes(name))) items.push({label:`🚐 ${g.d} 왕복밴`, amt:g.van.per});
    }
  });
  if(name!=='윤우열') SPA.days.forEach(sd=>{ const q=sd.p[name]; if(q) items.push({label:`💆 ${sd.d} 스파 ${SPA.progs[q[0]]}`, amt:q[1]}); });
  const stayIdx = {'정유경':3,'정유현':4,'장모님':5};
  const stayLabel = ['🏨 통부라 2BR (10박)','🏨 티니디 5박','🏨 티니디 2박'];
  if(stayIdx[name]!=null){
    T_STAY.forEach((r,i)=> items.push({label:stayLabel[i], amt:parseInt(r[stayIdx[name]].replace(/,/g,''))}));
  }
  if(name==='정영삼'){ items.push({label:'🚐 12/16 공항→파타야 (윤우열·김태기·정영삼)', amt:38844}); items.push({label:'🚐 12/23 통부라→공항 (김태기·정영삼 2명)', amt:40338}); }
  if(['정유경','정유현','장모님'].includes(name)){
    items.push({label:'🚐 12/18 공항픽업', amt:32531});
    items.push({label:'🚐 12/26 파타야→방콕 (무앙보란 경유)', amt: name==='장모님' ? 22344 : 45043});
    items.push({label:'🚐 1/2 공항샌딩 (윤우열/가족1)', amt:11704});
  }
  return items;
}
// 미리 송금해서 정산(받을 금액)에서 제외된 항목 — 정산 카드 상세와 상단 "전체 비용"에만 표시
const PREPAID = {
  '김태기': [
    {label:'🚐 12/16 공항→파타야 (윤우열·김태기·정영삼)', amt:38844},
    {label:'🚐 12/23 통부라→공항 (김태기·정영삼 2명)', amt:40338}
  ]
};
const prepaidTotal = Object.values(PREPAID).flat().reduce((a,it)=>a+it.amt,0);

// OWE(하드코딩 총액)와 owedItems() 동적 산출 합계가 어긋나면 콘솔에 경고 — 데이터 갱신 시 드리프트 방지용 안전장치
(function(){
  OWE.forEach(o=>{
    const sum = owedItems(o.n).reduce((a,it)=>a+it.amt,0);
    if(Math.abs(sum - o.t) > 5) console.warn(`[정산 드리프트] ${o.n}: OWE.t=${o.t} vs owedItems 합계=${sum} (차이 ${sum-o.t}원) — GOLF/T_STAY 갱신 후 OWE 값도 함께 확인하세요.`);
  });
})();

// "정산 회수" 완료 체크는 별도 저장소 없이 할일탭의 체크 상태(store.done)를 그대로 읽음 — 두 탭 어디서 체크해도 서로 반영됨
const paidKey = payText;
// 코드 기준 정산완료 — 정산완료 표시는 기기별 저장이라, 확인된 완료 건은 여기에 적어 모든 기기에서 완료로 보이게 함.
// 기기마다 처음 한 번만 반영하고(seeded), 이후 수금 담당이 해제하면 해제 상태 유지. 금액이 바뀌면(키 불일치) 자동으로 반영 안 됨
const PAID_SEED = { '정유경': 1699424, '정유현': 1735802, '정영삼': 1699475, '장모님': 1002003, '김태기': 1620291, '윤성욱': 2232805, '이준영': 556272 };
(function(){
  store.seeded = store.seeded || {};
  OWE.forEach(o => { if(PAID_SEED[o.n] === o.t){ const k = paidKey(o); if(!store.seeded[k]){ store.seeded[k] = true; store.done[k] = true; } } });
  saveStore();
})();
// 정산완료 표시는 수금 담당(윤우열)만 — "이 중에 나예요"에서 윤우열을 고른 기기에서만 동작 (브라우저 저장값 기준의 가벼운 잠금)
const isCollector = () => store.myName === '윤우열';
const isPayKey = k => OWE.some(o=>paidKey(o)===k);
function denyCollectorOnly(el){
  haptic('strong');
  if(typeof window.__toast === 'function') window.__toast('🔒 수금 담당 전용','정산완료 표시는 윤우열님만 할 수 있어요');
  if(!el) return;
  if(el.classList.contains('pay-toggle')){
    const o = el.textContent; el.textContent = '🔒 윤우열만 가능';
    setTimeout(()=>{ el.textContent = o; }, 1400);
  } else {
    el.classList.add('deny'); setTimeout(()=> el.classList.remove('deny'), 1400);
  }
}
function syncPayLocks(){
  const ok = isCollector();
  document.querySelectorAll('.pay-toggle').forEach(b=>{ b.classList.toggle('locked', !ok); b.setAttribute('aria-disabled', String(!ok)); });
  document.querySelectorAll('.ci').forEach(ci=> ci.classList.toggle('pay-locked', !ok && isPayKey(ci.querySelector('.tx').textContent)));
  const n = $('whoamiNote');
  if(n) n.textContent = ok ? '💼 수금 담당 모드 — 정산완료를 표시할 수 있어요' : '🔒 정산완료 표시는 윤우열(수금 담당)만 할 수 있어요';
}
// 윤우열 본인 부담분 — 전액 선지불(정산 대상 아님)이라 "선지불 완료"로 표시. 골프·숙박·차량을 다른 분들과 같은 1/N 기준으로 산출
function selfItems(){
  const name = '윤우열', items = [];
  GOLF.forEach(g=>{
    if(g.amt && !g.later && g.p.includes(name)){
      items.push({label:`⛳ ${g.d} ${g.c}`, amt:g.per});
      if(g.van && !g.van.pending && (!g.van.riders || g.van.riders.includes(name))) items.push({label:`🚐 ${g.d} 왕복밴`, amt:g.van.per});
    }
  });
  SPA.days.forEach(sd=>{ const q=sd.p[name]; if(q) items.push({label:`💆 ${sd.d} 스파 ${SPA.progs[q[0]]}`, amt:q[1]}); });
  ['🏨 통부라 2BR (10박)','🏨 티니디 5박','🏨 티니디 2박'].forEach((l,i)=> items.push({label:l, amt:parseInt(T_STAY[i][2].replace(/,/g,''))}));
  items.push({label:'🚐 12/16 공항→파타야 (윤우열·김태기·정영삼)', amt:38844});
  items.push({label:'🚐 12/26 파타야→방콕 (무앙보란 경유)', amt:45042});
  items.push({label:'🚐 1/2 공항샌딩 (윤우열/가족1)', amt:11704});
  return items;
}
const selfTotal = selfItems().reduce((a,it)=>a+it.amt,0);
function selfRowHTML(){
  const items = selfItems(), cat = {stay:0, golf:0, car:0, spa:0};
  items.forEach(it => { cat[/^🏨/.test(it.label) ? 'stay' : /^⛳/.test(it.label) ? 'golf' : /^💆/.test(it.label) ? 'spa' : 'car'] += it.amt; });
  const brk = `숙박 ${won(cat.stay)} + 골프 ${won(cat.golf)} + 차량 ${won(cat.car)} + 스파 ${won(cat.spa)}`;
  return `<div class="bar-row self" data-self="1">
      <div class="bar-head">
        <div class="bar-top"><span class="bar-nm">${dot('윤우열')}<span style="white-space:nowrap">윤우열</span> <span class="me-tag" title="수금 담당">💼 수금</span><span class="chip ok" aria-label="윤우열 정산완료">✅ 정산완료</span></span><span class="bar-amt">${won(selfTotal)}원</span></div>
        <div class="bar-track"><div class="bar-fill" data-w="${Math.min(100, selfTotal/oweMax*100).toFixed(1)}" style="background:linear-gradient(90deg,${pc('윤우열')} 0%,${pc('윤우열')}CC 100%)"></div></div>
        <button class="bar-brk" type="button" aria-expanded="false"><span class="chev" aria-hidden="true">▾</span><span>${brk}</span></button>
      </div>
      <div class="bar-detail">
        ${items.map(it=>`<div class="gd-row"><span class="gd-v" style="flex:1">${it.label}</span><span class="gd-v n" style="flex:none;font-family:'IBM Plex Mono',monospace">${won(it.amt)}원</span></div>`).join('')}
        <p class="th-note" style="margin:8px 0 0">본인 부담분은 직접 지불하셨기 때문에 받을 금액(정산 대상)에는 포함되지 않아요.</p>
      </div>
    </div>`;
}
function renderBars(){
  const ordered = store.myName ? [...OWE].sort((a,b)=>(a.n===store.myName?0:1)-(b.n===store.myName?0:1)) : OWE;
  $('bars').innerHTML = ordered.map(o=>{
    const items = owedItems(o.n);
    const paid = !!store.done[paidKey(o)];
    const isMe = o.n === store.myName;
    return `<div class="bar-row ${paid?'settled':''} ${isMe?'is-me':''}" data-paid-key="${qesc(paidKey(o))}">
      <div class="bar-head">
        <div class="bar-top"><span class="bar-nm">${dot(o.n)}${o.n}${isMe?' <span class="me-tag">⭐ 나</span>':''}<button class="chip ${paid?'ok':'wait'} pay-toggle" type="button" aria-pressed="${paid}" aria-label="${o.n} 정산완료 표시">${paid?'✅ 정산완료':RECEIVED[o.n]?'추가분 대기':'정산 대기'}</button></span><span class="bar-amt">${TENTATIVE[o.n]?'<span class="chip todo">임시</span> ':''}${won(o.t)}원</span></div>
        ${(!paid&&RECEIVED[o.n])?`<p class="th-note bar-rest" style="margin:4px 0 6px">이미 받은 ${won(RECEIVED[o.n])}원 · <b>추가 ${won(oweLeft(o))}원 대기</b></p>`:''}
        <div class="bar-track"><div class="bar-fill" data-w="${(o.t/oweMax*100).toFixed(1)}" style="background:linear-gradient(90deg,${pc(o.n)} 0%,${pc(o.n)}CC 100%)"></div></div>
        <button class="bar-brk" type="button" aria-expanded="false"><span class="chev" aria-hidden="true">▾</span><span>${o.b}</span></button>
      </div>
      <div class="bar-detail">
        ${items.map(it=>`<div class="gd-row"><span class="gd-v" style="flex:1">${it.label}</span><span class="gd-v n" style="flex:none;font-family:'IBM Plex Mono',monospace">${won(it.amt)}원</span></div>`).join('')}
        ${(PREPAID[o.n]||[]).map(it=>`<div class="gd-row"><span class="gd-v" style="flex:1">${it.label} <b style="color:var(--ok)">✅ 사전 송금</b></span><span class="gd-v n" style="flex:none;font-family:'IBM Plex Mono',monospace;color:var(--ink3)">${won(it.amt)}원</span></div>`).join('')}
        ${(PREPAID[o.n]||[]).length ? `<p class="th-note" style="margin:6px 0 0">위 "사전 송금" 항목은 이미 보내주셔서 위 정산 금액에 포함하지 않았어요.</p>` : ''}
        ${TENTATIVE[o.n]?`<p class="th-note" style="margin:6px 0 0">⚠️ 임시 금액이에요 — ${TENTATIVE[o.n]}이라 확정되면 바뀔 수 있고, 아직 입금 전이에요.</p>`:''}
        <button class="bar-copy" type="button" data-n="${o.n}" data-rcv="${(!paid&&RECEIVED[o.n])||''}" data-tent="${TENTATIVE[o.n]?'1':''}" data-t="${o.t}" data-b="${o.b.replace(/"/g,'&quot;')}">📋 정산 요청 메시지 복사</button>
      </div>
    </div>`;
  }).join('') + selfRowHTML();
  setTimeout(()=>{document.querySelectorAll('.bar-fill').forEach((b,i)=>{
    setTimeout(()=>b.style.transform='scaleX('+(b.dataset.w/100)+')', i*70);});},300);
}
renderBars();

// ── 송금 정리: 정영삼 → 윤우열 → 가족 (정영삼 합류로 바뀐 금액을 한 번에 정리) ──
// parts: [이름, 금액(마이너스는 차감), 설명]. 합계는 정영삼이 보내는 금액(OWE)과 같아야 해요.
const FLOW_OUT=[
 {n:'정유경',parts:[['골프',463397,'12/21, 12/22 정영삼님 골프 대체 환불'],['밴',52234,'12/21, 12/22 정영삼님 골프 대체 밴 환불'],['12/26 추가 납입',-22699,'무앙보란 밴 비용']]},
 {n:'정유현',parts:[['골프',230720,'12/23 정영삼님 골프 대체 환불'],['밴',22386,'12/23 정영삼님 골프 대체 밴 환불'],['12/26 추가 납입',-22699,'무앙보란 밴 비용']]},
 {n:'윤성욱',parts:[['밴',19242,'12/17, 12/18 정영삼님 합류로 밴 인원 3명→4명, 인당 38,484→28,863원']]},
 {n:'김태기',parts:[['밴',19242,'12/17, 12/18 밴 인원 증가'],['사전 송금 환불',59760,'12/16 공항 밴 19,422 + 12/23 공항 샌딩 40,338']]},
 {n:'윤우열',parts:[['골프',463399,'12/17, 12/18 정영삼님 골프 사전 대납분'],['밴',38664,'12/16, 12/17, 12/18 밴 인원 증가로 본인 부담 감소'],['12/26 추가 납입',45398,'정유경·정유현 무앙보란 밴 비용']]},
];
const FLOW_DONE = true;   // 2026-11-17: 정영삼→윤우열 수령, 윤우열→가족 송금 모두 완료
const flowAmt = r => r.parts.reduce((s,p)=>s+p[1],0);
const flowFormula = r => r.parts.map((p,i)=> (p[1]<0 ? '- ' : (i? '+ ' : '')) + p[0] + ' ' + won(Math.abs(p[1]))).join(' ');
const flowDetail = r => r.parts.map(p=>`${p[0]}: ${p[2]}`).join(' · ');
// 2026-11-17에 끝난 정영삼→윤우열 송금 기준(12/19 피닉스골드 추가분은 별도 정산이라 여기에 포함하지 않음)
const flowIn = () => ({amt:1369044, brk:'골프 1,157,516 + 차량 211,528'});
function flowText(){
  const fi = flowIn(), tot = FLOW_OUT.reduce((s,r)=>s+flowAmt(r),0);
  return ['[정영삼 → 윤우열 → 가족 정산표]','',
    '1. 정영삼 → 윤우열',`정영삼 님이 윤우열에게 송금: ${won(fi.amt)}원 (${fi.brk.replace(/ \+ /,' + ')})`,'',
    '2. 윤우열 → 가족 (실제 송금액)',
    ...FLOW_OUT.map(r=>`윤우열 → ${r.n}: ${won(flowAmt(r))}원`),
    '장모님, 이준영: 변동 없음',`합계: ${won(tot)}원 (1번과 같음)`,'',
    '3. 항목 설명',
    ...FLOW_OUT.map(r=>`${r.n}: ${won(flowAmt(r))}원 = ${r.parts.map((p,i)=>(p[1]<0?'- ':(i?'+ ':''))+p[0]+' '+won(Math.abs(p[1]))+' ('+p[2]+')').join(' ')}`),'',
    '4. 검산',`${FLOW_OUT.map(r=>won(flowAmt(r))).join(' + ')} = ${won(tot)}원`].join('\n');
}
function renderFlow(){
  const box = $('flowBox'); if(!box) return;
  const fi = flowIn(); if(!fi) return;
  const tot = FLOW_OUT.reduce((s,r)=>s+flowAmt(r),0);
  if(tot !== fi.amt) console.warn(`[송금 정리 드리프트] 정영삼 청구 ${fi.amt} vs 송금 합계 ${tot} (차이 ${tot-fi.amt}원)`);
  box.innerHTML =
    `<div class="fl-h">1. 정영삼 → 윤우열</div>
     <div class="fl-row"><span>${dot('정영삼')}정영삼 → 윤우열${FLOW_DONE?' <b class="fl-ok">✅ 수령완료</b>':''}</span><span class="n">${won(fi.amt)}원</span></div>
     <p class="fl-f">${fi.brk}</p>
     <div class="fl-h">2. 윤우열 → 가족 (실제 송금액)</div>`+
    FLOW_OUT.map(r=>`<div class="fl-row"><span>${dot(r.n)}윤우열 → ${r.n}${FLOW_DONE&&r.n!=='윤우열'?' <b class="fl-ok">✅ 송금완료</b>':''}</span><span class="n">${won(flowAmt(r))}원</span></div>
     <p class="fl-f">${flowFormula(r)}</p><p class="fl-d">${flowDetail(r)}</p>`).join('')+
    `<p class="fl-d">장모님·이준영: 변동 없음</p>
     <div class="fl-sum"><span>합계 (1번과 같음)</span><span class="n">${won(tot)}원</span></div>
     <p class="fl-chk">${FLOW_OUT.map(r=>won(flowAmt(r))).join(' + ')} = ${won(tot)}원</p>
     <button class="bar-copy" type="button" id="flowCopy">📋 송금 정리 텍스트 복사</button>`;
}
renderFlow();
document.addEventListener('click', async e=>{
  const b = e.target.closest('#flowCopy'); if(!b) return;
  try{ await navigator.clipboard.writeText(flowText()); }
  catch(_){ const ta = document.createElement('textarea'); ta.value = flowText(); ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(__){} ta.remove(); }
  const o = b.textContent; b.textContent = '✅ 복사했어요'; b.classList.add('copied'); haptic('ok');
  setTimeout(()=>{ b.textContent = o; b.classList.remove('copied'); }, 1600);
});

// "이 중에 나예요" 선택 — 내 항목 강조 + 상단 고정 (localStorage 저장)
function renderWhoami(){
  $('whoamiChips').innerHTML = OWE.map(o=>
    `<button class="whoami-chip ${o.n===store.myName?'on':''}" type="button" data-n="${o.n}">${o.n}</button>`
  ).join('') + `<button class="whoami-chip ${isCollector()?'on':''}" type="button" data-n="윤우열">윤우열 · 수금</button>`;
}
function updateMineLine(){
  const el = $('oweMine');
  const mine = store.myName && OWE.find(o=>o.n===store.myName);
  if(!mine){ el.style.display='none'; return; }
  const paid = !!store.done[paidKey(mine)];
  el.style.display='block';
  el.innerHTML = paid || !RECEIVED[mine.n]
    ? `⭐ <b>${mine.n}</b>님이 보낼 금액: <b>${won(mine.t)}원</b>${paid?' · ✅ 이미 보냈어요':''}`
    : `⭐ <b>${mine.n}</b>님이 더 보낼 금액: <b>${won(oweLeft(mine))}원</b> · 총 ${won(mine.t)}원 중 ${won(RECEIVED[mine.n])}원은 이미 받았어요`;
}
renderWhoami();
updateMineLine();
$('whoamiChips').addEventListener('click', e=>{
  const btn = e.target.closest('.whoami-chip'); if(!btn) return;
  store.myName = (store.myName === btn.dataset.n) ? null : btn.dataset.n;
  saveStore();
  renderWhoami(); renderBars(); updateMineLine();
  if(typeof refreshSettled === 'function') refreshSettled();
  if(window.__markMine) window.__markMine(); if(window.__greet) window.__greet();
  haptic('tap');
});

// ── 예산·경비: 전체 비용 · 정산 현황 · 항목별 비용 ──
function budgetCats(){
  const cat = {stay:0, golf:0, car:0, spa:0}, add = it => { cat[/^🏨/.test(it.label) ? 'stay' : /^⛳/.test(it.label) ? 'golf' : /^💆/.test(it.label) ? 'spa' : 'car'] += it.amt; };
  OWE.forEach(o => owedItems(o.n).forEach(add)); selfItems().forEach(add); Object.values(PREPAID).flat().forEach(add);
  return cat;
}
function renderBudget(done, total){
  const cat = budgetCats(), T = cat.stay + cat.golf + cat.car + cat.spa;
  const paidSum = OWE.reduce((a,o)=> a + (store.done[paidKey(o)] ? o.t : (RECEIVED[o.n]||0)), 0), owner = selfTotal + prepaidTotal, doneAmt = paidSum + owner, left = T - doneAmt;
  const pct = T ? Math.round(doneAmt/T*100) : 0;
  $('bgTotal').innerHTML = won(T) + '<small>원</small>';
  { const bl = $('bgLater'), lt = GOLF.filter(g=>g.later);
    if(bl){ bl.hidden = !lt.length; bl.textContent = lt.map(g=>`➕ 정산 예정 · ${g.d} ${g.c} ${won(g.amt)}원 (${g.p.join('·')} · 인당 약 ${won(g.per)}원)${g.van?` + 왕복밴 ${won(g.van.amt)}원 (인당 ${won(g.van.per)}원${g.van.pending?', 견적서·확정 전':''})`:''} — 왕복밴이 확정되면 함께 정산해요`).join(' / '); } }
  const allDone = left <= 0 && done === total;
  $('budgetHero').classList.toggle('all-done', allDone);
  $('bgNote').textContent = allDone ? `✅ 전원 정산완료 · 1인 평균 약 ${won(Math.round(T/10))}원` : `숙박 + 골프 + 차량 + 스파 · 참가자 10명 · 1인 평균 약 ${won(Math.round(T/10))}원`;
  const seg = (v,c) => v > 0 ? `<i style="flex:${v};background:${c}"></i>` : '';
  $('bgStack').innerHTML = seg(paidSum,'#7FD8A4') + seg(owner,'#8FB7E8') + seg(left,'#E3C169');
  $('bgLegend').innerHTML =
    `<li><i style="background:#7FD8A4"></i>입금 확인 <b>${won(paidSum)}원</b></li>` +
    `<li><i style="background:#8FB7E8"></i>윤우열 본인 부담·사전 송금 <b>${won(owner)}원</b></li>` +
    `<li><i style="background:#E3C169"></i>입금 대기 <b>${won(left)}원</b></li>`;
  $('bgDone').innerHTML = won(doneAmt) + '<small>원</small>'; $('bgDonePct').textContent = `전체의 ${pct}%`;
  $('bgLeft').innerHTML = won(left) + '<small>원</small>';
  $('oweSettled').textContent = done === total ? '✅ 전원 정산완료' : `${total-done}명 입금 대기`;
  const rows = [['🏨','숙박',cat.stay],['⛳','골프',cat.golf],['🚐','차량',cat.car],['💆','스파',cat.spa]];
  $('bgCats').innerHTML = rows.map(([e,n,v]) => { const p = T ? Math.round(v/T*100) : 0;
    return `<div class="bg-cat"><span class="bc-n">${e} ${n}</span><b>${won(v)}원</b><span class="bc-p">${p}%</span><div class="bc-t"><i style="width:${p}%"></i></div></div>`; }).join('');
}
// 예산·경비 탭 뱃지·요약문구를 store.done과 동기화 (할일탭에서 체크/해제해도 여기 반영)
function refreshSettled(){
  let done=0;
  document.querySelectorAll('.bar-row:not(.self)').forEach(row=>{
    const paid = !!store.done[row.dataset.paidKey];
    row.classList.toggle('settled', paid);
    const btn = row.querySelector('.pay-toggle');
    btn.textContent = paid ? '✅ 정산완료' : (isCollector() ? '정산 대기' : '🔒 정산 대기');
    btn.setAttribute('aria-pressed', paid);
    btn.classList.toggle('ok', paid);
    btn.classList.toggle('wait', !paid);
    if(paid) done++;
  });
  const total = OWE.length;
  renderBudget(done, total);
  if(typeof updateMineLine === 'function') updateMineLine();
  syncPayLocks();
}
refreshSettled();

$('bars').addEventListener('click', async e=>{
  const pt = e.target.closest('.pay-toggle');
  if(pt){
    e.stopPropagation();
    if(!isCollector()){ denyCollectorOnly(pt); return; }
    const row = pt.closest('.bar-row'), key = row.dataset.paidKey;
    const willPay = !store.done[key];
    if(willPay) store.done[key] = true; else delete store.done[key];
    saveStore(); refreshSettled(); haptic(willPay?'ok':'tap');
    // 할일탭에 같은 항목의 체크박스가 있으면 그쪽도 동기화 (두 탭 어디서 체크해도 서로 반영)
    document.querySelectorAll('.ci').forEach(ci=>{
      if(ci.querySelector('.tx').textContent === key){
        ci.classList.toggle('done', willPay); ci.setAttribute('aria-checked', willPay);
        if(typeof refresh === 'function') refresh();
      }
    });
    if(willPay){
      if(typeof window.__confettiAt === 'function') window.__confettiAt(pt);
      const allPaid = OWE.every(o => store.done[paidKey(o)]);
      if(allPaid && window.funFx){
        const grp = [...document.querySelectorAll('.cgrp')].find(g=>/정산/.test(g.querySelector('.h3-tx')?.textContent||''));
        if(grp) window.funFx.group(grp);
      } else if(typeof window.__toast === 'function'){
        const nm = key.split(' → ')[0];
        const quips = [
          '이제 발 뻗고 주무세요 😌', '깔끔하게 보냈어요, 수고하셨습니다 👏',
          '이걸로 태국 얘기 편하게 할 수 있겠네요 🇹🇭', '정산 끝 — 다음 여행 얘기나 해볼까요? ✈️',
          '완료! 윤우열님이 곧 확인할 거예요 ✅',
        ];
        window.__toast(`💸 ${nm}`, quips[Math.floor(Math.random()*quips.length)]);
      }
    }
    return;
  }
  const cp = e.target.closest('.bar-copy');
  if(cp){
    e.stopPropagation();
    const msg = (cp.dataset.rcv ? `${cp.dataset.n}님, 태국 여행 정산이 변경되어 추가 ${(+cp.dataset.t-+cp.dataset.rcv).toLocaleString()}원을 윤우열에게 보내주세요.\n(총 ${(+cp.dataset.t).toLocaleString()}원 중 이미 받은 ${(+cp.dataset.rcv).toLocaleString()}원 제외)` : `${cp.dataset.n}님, 태국 여행 정산 ${(+cp.dataset.t).toLocaleString()}원을 윤우열에게 보내주세요.`) + `\n(${cp.dataset.b})${cp.dataset.tent?'\n※ 임시 금액이에요. 골프 요금이 확정되면 다시 알려드릴게요.':''}`;
    try{ await navigator.clipboard.writeText(msg); }
    catch(_){ const ta=document.createElement('textarea'); ta.value=msg; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    const o=cp.textContent; cp.textContent='✅ 복사됨'; cp.classList.add('copied'); haptic('ok');
    if(typeof window.__confettiAt === 'function') window.__confettiAt(cp);
    setTimeout(()=>{ cp.textContent=o; cp.classList.remove('copied'); }, 1600);
    return;
  }
  const head = e.target.closest('.bar-head'); if(!head) return;
  const row = head.closest('.bar-row'), opened = row.classList.toggle('open');
  const tg = head.querySelector('.bar-brk'); if(tg) tg.setAttribute('aria-expanded', opened); haptic('tap');
});

// 가로 스크롤되는 표는 키보드로도 스크롤할 수 있게 포커스를 줘요
document.querySelectorAll('.scr').forEach(el => { if(!el.hasAttribute('tabindex')){ const h = el.closest('.cost-tbl') && el.closest('.cost-tbl').querySelector('.cost-tbl-h'); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'region'); el.setAttribute('aria-label', (h ? h.textContent.replace(/\s+/g,' ').trim() : '표') + ' (좌우로 스크롤)'); } });
// 정산 상세표 접이식
['ctStay','ctGolf','ctCar','ctSpa'].forEach(id=>{
  const box = $(id); if(!box) return;
  const h = box.querySelector('.cost-tbl-h'), scr = box.querySelector('.scr');
  h.addEventListener('click', ()=>{
    const open = box.classList.toggle('open');
    scr.hidden = !open; h.setAttribute('aria-expanded', open); haptic('tap');
  });
});

$('tStay').innerHTML = `<tr><th>항목</th><th>합계</th><th>윤우열</th><th>정유경</th><th>정유현</th><th>장모님</th></tr>`+
 T_STAY.map(r=>`<tr><td data-l="항목">${r[0]}</td><td class="n" data-l="합계">${r[1]}</td><td class="n" data-l="윤우열">${r[2]}</td><td class="n" data-l="정유경">${r[3]}</td><td class="n" data-l="정유현">${r[4]}</td><td class="n" data-l="장모님">${r[5]}</td></tr>`).join('');

$('tGolf').innerHTML = `<tr><th>날짜</th><th>코스</th><th>금액</th><th>인당</th></tr>`+
 GOLF.map(g=>`<tr><td data-l="날짜">${g.d}</td><td data-l="코스">${g.c}${g.st==='todo'?' <span class="chip todo">견적대기</span>':''}</td><td class="n" data-l="금액">${g.amt?won(g.amt):'TBD'}</td><td class="n" data-l="인당">${g.per?won(g.per):'TBD'}</td></tr>`).join('');

$('tSpa').innerHTML = `<tr><th>날짜</th><th>이름</th><th>프로그램</th><th>인당</th></tr>`+
 SPA.days.map(sd=>Object.entries(sd.p).map(([n,q])=>`<tr><td data-l="날짜">${sd.d} ${sd.time}</td><td data-l="이름">${n}</td><td data-l="프로그램">${SPA.progs[q[0]]}</td><td class="n" data-l="인당">${won(q[1])}</td></tr>`).join('')+`<tr><td data-l="날짜">${sd.d}</td><td data-l="이름" colspan="2">합계 (#${sd.book})</td><td class="n" data-l="인당">${won(sd.amt)}</td></tr>`).join('');

$('tCar').innerHTML = `<tr><th>구분</th><th>내용</th><th>금액</th><th>상태</th></tr>`+
 T_CAR.map(r=>`<tr><td data-l="구분">${r[0]}</td><td data-l="내용">${r[1]}</td><td class="n" data-l="금액">${r[2]}</td><td data-l="상태"><span class="chip ${r[3]}">${r[4]}</span></td></tr>`).join('');

// todo
$('todoWrap').innerHTML = TODO.map((g,gi)=>`
  <div class="cgrp" data-g="${gi}">
    <h3><button class="cg-btn" type="button" aria-expanded="true"><span class="h3-tx">${g.g}</span><span class="cnt"></span><span class="chev" aria-hidden="true">▾</span></button></h3>
    ${g.items.map(t=>`<div class="ci" role="checkbox" aria-checked="false" tabindex="0"><span class="bx"></span><span class="tx">${t}</span></div>`).join('')}
  </div>`).join('');

const RING_C = 2*Math.PI*18; // r=18
function refresh(){
  let left=0, doneTotal=0, allTotal=0;
  const hideDone = $('hideDone').checked;
  document.querySelectorAll('.cgrp').forEach(g=>{
    const all=g.querySelectorAll('.ci'), doneEls=g.querySelectorAll('.ci.done'), dn=doneEls.length;
    const remain=all.length-dn;
    g.querySelector('.cnt').textContent = remain ? `${remain}개 남음` : '완료 🎉';
    g.querySelector('.cnt').style.background = remain ? '' : 'var(--ok-s)';
    g.querySelector('.cnt').style.color = remain ? '' : 'var(--ok)';
    left += remain; doneTotal += dn; allTotal += all.length;
    all.forEach(el=> el.classList.toggle('hide-done', hideDone && el.classList.contains('done')));
  });
  $('tdN').textContent = left;
  $('tdN').style.display = left ? '' : 'none';

  const pct = allTotal ? Math.round(doneTotal/allTotal*100) : 0;
  $('thPct').textContent = pct+'%';
  $('thDone').textContent = doneTotal;
  $('thTotal').textContent = allTotal;
  $('thLeft').textContent = left ? `${left}개 남았어요` : '전부 완료했어요 🎉';
  $('thRing').style.strokeDashoffset = RING_C - (pct/100)*RING_C;
}
// 저장된 체크 상태 복원 + 이벤트 연결
document.querySelectorAll('.ci').forEach(i=>{
  const key = i.querySelector('.tx').textContent;
  if(store.done[key]){ i.classList.add('done'); i.setAttribute('aria-checked','true'); }
  const grp=i.closest('.cgrp');
  const grpDone=g=>[...g.querySelectorAll('.ci')].every(c=>c.classList.contains('done'));
  const allDone=()=>[...document.querySelectorAll('.ci')].every(c=>c.classList.contains('done'));
  const tog=()=>{
    if(isPayKey(key) && !isCollector()){ denyCollectorOnly(i); return; }
    const wasGrp=grpDone(grp), wasAll=allDone();
    const d=i.classList.toggle('done');
    i.setAttribute('aria-checked',d);
    if(d){ store.done[key]=true; i.classList.add('just-done'); setTimeout(()=>i.classList.remove('just-done'),460); haptic('ok'); }
    else { delete store.done[key]; haptic('tap'); }
    saveStore(); refresh();
    if(typeof refreshSettled === 'function') refreshSettled(); // 정산탭 뱃지 동기화 (정산 회수 그룹이 아니어도 무해)
    if(d && window.funFx){
      if(!wasAll && allDone()) window.funFx.all();
      else if(!wasGrp && grpDone(grp)) window.funFx.group(grp);
    }
  };
  i.addEventListener('click',tog);
  i.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tog();}});
});
syncPayLocks();
// 더 이상 존재하지 않는 항목의 저장값 정리 (일정 데이터 변경 대비)
const validKeys = new Set([...document.querySelectorAll('.ci .tx')].map(e=>e.textContent));
Object.keys(store.done).forEach(k=>{ if(!validKeys.has(k)) delete store.done[k]; });

document.querySelectorAll('.cgrp h3').forEach(h=>{
  const grp = h.closest('.cgrp'), gi = grp.dataset.g, btn = h.querySelector('.cg-btn');
  if(store.collapsed[gi]){ grp.classList.add('collapsed'); btn.setAttribute('aria-expanded','false'); }
  const tog = ()=>{
    const collapsed = grp.classList.toggle('collapsed');
    btn.setAttribute('aria-expanded', !collapsed);
    if(collapsed) store.collapsed[gi]=true; else delete store.collapsed[gi];
    saveStore(); haptic('tap');
  };
  h.addEventListener('click', tog);
});

$('hideDone').checked = store.hideDone;
$('hideDone').addEventListener('change', ()=>{ store.hideDone = $('hideDone').checked; saveStore(); refresh(); haptic('tap'); });
saveStore();
refresh();

// copy-to-text
function buildGolfText(){
  const pat=GOLF.filter(g=>g.loc==='pat'), bkk=GOLF.filter(g=>g.loc==='bkk');
  const line=g=>{
    const p = g.pid && PLACES[g.pid];
    let out = `${g.d}(${g.w}) ${g.c} · ⏱ ${g.tee} - ${g.p.join('·')}${g.st==='todo'?' +1(미정)':''}${g.amt?` · ${won(g.amt)}원`:' · 견적대기'}`;
    if(p) out += `\n   📍 ${grabAddr(p)}\n   🗺️ ${gmap(p)}`;
    if(g.van) out += `\n   🚐 ${g.van.pending?'왕복밴 결제 예정':'왕복밴 확정'} · ${g.van.route.split(' → ')[0]}${g.van.riders?` · ${g.van.riders.length}인 탑승`:''} · 인당 ${won(g.van.per)}원`;
    return out;
  };
  return `🇹🇭 태국 골프 일정\n\n[파타야]\n${pat.map(line).join('\n\n')}\n\n[방콕]\n${bkk.map(line).join('\n\n')}`;
}
function buildItinText(){
  const plain = s => (s||'')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g,'$2 ($1)')  // 링크는 텍스트(URL)로
    .replace(/<[^>]*>/g,'').replace(/\s↗/g,''); // 나머지 태그·↗ 제거
  const rec=x=>x.rec?`\n   💡 추천: ${plain(x.rec)}`+(x.recd?x.recd.filter(r=>r[0]!=='미리 읽기').map(r=>`\n      · ${r[0]} — ${plain(r[1])}`).join(''):''):'';
  const line=x=>`12/${x.d}(${x.w}) ${x.l} - ${plain(x.t)}${x.n?' / '+plain(x.n):''}${x.x?' / '+plain(x.x):''}${rec(x)}`;
  const lineJan=x=>`1/${x.d}(${x.w}) ${x.l} - ${plain(x.t)}${x.n?' / '+plain(x.n):''}${x.x?' / '+plain(x.x):''}${rec(x)}`;
  return `🇹🇭 태국 여행 일정 (2026.12.16–2027.1.4)\n\n${ITIN_A.map(line).join('\n')}\n${ITIN_B.map(line).join('\n')}\n${ITIN_C.map(lineJan).join('\n')}`;
}
function wireCopy(id, builder){
  const btn=$(id); if(!btn) return;
  btn.addEventListener('click', async ()=>{
    try{ await navigator.clipboard.writeText(builder()); }
    catch(e){
      const ta=document.createElement('textarea'); ta.value=builder();
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    const orig=btn.textContent;
    btn.textContent='✅ 복사됨'; btn.classList.add('copied'); haptic('ok');
    setTimeout(()=>{btn.textContent=orig; btn.classList.remove('copied');}, 1600);
  });
}
wireCopy('copyGolf', buildGolfText);
wireCopy('copyItin', buildItinText);

// tabs
const tbs=document.querySelectorAll('.tb'), pnls=document.querySelectorAll('.pnl');
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(b,noScroll){
  tbs.forEach(x=>{x.classList.remove('on');x.setAttribute('aria-selected','false');x.tabIndex=-1;});
  pnls.forEach(p=>p.classList.remove('on'));
  b.classList.add('on'); b.setAttribute('aria-selected','true'); b.tabIndex=0;   // roving tabindex (WAI-ARIA 탭 패턴)
  $(b.dataset.t).classList.add('on');
  if(('#'+b.dataset.t) !== location.hash){
    try{ history.replaceState(null,'','#'+b.dataset.t); }catch(e){ location.hash = b.dataset.t; }
  }
  if(noScroll) return;
  if(innerWidth>760){
    scrollTo({top:document.querySelector('nav.tabs').offsetTop-1,behavior:rm?'auto':'smooth'});
  } else {
    const m=document.querySelector('main');
    scrollTo({top:Math.max(0,m.offsetTop-14),behavior:rm?'auto':'smooth'});
  }
}
tbs.forEach((b,i)=>{
  b.addEventListener('click',()=>{ haptic('tap'); go(b); });
  b.addEventListener('keydown',e=>{
    let n;
    if(e.key==='ArrowRight') n=tbs[(i+1)%tbs.length];
    else if(e.key==='ArrowLeft') n=tbs[(i-1+tbs.length)%tbs.length];
    else if(e.key==='Home') n=tbs[0];
    else if(e.key==='End') n=tbs[tbs.length-1];
    if(n){ e.preventDefault(); n.focus(); go(n); }
  });
});
// URL 해시로 탭 진입/공유 지원 (#golf, #cost …)
function tabFromHash(){ return [...tbs].find(x=>x.dataset.t === (location.hash||'').slice(1)); }
(function(){ const t=tabFromHash(); if(t && !t.classList.contains('on')) go(t); })();
addEventListener('hashchange',()=>{ const t=tabFromHash(); if(t && !t.classList.contains('on')) go(t); });

// 스와이프로 탭 전환 (모바일). 가로 스크롤 표(.scr, .mx-wrap) 위에서는 비활성화
(function(){
  if(innerWidth>760) return;
  let x0=0, y0=0, swiping=false;
  const main = document.querySelector('main');
  main.addEventListener('touchstart', e=>{
    if(e.target.closest('.scr, .mx-wrap')) { swiping=false; return; }
    x0=e.touches[0].clientX; y0=e.touches[0].clientY; swiping=true;
  }, {passive:true});
  main.addEventListener('touchend', e=>{
    if(!swiping) return;
    const dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0;
    if(Math.abs(dx)>64 && Math.abs(dx)>Math.abs(dy)*1.6){
      const cur=[...tbs].findIndex(t=>t.classList.contains('on'));
      const next=tbs[dx<0 ? Math.min(cur+1,tbs.length-1) : Math.max(cur-1,0)];
      if(next && next!==tbs[cur]){ haptic('tap'); go(next); }
    }
  }, {passive:true});
})();

// ── 푸터 버전 표기 동기화 ──
try{ $('appVer').textContent = APP_VER; }catch(e){}

// ── "이번 업데이트" 시트: 새 버전을 처음 열 때 1회, Top 5 ──
(function(){
  const scrim=$('wnScrim'); if(!scrim) return;
  const K='thai2026_seen_ver';
  const WN_MAX_SHOWS=2;   // 놓치기 쉬우니 버전당 최대 2회까지 다시 보여줌
  const getShownCount=()=>{
    try{
      const raw=localStorage.getItem(K);
      if(raw){ const [v,c]=raw.split(':'); if(v===APP_VER) return +c||0; }
    }catch(e){}
    if(window.__wnShownVer===APP_VER) return window.__wnShownCount||0;  // 스토리지 차단 시 세션 폴백
    return 0;
  };
  if(getShownCount() >= WN_MAX_SHOWS) return;   // 이미 이 버전을 충분히 봤음
  const WHATS_NEW=[
    ['🎒','첫 화면에 "준비물" 카드 — 출발 전 체크리스트','첫 화면의 붉은 빛 "준비물" 카드를 누르면 서류·골프 장비·복장·세면도구·상비약·전자기기·공항 수하물까지 31개 항목이 분류별로 열려요. 항목을 누르면 글자에 취소선이 그어지며 확인 처리되고, 확인한 내용은 이 폰에 저장돼요'],
    ['✈️','12/18 가족1 도착 항공편명 변경 — OZ741 → KE667','12/18(금) 인천 18:05 출발 → 방콕 수완나품 22:00 도착 편명이 OZ741에서 KE667로 바뀌었어요. 출발·도착 시각은 그대로예요. 공항 픽업 밴 미팅 시각도 예약확정서 기준 22:00으로 바뀌었어요. 일정·공항 픽업 안내·첫 화면 비행기 카드에 반영했어요'],
    ['💆','12/17·12/18 골프 후 스파 예약 — 렛츠 릴렉스 북파타야','두 날 모두 라운드를 마친 뒤 17:00에 렛츠 릴렉스 스파 북파타야에서 마사지를 받아요. 12/17은 드림 패키지(90분) 3명 + 골퍼스 헤븐(135분) 1명, 12/18은 드림 패키지 2명 + 골퍼스 헤븐 2명이에요. 라운드 후엔 골프밴이 통부라에 짐만 내려주고 홀리데이인까지 가서, 스파는 걸어서 가요. 일정 탭의 그날 카드에서 확인하세요'],
    ['⛳','12/19(토) 골프 1라운드 추가 — 피닉스 골드','12/19 오후에 피닉스 골드(Phoenix Gold) 라운드가 하나 늘었어요. 윤성욱·정영삼·김태기 3명, 12:08 티오프(18홀)로 확정됐고 예약번호는 #200917306이에요. 이날 왕복밴(#200917785)도 확정돼서 10:00 홀리데이인 파타야에서 출발해요 — 자세한 경로는 골프 카드에서 확인하세요'],
    ['✈️','1/2 귀국 항공편명 변경 — OZ744 → KE662','1/2(토) 방콕 12:25 출발 → 인천 19:50 도착 귀국편의 편명이 OZ744에서 KE662로 바뀌었어요. 출발·도착 시각은 그대로예요. 일정·공항 샌딩 밴 안내·첫 화면 비행기 카드에 모두 반영했어요'],
    ['✨','히어로 "별자리 잇기" — 별밤에 별을 눌러 이어 보세요','밤이 되면 하늘 오른쪽 위에 희미한 별이 몇 개 떠요(깃발자리·야자수자리·북두칠성 중 하나). 별을 하나씩 누르면 금빛으로 켜지고 선이 이어지다가, 다 켜면 별자리가 완성돼요. 점수도 목표도 없는 장난감이고, 놀이 도감에 "별자리 잇기"가 추가됐어요(전체 30가지)'],
    ['🕰️','히어로 "하늘 시간 돌리기" — 하루가 휙 지나가요','첫 화면 하늘을 손가락으로 꾹(0.5초) 누른 채 좌우로 밀어 보세요. 해와 달이 하늘을 가로지르고 하늘빛이 새벽 보라 → 아침 복숭아 → 낮 하늘 → 금빛 → 노을 주홍 → 별밤로 바뀌어요. 해·달 아래에 지금 보는 시각이 따라다니고, 손을 떼면 부드럽게 지금 시각으로 돌아와요. 점수도 목표도 없는 장난감이고 놀이 도감은 29가지가 됐어요'],
    ['⏰','12/17 치찬 티오프 08:34 → 08:26로 변경','12/17 Chee Chan 예약확정서(#200693563)에 확정 티오프가 08:26으로 나와 있어서 일정과 골프 카드를 맞췄어요. 치찬은 티오프 시간을 예약된 시간에서 앞당기거나 늦출 수 없고, 현장에서도 변경이 안 된다고 안내돼 있어요. 12/18 롤링힐스(#200691954)는 07:56·4명 그대로예요'],
    ['🍤','12/26 저녁 쏨분시푸드 일정 삭제','12/26은 방콕 도착 후 근처에서 자유롭게 드시기로 해서, 일정표의 쏨분시푸드(가족1) 추천 코스를 뺐어요. 쏨분 지점들은 맛집 지도에 핀으로만 남아 있어요'],
    ['🏛️','12/26 방콕 이동 — 무앙보란 5시간 경유로 변경','12/26은 통부라 10:00에 출발해 무앙보란(The Ancient City)에서 약 5시간(11:30–16:30) 관광한 뒤 17:30쯤 티니디에 도착해요. 같은 예약(#200754271)이 12시간 렌탈로 바뀌었고, 5석 중 4명이 타고 1석은 여유분이에요. 짐은 기사님이 차에 보관해 줘요'],
    ['🌸','히어로 장난감 5가지 더 — 연타 불꽃·빗방울 파문·풍경·나비·코코넛','하늘을 빠르게 세 번 누르면 밤엔 작은 불꽃, 낮엔 꽃잎이 터져요. 비 오는 날 화면을 누르면 물웅덩이처럼 동그란 파문이 퍼지고, 바람이 센 날엔 풍경이 달려 딸랑~ 소리 대신 진동이 와요. 낮에는 가끔 나비가 날아오고 야자수에서 코코넛이 툭 떨어져 통통 튀어요. 놀이 도감은 28가지가 됐어요'],
    ['🫧','히어로 장난감 5가지 — 비눗방울·바다 친구·구름 변신·파도 쓸기·풍선','점수도 목표도 없는 장난감이에요. 하늘을 두 번 빠르게 누르면 비눗방울이 떠오르고 하나씩 누르면 퐁! 낮에는 가끔 돌고래(방콕에서는 배)가 지나가고, 구름을 누르면 코끼리·파인애플 같은 모양으로 변해요. 하늘을 옆으로 쓱 밀면 파도가 지나가고, 떠오르는 풍선을 누르면 펑 터져요. 진동도 함께 와요. 놀이 도감은 23가지가 됐어요'],
    ['🏌️','히어로 놀이 5가지 더 — 티오프 샷·크리스마스 불빛·D-day 색종이·황혼 박쥐·작별 인사','골프 날 티오프 시각이 되면 공이 포물선으로 날아가며 "나이스 샷" 알림이 떠요. 12/24·12/25에는 히어로 위에 전구 줄이 반짝이고, 출발 100·50·30·20·10·7·3·1일 전에는 색종이가 흩날려요. 해 질 무렵 하늘을 톡 누르면 박쥐 떼가 날아가고, 1/2 귀국 날 아침에는 👋 버튼이 생겨 태국어 작별 인사를 들려줘요. 놀이 도감은 18가지가 됐어요'],
    ['📄','12/24·12/29·12/31 골프 밴 바우처 대조 완료','피닉스 골드(#200781406)·니칸티(#200781733)·로열 방파인(#200781751) 예약확정서를 일정과 맞춰 봤어요. 미팅 시각·장소, 탑승 인원(3·4·4인), 호텔별 픽업 순서(12/31 오크우드 → 랏차담리 → 티니디), 하차 순서가 모두 일치해서 할 일에서 뺐어요. 12/21 정유현·장모님 일정 표기는 별도 일정으로 바꿨어요'],
    ['🔎','금액·일정·인원 전수 점검','숙박·골프·차량 금액을 서로 맞춰 보고, 골프 참가 인원과 밴 탑승 인원, 숙소 객실 배정, 요일과 시간을 다시 확인했어요. 정산 총액은 항목 합계와 일치하고(반올림 2원 이내), 12/31 골프 밴은 1대(12시간 렌탈)라 할 일 목록의 "2대 배차" 문구를 고쳤어요'],
    ['🛏️','통부라 엑스트라베드 제외 — 숙박비 250,000원 환불 반영','통부라 엑스트라베드(8박)를 빼고 250,000원을 환불받아 숙박 총액이 2,052,000원 → 1,802,000원이 됐어요. 초기 2박은 윤우열 님 단독, 나머지 8박은 4명이 1/N이라 인당 423,000원 → 360,500원(윤우열 님은 720,500원)으로 다시 계산했어요. 가족1은 정유경·정유현·장모님(+윤우열)이에요. 정산탭 금액을 새로 확인해주세요'],
    ['🎆','히어로 연출 9가지 더 — 자정 불꽃·배·야경·일정 장면·안개·바람·반짝임·시차·하늘 위 비행기','12/31 자정에 10초 카운트다운과 불꽃, 파타야엔 롱테일 보트·방콕엔 강 배, 방콕 밤엔 건물 창문 불빛, 골프날엔 깃발과 공·12/19엔 섬·12/28엔 사원이 떠올라요. 새벽엔 안개, 바람이 센 날엔 구름이 빨라지고, 히어로를 문지르면 낮엔 햇살·밤엔 반딧불이가 따라와요. 스크롤하면 시차로 움직이고, 가족이 탄 비행기가 하늘에 떠 있는 동안 "지금 하늘 위" 카드로 도착까지 시간을 알려줘요.'],
    ['🌠','히어로 놀이 5가지 — 별똥별 소원·새 떼·풍등·뚝뚝·코끼리','밤에 가끔 별똥별이 지나가요. 5초 안에 화면을 톡 눌러 소원을 빌어 보세요. 낮에 하늘을 누르면 새 떼가 날아가고(밤엔 반딧불이), 히어로를 길게 누르면 소원 풍등이 떠올라요. 방콕에서는 뚝뚝이, 파타야에서는 파라세일이 가끔 지나가고 누르면 인사해요. 국기 🇹🇭를 6번 빠르게 누르면 코끼리가 쿵쿵 지나가요. 개수는 이 폰에만 저장돼요. 움직임 줄이기에서는 장식을 끄고 알림만 보여줘요.'],
    ['🌇','히어로 놀이 7가지 더 — 골든아워·해달 이야기·버디 새·밥시간 김·새벽 밴·도마뱀·신정 해돋이','일몰 30분 전에는 하늘이 금빛으로 물들고 "사진 찍기 좋은 시간" 알림이 와요. 히어로의 해·달을 누르면 일출·일몰 시각이나 달 밝기·보름달까지 남은 날을 알려줘요. 라운드 기록장에서 버디를 누르면 닫을 때 금빛 새가 날아가요. 점심·저녁 시간엔 🍜 김이 올라오고 누르면 대동여지도가 열려요. 골프 밴 출발 20분 전부터는 헤드라이트 밴이 천천히 다가오고, 가끔 도마뱀🦎이 벽을 기어가요(누르면 도망가요). 1/1 일출엔 새해 첫 해돋이 인사가 나와요. 움직임 줄이기에서는 장식은 끄고 알림만 보여줘요.'],
    ['🛫','히어로 놀이 9가지 더 — 다가오는 비행기·가방·제목 태국어·활주로·도착 꽃비·취침·체크아웃·장면 탭·한국 집','출발 전에는 비행기가 하늘 한가운데로 조금씩 다가오고, 출발 준비를 체크한 만큼 🧳 가방이 차올라요(누르면 할 일로). 제목을 누르면 태국어 한마디가 나와요. 출발 전날 밤엔 활주로 불빛이 켜지고, 각 비행기가 닿는 순간엔 꽃비와 인사가 와요. 골프 전날 밤엔 일찍 자라는 💤과 밴 시각 알림, 이동·귀국 아침엔 체크아웃 안내(🧳)가 떠요. 일정 장면(골프 깃대·꼬란섬·사원)을 누르면 반응하고, 한국이 밤이면 🏠이 떠서 누르면 한국 시각을 알려줘요. 움직임 줄이기에서는 장식은 끄고 알림만 보여줘요.'],
    ['🏅','대동여지도 "🏅 미슐랭" — 파타야 셀렉티드 9곳 추가','칩 이름을 "미슐랭"으로 바꾸고, 미쉐린 가이드가 고른 파타야 쪽 "셀렉티드" 식당 9곳(인디안 바이 네이처·크루아 반 포타·크루아 나이 반·매 퐁 씨리·네온 보트 누들·솜땀 제파이·완쑥, 나좀티엔 앤다즈 호텔의 피시 클럽·라 쿠치나)을 넣었어요. 주소·전화·핀은 공식 페이지 기준이에요. 라 보이는 2027에서 빕구르망에서 셀렉티드로 바뀐 것도 반영했어요. 앤다즈의 두 곳은 파타야 중심에서 약 16km예요.'],
    ['🏅','파타야 빕구르망 확인 · 룽 샬 키친 핀 위치 바로잡음','미슐랭은 촌부리를 2025년판부터 다뤄서 파타야 쪽 빕구르망은 라 보이·크루아 래우 태 아롬·룽 샬 키친·플라디즈(모두 이미 앱에 있어요)와, 파타야에서 40~60km 떨어진 촌부리 시내 쪽 3곳이 전부예요. 공식 페이지 기준으로 주소·전화·선정 연도를 고치고, 룽 샬 키친 지도 핀이 5km쯤 어긋나 있던 것을 바로잡았어요. 라 보이는 2027 목록에 없어서 "2025·2026"으로 표시했어요.'],
    ['🏅','대동여지도에 미슐랭 빕구르망 2027 추가','방콕 37곳(🆕 2027 신규 9곳 포함)과 촌부리 3곳(파타야에서 40~60km)을 넣었어요. "🏅 미슐랭" 칩으로 모아 볼 수 있고, 주소·전화·좌표·요리 종류는 미슐랭 가이드 공식 페이지 기준이에요. 지도 핀도 찍혀 있어서 숙소에서 가까운 곳은 "숙소 근처"에도 나와요. 팁싸마이·고앙은 2027 방콕 빕구르망 목록에서 이름을 찾지 못해 "이전 연도"로 표시했어요. 가격·평점은 확인하지 못해 "미슐랭 가격 구분"만 적었어요.'],
    ['✨','히어로 놀이 도감 · 무지개 · 폭염 알림 · 작은 화면 버튼 자리 고침','히어로의 숨은 놀이(별똥별 소원·새 떼·풍등·뚝뚝·코끼리·해달·제목 태국어·장면·도마뱀·밥시간·가방·한국 집·무지개)를 처음 발견할 때마다 "새 발견! (N/13)"이 나와요. 비가 그친 낮엔 무지개가 떠요. 34°C 이상이면 물 자주 마시라고 알려줘요. 320px 같은 작은 화면에서 가방·🍜 버튼이 동기화·더보기 버튼에 가려 눌리지 않던 것을 고쳐, 겹치지 않는 자리로 알아서 옮겨요.'],
    ['🛠️','소식이 없는 날 · 준비 가방 움직임 고침','뉴스가 고른 기사 없이 끝난 날에는 낡은 소식을 계속 보여주지 않고 소식 카드를 숨겨요. 출발 전 히어로의 🧳 가방이 항상 통통 뛰던 것도 고쳐서, 준비를 다 체크했을 때만 움직여요.'],
    ['🧹','내부 정리 — 안 보이는 부분만','인라인 스타일 7곳을 스타일시트로 옮기고 맨 위로 버튼의 숨김 상태 크기를 정리했어요. 화면은 그대로예요.'],
    ['🚐','12/18 공항 픽업·12/23 공항 샌딩 예약번호 반영','12/18 가족1 공항 픽업(#200706954, 23:00 수완나품 미팅)과 12/23 김태기 님 공항 샌딩(#200675397, 17:00 통부라 출발)을 일정 카드와 차량표에 넣었어요.'],
    ['🚐','가족2 바우처 3건 반영 · 일정 전수 점검','가족2 12/27 공항 픽업(#200675627, 23:20 수완나품 → 티니디), 12/30 티니디→GCP 이동(#200859534, 10:30 출발), 1/2 공항 샌딩(#200789323)을 일정·차량표에 넣고 확인사항 항목을 지웠어요. 모두 이준영 님 개별 결제라 정산에서는 빠져 있어요.'],
    ['📝','할 일에 가족2 차량 바우처 3건 추가','12/27 공항 픽업, 12/30 티니디→GCP 이동, 1/2 공항 샌딩 바우처를 받으면 앱에 올릴 수 있게 "확인사항"에 체크 항목으로 넣었어요.'],
    ['🌕','히어로 연출 5가지 — 진짜 달·실제 노을·도시 실루엣·열기·기울기','밤하늘의 달이 그날의 실제 모양이에요(12/24은 보름달). 하늘은 그날의 실제 일출·일몰에 맞춰 바뀌고, 파타야|방콕을 바꾸면 히어로 뒤 실루엣(야자수·방콕 스카이라인)이 바뀌어요. 32°C 이상이면 아지랑이가 일렁이고, 폰을 기울이면 구름·해·실루엣이 시차를 두고 움직여요(할 일 탭 맨 아래에서 켜고 꺼요).'],
    ['🌇','노을 시계 · "나" 모드 · 한국 시계','여행 중에는 첫 화면 카드에 오늘 일몰 시각과 남은 시간이 떠요(인터넷 없이 계산). 숙소로 가기에서 "나는 누구예요?"를 고르면 내 숙소로 바로 가고, 골프 탭에서 내 라운드에 ⭐가 붙고, 인사말에 이름을 불러줘요. 카운트다운 아래에는 서울 시각이 보여요. 맛집 대동여지도 카드를 누르면 카드가 그대로 커지며 지도가 열려요.'],
    ['🏠','여행 중 카드 3가지 + 인터넷 끊김 알림','여행 기간에는 첫 화면 카드에 "🏠 숙소로 가기"(숙소를 고르면 영어 주소가 크게 떠요), "🖼️ 오늘의 한 장"(오늘 일정·날씨·환율을 한 장 이미지로 만들어 단톡방에 공유), 날씨 맞춤 카드(비 오는 날엔 실내 맛집)가 끼어요. 인터넷이 끊기면 화면 맨 위에 띠로 알려 줘요.'],
    ['🚕','기사님께 보여주기 + 홈 화면 바로가기','맛집·골프장·관광지 카드의 "🚕 기사님께 보여주기"를 누르면 영어 이름과 주소가 크게 뜨고, "여기로 가 주세요"·"미터기를 켜 주세요" 태국어가 함께 나와요. 열려 있는 동안 화면이 꺼지지 않아요. 안드로이드는 홈 화면 앱 아이콘을 길게 누르면 오늘 일정·맛집 지도·라운드 기록장으로 바로 들어가요.'],
    ['🗑️','놀이터 정리 — 쓰임이 적은 놀이 10가지를 뺐어요','여권 도장첩·태국 빙고·여행 퀴즈·운명의 룰렛·여행 칭호·오늘의 골프 운세·태국 먹킷리스트·바트 감각 테스트·티오프 스트레칭·맛집 월드컵을 정리했어요. 놀이터에는 태국 이야기·맛집 카드, 역사·공부, 나침반, 태국어, 라운드 기록장, 힐링 사운드가 남아 있어요.'],
    ['🧹','첫 화면을 단순하게 · 오늘의 카드 덱','첫 화면에 길게 늘어서 있던 작은 카드들(다음 일정·출발 준비·오늘의 소식·여행 예고편·오늘의 한 문제 등)을 "오늘의 카드" 한 줄로 모았어요. 옆으로 밀면 다음 카드가 나오고, 아래 점으로 위치를 알 수 있어요. 가족·골프·숙소 숫자 3칸과 "오늘의 태국" 카드, 골프 탭의 숫자 3칸은 뺐어요. 맨 위에는 시간대와 날짜에 따라 바뀌는 인사말이 나와요. '],
    ['📰','오늘의 태국 소식 — 매일 아침 5개','방콕·파타야 중심으로 속보·날씨·여행경보·환율·경제·골프·교통 소식 5개(범죄 기사는 뺐어요)를 매일 아침 자동으로 골라 와요. 첫 화면의 "오늘의 소식" 카드에서 볼 수 있고, 하루 첫 실행 때는 공지 창으로도 떠요. 제목을 누르면 원문 기사가 열려요. 자동으로 고른 소식이라 중요도가 다를 수 있으니 안전 소식은 외교부 해외안전여행 앱도 함께 확인하세요.'],
    ['🐦','첫 화면 버디 카드·버디 소식 공지','라운드 기록장에서 버디를 누르면 첫 화면 맨 위에 "우리 버디 N개" 카드가 생겨요. 카드를 누르면 누가, 언제(현지 시각), 어느 코스에서 그 라운드 몇 번째 버디였는지(홀을 골랐다면 몇 번 홀인지)가 쌓여서 보여요. 새 버디는 첫 화면을 열 때 "버디 소식" 공지로 최대 3번 알려줘요. 기록은 입력한 폰에만 저장되니 다른 가족에게는 "이미지로 저장·공유"나 "텍스트로 복사"로 전해 주세요.'],
    ['🐦','버디를 크게 — 라운드 카드·리더보드·골프 카드','라운드 기록장에서 "🐦 버디!" 큰 버튼을 누르면 카드가 금빛으로 바뀌고 새가 날아가요. 버디 수가 큰 숫자로 보이고, 몇 번 홀이었는지도 남길 수 있어요. 리더보드에는 "버디왕"이 크게 나오고, 골프 탭의 그 라운드 카드에도 "버디 N개" 띠가 떠요. 이미지로 저장하는 라운드 카드와 단톡 복사 글에도 버디가 가장 크게 들어가요.'],
    ['🎬','여행 예고편 — 사진으로 18일 미리 보기','첫 화면의 "여행 예고편"을 누르면 12/16부터 1/2까지 하루씩 사진과 함께 장면이 넘어가요(7~8초마다 자동, 누르고 있으면 멈추고 밀어서 넘길 수도 있어요). 사진은 인터넷의 Wikimedia Commons에서 불러오고, 실제 그 장소가 아닌 분위기 사진에는 설명에 "(분위기 사진)"이라고 적었어요. 사진을 못 불러오면 이모지 화면으로 바뀌어요. 기대되는 날에는 ♥를 눌러 두세요.'],
    ['🃏','연표 카드로 보기 · 연도 롤러 · 정답 진동','역사 연표를 "카드로" 보면 한 장씩 좌우로 넘기고, 카드를 누르면 뒤집혀서 같은 때 우리나라가 나와요. "목록으로" 볼 때는 위에 연도가 따라다니며 스크롤하는 대로 숫자가 넘어가요. 퀴즈는 정답·연속 정답·오답의 진동이 서로 달라요(안드로이드 폰).'],
    ['🇰🇷','같은 때 우리나라 맞히기','역사 퀴즈 탭에 새 놀이가 생겼어요. 태국에서 일어난 일을 보여 주면, 같은 때 우리나라에서는 무슨 일이 있었는지 4개 중에서 골라요. 22가지 짝이 있고, 풀고 나면 연표에 적힌 설명이 나와요. 6문제 퀴즈에도 한 문제씩 섞여 나와요.'],
    ['🌸','퀴즈 꽃잎 연출 · 여행지 읽었어요 표시','6문제를 모두 맞히거나 오늘의 한 문제를 맞히면 꽃잎이 흩날려요. 여행지 이야기에는 "읽었어요" 표시와 읽은 개수가 생기고, 가기 전날 카드에 "다 읽었어요 ✓"가 떠요.'],
    ['🎯','오늘의 한 문제 · 갈 곳 미리 읽기 · 연표↔여행지 연결','첫 화면에 "오늘의 한 문제" 카드가 생겼어요. 하루 한 문제를 풀면 연속 일수가 쌓여요. 일정에 왕궁·왓 포·왓 아룬 같은 곳이 있는 날은 하루 전부터 "갈 곳 미리 읽기" 카드가 떠요. 일정 상세의 "미리 읽기" 버튼과 카드를 누르면 역사·공부의 해당 여행지로 바로 가고, 여행지와 연표 항목은 서로 오갈 수 있어요.'],
    ['🎮','역사 퀴즈가 생겼어요','"태국 역사·공부"에 퀴즈 탭이 생겼어요. 연표와 여행지 이야기에서 6문제를 내고, 풀 때마다 왜 그런지 바로 알려 줘요. 먼저 일어난 일 맞히기도 있어요. 최고 기록은 이 기기에 저장돼요.'],
    ['⚡','첫 화면이 훨씬 빨리 보여요','앱을 열면 화면의 뼈대와 글씨가 먼저 뜨고, 나머지 모양은 뒤따라 받아요. 느린 인터넷에서 첫 화면이 뜨는 시간을 시험해 보니 0.9초에서 0.4초로 줄었어요. 읽어보는 카드도 필요할 때 불러와서 처음 받는 양이 더 줄었어요. 기능은 그대로예요.'],
    ['📶','인터넷이 약해도 열려요','한 번 열어 본 뒤에는 인터넷이 없어도 앱이 열리도록 핵심 화면을 기기에 저장해 둬요. 놀이터 기능은 따로 나눠 두고 필요할 때 불러와서 처음 열 때도 더 빨라요. 역사 시트의 탭은 키보드 화살표로도 옮길 수 있어요.'],
    ['📜','새 읽을거리 — 태국 역사·공부','놀이터의 "태국 역사·공부"에서 중학생도 이해할 수 있게 쉬운 말로 풀어 쓴 태국 이야기를 읽어 보세요. 드바라바티·수코타이에서 지금의 왕까지 역사 연표 25개마다 "같은 때 우리나라"(삼국·고려·조선·대한제국·일제강점기·대한민국) 이야기를 나란히 붙였어요. 한국민족문화대백과사전·우리역사넷·위키백과·브리태니커로 사실을 맞춰 봤어요. 왕궁·왓 포·왓 아룬·아유타야 같은 이번 여행지의 배경 6개, 불기 달력·시차·국기·왕실과 스님 예절 같은 알아두기 8개도 있어요. 이번 일정과 이어지는 곳에는 \"🧳 이번 여행\" 표시가 붙어요.'],
    ['🚀','처음 열 때 더 가볍게','맛집 대동여지도와 태국어 듣기처럼 큰 기능은 따로 나눠 두고, 화면이 한가할 때나 눌렀을 때 불러와요. 첫 화면이 더 빨리 뜨고, 한 번 받으면 이후엔 바로 열려요. 기능은 그대로예요.'],
    ['⚡','더 빠르게 열려요','화면 구성(index.html)·디자인(style.css)·동작(app.js)을 세 파일로 나눠 처음 열 때 화면 뼈대가 먼저 보이고, 다시 열 때는 바뀐 파일만 새로 받아요. 할일 탭 "미완료만 보기" 스위치는 누르기 쉽게 키웠어요. 기능은 그대로예요.'],
    ['🧼','화면 바탕 정리','배경색을 옥빛이 도는 밝은 색으로 바꾸고, 글꼴과 색·모서리 값을 한곳에 모아 화면이 더 일관되게 보여요. 스타일은 별도 파일(style.css)로 분리해 첫 로딩 구조를 가볍게 했어요. 기능은 그대로예요.'],
    ['🧹','디자인 점검 정리','첫 화면 위쪽의 계속 깜빡이던 점을 멈추고, 시즌 장식(크리스마스·새해 반짝이, 풍등)은 일정 횟수만 움직이고 쉬도록 바꿨어요. 장식 빛번짐을 그림자로 정리하고, 본문의 긴 줄표(—)를 읽기 쉬운 문장부호로 바꿨어요. 키보드 사용자를 위한 "본문으로 건너뛰기"도 생겼어요'],
    ['🎁','매일 바뀌는 "오늘의 추천"','홈 화면 놀이터 카드에 "오늘의 이야기" 제목이 나오고, 눌러서 "이야기·맛집 카드"를 열면 맨 앞 "오늘의 추천"에 이야기 1장·방콕 맛집·방콕 볼거리·파타야 맛집이 하루 한 번(한국 시간 자정 기준) 새로 뽑혀 나와요. 매일 열어볼 이유가 생기도록 날짜마다 다른 조합이에요'],
    ['✈️','일정 탭 "여정 스트립" + 제목 인사 놀이','일정 탭 맨 위에 파타야(12/16~26)와 방콕(12/26~1/2) 구간이 한눈에 보이는 여정 띠가 생겼어요. 비행기 ✈️가 오늘 위치를 따라 움직이고, 출발 전에는 "출발까지 D-N", 여행 중에는 "여행 N일차 · 방콕"처럼 알려줘요. 그리고 첫 화면 제목 "태국 겨울 여행"을 누르면 태국어 인사(사와디 캅·컵쿤 캅·아러이 마크·싸눅 마크·마이 뺀 라이)가 뜨고 코끼리·망고가 둥실 떠올라요'],
    ['🔠','글자를 더 크게, 홈 안내 문구 정리, 대동여지도 칩 정리','화면 전체의 작은 글씨(11~13px)를 13~14px 이상으로 키웠어요. 날씨·환율을 못 불러왔을 때는 "날씨 정보 없음 · 눌러서 재시도"처럼 짧고 읽기 쉬운 문구로 바꿨어요. 예산·경비 탭의 정산완료/대기 버튼은 누르기 쉽게 키웠고, 대동여지도의 칩은 자주 쓰는 것(전체·집 근처·가성비·미쉐린·볼거리)만 먼저 보이고 음식 종류별 칩은 "종류별"을 누르면 펼쳐져요'],
    ['📖','읽어보는 카드 — 이야기 50장 + 대동여지도 슬라이드쇼 + 한 줄 소개 모음','놀이터의 "이야기·맛집 카드"에서 큰 글씨로 한 장씩 넘겨 보세요. "태국 이야기" 50장(사원·음식·예절·일상·골프·날씨), "방콕 맛집"·"방콕 볼거리"·"파타야 맛집" 슬라이드쇼가 있어요. 맛집·볼거리 카드에는 좋은 점, 가격, 이번 여행 팁이 들어 있고 "지도에서 보기"로 바로 이동해요. "📃 한 줄 모음"을 누르면 한 줄 소개만 쭉 읽을 수 있고, 누르면 그 카드로 열려요. 밀어서 넘기거나 "자동 넘김"(9초)을 켜 두셔도 돼요. 놀이터는 "여권 도장첩"과 "태국 빙고"를 "더 보기"로 접었어요(기록은 그대로)'],
    ['🧳','대동여지도 "내 코스" — 담아서 가까운 순으로, 구글지도 길찾기까지','식당·볼거리 카드의 "🧳 코스에 담기"(지도에서는 선택 카드의 🧳)를 누르면 코스에 담겨요. 칩 줄의 "🧳 내 코스"에서 담은 곳을 순서대로 보고, "가까운 순"으로 정리하고, "구글지도"로 열면 경유지가 있는 길찾기가 한 번에 열려요(최대 10곳). 메신저로 보낼 수 있게 "📋 복사"도 있어요. 방콕에는 일정표 기준 추천 코스 4개(12/28 사원, 카오산 걷기, 12/30 GCP 쇼핑·저녁, 12/29 야경·야시장)가 들어 있어요. 거리는 직선 기준 대략값이고 코스는 이 기기에만 저장돼요'],
    ['🦀','방콕 지도에 쏨분 시푸드·램차런 시푸드 추가','쏨분 시푸드는 12/26 저녁 일정의 반탓통 본점과 수라웡 지점을 새로 넣었고(센트럴월드 지점은 12/30용으로 기존), 램차런 시푸드는 센트럴월드·시암 파라곤·아이콘시암 3곳을 넣었어요. "📌 꼭 가볼 곳" 표시가 붙어 있어요. 램차런은 지점마다 평가가 달라서(센트럴월드 4.2, 시암 파라곤 3.5, 아이콘시암은 후기 6건뿐) 센트럴월드를 먼저 권하고, 생선이 100g 단위 가격이라 주문 전에 총액을 확인하라고 적었어요. 쏨분 수라웡의 미쉐린 표기는 자료 1곳 기준이에요. 방콕 맛집은 31곳이에요'],
    ['🎡','방콕 대동여지도에 볼거리 19곳 + "가봤어요" 표시','방콕 지도 칩 줄 맨 끝의 "🎡 볼거리"를 누르면 왕궁·왓 포·왓 아룬·카오산·아이콘시암·짜뚜짝·마하나콘 스카이워크·에라완 사당·룸피니 공원·꽃시장 등 19곳이 지도에 핀으로 떠요. 입장료·시간은 일정표와 2026년 검색 자료로 적었고 못 찾은 곳은 "미확인"이에요(마하나콘은 자료마다 가격이 달라요). 숙소 핀을 누르면 가까운 볼거리가 거리순으로 나와요. 식당·볼거리 카드의 ☐를 눌러 "가봤어요"를 표시하면 핀에 ✓가 붙고, 도시 버튼에 가본 곳 수가 보여요(이 기기에만 저장돼요)'],
    ['📸','인스타 방콕 지도 추천 8곳 추가 — 방콕 26곳','박군투어 방콕 여행지도 두 장에 나온 식당 중 아직 없던 8곳(디 아일랜드, 브레드 스트리트 키친, 페퍼리 타이 시푸드, 카츠야, 팟 치킨 x 슬림 피그, 지지 이터리, 비수 방콕, 짐스 테라스)을 방콕 지도에 넣고 "📸 인스타 지도 추천" 표시를 붙였어요. 게시물의 "4.9" 평점은 근거를 찾지 못한 곳이 많아 실제로 확인한 평점(Tripadvisor 등)을 적었고, 못 찾은 곳은 "—"·"미확인"으로 표시했어요. 비수 방콕은 게시물의 "벤자키티 공원 근처"와 달리 랑수언 쪽이고, 짐스 테라스는 루프탑이 아니에요. 제이파이는 이미 지도에 있어요'],
    ['🍽️','방콕 맛집지도 — 티니디·GCP 근처 6곳 보강','티니디(카오산) 근처에 토사칸 타이 커리 하우스(람부뜨리), 카림 로티 마타바(프라아팃), 팟타이 파이타루(딘쏘, 미쉐린 Bib)를, GCP(랏차담리) 근처에 에라완 티룸(그랜드 하얏트), 방콕 78(랑수언), 사네 잔(미쉐린 1스타)을 더했어요. 이제 방콕은 18곳이에요. 새로 "高 고급·코스" 칩이 생겼고, 확인 못 한 구글 평점·세금은 계속 "미확인"으로 표시해요. 에라완 티룸·사네 잔은 가격에 "++"(봉사료·부가세 별도)가 붙어요'],
    ['🏙️','방콕 맛집 대동여지도 — 엄선 12곳 + 가족 숙소 핀','맛집 대동여지도 맨 위 "파타야 / 방콕" 버튼으로 방콕 지도를 열어요(12/26부터는 방콕이 먼저 열려요). 미쉐린 등재 노포, 푸팟퐁커리 쏨분시푸드(센트럴월드), 왓 아룬 뷰 레스토랑, 오크우드·GCP 근처 가성비 식당 등 까다롭게 고른 12곳이에요. 🏠 티니디 트렌디 카오산·오크우드 스위트·그랜드 센터 포인트 랏차담리 3곳이 핀으로 찍혀 있고, 핀을 누르면 누가 언제 묵는지와 가까운 맛집이 떠요. 구글 평점·가격·세금 표기는 확인한 것만 적었고 못 찾은 것은 "미확인"으로 표시했어요. 핀 위치는 대략값이라 길찾기는 구글지도 버튼을 써주세요'],
    ['♿','접근성·터치 점검 반영','정산 막대의 펼침 버튼과 "정산완료" 버튼을 따로 눌러도 되게 분리하고(키보드·음성 안내 지원), 숙소·멤버 목록과 가로 스크롤 표를 키보드로 쓸 수 있게 했어요. 완료한 할일 글씨 대비를 높이고, 작은 버튼은 누르기 쉽게 키웠으며, 11px 이하 글씨는 12px로 올렸어요. "동작 줄이기" 설정에서는 장식 움직임만 멈추고 눌림·색 변화 피드백은 짧게 남겨요'],
    ['🗣️','태국어 표기 전수 점검 — 5곳 바로잡음','태국어 듣기·오늘의 한마디·식당 태국어를 태국어 글자와 하나씩 대조했어요. "뻰 라이"는 글자(ไม่เป็นไร)에 맞게 "마이 뻰 라이 = 괜찮아요"로, "타올라이"는 "타오라이", "니 타올라이"는 "안니 타오라이", "넝·썽·쌈"은 "능·썽·쌈"으로 고쳤어요. "마이 아오 컵쿤"의 뜻은 "안 살게요, 괜찮아요"에서 "필요 없어요, 감사합니다"로 바꿔 "괜찮아요(마이 뻰 라이)"와 헷갈리지 않게 했어요'],
    ['💰','정산 탭 → 예산·경비 탭으로 개편','탭 이름을 "예산·경비"로 바꾸고, 맨 위의 "윤우열이 받아야 할 금액"은 없앴어요. 대신 여행 전체 비용, 정산 완료 금액과 남은 금액, 숙박·골프·차량 항목별 비용이 한눈에 보여요.'],
    ['✅','정산 입금 확인 — 김태기·윤성욱·이준영 님 완료','김태기 님 1,309,101원, 윤성욱 님 1,921,615원, 이준영 님 556,272원이 윤우열 님께 입금된 것으로 정산완료 처리했어요. 이제 남은 입금은 정유현 님과 장모님이에요'],
    ['📱','첫 화면 날씨·환율을 한 줄로 압축','폰 첫 화면에서 날씨와 환율이 차지하던 자리를 줄여 맛집 대동여지도 카드가 더 위에 보여요. 날씨·환율 모두 "이름 · 값 · N분 전 · ↗"를 한 줄에 보여주고, 출처 줄은 데이터가 오래됐거나 오류일 때만 나타나요'],
    ['🗺️','첫 화면 맨 위로 올라온 맛집지도','첫 화면의 "예약 준비" 진행률 막대를 없애고, 그 자리에 맛집 대동여지도 카드를 크게 올렸어요. 폰에서 열자마자 보이고 한 번 누르면 지도가 열려요'],
    ['🏠','맛집지도에 집 핀과 집 근처 맛집 추가','지도에 🏠 빌라 통부라와 🏠 홀리데이인 파타야 핀이 생겼어요. 위쪽 "🏠 빌라"·"🏠 호텔" 버튼으로 바로 이동하고, 집 핀을 누르면 가까운 맛집이 거리와 함께 나와요. 맛집 카드에도 두 집에서의 직선 거리가 표시돼요. 집에서 1.5km 안은 "🏠 집 근처" 칩으로 모아 볼 수 있어요. 빌라와 같은 골목의 제이 툼 키친, 팁프라싯 파타야 시푸드, 홀리데이인 근처 피파·말리브루·온 더 로드, 림파 라팡·반 암퍼를 새로 넣었고, 핀을 못 찍던 수원왕갈비·한우리·산디 호미 타이는 뺐어요. 림파 라팡·반 암퍼는 빌라에서 직선 약 11km라 일정 메모의 이동 시간과 다를 수 있어요'],
    ['🗺️','맛집지도를 지도 위에서 한눈에 보기','대동여지도 맨 위 "🗺️ 지도로 한눈에"에서 맛집 27곳을 실제 지도에 핀으로 볼 수 있어요. 핀을 누르면 이름·평점·가격·세금 표기가 뜨고, 바로 구글지도 열기·길찾기·영문 주소 복사·메뉴/후기로 이어져요. 종류 칩으로 가성비·미쉐린만 걸러 볼 수 있고, 📍 내 위치를 누르면 식당까지 거리를 보여줘요. 핀 위치는 대략값(±수백 m)이라 정확한 위치는 구글지도 열기를 쓰세요. 수원왕갈비·한우리·산디 호미 타이는 좌표를 못 찾아 핀 없이 카드로만 열려요'],
    ['🍜','맛집지도 12곳 → 30곳','가성비 식당(피어21 푸드코트, 야시장, 한우리, 타르카 하우스 등), 평점 높은 곳(마하 타이, 더 뷰, 프레고, 마하라니 등), 미쉐린 빕구르망 4곳(라 보이, 룽 샬, 크루아 래우 태 아롬, 플라디즈), 한식 2곳을 더했어요. 위 칩에서 💸 가성비 / 🏅 미쉐린 / 韓 한식으로 걸러 볼 수 있고, 모든 식당에 부가세·봉사료 표기가 있어요. 평점·가격은 검색으로 확인한 대략값이라 출처가 없는 항목은 "—"로 표시했어요'],
    ['🧾','맛집지도에 부가세·봉사료 표기','식당마다 부가세(7%)·봉사료가 별도인지 목록과 상세에 표시했어요. 확인된 곳(스카이바·메이즈 10%+7%, 테리킴 5%, 문웨일·나라 10% 등)과 확인 못 한 곳을 구분했고, 미확인은 방문 시 직접 물어보시라고 적었어요. 별도면 표시가 × 약 1.177이에요'],
    ['🗺️','파타야 맛집 대동여지도 — 검증된 12곳','첫 화면 "놀이터" 바로 아래 "맛집지도" 카드에서 열어요. 인스타그램 맛집 30선(AI 콘텐츠) 중 후기 사이트 여러 곳에서 평가가 일관된 12곳만 골라, 肉(스테이크)·海(뷔페)·天(루프탑)·洋(파인다이닝)·亞(아시아)로 나눴어요. 식당마다 실제 구글 지도, 대표 메뉴, 1인 가격, 후기 요약(좋은 점·아쉬운 점), 이 여행에서의 활용 팁, 영문 주소 복사(Grab·Bolt용)가 들어 있어요. 별점·가격은 2026-10 검색으로 확인한 대략값이니 방문 전 지도에서 영업시간을 확인하세요'],
    ['📝','라운드 기록장 — 스코어·버디·홀인원 기록','골프 탭의 "라운드 기록장" 버튼(또는 여권 도장첩)에서 열어요. 라운드마다 참가자별 총 타수와 버디·이글 횟수, 홀인원을 기록하면 버디를 누를 때마다 응원 토스트가 뜨고, 이글·홀인원은 폭죽이 터져요. "리더보드" 탭에서는 최저타·평균·버디왕·이글·홀인원이 자동으로 정리되고, 단톡에 올릴 텍스트로 복사할 수 있어요. 기록은 각자 폰(브라우저)에만 저장돼요'],
    ['🚐','1/2 가족2 공항 샌딩 확정 · 일정 점검','1/2(토) 가족2(이준영·박지해·이동현 3인)는 08:30 그랜드 센터 포인트 랏차담리 1층 로비에서 출발해 수완나품 공항(KE662 12:25)으로 가요. 예약번호 #200789323은 이준영 님이 직접 예약·결제해서 정산에는 포함하지 않고 일정·숙소·차량표에만 표시했어요. 일정을 점검하다가 12/21 비골퍼 인원이 "3인"으로 남아 있어 2인(정유현·장모님)으로 고쳤어요'],
    ['✅','정유경 님 정산 완료','정유경 님의 정산이 완료돼 정산탭에 "정산완료"로 표시돼요. 남은 정산은 5명(정유현·윤성욱·김태기·장모님·이준영)이에요'],
    ['👥','가족2 차량 3건은 이준영 님 개별 진행','가족2의 12/27 공항 픽업, 12/30 티니디→GCP 이동, 1/2 공항 샌딩은 이준영 님이 따로 진행해요. 앱에서는 "개별 이용"으로만 표시하고 예약 준비율·할일(예약·견적)·정산에서는 뺐어요. 예약 준비율은 숙소·골프·차량 28건 모두 확정으로 100%가 돼요'],
    ['🚐','12/16·12/23 공항 차량비 반영 — 김태기 님은 사전 송금','12/16 수완나품→파타야 차량(116,532원)은 윤우열·김태기 2인이 이용해 인당 58,266원씩, 12/23 통부라→공항 차량(80,676원)은 김태기 님 단독 이용이에요. 김태기 님이 이 두 건(합계 138,942원)을 미리 송금해주셔서 정산(받을 금액)에서는 제외했고, 정산탭 김태기 카드에 "사전 송금"으로만 표시돼요. 윤우열 님 본인 부담분은 58,266원 늘어요. 김태기 님 정산 금액은 변동 없어요'],
    ['💼','정산탭에 윤우열 본인 부담분도 표시','정산탭 "사람별 정산액" 맨 아래에 윤우열 님의 본인 부담분(골프·숙박·차량을 다른 분들과 같은 1/N 기준으로 계산)을 "선지불 완료"로 추가했어요. 이미 직접 지불한 금액이라 받을 금액(정산 합계)에는 포함되지 않고, 상단 요약에는 "본인 부담"과 "전체 비용"이 함께 표시돼요'],
    ['🍺','태국 맥주 이야기 + 태국 숫자 공부','"태국어·맥주" 화면에 두 가지가 새로 생겼어요. 🔢 숫자 탭 — 0~10, 11·20·21 같은 특별한 읽기, 100·1,000·10,000 단위와 택시·시장 가격 읽는 법을 소리로 듣고 "요금 맞히기" 퀴즈로 연습해요. 🍺 맥주 탭 — 싱하·레오·창 한눈에 보기, 1933년 보론락 양조장부터 이어진 태국 맥주 역사, 얼음 넣어 마시는 문화, 골프 여행 맥주 팁(가격대·판매 시간·라운드 후 수분 보충)과 주문 한마디, 맥주 상식 퀴즈까지. 여권 도장첩의 "태국어·맥주" 버튼에서 열려요'],
    ['🗣️','태국어 한마디 듣기 — 현지 발음을 들어보세요','"안녕하세요", "얼마예요?", "화장실 어디예요?" 같은 여행 필수 14문장을 폰이 태국어로 읽어줘요. 문장마다 🔊 버튼을 누르면 태국어 발음이 나오고(남성 "캅"·여성 "카" 구분), 퀴즈 탭에서는 소리만 듣고 뜻을 맞히는 5문제를 풀 수 있어요. 소리는 폰에 내장된 음성(인터넷 전송 없음)을 쓰고, 태국어 음성이 없는 폰에서는 태국어 글자만 보여줘요'],
    ['🚐','12/21·22·23 윤성욱 별도 이동 — 밴 비용 다시 나눔','12/21·22·23 파타야 골프 밴(건당 89,544원)에 윤성욱 님은 타지 않고 따로 이동해요. 밴 총액은 그대로 두고 탑승하는 분들이 나눠 내도록 다시 계산했어요 — 12/21(3인) 인당 29,848원, 12/22·12/23(4인) 인당 22,386원. 개인별 최신 금액은 정산탭에서 확인해주세요. 정산탭의 정산완료 표시는 금액이 바뀐 분들은 새로 확인해주세요'],
    ['✅','골프 부킹·왕복밴 예약 전부 완료','12/17~12/31 골프 8라운드의 부킹과 티오프 시각이 모두 확정됐고, 라운드마다 가는 왕복밴 8건도 예약·결제(윤우열 선결제)까지 끝났어요. 가족2 차량(12/27 픽업·12/30 호텔이동·1/2 공항 샌딩)은 이준영 님이 개별 진행해서 예약·정산 대상에서 제외했어요. 이용 1~2일 전 기사가 배정되어 확정서가 다시 오면 기사님 연락처를 받아두세요'],
    ['🧭','태국 나침반 — 폰을 돌려 태국을 찾아요','폰의 방향 센서와 위치로 "태국은 저쪽!"을 실제로 가리켜요. 나침반을 켜고 폰을 수평으로 들어 천천히 돌리면, 파타야(또는 방콕·집)가 있는 방향에서 진동과 함께 금색으로 바뀌고 남은 거리·비행 시간도 알려줘요. "내 위치로"를 누르면 지금 서 있는 곳 기준으로 계산하고, 위치는 기기 안에서만 쓰고 어디에도 저장·전송하지 않아요. 센서가 없는 PC에서는 북쪽이 위인 지도 기준으로 보여요. 여권 도장첩의 "태국 나침반" 버튼에서 열어보세요'],
    ['⛳','라운드 데이 라이브 카운트다운','골프가 있는 날 히어로에 실시간 카드가 떠요 — 밴 출발까지 → 티오프까지 → 라운드 중 경과 시간 → 라운드 끝 순서로 초 단위로 바뀌고, 탭하면 오늘 라운드 카드(밴 시각·픽업 순서·바우처)가 바로 열려요. 방콕 현지 시각 기준이에요'],
    ['🔒','정산완료 표시는 윤우열만','정산탭의 "정산완료" 표시와 할일탭 "정산 회수" 체크는 이제 수금 담당인 윤우열만 할 수 있어요. 다른 분들은 상태만 볼 수 있고, 정산 요청 메시지 복사는 그대로 쓸 수 있어요'],
    ['🌌','태국 하늘 라이브','히어로 배경이 방콕 현지 시각에 맞춰 새벽·낮·노을·별밤로 바뀌고, 해와 달이 하늘을 가로질러 움직여요 (12월 일출·일몰 기준 근사값)'],
  ];
  const sheet=scrim.querySelector('.wn-sheet'), closeBtn=$('wnClose'), listEl=$('wnList');
  $('wnVer').textContent=APP_VER;
  $('wnList').innerHTML=WHATS_NEW.map(([ic,t,d],i)=>
    `<li><span class="wn-rank">${i+1}</span><span class="wn-ic" aria-hidden="true">${ic}</span>`+
    `<span class="wn-tx"><b>${t}</b><span>${d}</span></span></li>`).join('');
  const prevFocus=document.activeElement;
  let done=false;
  function markShown(){
    const next=getShownCount()+1;
    window.__wnShownVer=APP_VER; window.__wnShownCount=next;   // 스토리지 차단 시 세션 폴백
    try{ localStorage.setItem(K, APP_VER+':'+next); }catch(e){}
  }
  function close(){
    if(done) return; done=true;
    scrim.classList.remove('on');
    document.documentElement.style.overflow='';
    setTimeout(()=>{ scrim.hidden=true; }, 340);
    try{ prevFocus && prevFocus.focus && prevFocus.focus(); }catch(e){}
    haptic('tap');
  }
  closeBtn.addEventListener('click', close);
  scrim.addEventListener('click', e=>{ if(e.target===scrim) close(); });
  onKey(e=>{ if(e.key==='Escape' && !scrim.hidden) close(); });
  const focusables=[listEl, closeBtn];   // 포커스 가능한 요소 2개(목록·버튼) 사이를 순환 — 키보드로도 목록 스크롤 가능
  sheet.addEventListener('keydown', e=>{
    if(e.key!=='Tab') return;
    e.preventDefault();
    const cur=focusables.indexOf(document.activeElement);
    const next=e.shiftKey ? (cur<=0 ? focusables.length-1 : cur-1) : (cur<0 || cur===focusables.length-1 ? 0 : cur+1);
    focusables[next].focus();
  });
  setTimeout(()=>{
    markShown();                              // 열렸으면 이번 회차로 카운트 (버전당 최대 2회)
    scrim.hidden=false; document.documentElement.style.overflow='hidden';
    void scrim.offsetHeight;                  // reflow 후 클래스 추가 (백그라운드 탭에서도 확실히)
    scrim.classList.add('on');
    try{ closeBtn.focus({preventScroll:true}); }catch(e){ closeBtn.focus(); }
  }, 650);
})();

// ── 시트 아래로 끌어 닫기: 아래서 올라오는 시트(이번 업데이트 등)의 맨 위 손잡이 부분을 아래로 끌어 놓으면 닫혀요 ──
// 끌 수 있는 곳은 시트 맨 위 52px(손잡이·제목 줄)뿐이라 목록 스크롤과 겹치지 않아요. 닫기 동작은 각 시트의 "닫기" 버튼을 그대로 눌러요.
(function(){
  const ZONE = 52, CLOSE_DY = 90, CLOSE_V = 0.6;   // 끌 수 있는 높이(px) · 닫히는 거리(px) · 빠르게 쓸어내릴 때 속도(px/ms)
  let sh = null, scrim = null, y0 = 0, t0 = 0, dy = 0, active = false;
  const isBottomSheet = s => { const sc = s.closest('.wn-scrim'); return !!sc && !sc.hidden && sc.classList.contains('on') && getComputedStyle(sc).alignItems === 'flex-end'; };
  function start(target, y){
    const s = target && target.closest && target.closest('.wn-sheet'); if(!s || !isBottomSheet(s)) return;
    if(target.closest('button,a,input,select,textarea,label')) return;
    const r = s.getBoundingClientRect(); if(y < r.top || y - r.top > ZONE) return;
    sh = s; scrim = s.closest('.wn-scrim'); y0 = y; t0 = performance.now(); dy = 0; active = true; sh.style.transition = 'none';
  }
  function move(y){
    if(!active) return;
    dy = Math.max(0, y - y0);
    sh.style.transform = 'translateY(' + dy + 'px)';
    scrim.style.background = 'rgba(12,35,29,' + (0.55 * Math.max(0, 1 - dy / 320)).toFixed(3) + ')';
  }
  function end(){
    if(!active) return; active = false;
    const v = dy / Math.max(1, performance.now() - t0), go = dy > CLOSE_DY || (dy > 30 && v > CLOSE_V);
    sh.style.transition = ''; sh.style.transform = ''; scrim.style.background = '';
    if(go){ const c = sh.querySelector('.wn-close'); if(c) c.click(); else scrim.dispatchEvent(new MouseEvent('click', {bubbles:true})); }
    sh = scrim = null; dy = 0;
  }
  document.addEventListener('touchstart', e => { if(e.touches.length === 1) start(e.target, e.touches[0].clientY); }, {passive:true});
  document.addEventListener('touchmove', e => { if(!active) return; move(e.touches[0].clientY); if(e.cancelable) e.preventDefault(); }, {passive:false});
  document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  document.addEventListener('mousedown', e => { if(e.button === 0) start(e.target, e.clientY); });
  document.addEventListener('mousemove', e => move(e.clientY));
  document.addEventListener('mouseup', end);
})();

// ── 여행 콘텐츠 풀 (카운트다운 뒷면 · 오늘의 태국 카드가 공유) ──
// 여행 팁 — "공항에서 한 번 훑는" 실전 준비물·이동 위주 (문화·예절 상세는 일정탭 OX 퀴즈로 분리)
const TIPS = [
  '뚝뚝·택시는 미터기 확인, 아니면 요금 먼저 흥정',
  '12월 파타야·방콕 낮 32°C 안팎 — 선크림·모자 필수',
  '공항 환전보다 시내 슈퍼리치(Super Rich) 환율이 좋아요',
  '유심은 AIS·True 공항 부스 or 미리 eSIM',
  '팁 문화 약함 — 호텔 벨보이 20B, 마사지 50–100B 정도',
  '콘센트는 220V, 한국 플러그 대부분 그대로 사용',
  '스콜(소나기) 대비 접이 우산 하나',
  '파타야 해산물은 무게 속임 주의 — 저울 확인',
  '카오산·야시장은 소매치기 조심, 가방 앞으로',
  '방콕 이동은 BTS·MRT + 수상보트가 러시아워엔 택시보다 빠름',
  '파타야→방콕 차로 1시간 30분~2시간, 교통 상황 편차 큼',
  '실내는 냉방 강함 — 얇은 겉옷 하나 챙기기',
  '왓 포·왕궁은 오전 일찍(더위·인파 전) 방문',
  '더위 대비 전해질 음료(100 Plus 등) 상비',
  '스완나품·돈므앙 → 시내 택시는 미터 + 톨비 + 공항수수료 50B',
  '한낮은 실내·수영장, 관광은 오전·저녁으로 쪼개기',
];
const PHRASES = [
  ['싸와디 캅 / 카','안녕하세요 (남 캅 · 여 카)'],
  ['컵쿤 캅 / 카','감사합니다'],
  ['마이 펫','안 맵게 해주세요 — 식당 필수'],
  ['라카 타오라이?','얼마예요?'],
  ['아로이 (막)','(아주) 맛있어요'],
  ['첵빈 / 겝땅','계산해주세요'],
  ['마이 아오 컵쿤','필요 없어요, 감사합니다 (정중한 거절)'],
  ['헝남 유 티 나이?','화장실 어디예요?'],
  ['코 토트','실례합니다 / 죄송합니다'],
  ['마이 뻰 라이','괜찮아요 · 천만에요 (별일 아니에요)'],
  ['안니 타오라이?','이거 얼마예요?'],
  ['롯 노이 다이 마이?','조금 깎아 주실 수 있어요?'],
  ['능 · 썽 · 쌈','1 · 2 · 3'],
  ['차이 / 마이 차이','네 / 아니요'],
];
const FOODS = [
  ['팟타이','새콤달콤 볶음 쌀국수 — 무난한 첫 도전'],
  ['똠얌꿍','새우 넣은 매콤·시큼 수프, 태국의 상징'],
  ['쏨땀','파파야 채 샐러드 — 맵기 조절 요청'],
  ['카오 팟','태국식 볶음밥, 아이도 잘 먹음'],
  ['마사만 커리','땅콩·감자 든 순한 커리, 안 매움'],
  ['카오 소이','북부식 코코넛 커리 국수 (치앙마이 명물)'],
  ['무 삥 + 카오니여우','돼지 꼬치구이 + 찰밥, 아침·간식'],
  ['뿌 팟 퐁 커리','게 넣은 노란 커리 볶음 — 쏨분시푸드 대표'],
  ['팟 까파오 무쌉 카이다오','바질 다진고기 볶음 + 계란후라이 덮밥'],
  ['카오니여우 마무앙','망고 찰밥 — 대표 디저트'],
  ['카오 만 까이','부드러운 닭고기 덮밥 (치킨라이스)'],
  ['깽 키여우 완','그린 커리 — 코코넛·바질 향, 매운 편'],
  ['얌 운센','당면 새콤 샐러드 — 해산물 넣으면 별미'],
  ['로띠 + 연유','길거리 팬케이크 디저트'],
];

// ── 라운드 데이 라이브: 골프가 있는 날(방콕 현지 날짜) 히어로에 밴 출발 → 티오프 → 라운드 중 → 종료를 실시간으로 ──
(function(){
  const card = $('roundLive'); if(!card) return;
  const pad = n => String(n).padStart(2,'0');
  const bkk = () => new Date(Date.now() + 7*36e5);   // 방콕 시각을 UTC 필드로
  const mdParts = md => { const [m,d] = md.split('/').map(Number); return {y:m<6?2027:2026, m, d}; };
  const at = (g, hhmm) => { const {y,m,d} = mdParts(g.d), [h,mi] = hhmm.split(':'); return new Date(`${y}-${pad(m)}-${pad(d)}T${pad(h)}:${mi}:00+07:00`).getTime(); };
  const b0 = bkk(), todayKey = `${b0.getUTCFullYear()}-${pad(b0.getUTCMonth()+1)}-${pad(b0.getUTCDate())}`;
  const g = GOLF.find(x => { const {y,m,d} = mdParts(x.d); return `${y}-${pad(m)}-${pad(d)}` === todayKey; });
  if(!g) return;
  const teeM = (g.tee||'').match(/(\d{1,2}):(\d{2})/); if(!teeM) return;
  const tee = at(g, `${teeM[1]}:${teeM[2]}`), van = g.van && g.van.time ? at(g, g.van.time) : null, end = tee + 5.5*36e5;
  const fmt = ms => { const s = Math.max(0, Math.floor(ms/1000)), h = Math.floor(s/3600), m = Math.floor(s%3600/60), sec = s%60; return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`; };
  let phase = null, lastTxt = '';
  function tick(){
    const t = Date.now(); let ph, e, txt;
    if(van && t < van){ ph='van'; e='🚐'; txt = `밴 출발까지 ${fmt(van - t)}${van - t < 15*6e4 ? ' · 골프백 확인!' : ''}`; }
    else if(t < tee){ ph='tee'; e='⛳'; txt = `티오프까지 ${fmt(tee - t)}${tee - t < 30*6e4 ? ' · 스트레칭!' : ''}`; }
    else if(t < end){ ph='play'; e='🏌️'; const el = Math.floor((t - tee)/6e4); txt = `라운드 중 · 경과 ${Math.floor(el/60)}시간 ${pad(el%60)}분`; }
    else { ph='done'; e='🍻'; txt = '라운드 끝! 오늘도 수고했어요'; }
    if(txt !== lastTxt){ $('rlE').textContent = e; $('rlT').textContent = txt; lastTxt = txt; }
    if(ph !== phase){
      if(phase && typeof window.__toast === 'function' && (ph==='tee'||ph==='play'||ph==='done')){
        window.__toast('⛳ ' + g.c.split(' ').slice(0,2).join(' '), ph==='tee' ? '밴 출발! 안전하게 다녀오세요' : ph==='play' ? '티오프! 즐거운 라운드 되세요' : '라운드 끝! 오늘도 수고했어요');
        haptic('ok');
      }
      phase = ph;
    }
    return ph;
  }
  $('rlTag').textContent = '⛳ 라운드';
  tick(); card.style.display = 'flex';
  let timer = null;
  const run = () => { if(timer) return; timer = setInterval(() => { if(tick()==='done'){ clearInterval(timer); timer = null; } }, 1000); };
  const stop = () => { clearInterval(timer); timer = null; };
  if(phase !== 'done') run();
  document.addEventListener('visibilitychange', () => { if(document.hidden) stop(); else { if(tick() !== 'done') run(); } });
  card.addEventListener('click', () => {
    haptic('tap'); go($('tb-golf'));
    setTimeout(() => { const c = document.querySelector(`.gcard[data-d="${g.d}"]`); if(!c) return;
      c.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
      if(!c.classList.contains('open')) c.querySelector('.gcard-head').click(); }, 420);
  });
})();

// ── 놀이터 모듈(힐링 사운드·라운드 기록장·나침반): 별도 파일(play.js)을 처음 열 때(또는 한가할 때) 불러옴 ──
(function(){
  const lf = () => { if(typeof window.__toast === 'function') window.__toast('📡','기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요', 2600); };
  const NAMES = ['__openChill','__openScore','__openCompass','__dayCard'];
  NAMES.forEach(name => {
    const stub = (...a) => {
      return window.__loadChunk('play').then(() => { if(window[name] === stub) throw new Error('chunk play'); window[name](...a); }).catch(lf);
    };
    window[name] = stub;
  });
  const sb = $('openScore'); if(sb) sb.addEventListener('click', () => { haptic('tap'); window.__openScore(); });
  // 학습·기대 모듈(역사·공부, 여행 예고편)은 learn.js에 따로 있어요
  ['__openHistory', '__openTrailer'].forEach(name => {
    const stub = (...a) => window.__loadChunk('learn').then(() => { if(window[name] === stub) throw new Error('chunk learn'); window[name](...a); }).catch(lf);
    window[name] = stub;
  });
})();


// ── 읽어보는 카드: 홈 화면 "오늘의 이야기" 제목만 app.js에 두고, 카드 본문·슬라이드쇼는 별도 파일(story.js)을 처음 열 때(또는 한가할 때) 불러옴 ──
(function(){
  // 제목 목록은 story.js의 STORY 제목과 같아야 해요 (scripts/check.py가 확인)
  const TITLES = ["방콕의 진짜 이름은 엄청 길어요", "에메랄드 불상은 옷을 갈아입어요", "왓 포의 와불은 길이 46m", "왓 아룬은 \"새벽\"이라는 뜻", "푸팟퐁 커리를 유명하게 만든 집", "망고 찰밥은 코코넛 밀크의 맛", "똠얌꿍은 허브의 맛", "팟타이는 나라가 키운 국민 음식", "인사는 두 손을 모아서", "머리는 높게, 발은 낮게", "왕실에 대한 존중", "툭툭 이름은 엔진 소리에서", "코끼리는 태국의 상징", "파타야는 어촌이었어요", "골프 천국 태국", "12월은 여행하기 좋은 계절", "새해 카운트다운은 강변과 쇼핑가에서", "편의점이 정말 많아요", "짜오프라야 강이 방콕의 길", "꽃시장은 밤에도 열려요", "마사지는 태국의 일상", "태국은 불교의 나라", "싱하 맥주의 사자", "쏨땀은 매운 파파야 샐러드", "맵기를 말로 조절하는 법", "무삥은 길거리 돼지고기 꼬치", "주황색 아이스 밀크티", "로티는 인도 이민자의 영향", "닭밥 하나로 줄 서는 집", "메뉴판의 \"++\"는 세금·봉사료", "팁은 의무가 아니에요", "방콕은 지상철·지하철이 편해요", "택시는 앱으로 부르면 편해요", "쇼핑몰은 정말 시원해요", "햇빛이 강해요", "전기와 시차 상식", "태국 달력은 불기", "하루에 두 번 국가가 나와요", "숟가락으로 먹는 태국 식사", "마이뺀라이는 \"괜찮아요\"", "고맙다는 말은 \"컵쿤\"", "주소 읽는 법: 쏘이와 타논", "마하나콘은 픽셀 건물", "짐 톰슨은 실크로 유명한 사람", "에라완 사당은 소원의 장소", "아유타야는 옛 수도", "차 거울에 걸린 꽃 화환", "벽에서 우는 도마뱀", "12월 말 쇼핑몰은 축제 분위기", "방콕 골프일은 새벽 출발", "파타야 골프장들"];
  const dayNo = () => { const k = new Date(Date.now() + 9 * 36e5); return Math.floor(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) / 864e5); };
  // 홈 화면 놀이터 카드에 "오늘의 이야기" 제목을 보여줘요(날짜가 바뀌면 다른 이야기)
  function homeLine(){ const t = TITLES[dayNo() % TITLES.length], el = document.querySelector('#playCard .pc-txt span'); if(el && t) el.textContent = '오늘의 이야기 · ' + t; }
  homeLine(); setInterval(homeLine, 36e5);
  const lf = () => { if(typeof window.__toast === 'function') window.__toast('📡','기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요', 2600); };
  const stub = (...a) => window.__loadChunk('foodmap').catch(() => {}).then(() => window.__loadChunk('story')).then(() => { if(window.__openStory === stub) throw new Error('chunk story'); window.__openStory(...a); }).catch(lf);
  window.__openStory = stub;
})();

// ── 골프 카드의 버디 띠: 라운드 기록장에 버디가 있으면 그 라운드 카드에 크게 보여줘요 ──
(function(){
  function paint(){
    let d = {}; try{ d = JSON.parse(localStorage.getItem('thai2026_scores')) || {}; }catch(e){}
    document.querySelectorAll('.gcard[data-d]').forEach(card => {
      const el = card.querySelector('.g-bird'); if(!el) return;
      const rs = d[card.dataset.d] || {}, who = Object.keys(rs).filter(n => rs[n] && rs[n].b > 0), tot = who.reduce((a, n) => a + rs[n].b, 0);
      card.classList.toggle('has-bird', tot > 0);
      if(!tot){ el.hidden = true; el.textContent = ''; return; }
      const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      el.innerHTML = `<span class="g-bird-ico" aria-hidden="true">🐦</span><b class="g-bird-n">버디 ${tot}개</b><span class="g-bird-who">${who.map(n => `${esc(n)} ${rs[n].b}`).join(' · ')}</span>`;
      el.hidden = false;
    });
  }
  // 첫 화면 버디 카드: 우리 버디 합계 + 누가·언제·몇 번째 (이 기기에 기록된 것)
  const esc2 = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fmtT = ms => { const ps = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Bangkok', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date(ms)), g = k => (ps.find(p => p.type === k) || {}).value || ''; return `${g('month')}/${g('day')} ${g('dayPeriod')} ${g('hour')}:${g('minute')}`; };
  const logHtml = list => list.map(e => `<li><span class="bl-ico" aria-hidden="true">🐦</span><div><b>${esc2(e.n)}</b> · ${esc2(e.c || e.d)}<br><span>${fmtT(e.t)} · 그 라운드 ${e.k}번째 버디${e.h ? ` · ${e.h}번 홀` : ''}</span></div></li>`).join('');
  let birdTotal = 0, birdLast = null, birdAll = [];
  function paintBird(){
    const card = $('birdCard'); if(!card) return;
    let d = {}, log = []; try{ d = JSON.parse(localStorage.getItem('thai2026_scores')) || {}; }catch(e){} try{ log = JSON.parse(localStorage.getItem('thai2026_birdlog')) || []; }catch(e){}
    if(!Array.isArray(log)) log = [];
    const per = {}; let total = 0;
    Object.values(d).forEach(rs => Object.entries(rs || {}).forEach(([n, r]) => { if(r && r.b > 0){ per[n] = (per[n] || 0) + r.b; total += r.b; } }));
    birdTotal = total; birdLast = log[log.length - 1] || null; birdAll = log;
    if(!total){ card.hidden = true; return; }
    $('birdTotal').textContent = `우리 버디 ${total}개`;
    $('birdWho').textContent = Object.entries(per).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(' · ');
    $('birdLog').innerHTML = logHtml([...log].reverse()) +
      (log.length < total ? `<li class="bl-note">시각 기록이 없는 버디 ${total - log.length}개도 합계에 들어 있어요</li>` : '');
    card.hidden = false;
  }
  const bh = $('birdHead');
  if(bh) bh.addEventListener('click', () => { const open = bh.getAttribute('aria-expanded') !== 'true'; bh.setAttribute('aria-expanded', String(open)); $('birdLog').hidden = !open; $('birdGo').textContent = open ? '접기 ▴' : '누가·언제 ▾'; haptic('tap'); });
  // 새 버디가 있으면 첫 화면을 열 때 "버디 소식" 공지를 최대 3번까지 띄워요
  const bn = $('birdNotice');
  let bnPrev = null;
  function openNotice(){
    if(!bn || !birdAll.length) return;
    $('bnTotal').textContent = `우리 버디 ${birdTotal}개`;
    $('bnList').innerHTML = logHtml([...birdAll].reverse().slice(0, 5));
    bnPrev = document.activeElement; bn.hidden = false; document.documentElement.style.overflow = 'hidden';
    void bn.offsetHeight; bn.classList.add('on'); try{ $('bnOk').focus({ preventScroll: true }); }catch(e){}
    if(typeof window.__celebrate === 'function') window.__celebrate({ n: 22, spread: 100, petals: true, at: $('bnTotal'), dy: 0, haptic: 'ok' });
  }
  function closeNotice(){
    if(!bn || bn.hidden) return;
    bn.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(() => { bn.hidden = true; }, 340);
    try{ bnPrev && bnPrev.focus && bnPrev.focus(); }catch(e){}
  }
  if(bn){
    $('bnOk').addEventListener('click', () => { haptic('tap'); closeNotice(); });
    $('bnAll').addEventListener('click', () => { haptic('tap'); closeNotice(); const h = $('birdHead'); if(h && h.getAttribute('aria-expanded') !== 'true') h.click(); const c = $('birdCard'); if(c) c.scrollIntoView({ block: 'start' }); });
    bn.addEventListener('click', e => { if(e.target === bn) closeNotice(); });
    onKey(e => {
      if(bn.hidden) return;
      if(e.key === 'Escape') closeNotice();
      else if(e.key === 'Tab'){ const f = [...bn.querySelectorAll('button, [tabindex="0"]')], n = f.length, cur = f.indexOf(document.activeElement); if(cur === -1 || (!e.shiftKey && cur === n - 1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); } }
    });
  }
  function noticeBird(){
    const e = birdLast, card = $('birdCard'); if(!e || !card || card.hidden) return;
    let s = null; try{ s = JSON.parse(localStorage.getItem('thai2026_birdseen')); }catch(err){}
    if(!s || s.id !== e.id) s = { id: e.id, c: 0 };
    if(s.c >= 3) return;
    s.c++; try{ localStorage.setItem('thai2026_birdseen', JSON.stringify(s)); }catch(err){}
    card.classList.add('fresh');
    // "이번 업데이트" 안내가 열려 있으면 닫힌 뒤에 띄워요
    let tries = 0; const tick = () => { const wn = $('wnScrim'); if(wn && !wn.hidden && wn.classList.contains('on') && tries++ < 30) return setTimeout(tick, 800); openNotice(); };
    setTimeout(tick, 1400);
  }
  window.__birdieRefresh = () => { paint(); paintBird(); }; paint(); paintBird(); noticeBird();
})();

// ── 오늘의 태국 소식: 매일 GitHub가 골라 둔 5개(방콕·파타야 중심, 날씨·환율·골프·속보)를 읽어요 ──
(function(){
  const URL_NEWS = 'https://raw.githubusercontent.com/ywy9102-bot/2026-thailand/news-data/news.json';
  const LSN = 'thai2026_news', LSS = 'thai2026_newsseen';
  const CATS = { breaking: ['🚨', '속보'], weather: ['🌦️', '날씨'], safety: ['🛡️', '안전'], econ: ['💼', '경제'], fx: ['💱', '환율'], golf: ['⛳', '골프'], travel: ['✈️', '교통'], news: ['📰', '소식'] };
  const card = $('newsCard'), sc = $('newsScrim'); if(!card || !sc) return;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let data = null, prev = null;
  const ago = ts => { const m = Math.round((Date.now() - Date.parse(ts)) / 6e4); if(m < 60) return `${Math.max(m, 1)}분 전`; const h = Math.round(m / 60); return h < 48 ? `${h}시간 전` : `${Math.round(h / 24)}일 전`; };
  const kdate = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  const fresh = () => data && Date.now() - Date.parse(data.updated) < 36 * 36e5;
  const valid = d => d && Array.isArray(d.items) && d.items.length && d.items.every(i => i && i.title && /^https?:\/\//.test(i.url || ''));
  function paint(){
    if(!valid(data)){ card.hidden = true; return; }
    const top = data.items[0], c = CATS[top.cat] || CATS.news;
    $('nwE').textContent = c[0]; $('nwT').textContent = top.title; $('nwTag').textContent = fresh() ? '📰 오늘의 소식' : '📰 지난 소식'; $('nwGo').textContent = `${data.items.length}개 보기 →`;
    card.hidden = false;
  }
  function render(){
    const body = $('nwBody');
    if(!valid(data)){ body.innerHTML = '<p class="nw-empty">아직 소식을 받지 못했어요. 인터넷이 연결되면 매일 아침 새 소식이 도착해요.</p>'; $('nwSub').textContent = '방콕·파타야 중심 · 날씨 · 환율 · 골프 · 속보'; return; }
    const up = new Date(Date.parse(data.updated) + 9 * 36e5);
    $('nwSub').textContent = `${up.getUTCMonth() + 1}/${up.getUTCDate()} ${up.getUTCHours() < 12 ? '오전' : '오후'} ${up.getUTCHours() % 12 || 12}:${String(up.getUTCMinutes()).padStart(2, '0')} 기준${fresh() ? '' : ' (오래된 소식이에요)'} · 방콕·파타야 중심`;
    body.innerHTML = `<ol class="nw-list">${data.items.map(i => { const c = CATS[i.cat] || CATS.news; return `<li><a class="nw-a" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><span class="nw-c">${c[0]} ${c[1]}</span><span class="nw-t">${esc(i.title)}</span><span class="nw-s">${esc(i.src || '')}${i.src ? ' · ' : ''}${ago(i.ts)}</span></a></li>`; }).join('')}</ol>` +
      '<p class="nw-note">구글 뉴스에서 자동으로 고른 소식이라 중요도가 다를 수 있어요. 안전 소식은 외교부 해외안전여행 앱(0404.go.kr)도 함께 확인하세요.</p>';
  }
  function open(){
    render(); prev = document.activeElement; sc.hidden = false; document.documentElement.style.overflow = 'hidden';
    void sc.offsetHeight; sc.classList.add('on'); try{ $('nwOk').focus({ preventScroll: true }); }catch(e){}
  }
  function close(){
    if(sc.hidden) return; sc.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(() => { sc.hidden = true; }, 340); try{ prev && prev.focus && prev.focus(); }catch(e){} haptic('tap');
  }
  window.__openNews = open;
  card.addEventListener('click', () => { haptic('tap'); open(); });
  $('nwOk').addEventListener('click', close);
  sc.addEventListener('click', e => { if(e.target === sc) close(); });
  onKey(e => {
    if(sc.hidden) return;
    if(e.key === 'Escape') close();
    else if(e.key === 'Tab'){ const f = [...sc.querySelectorAll('button, a[href], [tabindex="0"]')], n = f.length, cur = f.indexOf(document.activeElement); if(cur === -1 || (!e.shiftKey && cur === n - 1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); } }
  });
  // 하루 첫 실행에 한 번 공지처럼 띄워요 (다른 안내가 열려 있으면 닫힌 뒤에)
  function autoOpen(){
    if(!valid(data) || !fresh()) return; let seen = ''; try{ seen = localStorage.getItem(LSS) || ''; }catch(e){}
    if(seen === kdate()) return;
    let tries = 0; const tick = () => { if(document.querySelector('.wn-scrim.on') && tries++ < 40) return setTimeout(tick, 900); try{ localStorage.setItem(LSS, kdate()); }catch(e){} open(); };
    setTimeout(tick, 3200);
  }
  try{ const c = JSON.parse(localStorage.getItem(LSN)); if(valid(c)){ data = c; paint(); } }catch(e){}
  const ac = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(() => ac && ac.abort(), 8000);
  fetch(URL_NEWS, { cache: 'no-store', signal: ac ? ac.signal : undefined }).then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    clearTimeout(to); if(d && Array.isArray(d.items) && !d.items.length){ data = null; try{ localStorage.removeItem(LSN); }catch(e){} paint(); return; }   // 오늘은 고른 소식이 없으면 낡은 소식을 지워요
    if(!valid(d)) return; data = d; try{ localStorage.setItem(LSN, JSON.stringify(d)); }catch(e){} paint(); autoOpen();
  }).catch(() => { clearTimeout(to); autoOpen(); });
})();

// ── 첫 화면: 인사말(시간대·날마다 바뀜)과 "오늘의 카드" 덱(옆으로 밀어서 넘기기) ──
(function(){
  const g = $('heroGreet');
  const TEASE = ['파타야 바다가 기다려요', '첫 끼는 팟타이로 정해 볼까요', '골프화는 챙기셨죠?', '망고 스티키 라이스가 기다려요', '방콕 야경을 곧 만나요', '선크림 넉넉히 챙겨요', '마사지 받을 날을 골라 볼까요', '"사와디 캅" 연습 중이세요?', '캐리어에 빈자리를 남겨 두세요', '가기 전날은 푹 자기!', '오늘은 여행 생각만 해도 좋아요', '야자수 그늘이 기다려요', '라운드 전 스트레칭 잊지 마요', '코끼리 바지 사러 가요'];
  function greet(){
    if(!g) return; const k = new Date(Date.now() + 9 * 36e5), h = k.getUTCHours(), day = Math.floor(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) / 864e5);
    const ico = h < 6 ? '🌙' : h < 11 ? '☀️' : h < 17 ? '🌤️' : h < 20 ? '🌇' : '🌙';
    const left = Math.round((Date.UTC(2026, 11, 16) / 864e5) - day);
    const t = left > 0 ? TEASE[day % TEASE.length] : day <= Math.floor(Date.UTC(2027, 0, 2) / 864e5) ? `여행 ${1 - left}일차예요` : '우리 여행, 고마웠어요 💛';
    const me = store.myName, who = me ? (/님$/.test(me) ? me : me + '님') + ', ' : '';
    g.textContent = ` ${ico} ${who}${t}`;
  }
  window.__greet = greet;
  greet(); setInterval(greet, 18e5);
  // 카드 덱: 보이는 카드만 점(•)으로 세고, 지금 카드를 또렷하게 보여줘요
  const deck = $('deck'), dots = $('deckDots'); if(!deck || !dots) return;
  const slides = () => [...deck.children].filter(e => e.classList.contains('next-card') && !e.hidden && getComputedStyle(e).display !== 'none');
  let idx = -1, raf = 0;
  function mark(user){
    const s = slides(); if(!s.length) return;
    const sl = deck.scrollLeft, max = deck.scrollWidth - deck.clientWidth; let k = 0, best = 1e9;
    if(max > 2 && sl >= max - 2) k = s.length - 1; else s.forEach((el, i) => { const d = Math.abs(el.offsetLeft - sl); if(d < best){ best = d; k = i; } });
    if(k === idx) return;
    if(user && idx !== -1) haptic('tap');
    idx = k; s.forEach((el, i) => el.classList.toggle('on', i === k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k));
  }
  let touched = false; ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(ev => deck.addEventListener(ev, () => { touched = true; }, { passive: true }));
  function build(){ if(!touched) deck.scrollLeft = 0;   // 카드가 나중에 생겨도 처음엔 맨 앞 카드부터 보여줘요
    const s = slides(); dots.innerHTML = s.map(() => '<i></i>').join(''); dots.hidden = s.length < 2; deck.classList.toggle('solo', s.length < 2); idx = -1; mark(false); }
  deck.addEventListener('scroll', () => { if(raf) return; raf = requestAnimationFrame(() => { raf = 0; mark(true); }); }, { passive: true });
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(build, 120); }).observe(deck, { subtree: true, attributes: true, attributeFilter: ['style', 'hidden'], childList: true });
  build(); addEventListener('load', build);
})();

// ── 홈 카드: 오늘의 한 문제 · 갈 곳 미리 읽기 (역사·공부 시트와 연결) ──
(function(){
  const dq = $('dqCard'), ev = $('eveCard');
  const kday = () => { const k = new Date(Date.now() + 9 * 36e5); return Math.floor(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) / 864e5); };
  // 일정에 나오는 역사 여행지 (opt: 선택 일정 후보)
  const SPOTS = {
    '2026-12-28': ['방콕 대표 사원', ['왕궁', '왓 포', '왓 아룬'], false],
    '2026-12-30': ['에라완 사당', ['에라완 사당'], true],
    '2026-12-31': ['룸피니 공원', ['룸피니 공원'], true],
    '2027-01-01': ['아유타야', ['아유타야와 방파인 궁전'], true],
  };
  // 날짜 기준은 오늘의 이야기·오늘의 한 문제와 같은 한국 시간
  const keyOf = ms => { const b = new Date(ms + 9 * 36e5); return `${b.getUTCFullYear()}-${String(b.getUTCMonth() + 1).padStart(2, '0')}-${String(b.getUTCDate()).padStart(2, '0')}`; };
  function paintDq(){
    if(!dq) return; let st = {}; try{ st = JSON.parse(localStorage.getItem('thai2026_hsdaily')) || {}; }catch(e){}
    const d = kday(), done = st.last === d, run = (st.last === d || st.last === d - 1) ? (st.streak || 0) : 0;
    $('dqT').textContent = done ? `오늘 문제 완료${run > 1 ? ` · 연속 ${run}일` : ''} · 내일 새 문제` : `태국 역사·여행 퀴즈 1문제${run ? ` · 연속 ${run}일 이어가기` : ''}`;
    $('dqGo').textContent = done ? '보기 →' : '풀기 →'; dq.dataset.done = done ? '1' : '';
  }
  function paintEve(){
    if(!ev) return; const now = Date.now();
    const today = SPOTS[keyOf(now)], next = SPOTS[keyOf(now + 864e5)], when = today ? '오늘' : next ? '내일' : '', s = today || next;
    if(!s){ ev.style.display = 'none'; return; }
    const date = keyOf(now + (today ? 0 : 864e5)).slice(5).replace('-0', '-').replace(/^0/, '').replace('-', '/');
    $('evTag').textContent = `📜 ${when} 갈 곳 미리 읽기`;
    let rd = []; try{ rd = JSON.parse(localStorage.getItem('thai2026_hsread')) || []; }catch(e){}
    const all = s[1].every(t => rd.includes(t));
    $('evT').textContent = `${date} ${s[0]}${s[2] ? ' (선택 일정)' : ''}: ${s[1].join(' · ')} 이야기${all ? ' · 다 읽었어요 ✓' : ''}`;
    ev.dataset.spot = s[1][0]; ev.style.display = '';
  }
  // 홈 카드: 여행 예고편 (출발까지 남은 날 · 기대되는 날 수)
  const tr = $('trCard');
  function paintTr(){
    if(!tr) return; let h = []; try{ h = JSON.parse(localStorage.getItem('thai2026_trhearts')) || []; }catch(e){}
    const START = Date.UTC(2026, 11, 16), END = Date.UTC(2027, 0, 2), t = kday() * 864e5, n = Math.round((START - t) / 864e5);
    const base = n > 0 ? `출발까지 D-${n} · 18일을 미리 보기` : t <= END ? '여행 중 · 하이라이트 다시 보기' : '다시 보는 우리 여행';
    $('trT').textContent = base + (h.length ? ` · ♥ ${h.length}일 기대 중` : '');
  }
  if(tr) tr.addEventListener('click', () => { haptic('tap'); window.__openTrailer(); });
  window.__dqRefresh = () => { paintDq(); paintEve(); paintTr(); };
  paintDq(); paintEve(); paintTr(); setInterval(() => { paintDq(); paintEve(); paintTr(); }, 6e4);
  if(dq) dq.addEventListener('click', () => { haptic('tap'); window.__openHistory('quiz', dq.dataset.done ? '' : 'daily'); });
  if(ev) ev.addEventListener('click', () => { haptic('tap'); window.__openHistory('sight', ev.dataset.spot); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if(b){ haptic('tap'); window.__openHistory('sight', b.dataset.hist); } });
})();

// ── 지연 로딩: 큰 모듈(맛집지도·태국어)은 별도 파일로 두고 필요할 때, 또는 화면이 한가할 때 불러옴 ──
(function(){
  const P = {};
  window.__loadChunk = name => P[name] || (P[name] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = name + '.js?v=' + APP_VER.slice(1);
    s.onload = () => { (window.__chunkDone = window.__chunkDone || {})[name] = true; res(); };
    s.onerror = () => { delete P[name]; s.remove(); rej(new Error('chunk ' + name)); };
    document.head.appendChild(s);
  }));
  // 오프라인 대비: 서비스 워커로 핵심 파일을 기기에 저장 (https 또는 localhost에서만 동작)
  if('serviceWorker' in navigator) addEventListener('load', () => { try{ navigator.serviceWorker.register('sw.js?v=' + APP_VER.slice(1)).catch(() => {}); }catch(e){} });
  const idle = f => ('requestIdleCallback' in window) ? requestIdleCallback(f, {timeout:4000}) : setTimeout(f, 2500);
  // 데이터 절약 모드이거나 느린 망(2G)이면 미리 받지 않고, 눌렀을 때 받아요
  const lean = () => { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))); };
  addEventListener('load', () => idle(() => { window.__loadChunk('play').catch(()=>{}); if(lean()) return; idle(() => { window.__loadChunk('hero').catch(()=>{}); idle(() => { window.__loadChunk('story').catch(()=>{}); idle(() => { window.__loadChunk('foodmap').catch(()=>{}); idle(() => { window.__loadChunk('thai').catch(()=>{}); idle(() => window.__loadChunk('learn').catch(()=>{})); }); }); }); }); }));
})();

// ── 파타야 맛집 대동여지도: 후기 사이트 여러 곳에서 평가가 일관된 12곳 — 지도(구글)·메뉴·후기·가격 ──
(function(){
  // 맛집 대동여지도: 별도 파일(foodmap.js)을 처음 열 때(또는 한가할 때) 불러옴
  const lf = () => { if(typeof window.__toast === 'function') window.__toast('📡','기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요', 2600); };
  const open = (...a) => window.__loadChunk('foodmap').then(() => window.__openFoodMap(...a), lf);
  window.__openFoodMap = open;
  const fc = $('foodMapCard'); if(fc) fc.addEventListener('click', () => { haptic('tap'); window.__fmFromCard = true; open(); });
})();

// ── 준비물: 첫 화면 카드 + 분류별 체크리스트 시트 (항목을 누르면 취소선이 그어지고 확인 처리, 이 폰에 저장) ──
const PACK = [
  { k:'doc', e:'🛂', t:'서류·결제·통신', it:[
    ['신분·입국', '여권(유효기간 6개월 이상) · THIM 입국 서류', '도착 3일 전부터 작성, 완료 후 QR 캡처 저장'],
    ['예약·증빙', '항공권 전자티켓 캡처 · 여행자보험 가입 증권'],
    ['결제·통신', '해외결제 카드 1~2장 · 비상용 현금 · 로밍 또는 eSIM'] ] },
  { k:'golf', e:'⛳', t:'골프 장비·팁', tag:'골프 참여자', it:[
    ['클럽·백', '골프채 풀세트 · 골프백 · 항공 커버 · 이름표'],
    ['신발', '골프화 · 여분 스파이크·렌치'],
    ['라운드 소품', '골프공 · 티 · 볼마커 · 골프장갑 · 거리측정기'],
    ['팁(바트 현금)', '캐디 1라운드 약 500바트 · 기사 팁 밴 1대당 약 300바트(공항밴·골프밴 모두)'] ] },
  { k:'wear', e:'👕', t:'라운드 복장', tag:'골프 참여자', it:[
    ['상·하의', '골프 상의(칼라 있는 반팔) · 골프 하의(반바지/얇은 바지)'],
    ['속옷·양말', '속옷(쾌속 건조) · 골프양말'],
    ['햇빛 차단', '자외선 차단 슬리브(쿨토시) · 넥쿨러'],
    ['겉옷', '얇은 바람막이'] ] },
  { k:'daily', e:'🧳', t:'일상복·사원', it:[
    ['옷', '평상복 반팔 · 반바지 · 가벼운 긴바지 · 잠옷 · 속옷·양말 · 라운드 후 갈아입을 상의'],
    ['신발·물놀이', '슬리퍼/샌들 · 수영복 · 비치타월'],
    ['햇빛 차단', '모자/바이저 · 선글라스'],
    ['사원 방문(12/28)', '어깨·무릎을 가리는 옷 · 얇은 스카프/숄'] ] },
  { k:'wash', e:'🧴', t:'세면도구 (직접 챙겨오기)', it:[
    ['샤워', '샴푸 · 린스(컨디셔너) · 바디워시 · 비누 · 샤워타월(샤워볼) · 세안 도구'],
    ['구강·면도', '칫솔·치약 · 면도기 · 빗'],
    ['기초 화장품', '스킨·로션'],
    ['여성', '클렌징 제품 · 메이크업 제품(자외선 차단 쿠션/파우더) · 헤어 제품(헤어밴드·머리끈·핀·헤어 에센스)'] ] },
  { k:'care', e:'💊', t:'위생·건강·상비약', it:[
    ['자외선·벌레', '선크림(선스틱 포함) · 립밤 · 모기 기피제'],
    ['컨디션', '이온음료 가루/전해질 정제 · 근육통 파스/마사지 크림 · 멀미약'],
    ['소화·감기', '소화제 · 지사제 · 진통해열제 · 종합감기약 · 알레르기약'],
    ['상처', '소독약 · 밴드'] ] },
  { k:'elec', e:'🔌', t:'전자기기·충전', it:[
    ['충전', '휴대폰 충전기 · 보조배터리 · 시계 충전기 · 멀티탭(태국 220V, 한국 플러그 대부분 그대로 사용 가능)'] ] },
  { k:'air', e:'✈️', t:'공항·수하물 (대한항공 기준)', it:[
    ['위탁 수하물', '골프백 + 가방 합산 무게 기준 · 합계 23kg 이하: 위탁 수하물 1개로 간주 · 합계 23kg 초과 ~ 32kg 이하: 1개로 간주, 무게 초과 요금(23~32kg) 부과'],
    ['모닝캄 이상 회원', '위탁 수하물 1개 추가, 총 2개 (골프백·가방 각각 23kg)'],
    ['휴대수하물', '휴대용 가방 1개 + 개인 소지품 1개, 총 무게 10kg 이내'],
    ['기내 반입 금지', '골프채 · 칼·가위류 · 100ml 초과 액체'],
    ['기내 반입 필수', '보조배터리·배터리(거리측정기 포함) · 여권 · 필요 상비약 · 귀중품 · 도착 직후 갈아입을 반팔'],
    ['겨울 외투', '별도 보관을 요청하거나, 가벼운 옷 권장'] ] },
  { k:'ban', e:'🚭', t:'반입 금지·주의 (태국)', it:[
    ['전자담배', '전자담배(액상 포함): 태국에서 반입·사용 금지'] ] },
];
(function(){
  const scrim = $('packScrim'), card = $('packCard'); if(!scrim || !card) return;
  const list = $('pkList'), sum = $('packSum'), sub = $('pkSub'), closeBtn = $('pkClose');
  store.pack = store.pack || {};   // { "<분류>:<항목>": true }
  const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const key = (g, it) => g.k + ':' + it[0].trim();
  const total = PACK.reduce((a, g) => a + g.it.length, 0);
  const cnt = g => g.it.filter(it => store.pack[key(g, it)]).length;
  const done = () => PACK.reduce((a, g) => a + cnt(g), 0);
  function paintSummary(){
    const d = done();
    sum.textContent = d >= total ? `${total}개 모두 확인했어요 ✅` : `${d}/${total} 확인 · 눌러서 하나씩 체크해요`;
    sub.textContent = d >= total ? '준비 끝! 즐거운 여행 되세요 ✅' : `${d}/${total} 확인 · 항목을 누르면 취소선이 그어져요(이 폰에 저장)`;
    card.setAttribute('aria-label', `준비물 열기: ${d}/${total} 확인`);
  }
  function paintCounts(){
    list.querySelectorAll('.pk-g').forEach((li, i) => {
      const g = PACK[i], c = cnt(g), n = li.querySelector('.pk-n');
      n.textContent = `${c}/${g.it.length}`; n.classList.toggle('full', c === g.it.length);
    });
  }
  function paint(){
    const first = PACK.findIndex(g => cnt(g) < g.it.length);
    list.innerHTML = PACK.map((g, i) => {
      const open = i === (first < 0 ? 0 : first);
      return `<li class="pk-g"><button class="pk-gh" type="button" aria-expanded="${open}" aria-controls="pkG${i}"><span class="pk-ge" aria-hidden="true">${g.e}</span><span>${esc(g.t)}</span>${g.tag ? `<span class="pk-tag">${esc(g.tag)}</span>` : ''}<span class="pk-n">${cnt(g)}/${g.it.length}</span><span class="pk-chev" aria-hidden="true">▾</span></button>` +
        `<div id="pkG${i}"${open ? '' : ' hidden'}>${g.it.map((it, j) => `<button class="pk-it" type="button" role="checkbox" aria-checked="${!!store.pack[key(g, it)]}" data-g="${i}" data-i="${j}"><span class="pk-box" aria-hidden="true"></span><span class="pk-tx"><b class="pk-t">${esc(it[0].trim())}</b><span class="pk-d">${esc(it[1])}</span>${it[2] ? `<span class="pk-d">${esc(it[2])}</span>` : ''}</span></button>`).join('')}</div></li>`;
    }).join('');
    paintSummary();
  }
  list.addEventListener('click', e => {
    const gh = e.target.closest('.pk-gh');
    if(gh){ const open = gh.getAttribute('aria-expanded') !== 'true'; gh.setAttribute('aria-expanded', open); $(gh.getAttribute('aria-controls')).hidden = !open; haptic('tap'); return; }
    const b = e.target.closest('.pk-it'); if(!b) return;
    const g = PACK[+b.dataset.g], it = g.it[+b.dataset.i], k = key(g, it);
    if(store.pack[k]) delete store.pack[k]; else store.pack[k] = true;
    saveStore(); b.setAttribute('aria-checked', !!store.pack[k]);
    paintCounts(); paintSummary(); haptic(store.pack[k] ? 'ok' : 'tap');
    if(store.pack[k] && cnt(g) === g.it.length && typeof window.__toast === 'function') window.__toast('🎒', `${g.t.replace(/ \(.*$/, '')} 준비 끝!`, 1800);
  });
  let prevFocus = null;
  function open(){
    prevFocus = document.activeElement; paint();
    scrim.hidden = false; document.documentElement.style.overflow = 'hidden';
    void scrim.offsetHeight; scrim.classList.add('on');
    const f = list.querySelector('.pk-gh'); if(f) try{ f.focus({preventScroll:true}); }catch(err){}
  }
  function close(silent){
    if(scrim.hidden) return;
    scrim.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(() => { scrim.hidden = true; }, 340);
    if(!silent) try{ prevFocus && prevFocus.focus && prevFocus.focus(); }catch(err){}
    haptic('tap');
  }
  window.__openPack = open;
  window.__packInfo = () => ({ done: done(), total });
  card.addEventListener('click', () => { haptic('tap'); open(); });
  closeBtn.addEventListener('click', () => close());
  scrim.addEventListener('click', e => { if(e.target === scrim) close(); });
  onKey(e => { if(e.key === 'Escape' && !scrim.hidden) close(); });
  scrim.addEventListener('keydown', e => {
    if(e.key !== 'Tab') return;
    const f = [...scrim.querySelectorAll('.pk-gh, .pk-it, #pkClose')].filter(x => x.offsetParent !== null);
    const cur = f.indexOf(document.activeElement), n = f.length;
    if(cur === -1 || (!e.shiftKey && cur === n - 1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); }
  });
  paintSummary();
})();

// ── 놀이터 메뉴: 이야기 카드 · 역사·공부 · 나침반 · 태국어 · 라운드 기록장 · 힐링 사운드 ──
(function(){
  const scrim = $('playScrim'); if(!scrim) return;
  const grid = $('plGrid'), closeBtn = $('plClose');
  const call = n => () => { if(typeof window[n] === 'function') window[n](); };
  const TILES = [
    ['📖','태국 이야기 · 맛집 카드', () => '매일 바뀌는 오늘의 추천 · 이야기 51장 · 맛집·볼거리 슬라이드', '__openStory'],
    ['📜','태국 역사 · 공부', () => '연표 · 여행지 이야기 · 알아두기 · 퀴즈', '__openHistory'],
    ['🧭','태국 나침반', () => '폰을 돌려 태국 찾기', '__openCompass'],
    ['🗣️','태국어 · 숫자 · 맥주', () => '발음 듣기 · 숫자 · 맥주 이야기', '__openThai'],
    ['📝','라운드 기록장', () => { try{ const d = (window.__scoreInfo && window.__scoreInfo().data) || {}; const n = Object.keys(d).filter(k => Object.values(d[k]).some(r => r.s || r.b || r.e || r.h)).length; return n ? `${n}라운드 기록` : '스코어 · 버디 기록'; }catch(e){ return '스코어 · 버디 기록'; } }, '__openScore'],
    ['🌴','태국 힐링 사운드', () => { try{ const c = window.__chillInfo(); return c.playing ? `재생 중 ${c.playing}` : '파도·비·밤 벌레 소리'; }catch(err){ return '파도·비·밤 벌레 소리'; } }, '__openChill']
  ];
  function paint(){
    grid.innerHTML = TILES.map((t, i) => `<button class="play-tile${t[3] === '__openStory' ? ' play-hero' : ''}" type="button" data-i="${i}">${t[4] ? '<span class="pn">NEW</span>' : ''}<span class="pe" aria-hidden="true">${t[0]}</span><span class="pt">${t[1]}</span><span class="ps">${t[2]()}</span></button>`).join('');
  }
  let prevFocus = null;
  function open(){
    prevFocus = document.activeElement; paint();
    scrim.hidden = false; document.documentElement.style.overflow = 'hidden';
    void scrim.offsetHeight; scrim.classList.add('on');
    const f = grid.querySelector('.play-tile'); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
    // 놀이터 조각(play.js)이 아직 없으면 받아 온 뒤 타일 안내 문구를 다시 그려요
    if(!(window.__chunkDone && window.__chunkDone.play)) window.__loadChunk('play').then(() => {
      if(scrim.hidden) return;
      const k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.i : null;
      paint(); const g = (k != null && grid.querySelector('.play-tile[data-i="' + k + '"]')) || grid.querySelector('.play-tile');
      if(g) try{ g.focus({preventScroll:true}); }catch(e){}
    }).catch(() => {});
  }
  function close(silent){
    if(scrim.hidden) return;
    scrim.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(()=>{ scrim.hidden = true; }, 340);
    if(!silent) try{ prevFocus && prevFocus.focus && prevFocus.focus(); }catch(e){}
    haptic('tap');
  }
  grid.addEventListener('click', e => {
    const b = e.target.closest('.play-tile'); if(!b) return; const t = TILES[+b.dataset.i];
    close(true); setTimeout(call(t[3]), 360);
  });
  window.__openPlay = open;
  const pc = $('playCard'); if(pc) pc.addEventListener('click', () => { haptic('tap'); open(); });
  closeBtn.addEventListener('click', () => close());
  scrim.addEventListener('click', e => { if(e.target === scrim) close(); });
  onKey(e => { if(e.key==='Escape' && !scrim.hidden) close(); });
  scrim.addEventListener('keydown', e => {
    if(e.key !== 'Tab') return;
    const f = [...scrim.querySelectorAll('.play-tile, #plClose')].filter(x => x.offsetParent !== null);
    const cur = f.indexOf(document.activeElement), n = f.length;
    if(cur === -1 || (!e.shiftKey && cur === n-1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n-1 : 0].focus(); }
  });
})();

// ── 태국어 · 숫자 · 맥주: 폰의 음성 합성(th-TH)으로 현지 발음 재생 + 숫자 공부 + 태국 맥주 이야기 (태국어 음성이 없는 기기는 글자만 표시) ──
(function(){
  // 태국어 · 숫자 · 맥주: 별도 파일(thai.js)을 처음 열 때(또는 한가할 때) 불러옴
  const lf = () => { if(typeof window.__toast === 'function') window.__toast('📡','기능을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요', 2600); };
  const open = (...a) => window.__loadChunk('thai').then(() => window.__openThai(...a), lf);
  window.__openThai = open;
})();

// 일출·일몰: 인터넷 없이 날짜와 위도·경도로 계산(NOAA 간이식, 오차 약 ±2분). 반환: 태국 시각(UTC+7) 기준 [일출, 일몰] (분)
function sunTimes(lat, lon, y, m, d){
  const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1), R = Math.PI / 180;
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * R) / (Math.cos(lat * R) * Math.cos(dec)) - Math.tan(lat * R) * Math.tan(dec)) / R;
  return [720 - 4 * (lon + ha) - eqt + 420, 720 - 4 * (lon - ha) - eqt + 420];
}
// 달 위상: 기준 신월(2000-01-06 18:14 UTC)에서 지난 날수로 8단계 이모지(북반구 모양, 태국도 같아요)
function moonInfo(ms){
  const syn = 29.530588853, age = (((ms - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % syn + syn) % syn, i = Math.floor(age / syn * 8 + .5) % 8;
  return { e: ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][i], n: ['달이 없는 밤', '초승달', '상현달', '차오르는 달', '보름달', '기우는 달', '하현달', '그믐달'][i] };
}
// ── 태국 하늘 라이브: 방콕 현지 시각에 맞춰 히어로 하늘(새벽·낮·노을·별밤)과 해/달 위치가 변함 ──
(function(){
  const hero = document.querySelector('header.hero'), orb = $('skyOrb'), starsEl = $('skyStars');
  if(!hero || !orb) return;
  // 오늘의 실제 일출·일몰(시): 여행 전·방콕 머무는 동안은 방콕, 그 사이 파타야 기준으로 계산
  const sunHours = () => {
    const n = Date.now(), t = new Date(n + 7 * 36e5), c = (n >= tripDate('depart').getTime() && n < tripDate('bkkFrom').getTime()) ? [12.93, 100.88] : [13.75, 100.5];
    const r = sunTimes(c[0], c[1], t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); return [r[0] / 60, r[1] / 60];
  };
  starsEl.innerHTML = Array.from({length:16}, (_, i) =>
    `<i style="left:${(6 + (i*61 % 88)).toFixed(0)}%;top:${(4 + (i*37 % 42)).toFixed(0)}%;--sd:${(i*0.37).toFixed(2)}s"></i>`).join('');
  // 주어진 시각(h, 방콕 현지 시)의 하늘을 그려요. 평소엔 지금 시각, "하늘 시간 돌리기"(히어로)에선 손가락 위치에 맞는 시각이에요
  function paint(h){
    const [SR, SS] = sunHours(); h = ((h % 24) + 24) % 24;
    const day = h >= SR && h < SS;
    const phase = h >= SR-.8 && h < SR+.7 ? 'dawn' : h >= SR+.7 && h < SS-1.1 ? 'day' : h >= SS-1.1 && h < SS+.6 ? 'dusk' : 'night';
    const p = day ? (h - SR)/(SS - SR) : ((h < SR ? h + 24 : h) - SS)/(24 - (SS - SR));
    orb.textContent = day ? '☀️' : moonInfo(Date.now()).e;   // 밤에는 오늘의 실제 달 모양
    orb.style.left = (10 + p*80).toFixed(1) + '%';
    orb.style.top = (78 - 60*Math.sin(Math.PI*p)).toFixed(0) + 'px';
    hero.dataset.sky = phase;
    return { phase, day };
  }
  function tick(){
    if(window.__skyHold) return;   // 하늘 시간 돌리기 중에는 지금 시각으로 되돌리지 않아요
    const t = new Date(); paint(((t.getUTCHours() + 7) % 24) + t.getUTCMinutes()/60);
  }
  window.__skyAt = paint; window.__skyReal = tick;
  tick(); setInterval(tick, 60000);
})();

/* ════════ 재미 요소 (모바일 전용) — 유휴 시간에 지연 초기화 (초기 파싱 부담 완화) ════════ */
function __initFunElements(){
  if(innerWidth > 760) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = 864e5;

  // ── 토스트 ──
  const toastEl = $('toast'); let toastT;
  function toast(kicker, msg, ms=3000){
    toastEl.innerHTML = (kicker ? `<span class="k">${kicker}</span>` : '') + msg;
    toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(()=> toastEl.classList.remove('show'), ms);
  }
  window.__toast = toast;   // 다른 위젯(환율 등)에서도 사용

  // ── 컨페티 (제이드·골드 기본 · 날씨에 따라 팔레트 이동 · 바람 드리프트) ──
  const PALETTES = {
    '':      ['#B58A28','#1E4B41','#F5E7C0','#2C6B4C','#EFA895','#DDE9E3'],
    sunny:   ['#B58A28','#E3C169','#F5E7C0','#EFA895','#F6D2C3','#2C6B4C'],
    cloudy:  ['#B58A28','#1E4B41','#F5E7C0','#2C6B4C','#DDE9E3','#9FB6AC'],
    rain:    ['#2C6B4C','#1E4B41','#8AC0E4','#DDE9E3','#B6A6D9','#F5E7C0'],
    storm:   ['#1E4B41','#8AC0E4','#B6A6D9','#DDE9E3','#F5E7C0','#2C6B4C'],
  };
  function confetti(cx, cy, n, spread){
    if(rm) return;
    const pal = PALETTES[document.querySelector('header.hero').dataset.wx] || PALETTES[''];
    const wind = (Math.random()*2 - 1) * 60;   // 좌우 바람
    for(let k=0;k<n;k++){
      const p = document.createElement('div'); p.className = 'confp'; p.setAttribute('aria-hidden','true');
      const ang = Math.random()*6.28, dist = 30 + Math.random()*spread;
      p.style.left = cx+'px'; p.style.top = cy+'px';
      p.style.background = pal[k % pal.length];
      p.style.borderRadius = Math.random()<.4 ? '50%' : '1px';
      p.style.setProperty('--x', (Math.cos(ang)*dist + wind*Math.random()).toFixed(0)+'px');
      p.style.setProperty('--y', (Math.abs(Math.sin(ang))*dist*.4 + 130 + Math.random()*170).toFixed(0)+'px');
      p.style.setProperty('--r', (Math.random()*900-450).toFixed(0)+'deg');
      p.style.setProperty('--d', (1100 + Math.random()*700)+'ms');
      document.body.appendChild(p);
      setTimeout(()=> p.remove(), 2000);
    }
  }

  // ── 플루메리아(태국 상징 꽃) 꽃잎 흩날림 — 축하용, confetti보다 느긋하게 ──
  const PETAL_C = ['#FBF3DF','#F7E4B8','#F3D9C4','#FBEAD0','#F6D2C3'];
  function petalBurst(cx, cy, n, spread){
    if(rm) return;
    const wind = (Math.random()*2 - 1) * 50;
    for(let k=0;k<n;k++){
      const p = document.createElement('div'); p.className = 'confp petal';
      const ang = Math.random()*6.28, dist = 24 + Math.random()*(spread||100);
      p.style.left = cx+'px'; p.style.top = cy+'px';
      p.style.background = PETAL_C[k % PETAL_C.length];
      p.style.setProperty('--x', (Math.cos(ang)*dist + wind*Math.random()).toFixed(0)+'px');
      p.style.setProperty('--y', (Math.abs(Math.sin(ang))*dist*.35 + 150 + Math.random()*180).toFixed(0)+'px');
      p.style.setProperty('--r', (Math.random()*720-360).toFixed(0)+'deg');
      p.style.setProperty('--d', (1700 + Math.random()*900)+'ms');
      document.body.appendChild(p);
      setTimeout(()=> p.remove(), 2700);
    }
  }
  window.__petals = petalBurst;

  function flyPlane(trail){
    if(rm) return;
    const el = document.createElement('div'); el.className = 'flyplane'; el.setAttribute('aria-hidden','true'); el.textContent = '✈️';
    if(trail !== false) el.classList.add('contrail');
    document.body.appendChild(el); setTimeout(()=> el.remove(), 2100);
  }

  // ── 축하 연출 통합 헬퍼 (컨페티+토스트+햅틱+비행기를 한 번에) ──
  //   celebrate({ kicker, msg, ms, at:<el|rect>, dy, cx, cy, n, spread, petals, plane, haptic })
  function celebrate(o){
    o = o || {};
    let cx = o.cx, cy = o.cy;
    if(o.at){
      const r = o.at.getBoundingClientRect ? o.at.getBoundingClientRect() : o.at;
      cx = (r.left||0) + (r.width||0)/2;
      cy = (r.top||0) + (o.dy==null ? 18 : o.dy);
    }
    if(cx==null) cx = innerWidth/2;
    if(cy==null) cy = innerHeight*0.26;
    if(o.n) (o.petals ? petalBurst : confetti)(cx, cy, o.n, o.spread||100);
    if(o.plane) flyPlane();
    if(o.msg || o.kicker) toast(o.kicker||'', o.msg||'', o.ms||3400);
    haptic(o.haptic || 'ok');
  }
  window.__celebrate = celebrate;

  // ── 1회성 이벤트 공용 헬퍼 (여러 마일스톤·축하 블록이 공유) ──
  function seenFlag(key){
    let seen; try{ seen = localStorage.getItem(key); }catch(e){ seen='1'; }
    if(seen) return true;
    try{ localStorage.setItem(key,'1'); }catch(e){}
    return false;
  }
  function pulseMilestoneRing(){
    const cd = $('cd'); if(cd){ cd.classList.add('milestone'); setTimeout(()=> cd.classList.remove('milestone'), 3200); }
    return cd;
  }

  // ── 연속 방문 스트릭 (날짜 기준 비교, 3일째부터만 살짝 알림 · 여행 중엔 매일 켜볼 이유를 하나 더) ──
  (function(){
    try{
      const today = new Date().toDateString();
      const last = localStorage.getItem('thai2026_lastVisit');
      if(last === today) return;
      let streak = parseInt(localStorage.getItem('thai2026_streak')||'0', 10);
      const yday = new Date(); yday.setDate(yday.getDate()-1);
      streak = (last === yday.toDateString()) ? streak + 1 : 1;
      localStorage.setItem('thai2026_lastVisit', today);
      localStorage.setItem('thai2026_streak', String(streak));
      if(streak >= 3) setTimeout(()=> toast(`🔥 ${streak}일째`, '연속으로 확인하고 계시네요, 꼼꼼하세요!'), 1400);
    }catch(e){}
  })();

  // ── A. D-day 마일스톤 축하 (1회) ──
  (function(){
    const dep = tripDate('depart'), now = new Date();
    if(now >= dep) return;
    const days = Math.ceil((dep - now)/D);
    const MS = [
      {d:100,k:'D-100',m:'딱 100일 남았어요 ✈️'}, {d:60,k:'D-60',m:'두 달 남았어요 🛫 — 슬슬 여행자보험 가입해두세요'},
      {d:50,k:'D-50',m:'절반 왔어요 🌴'},
      {d:30,k:'D-30',m:'한 달 남았어요 🎉 — 골프백 탁송 규정 챙겨보세요'}, {d:14,k:'D-14',m:'2주 남았어요 — 여권·eSIM·환전 준비할 때예요'},
      {d:7,k:'D-7',m:'일주일 남았어요 ✈️ — 출발 준비 카드 확인해보세요'}, {d:3,k:'D-3',m:'짐 다 쌌나요? 🧳 — 상비약·보조배터리도 챙기세요'},
      {d:1,k:'D-1',m:'내일 출발이에요! 🎉'},
    ];
    let seen; try{ seen = JSON.parse(localStorage.getItem('thai2026_ms')) || []; }catch(e){ seen = []; }
    // 지금 날짜에 가장 가까운 지난 마일스톤만 보고, 2일 넘게 지났으면 안내 없이 본 것으로 표시해요(처음 여는 사람에게 "딱 100일"이 뜨지 않게)
    const hit = MS.filter(x => days <= x.d && !seen.includes(x.d)).pop();
    if(!hit) return;
    const mark = [...new Set([...seen, ...MS.filter(x => x.d >= hit.d).map(x=>x.d)])];
    try{ localStorage.setItem('thai2026_ms', JSON.stringify(mark)); }catch(e){}
    if(hit.d - days > 2) return;
    setTimeout(()=>{
      const cd = pulseMilestoneRing();
      celebrate({ kicker:hit.k, msg:hit.m, ms:4400, at:cd||$('cd'), dy:28, n:26, spread:90, petals:true, plane:true });
    }, 900);
  })();

  // ── B. 도착일 축하 (12/16, 1회) ──
  (function(){
    const dep = tripDate('depart'), now = new Date();
    if(now.toDateString() !== dep.toDateString()) return;
    if(seenFlag('thai2026_arrived')) return;
    setTimeout(()=>{
      const cd = pulseMilestoneRing();
      celebrate({ kicker:'✈️ 태국 도착', msg:'즐거운 여행 되세요!', ms:4800, at:cd||$('cd'), dy:28, n:34, spread:110, petals:true, plane:true });
      setTimeout(()=> petalBurst(innerWidth*0.5, 130, 22, 150), 550);
    }, 900);
  })();

  // ── B2. 귀국일 송별 (1/2, 1회) ──
  (function(){
    const ret = tripDate('mainReturn'), now = new Date();
    if(now.toDateString() !== ret.toDateString()) return;
    if(seenFlag('thai2026_farewell')) return;
    setTimeout(()=>{
      const cd = pulseMilestoneRing();
      celebrate({ kicker:'🏠 귀국', msg:'3가족 10명이 함께한 18일, 정말 수고 많으셨어요! 집까지 안전하게 도착하세요', ms:4800, at:cd||$('cd'), dy:28, n:34, spread:110, petals:true, plane:true });
    }, 900);
  })();

  // ── B3. 여행 다이어리 (1/2, 송별 뒤 이어서 1회) — 실제 데이터로 만든 여행 요약 ──
  (function(){
    const scrim = document.getElementById('diaryScrim'); if(!scrim) return;
    const ret = tripDate('mainReturn'), now = new Date();
    if(now.toDateString() !== ret.toDateString()) return;
    if(seenFlag('thai2026_diary')) return;

    setTimeout(()=>{
      const days = Math.round((tripDate('mainReturn') - tripDate('depart'))/D) + 1;
      const golfDone = GOLF.filter(g=>g.st==='ok').length;
      const carDone = T_CAR.filter(r=>r[3]==='ok').length;
      const members = FAMS.reduce((a,f)=>a+f.rows.length,0);
      const totalOwe = typeof oweSum!=='undefined' ? oweSum : OWE.reduce((a,o)=>a+o.t,0);

      const stats = [
        [`${days}일`,'함께한 시간'],
        [`${golfDone}R`,'골프 라운드'],
        [`${carDone}건`,'이동 밴 확정'],
        [`${members}명`,'3가족 함께'],
      ];
      document.getElementById('diaryGrid').innerHTML = stats.map(([n,l])=>
        `<div class="gs"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');

      const shareTxt = `🇹🇭 태국 겨울여행 다이어리\n${TRIP.depart}~${TRIP.mainReturn} · ${days}일 · 3가족 ${members}명\n⛳ 골프 ${golfDone}라운드 · 🚐 이동밴 ${carDone}건 확정\n💰 정산 총 ${won(totalOwe)}원\n다들 수고 많았어요!`;
      const copyBtn = document.getElementById('diaryCopy');
      copyBtn.dataset.txt = shareTxt;

      const closeBtn = document.getElementById('diaryClose');
      const prevFocus = document.activeElement;
      let closed = false;
      function close(){
        if(closed) return; closed = true;
        scrim.classList.remove('on');
        document.documentElement.style.overflow = '';
        setTimeout(()=>{ scrim.hidden = true; }, 340);
        try{ prevFocus && prevFocus.focus && prevFocus.focus(); }catch(e){}
        haptic('tap');
      }
      closeBtn.addEventListener('click', close);
      scrim.addEventListener('click', e=>{ if(e.target===scrim) close(); });
      onKey(e=>{ if(e.key==='Escape' && !scrim.hidden) close(); });
      copyBtn.addEventListener('click', async ()=>{
        try{ await navigator.clipboard.writeText(copyBtn.dataset.txt); }
        catch(_){ const ta=document.createElement('textarea'); ta.value=copyBtn.dataset.txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
        const o=copyBtn.textContent; copyBtn.textContent='✅ 복사됨'; haptic('ok');
        setTimeout(()=>{ copyBtn.textContent=o; }, 1600);
      });

      // "이번 업데이트" 시트가 아직 떠있으면 다 닫힐 때까지 기다렸다 연다 (동시에 겹치지 않도록)
      let tries = 0;
      (function tryOpen(){
        const wn = document.getElementById('wnScrim');
        if(wn && !wn.hidden && tries++ < 24){ setTimeout(tryOpen, 500); return; }
        scrim.hidden = false; document.documentElement.style.overflow = 'hidden';
        void scrim.offsetHeight;
        scrim.classList.add('on');
        try{ closeBtn.focus({preventScroll:true}); }catch(e){ closeBtn.focus(); }
      })();
    }, 6200);
  })();

  // ── B4. 윤성욱 단독 귀국 (1/4, 1회) ──
  (function(){
    const solo = tripDate('end'), now = new Date();
    if(now.toDateString() !== solo.toDateString()) return;
    if(seenFlag('thai2026_soloReturn')) return;
    setTimeout(()=>{
      const cd = pulseMilestoneRing();
      celebrate({ kicker:'👋 윤성욱 귀국', msg:'혼자 마무리까지 즐기고 오셨어요, 고생 많으셨어요! 안전하게 도착하세요', ms:4400, at:cd||$('cd'), dy:28, n:20, spread:90, petals:true, plane:true });
    }, 900);
  })();

  // ── B5. 크리스마스·신정 축하 (12/24-25, 12/31-1/1, 각 1회) ──
  (function(){
    const now = new Date(), m = now.getMonth()+1, d = now.getDate();
    let key=null, kicker='', msg='', n=0;
    if(m===12 && (d===24 || d===25)){ key='thai2026_xmas'; kicker='🎄 메리 크리스마스'; msg='태국에서 맞는 특별한 크리스마스, 다 함께 즐기세요!'; n=28; }
    else if((m===12 && d===31) || (m===1 && d===1)){ key='thai2026_newyear'; kicker='🎆 해피 뉴이어'; msg='2027년에도 3가족 모두 건강하고 행복하세요!'; n=24; }
    if(!key) return;
    if(seenFlag(key)) return;
    setTimeout(()=>{
      const cd = pulseMilestoneRing();
      celebrate({ kicker, msg, ms:4600, at:cd||$('cd'), dy:28, n, spread:100, petals:true });
    }, 900);
  })();

  // ── C. 할 일 완료 축하 (todo tog에서 호출) ──
  window.funFx = {
    group(grpEl){
      const isSettle = /정산/.test(grpEl.querySelector('.h3-tx')?.textContent||'');
      if(isSettle){ // 실제 돈이 오간 완료라 일반 그룹완료보다 크게 — 여기서만
        celebrate({ kicker:'💰', msg:'전원 정산 완료! 다들 고마워요', ms:4200, at:grpEl, dy:14, n:30, spread:100, petals:true, haptic:'strong' });
        return;
      }
      const r = grpEl.getBoundingClientRect();
      confetti(r.left + r.width/2, r.top + 18, 14, 55); haptic('ok');
    },
    all(){
      confetti(innerWidth/2, innerHeight*0.26, 34, 130);
      setTimeout(()=> petalBurst(innerWidth/2, innerHeight*0.22, 22, 150), 260);
      toast('🎉', '할 일 전부 완료! 이제 떠나기만 하면 돼요', 4600);
      const ring = $('thRing');
      if(ring && !rm){
        ring.style.transition = 'transform .9s cubic-bezier(.16,1,.3,1)';
        ring.style.transform = 'rotate(360deg)';
        setTimeout(()=>{ ring.style.transition=''; ring.style.transform=''; }, 1000);
      }
      try{ navigator.vibrate && navigator.userActivation?.isActive && navigator.vibrate([12,30,12,30,20]); }catch(e){}
    }
  };

  // ── D. 이스터에그 ──
  const cdEl = $('cd'), numEl = $('cdNum'), headEl = $('cdHead'), depP = tripDate('depart');
  // D1. 국기 3연타 (기존 5연타에서 완화) → 국기색 색종이
  const flag = $('egFlag'); let taps = 0, tapT;
  flag && flag.addEventListener('click', ()=>{
    taps++;
    if(!rm){ flag.classList.remove('wiggle'); void flag.offsetWidth; flag.classList.add('wiggle'); }
    clearTimeout(tapT); tapT = setTimeout(()=> taps = 0, 1400);
    if(taps >= 3){
      taps = 0;
      const r = flag.getBoundingClientRect();
      celebrate({ kicker:'🇹🇭', msg:'즐거운 여행 되세요!', ms:3400, cx:r.left + 8, cy:42, n:26, spread:110 });
    }
  });
  // D2/F/G. 카운트다운 통합 탭: 링→회전 · 부제→여행팁 · 그 외→보딩패스 플립
  const ringSvg = document.querySelector('.cd-ring');
  let tipI = Math.floor(Math.random()*TIPS.length),
      phI  = Math.floor(Math.random()*PHRASES.length),
      foI  = Math.floor(Math.random()*FOODS.length);

  // ── 보딩패스 플립: 링(원형) 제외한 카운트다운 어디를 눌러도 페이지가 넘어감
  //     항공편 2장 + 매번 바뀌는 빠른 참고(팁·태국어·음식) 3장
  //     ※ 태국 골프 팁·문화 예절은 각 탭 하단 OX 퀴즈/지식백과로 이관 (중복 정리) ──
  const backIn = $('cdBackIn'), backDots = $('cdBackDots');
  const pair = (t,d)=> '<div class="cd-ln"><b>'+t+'</b></div><div class="cd-ln cd-tip">'+d+'</div>';
  const PAGES = [
    ['✈ 출발 · ICN → BKK', ()=>
     '<div class="cd-fl"><b>OZ743</b> 07:10 <span>윤우열</span> · <b>KE657</b> 09:15 <span>김태기·정영삼</span></div>'+
     '<div class="cd-fl"><b>KE667</b> 12/18 18:05 <span>가족1 3인</span></div>'],
    ['🛬 귀국 · BKK → ICN', ()=>
     '<div class="cd-fl"><b>KE658</b> 12/23 21:40 <span>김태기·정영삼</span></div>'+
     '<div class="cd-fl"><b>KE662</b> 1/2 12:25 <span>가족1·2</span> · <span>윤성욱 1/4</span></div>'],
    ['💡 태국 여행 팁', ()=>{ tipI = (tipI + 1) % TIPS.length; return '<div class="cd-ln cd-tip">'+TIPS[tipI]+'</div>'; }],
    ['💬 태국어 한마디', ()=>{ phI = (phI + 1) % PHRASES.length; return pair(PHRASES[phI][0], PHRASES[phI][1]); }],
    ['🍜 이건 꼭 먹어보기', ()=>{ foI = (foI + 1) % FOODS.length; return pair(FOODS[foI][0], FOODS[foI][1]); }],
  ];
  let backPg = 0, swipeUntil = 0;
  function renderBack(){
    backIn.innerHTML = '<span class="cd-back-k">'+PAGES[backPg][0]+'</span>'+PAGES[backPg][1]();
    backDots.innerHTML = PAGES.map((_,i)=>`<i class="${i===backPg?'on':''}"></i>`).join('');
  }
  renderBack();

  let spinN = 0, spinT;
  cdEl.addEventListener('click', e=>{
    if(Date.now() < swipeUntil) return;                 // 방금 스와이프했으면 탭 무시
    // 99일 원형(링) → 정밀 카운트다운 토글 + 회전
    if(e.target.closest('.cd-ring-wrap')){
      if(cdEl.classList.contains('flipped')){ cdEl.classList.remove('flipped'); backPg = 0; }
      togglePrecise();
      if(!rm){ ringSvg.classList.remove('spin'); void ringSvg.offsetWidth; ringSvg.classList.add('spin'); }
      haptic('tap');
      spinN++; clearTimeout(spinT); spinT = setTimeout(()=> spinN = 0, 2600);
      if(spinN >= 3){ spinN = 0;
        toast('😵‍💫', '어지러워요… 그만 돌릴게요', 2400);
        const r = ringSvg.getBoundingClientRect(); confetti(r.left+r.width/2, r.top+r.height/2, 12, 55);
      }
      return;
    }
    // 그 외 어디든 → 플립 / 다음 페이지 (정밀모드면 먼저 해제)
    if(cdEl.classList.contains('precise')) stopPrecise();
    if(cdEl.classList.contains('flipped')){
      backPg++;
      if(backPg >= PAGES.length){ backPg = 0; cdEl.classList.remove('flipped'); }
      else renderBack();
    } else {
      backPg = 0; renderBack();
      cdEl.classList.add('flipped');
    }
    haptic('tap');
  });
  // D3. D-day 영역 탭 → 정밀 카운트다운 (일 + HH:MM:SS) 토글
  let ticking, savedNum, savedHead;
  function startPrecise(){
    if(new Date() >= depP || ticking || cdEl.classList.contains('flipped')) return;
    savedNum = numEl.textContent; savedHead = headEl.innerHTML;
    cdEl.classList.add('precise'); numEl.classList.remove('mini');
    const upd = ()=>{
      let s = Math.max(0, Math.floor((depP - new Date())/1000));
      const dd = Math.floor(s/86400); s %= 86400;
      const p2 = n => String(n).padStart(2,'0');
      numEl.textContent = dd;
      headEl.textContent = `일 ${p2(Math.floor(s/3600))}:${p2(Math.floor(s%3600/60))}:${p2(s%60)} 남음`;
    };
    upd(); ticking = setInterval(upd, 1000); haptic('tap');
  }
  function stopPrecise(){
    if(!ticking) return;
    clearInterval(ticking); ticking = null;
    cdEl.classList.remove('precise');
    numEl.textContent = savedNum; headEl.innerHTML = savedHead;
    haptic('tap');
  }
  function togglePrecise(){ ticking ? stopPrecise() : startPrecise(); }

  // ── I. 스크롤 등장 (탭 콘텐츠 카드가 스크롤로 새로 보일 때만, 1회) ──
  if(!rm && 'IntersectionObserver' in window){
    let firstBatch = true;
    const io = new IntersectionObserver((ents)=>{
      ents.forEach(en=>{
        if(!en.isIntersecting) return;
        if(!firstBatch) en.target.classList.add('rise');  // 로드 시 이미 보이던 건 스킵
        io.unobserve(en.target);
      });
      firstBatch = false;
    }, {threshold:.14, rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.gcard,.lg,.fam,.bar-row,.day').forEach(el=> io.observe(el));
  }

  // ── K. 눈썹 pulse 탭 → 물결 ──
  (function(){
    const pulse = document.querySelector('.eyebrow .pulse'); if(!pulse) return;
    pulse.style.position = 'relative';
    pulse.addEventListener('click', ()=>{
      if(!rm){
        const r = document.createElement('span'); r.className = 'ripple';
        r.style.left = '50%'; r.style.top = '50%';
        pulse.appendChild(r); setTimeout(()=> r.remove(), 750);
      }
      haptic('tap');
    });
  })();

  // ── M. 이모지 낙하 (제목 롱프레스 · 도착일 등에서 재사용) ──
  function emojiRain(chars, n){
    if(rm) return;
    for(let i=0;i<n;i++){
      const p = document.createElement('div'); p.className = 'confp'; p.setAttribute('aria-hidden','true');
      p.textContent = chars[(Math.random()*chars.length)|0];
      p.style.cssText = `left:${(Math.random()*88+6)}%;top:-32px;background:none;font-size:${(15+Math.random()*13)|0}px`;
      p.style.setProperty('--x', ((Math.random()*44-22)|0)+'px');
      p.style.setProperty('--y', ((innerHeight*0.55 + Math.random()*innerHeight*0.35)|0)+'px');
      p.style.setProperty('--r', ((Math.random()*220-110)|0)+'deg');
      p.style.setProperty('--d', (1500+Math.random()*1000)+'ms');
      document.body.appendChild(p); setTimeout(()=> p.remove(), 2700);
    }
  }

  // ── N. 제목 롱프레스 → 야자수 비 ──
  (function(){
    const t = document.querySelector('h1.title'); if(!t) return;
    let hold;
    t.style.userSelect = 'none';
    t.addEventListener('pointerdown', ()=>{ hold = setTimeout(()=>{
      emojiRain(['🌴','🏝️','🥥','☀️'], 15);
      toast('🌴', '곧 만나요, 태국', 2800); haptic('ok');
    }, 550); });
    ['pointerup','pointerleave','pointercancel'].forEach(ev=> t.addEventListener(ev, ()=> clearTimeout(hold)));
  })();

  // ── P. 다섯 탭 빠르게 다 둘러보면 → 탐험가 ──
  (function(){
    const seen = new Set(); let t;
    tbs.forEach(b=> b.addEventListener('click', ()=>{
      seen.add(b.dataset.t);
      clearTimeout(t); t = setTimeout(()=> seen.clear(), 4500);
      if(seen.size >= tbs.length){
        seen.clear();
        confetti(innerWidth/2, innerHeight - 76, 16, 85);
        toast('👀', '구석구석 살펴보고 있네요', 2600); haptic('ok');
      }
    }));
  })();

  // ── P2. 탭 첫 진입 시 아이콘이 살짝 날아오름 (세션당 탭별 1회) ──
  (function(){
    if(rm) return;
    const EMO = { golf:'⛳', itin:'🗓️', stay:'🏨', cost:'💰', todo:'✅' };
    const opened = new Set();
    tbs.forEach(b=> b.addEventListener('click', ()=>{
      const key = b.dataset.t;
      if(opened.has(key)) return;
      opened.add(key);
      const r = b.getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'tab-fly'; f.setAttribute('aria-hidden','true');
      f.textContent = EMO[key] || '✈️';
      f.style.left = (r.left + r.width/2 - 9) + 'px';
      f.style.top  = (r.top - 4) + 'px';
      document.body.appendChild(f);
      setTimeout(()=> f.remove(), 760);
    }));
  })();

  // ── P3. 정산 💰 탭 → 뚝뚝이 화면 하단을 부릉 가로지름 ──
  (function(){
    const e = document.querySelector('#cost .sec .e'); if(!e) return;
    e.style.cursor = 'pointer'; e.style.display = 'inline-block';
    e.addEventListener('click', ()=>{
      haptic('tap');
      if(rm) return;
      const t = document.createElement('div'); t.className = 'tuktuk'; t.setAttribute('aria-hidden','true'); t.textContent = '🛺';
      document.body.appendChild(t); setTimeout(()=> t.remove(), 1650);
    });
  })();

  // ── Q. 날씨 아이콘 탭 → 아이콘·배경 반짝 ──
  (function(){
    const ic = $('wxIco'); if(!ic) return;
    ic.style.display = 'inline-block';
    ic.addEventListener('click', e=>{
      e.stopPropagation();
      if(!rm){
        ic.style.transition = 'transform .55s cubic-bezier(.16,1,.3,1)';
        ic.style.transform = 'scale(1.6) rotate(360deg)';
        setTimeout(()=>{ ic.style.transform = ''; }, 560);
        const hero = document.querySelector('header.hero');
        hero.classList.add('wx-burst'); setTimeout(()=> hero.classList.remove('wx-burst'), 1300);
      }
      haptic('tap');
    });
  })();

  // ── L. 첫 방문 환영 (이 브라우저 최초 1회) ──
  (function(){
    if(seenFlag('thai2026_hello')) return;
    setTimeout(()=>{
      if(toastEl.classList.contains('show')) return;   // 마일스톤 토스트와 겹치면 양보
      toast('🌴', '여행 준비, 시작해볼까요?', 3800);
    }, 1400);
  })();

  // ── E. 당겨서 새로고침 → 날씨 동기화 ──
  (function(){
    const ptr = $('ptr'), icon = ptr.querySelector('.ptr-icon'), TH = 70;
    let y0 = 0, pulling = false;
    addEventListener('touchstart', e=>{
      pulling = (scrollY <= 0 && e.touches.length === 1);
      if(pulling) y0 = e.touches[0].clientY;
    }, {passive:true});
    addEventListener('touchmove', e=>{
      if(!pulling) return;
      const dist = e.touches[0].clientY - y0;
      if(dist <= 0){ ptr.style.height = '0px'; ptr.classList.remove('armed'); return; }
      const pull = Math.min(dist * 0.42, 88);
      ptr.style.height = pull + 'px';
      ptr.classList.toggle('armed', pull >= TH * 0.62);
      if(!rm) icon.style.transform = `translateY(6px) scale(1) rotate(${(pull*3)|0}deg)`;
    }, {passive:true});
    addEventListener('touchcancel', ()=>{ pulling = false; ptr.style.height = '0px'; ptr.classList.remove('armed'); icon.style.transform = ''; }, {passive:true});
    addEventListener('touchend', ()=>{
      if(!pulling) return;
      pulling = false;
      const armed = ptr.classList.contains('armed');
      ptr.style.height = '0px'; ptr.classList.remove('armed'); icon.style.transform = '';
      if(armed){
        if(!rm){ ptr.classList.add('spin'); setTimeout(()=> ptr.classList.remove('spin'), 650); }
        haptic('ok');
        showWxScene();                                                 // 현재 날씨 연출
        if(typeof window.wxRefresh === 'function') window.wxRefresh();  // 날씨
        if(typeof window.fxRefresh === 'function') window.fxRefresh();  // 환율
      }
    }, {passive:true});

    // 당겨서 새로고침 시 현재 도시·날씨를 애니메이션으로 잠깐 보여주고, 갱신되면 사라짐
    let sceneCleanup = null;
    function showWxScene(){
      const snap = (typeof window.wxSnapshot === 'function') ? window.wxSnapshot() : null;
      if(sceneCleanup){ sceneCleanup(); sceneCleanup = null; }
      const prev = $('wxScene'); if(prev) prev.remove();
      if(!snap || !snap.group) return;
      const el = document.createElement('div');
      el.id = 'wxScene'; el.className = 'wx-scene wg-' + snap.group;
      el.setAttribute('aria-hidden','true');
      el.innerHTML =
        '<div class="wxs-sky"><i class="wxs-sun"></i>'+
        '<i class="wxs-cloud c1"></i><i class="wxs-cloud c2"></i>'+
        '<i class="wxs-rain r1"></i><i class="wxs-rain r2"></i><i class="wxs-rain r3"></i></div>'+
        '<div class="wxs-txt"><b>'+snap.city+'</b> 지금 '+(snap.text||'날씨 확인 중')+
        '<span>'+snap.icon+' '+snap.temp+'</span></div>';
      document.body.appendChild(el);
      requestAnimationFrame(()=> el.classList.add('on'));
      let minDone = false, killed = false;
      const gone = ()=>{
        if(killed) return; killed = true;
        document.removeEventListener('wx:updated', onUpd);
        clearTimeout(fb); sceneCleanup = null;
        el.classList.remove('on'); setTimeout(()=> el.remove(), 440);
      };
      const onUpd = ()=> minDone ? gone() : setTimeout(gone, 650);
      setTimeout(()=>{ minDone = true; }, 1200);
      document.addEventListener('wx:updated', onUpd);
      const fb = setTimeout(gone, 3400);   // 폴백 (갱신 실패 대비)
      sceneCleanup = gone;
    }
  })();

  // ── R. 히어로 더블탭 → 해변 이모지 터짐 ──
  (function(){
    const hero = document.querySelector('header.hero'); if(!hero) return;
    let last = 0;
    hero.style.touchAction = 'manipulation';
    hero.addEventListener('click', e=>{
      if(e.target.closest('button,a,.hw,.countdown,.prog-wrap,.stats,input,#wxIco,#wxTemp')) { last = 0; return; }
      const now = Date.now();
      if(now - last < 430){ last = 0; emojiRain(['🥥','🌴','🌺','🍹','🐚','🩴'], 8); haptic('tap'); }
      else last = now;
    });
  })();

  // ── S. 골프 제목 ⛳ 탭 → 퍼팅 ──
  (function(){
    const e = document.querySelector('#golf .sec .e'); if(!e) return;
    e.style.cursor = 'pointer'; e.style.display = 'inline-block';
    e.addEventListener('click', ()=>{
      haptic('tap');
      if(rm) return;
      const r = e.getBoundingClientRect();
      const ball = document.createElement('div'); ball.className = 'putt-ball';
      ball.style.left = r.left + 'px'; ball.style.top = (r.top + r.height*0.62) + 'px';
      document.body.appendChild(ball);
      setTimeout(()=> ball.remove(), 900);
      setTimeout(()=>{ e.classList.remove('putt-hit'); void e.offsetWidth; e.classList.add('putt-hit'); }, 620);
    });
  })();

  // ── T. 골프 스탯 숫자 탭 → 다시 카운트업 ──
  (function(){
    document.querySelectorAll('#golf .golf-sum .gs .n').forEach(n=>{
      n.style.cursor = 'pointer';
      n.addEventListener('click', ()=>{
        const raw = n.textContent, m = raw.match(/[\d,]+/);
        haptic('tap');
        if(!m || rm){ if(!rm){ n.classList.remove('repop'); void n.offsetWidth; n.classList.add('repop'); } return; }
        const suffix = raw.slice(m.index + m[0].length), prefix = raw.slice(0, m.index);
        const to = +m[0].replace(/,/g,''); const t0 = performance.now(); const dur = 620;
        n.classList.remove('repop'); void n.offsetWidth; n.classList.add('repop');
        (function tick(t){
          const p = Math.min(1,(t-t0)/dur), v = Math.round((1-Math.pow(1-p,3))*to);
          n.textContent = prefix + v.toLocaleString() + suffix;
          if(p<1) requestAnimationFrame(tick); else n.textContent = raw;
        })(t0);
      });
    });
  })();

  // ── U. 카운트다운 좌우 스와이프 → 플립 페이지 넘기기 ──
  (function(){
    let x0=0, y0=0, on=false;
    cdEl.addEventListener('touchstart', ev=>{ x0=ev.touches[0].clientX; y0=ev.touches[0].clientY; on=true; }, {passive:true});
    cdEl.addEventListener('touchend', ev=>{
      if(!on) return; on=false;
      const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      if(Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)*1.5) return;
      swipeUntil = Date.now() + 450;
      if(cdEl.classList.contains('precise')) stopPrecise();
      if(dx < 0){                                   // ← 다음
        if(!cdEl.classList.contains('flipped')){ backPg = 0; renderBack(); cdEl.classList.add('flipped'); }
        else { backPg = (backPg + 1) % PAGES.length; renderBack(); }
      } else {                                      // → 이전 / 닫기
        if(!cdEl.classList.contains('flipped')) return;
        if(backPg > 0){ backPg--; renderBack(); }
        else cdEl.classList.remove('flipped');
      }
      haptic('tap');
    }, {passive:true});
  })();

  // ── V. 온도 탭 → 날씨 한마디 ──
  (function(){
    const tp = $('wxTemp'); if(!tp) return;
    tp.style.cursor = 'pointer';
    tp.addEventListener('click', e=>{
      e.stopPropagation();
      const t = parseInt(tp.textContent, 10);
      const wet = /rain|storm/.test(document.querySelector('header.hero').dataset.wx || '');
      let m;
      if(isNaN(t)) m = '날씨 동기화하고 다시 눌러보세요';
      else if(t >= 34) m = '완전 더워요 🥵 · 그늘·물·선크림 필수, 한낮 야외 자제';
      else if(t >= 30) m = '딱 좋은 여행 날씨 😎 · 반팔 각';
      else if(t >= 26) m = '살짝 선선 🌤️ · 반팔에 얇은 겉옷 하나';
      else m = '태국치곤 쌀쌀해요 🧥 · 겉옷 챙기기';
      toast('🌡️ 지금 ' + (isNaN(t)?'':t+'°C'), (wet ? '☂️ 우산 챙기세요 · ' : '') + m, 3600);
      haptic('tap');
    });
  })();

  // ── W. 첫 화면에 머물면 → 새가 스윽 (날씨 반응: 맑으면 V자 편대, 비·뇌우면 안 뜸) ──
  (function(){
    const hero = document.querySelector('header.hero'); if(!hero || rm) return;
    function oneBird(topPct, delay){
      const b = document.createElement('div'); b.className = 'hero-bird';
      b.textContent = Math.random() < .5 ? '🐦' : '🕊️';
      b.style.setProperty('--bd', (6.5 + Math.random()*2.5).toFixed(1) + 's');
      b.style.top = topPct + '%';
      if(delay) b.style.animationDelay = delay + 's';
      hero.appendChild(b); setTimeout(()=> b.remove(), 12000);
    }
    let idleT, fired = false;
    function fly(){
      const wx = hero.dataset.wx || '';
      if(/rain|storm/.test(wx)) return;                 // 궂은 날엔 새 없음
      if(wx === 'sunny' && Math.random() < 0.55){       // 맑으면 절반 확률로 V자 편대
        const base = 10 + Math.random()*7;
        oneBird(base, 0);                                 // 선두
        oneBird(base - 3.2, 0.42); oneBird(base + 3.2, 0.42);   // 뒤 좌·우
        oneBird(base, 0.9);                               // 맨 뒤
      } else {
        oneBird(9 + Math.random()*12, 0);
      }
    }
    function arm(){
      clearTimeout(idleT); fired = false;
      idleT = setTimeout(()=>{
        if(fired || scrollY > 44 || document.hidden) return;
        fired = true; fly();
      }, 15000);
    }
    ['touchstart','click','scroll','keydown'].forEach(ev=> addEventListener(ev, arm, {passive:true}));
    arm();
  })();

  // ── X. 푸터 버전 3탭 → 제작 후기 ──
  (function(){
    const f = document.querySelector('footer.ft .wrap'); if(!f) return;
    f.style.cursor = 'pointer';
    let n = 0, t;
    f.addEventListener('click', ()=>{
      n++; clearTimeout(t); t = setTimeout(()=> n = 0, 3200);
      if(n >= 3){ n = 0;
        const r = f.getBoundingClientRect();
        celebrate({ kicker:'✈️ 만든 사람', msg:'이 판을 함께 만든 시간도 여행의 일부예요 · 즐거운 여행 되세요', ms:4200,
                    cx:r.left + r.width/2, cy:r.top, n:18, spread:80, petals:true });
      }
    });
  })();

  // ── Y. "다음 일정" ✈️ 탭 → 비행기 이륙 ──
  (function(){
    const e = $('ncE'); if(!e) return;
    e.addEventListener('click', ev=>{ ev.stopPropagation(); flyPlane(); haptic('tap'); });
  })();

  // ── Z. 스크롤 많이 내리면 "맨 위로" 버튼 ──
  (function(){
    const b = document.createElement('button');
    b.className = 'to-top'; b.type = 'button'; b.setAttribute('aria-label','맨 위로'); b.textContent = '↑';
    document.body.appendChild(b);
    let shown = false;
    addEventListener('scroll', ()=>{
      const want = scrollY > 900;
      if(want !== shown){ shown = want; b.classList.toggle('show', want); }
    }, {passive:true});
    b.addEventListener('click', ()=>{
      haptic('tap');
      scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
      if(!rm) emojiRain(['🌴'], 3);
    });
  })();

  // ── AA. 흔들기 → 어질어질 ──
  (function(){
    if(rm || typeof DeviceMotionEvent === 'undefined') return;
    let hits = 0, lastX = 0, lastT = 0, cool = 0;
    addEventListener('devicemotion', e=>{
      const a = e.accelerationIncludingGravity; if(!a) return;
      const now = Date.now();
      if(Math.abs((a.x||0) - lastX) > 15 && now - lastT > 90){ hits++; lastT = now; }
      lastX = a.x || 0;
      if(hits >= 4 && now - cool > 4000){
        hits = 0; cool = now;
        emojiRain(['🥥','🌴','🫨','😵‍💫'], 12);
        toast('🫨', '어질어질~ 살살 흔들어요', 2600);
        try{ navigator.vibrate && navigator.vibrate([15,40,15,40,25]); }catch(e){}
      }
      if(now - lastT > 700) hits = 0;
    });
  })();

  // ── AB. 여정 비행기(✈) 탭 → 배럴롤 ──
  (function(){
    const p = $('cdPlane'); if(!p) return;
    p.addEventListener('click', e=>{
      e.stopPropagation(); haptic('tap');
      p.classList.add('roll');
      if(rm){ setTimeout(()=> p.classList.remove('roll'), 400); return; }
      const base = p.style.transform;
      p.style.transition = 'transform .82s cubic-bezier(.4,.1,.3,1)';
      p.style.transform = base + ' rotate(360deg)';
      setTimeout(()=>{ p.style.transition=''; p.style.transform = base; p.classList.remove('roll'); }, 840);
    });
  })();

  // ── AC. 오래 유휴 → 코끼리 산책 (밤/궂은 날 무관, 낮은 확률) ──
  (function(){
    if(rm) return;
    let t;
    function arm(){ clearTimeout(t); t = setTimeout(()=>{
      if(scrollY > 60 || document.hidden || Math.random() > 0.32){ arm(); return; }
      const el = document.createElement('div'); el.className = 'ele'; el.setAttribute('aria-hidden','true'); el.textContent = '🐘';
      document.body.appendChild(el); setTimeout(()=> el.remove(), 7000);
      arm();
    }, 45000); }
    ['touchstart','click','scroll','keydown'].forEach(ev=> addEventListener(ev, arm, {passive:true}));
    arm();
  })();

  // ── AD. 월 구분선 탭 → 테마 이모지 분출 ──
  (function(){
    const sets = [
      ['🥥','🌴','🏖️','🐚','🩴'],   // iA 파타야
      ['🏙️','🛺','🏯','🌃','🍜'],   // iB 방콕
      ['🎍','✨','🎊','🧧','🥮'],   // iC January
    ];
    document.querySelectorAll('#itin .mdiv').forEach((d,i)=>{
      d.style.cursor = 'pointer';
      d.addEventListener('click', ()=>{ haptic('tap'); emojiRain(sets[i] || ['✈️','🌴'], 9); });
    });
  })();

  // ── AE. 골퍼 이름칩 롱프레스 → 라운드 수 뱃지 ──
  (function(){
    if(typeof GOLF === 'undefined') return;
    const cnt = {};
    GOLF.forEach(g=> g.p.forEach(p=> cnt[p] = (cnt[p]||0) + 1));
    document.querySelectorAll('#golf .gcard .ppl .av').forEach(av=>{
      let hold;
      av.addEventListener('pointerdown', ()=>{
        hold = setTimeout(()=>{
          const name = av.textContent.trim(), n = cnt[name]; if(!n) return;
          const r = av.getBoundingClientRect();
          const b = document.createElement('div'); b.className = 'rbadge'; b.textContent = n + ' R';
          b.style.left = (r.left + r.width/2 - 15) + 'px';
          b.style.top = (r.top - 24) + 'px';
          document.body.appendChild(b); setTimeout(()=> b.remove(), 1500);
          haptic('ok');
        }, 480);
      });
      ['pointerup','pointerleave','pointercancel'].forEach(ev=> av.addEventListener(ev, ()=> clearTimeout(hold)));
    });
  })();

  // ── AF. 숙소·일정·할일 제목 이모지 탭 → 각 테마 반응 (골프 S · 정산 P3와 세트) ──
  (function(){
    const acts = {
      stay: ()=>{ const s = document.createElement('div'); s.className = 'stamp'; s.textContent = '✓ CHECK-IN';
        document.body.appendChild(s); setTimeout(()=> s.remove(), 1300); },
      itin: ()=> emojiRain(['📄','🗓️','✏️','📌'], 7),
      todo: ()=> emojiRain(['✔️','✅','🎯','🙌'], 7),
    };
    ['stay','itin','todo'].forEach(k=>{
      const e = document.querySelector('#'+k+' .sec .e'); if(!e) return;
      e.style.display = 'inline-block';
      e.addEventListener('click', ()=>{
        haptic('tap');
        if(rm) return;
        e.classList.remove('wig'); void e.offsetWidth; e.classList.add('wig');
        acts[k]();
      });
    });
  })();

  // ── AG. D-day 한 자리 수 → 카운트다운 링 골드 펄스 (설렘) ──
  (function(){
    const cd = $('cd'); if(!cd || typeof tripDate !== 'function') return;
    const dep = tripDate('depart'), now = new Date();
    const days = Math.ceil((dep - now) / 864e5);
    if(now < dep && days >= 1 && days <= 9) cd.classList.add('almost');
  })();

  // ── AH. 태국 밤(현지 19~새벽5시) · 첫 화면 유휴 → 별똥별 ──
  (function(){
    const hero = document.querySelector('header.hero'); if(!hero || rm) return;
    let t;
    function arm(){ clearTimeout(t); t = setTimeout(()=>{
      const h = (new Date().getUTCHours() + 7) % 24;
      if(scrollY > 44 || document.hidden || !(h >= 19 || h < 5) || Math.random() > 0.5){ arm(); return; }
      const s = document.createElement('i'); s.className = 'shootstar';
      s.style.top = (3 + Math.random()*17) + '%';
      hero.appendChild(s); setTimeout(()=> s.remove(), 1100);
      arm();
    }, 30000); }
    ['touchstart','click','scroll'].forEach(ev=> addEventListener(ev, arm, {passive:true}));
    arm();
  })();

  // ── AI. 주소/정산 메시지 복사 성공 → 버튼에서 미니 컨페티 (외부 핸들러가 호출) ──
  window.__confettiAt = (el)=>{
    if(rm || !el) return;
    const r = el.getBoundingClientRect();
    confetti(r.left + r.width/2, r.top + 4, 10, 52);
  };

}
// 첫 페인트·상호작용을 막지 않도록 유휴 시간(없으면 250ms 후)에 초기화
(window.requestIdleCallback || (cb => setTimeout(cb, 250)))(__initFunElements, { timeout: 1500 });

// ── 홈 화면에 앱으로 저장 (할 일 탭 하단) ──
(function(){
  const box=$('installBox'), btn=$('ibBtn'), title=$('ibTitle'), desc=$('ibDesc');
  if(!box) return;
  const show = ()=>{ box.hidden=false; };
  const done = (t,d)=>{ show(); title.textContent=t; desc.textContent=d; btn.hidden=true; };

  // 이미 설치(스탠드얼론)로 열림
  if(matchMedia('(display-mode: standalone)').matches || navigator.standalone){
    done('✅ 앱으로 저장됨', '앱 아이콘으로 잘 쓰고 계세요');
    return;
  }
  const ua = navigator.userAgent;
  const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  const isAndroid = /Android/.test(ua);

  function wirePrompt(){
    if(!window.__bip) return false;
    show(); btn.hidden=false; btn.textContent='앱으로 저장';
    title.textContent='📱 앱으로 저장';
    desc.textContent='이 일정판을 앱으로 저장하면 홈 화면에서 바로 열려요';
    btn.onclick = async ()=>{
      haptic('tap');
      const bip = window.__bip; if(!bip) return;
      bip.prompt();
      let outcome='dismissed';
      try{ outcome=(await bip.userChoice).outcome; }catch(e){}
      window.__bip=null;
      if(outcome==='accepted') done('✅ 저장되었어요', '홈 화면에서 앱 아이콘을 확인하세요');
    };
    return true;
  }
  addEventListener('bip', ()=>{
    if(!window.__bip){ done('✅ 앱으로 저장됨', '앱 아이콘으로 잘 쓰고 계세요'); }
    else wirePrompt();
  });

  if(wirePrompt()) return;

  // beforeinstallprompt가 없는 경우 — 브라우저별 수동 안내
  if(isIOS){
    show(); btn.hidden=true;
    title.textContent='📱 앱으로 저장';
    desc.innerHTML='Safari 하단 <b>공유</b> <span class="ib-ic">⬆️</span> 버튼 → <b>홈 화면에 추가</b> 를 누르세요';
  } else {
    // Android(프롬프트 대기) 또는 기타 브라우저 — 잠시 후에도 프롬프트 없으면 메뉴 안내
    setTimeout(()=>{
      if(wirePrompt()) return;
      show(); btn.hidden=true;
      title.textContent='📱 앱으로 저장';
      desc.innerHTML = isAndroid
        ? 'Chrome 우측 상단 <b>메뉴</b>(점 3개) → <b>설치 및 바로가기 만들기</b> (또는 앱 설치 · 홈 화면에 추가)'
        : '브라우저 메뉴에서 <b>설치</b> / <b>홈 화면에 추가</b> 항목을 선택하세요';
    }, 1800);
  }
})();

/* ── 기사님께 보여주기: 영어 이름·주소를 크게, 태국어 한마디와 함께. 열려 있는 동안 화면이 꺼지지 않아요 ── */
(function(){
  let sc = null, prev = null, wl = null, moreFn = null;
  const SAY = [
    ['ไปที่นี่ครับ/ค่ะ', '빠이 티니 크랍/카', '여기로 가 주세요'],
    ['เปิดมิเตอร์ด้วยครับ/ค่ะ', '쁘읻 미떠 두어이 크랍/카', '미터기를 켜 주세요'],
    ['ขอบคุณครับ/ค่ะ', '컵쿤 크랍/카', '고맙습니다']
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function lock(){ try{ wl = await navigator.wakeLock.request('screen'); return true; }catch(e){ return false; } }
  function unlock(){ try{ wl && wl.release(); }catch(e){} wl = null; }
  function build(){
    sc = document.createElement('div'); sc.className = 'wn-scrim'; sc.hidden = true;
    sc.innerHTML = '<div class="wn-sheet drv" role="dialog" aria-modal="true" aria-labelledby="drvName">' +
      '<div class="drv-body"><h2 class="drv-name" id="drvName"></h2><p class="drv-addr" id="drvAddr"></p>' +
      '<ul class="drv-say">' + SAY.map(s => `<li><span class="drv-th" lang="th">${s[0]}</span><span class="drv-rm">${s[1]} · ${s[2]}</span></li>`).join('') + '</ul>' +
      '<p class="drv-wake" id="drvWake" role="status"></p></div>' +
      '<button class="wn-close wn-ghost mt9" type="button" id="drvMore" hidden>다른 숙소 보기</button>' +
      '<button class="wn-close" type="button" id="drvOk">닫기</button></div>';
    document.body.appendChild(sc);
    $('drvOk').addEventListener('click', close);
    $('drvMore').addEventListener('click', () => { const f = moreFn; close(); if(f) setTimeout(f, 200); });
    sc.addEventListener('click', e => { if(e.target === sc) close(); });
    onKey(e => {
      if(sc.hidden) return;
      if(e.key === 'Escape') close();
      else if(e.key === 'Tab'){ const f = [...sc.querySelectorAll('button:not([hidden])')], n = f.length, cur = f.indexOf(document.activeElement); if(cur === -1 || (!e.shiftKey && cur === n - 1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); } }
    });
    document.addEventListener('visibilitychange', () => { if(!sc.hidden && document.visibilityState === 'visible') lock(); });
  }
  async function open(name, addr, opt){
    if(!sc) build();
    moreFn = opt && opt.more || null; $('drvMore').hidden = !moreFn;
    if(addr.indexOf(name) === 0) addr = addr.slice(name.length).replace(/^[,\s]+/, '');
    $('drvName').textContent = name; $('drvAddr').textContent = addr;
    prev = document.activeElement; sc.hidden = false; document.documentElement.style.overflow = 'hidden';
    void sc.offsetHeight; sc.classList.add('on'); try{ $('drvOk').focus({ preventScroll: true }); }catch(e){}
    haptic('ok');
    requestAnimationFrame(() => { const b = sc.querySelector('.drv-body'); if(b.scrollHeight > b.clientHeight + 1){ b.tabIndex = 0; b.setAttribute('role', 'group'); b.setAttribute('aria-label', '기사님께 보여줄 내용'); } else b.removeAttribute('tabindex'); });
    $('drvWake').textContent = (await lock()) ? '화면이 꺼지지 않게 켜 두었어요' : '';
  }
  function close(){
    if(!sc || sc.hidden) return;
    sc.classList.remove('on'); document.documentElement.style.overflow = ''; unlock();
    setTimeout(() => { sc.hidden = true; }, 340);
    try{ prev && prev.focus && prev.focus(); }catch(e){}
    haptic('tap');
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-driver]'); if(b) open(b.dataset.name || '', b.dataset.addr || ''); });
  window.__showDriver = open;
})();

/* ── 홈 화면 아이콘을 길게 눌러 바로 열기: #open-food / #open-score ── */
(function(){
  const GO = { 'open-food': '__openFoodMap', 'open-score': '__openScore' };
  const h = (location.hash || '').slice(1), fn = GO[h]; if(!fn) return;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  setTimeout(() => { if(typeof window[fn] === 'function') window[fn](); }, 900);
})();

/* ── 인터넷이 끊기면 위에 띠로 알려요 (날씨·환율·소식·지도가 조용히 실패하지 않게) ── */
(function(){
  const bar = $('offBar'); if(!bar) return;
  const upd = () => { const was = !bar.hidden, off = navigator.onLine === false; bar.hidden = !off; if(was && !off && typeof window.__toast === 'function') window.__toast('📶', '다시 연결됐어요', 2400); };
  addEventListener('online', upd); addEventListener('offline', upd); upd();
})();

/* ── 여행 중에만 덱에 끼는 카드: 날씨 맞춤 · 숙소로 가기 · 오늘의 한 장 ── */
(function(){
  const wxc = $('wxCard'), home = $('homeCard'), day = $('dayCard'), sun = $('sunCard'); if(!wxc || !home || !day || !sun) return;
  const inTrip = () => { const n = Date.now(); return n >= tripDate('depart').getTime() && n <= tripDate('end', true).getTime(); };
  const city = () => Date.now() >= tripDate('bkkFrom').getTime() ? 'bkk' : 'pat';
  const STAYS = { pat: ['thongbura', 'holidayinn'], bkk: ['tinidee', 'gcp', 'oakwood'] };
  const WX = {
    rain:   ['🌧️', '비 오는 날엔 실내로', '맛집·카페·실내 볼거리 골라 보기'],
    storm:  ['⛈️', '비바람이 센 날이에요', '무리하지 말고 실내 맛집을 골라 보세요'],
    sunny:  ['☀️', '햇볕이 좋은 날이에요', '한낮엔 시원한 곳, 저녁엔 야시장 어때요'],
    cloudy: ['⛅', '구름 낀 날이에요', '걷기 좋은 날 · 볼거리 구경 어때요'],
  };
  // 이름 → 오늘 묵는 숙소 (숙소·멤버 탭의 예약 기준)
  const GCP_FROM = new Date('2026-12-30T00:00:00+07:00').getTime();
  const stayFor = name => {
    const bkk = Date.now() >= tripDate('bkkFrom').getTime();
    if(['윤우열', '정유경', '정유현', '장모님'].includes(name)) return bkk ? 'tinidee' : 'thongbura';
    if(name === '김태기') return 'thongbura';
    if(name === '윤성욱') return bkk ? 'oakwood' : 'holidayinn';
    if(['이준영', '박지해', '이동현'].includes(name)) return Date.now() >= GCP_FROM ? 'gcp' : 'tinidee';
    return null;
  };
  const hm = m => { m = Math.round(m); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const dur = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${m}분`; };
  function sunNow(){
    const c = city() === 'pat' ? [12.93, 100.88] : [13.75, 100.5], t = new Date(Date.now() + 7 * 36e5), now = t.getUTCHours() * 60 + t.getUTCMinutes();
    const [rise, set] = sunTimes(c[0], c[1], t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    let e, s;
    if(now < rise) { const mo = moonInfo(Date.now()); e = now < rise - 40 ? mo.e : '🌅'; s = `일출 ${hm(rise)} · ${dur(rise - now)} 뒤${now < rise - 40 ? ' · ' + mo.n : ''}`; }
    else if(now < set - 90) { e = '☀️'; s = `일몰 ${hm(set)} · ${dur(set - now)} 남았어요`; }
    else if(now < set) { e = '🌇'; s = `일몰 ${hm(set)} · 노을까지 ${dur(set - now)}`; }
    else if(now < set + 40) { e = '🌆'; s = `일몰 ${hm(set)} · 해가 졌어요`; }
    else { const [r2] = sunTimes(c[0], c[1], t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate() + 1), mo = moonInfo(Date.now()); e = mo.e; s = `${mo.n} · 내일 일출 ${hm(r2)}`; }
    return { e, s, set };
  }
  function paintSun(){ const r = sunNow(); $('scE').textContent = r.e; $('scT').textContent = r.s; sun.setAttribute('aria-label', r.s); }
  sun.addEventListener('click', () => { haptic('tap'); const r = sunNow(); window.__toast('🌇', `사진은 해 지기 1시간 전부터가 가장 예뻐요 (${hm(r.set - 60)}~${hm(r.set)})`, 4200); });
  function paint(){
    const trip = inTrip(), g = (document.querySelector('header.hero') || {}).dataset && document.querySelector('header.hero').dataset.wx;
    home.hidden = day.hidden = sun.hidden = !trip;
    const mine = store.myName && stayFor(store.myName);
    $('hmT').textContent = mine ? `${store.myName}님 숙소 · ${PLACES[mine].ko} — 바로 보여주기` : (city() === 'pat' ? '파타야' : '방콕') + ' 숙소 ' + STAYS[city()].length + '곳 중 골라서 기사님께 보여주기';
    if(trip) paintSun();
    const w = WX[g]; wxc.hidden = !(trip && w);
    if(w){ $('wcE').textContent = w[0]; $('wcT').textContent = w[1] + ' · ' + w[2]; wxc.setAttribute('aria-label', w[1]); }
  }
  paint(); document.addEventListener('wx:updated', paint); setInterval(paint, 6e5);
  wxc.addEventListener('click', () => { haptic('tap'); window.__openFoodMap(); });
  day.addEventListener('click', () => { haptic('tap'); window.__dayCard(); });

  // 숙소 고르기: 고르면 그 숙소의 영어 이름·주소를 크게 보여줘요
  let sc = null, prev = null;
  function build(){
    sc = document.createElement('div'); sc.className = 'wn-scrim'; sc.hidden = true;
    sc.innerHTML = '<div class="wn-sheet" role="dialog" aria-modal="true" aria-labelledby="spT"><div class="wn-head"><h2 class="wn-title" id="spT">어느 숙소로 갈까요?</h2></div><p class="wn-sub" id="spS"></p><div class="stay-pick" id="spList"></div><p class="wn-sub mt9">나는 누구예요? 알려 주시면 내 숙소로 바로 가요</p><div class="whoami-chips" id="spWho"></div><button class="wn-close wn-ghost" type="button" id="spOk">닫기</button></div>';
    document.body.appendChild(sc);
    $('spOk').addEventListener('click', close); sc.addEventListener('click', e => { if(e.target === sc) close(); });
    $('spWho').addEventListener('click', e => {
      const b = e.target.closest('.whoami-chip'); if(!b) return;
      store.myName = store.myName === b.dataset.n ? null : b.dataset.n; saveStore(); haptic('tap');
      if(window.__markMine) window.__markMine(); if(window.__greet) window.__greet(); paint(); fill();
      if(typeof renderWhoami === 'function') try{ renderWhoami(); updateMineLine(); }catch(err){}
      const again = $('spWho').querySelector(`[data-n="${b.dataset.n}"]`); if(again) try{ again.focus({ preventScroll: true }); }catch(err){}
    });
    $('spList').addEventListener('click', e => {
      const b = e.target.closest('[data-stay]'); if(!b) return; const p = PLACES[b.dataset.stay]; if(!p) return;
      close(true); setTimeout(() => window.__showDriver(p.en, grabAddr(p)), 120);
    });
    onKey(e => { if(sc.hidden) return; if(e.key === 'Escape') close(); else if(e.key === 'Tab'){ const f = [...sc.querySelectorAll('button')], n = f.length, cur = f.indexOf(document.activeElement); if(cur === -1 || (!e.shiftKey && cur === n - 1) || (e.shiftKey && cur === 0)){ e.preventDefault(); f[e.shiftKey ? n - 1 : 0].focus(); } } });
  }
  function fill(){
    const c = city(), mine = store.myName && stayFor(store.myName);
    $('spS').textContent = (c === 'pat' ? '파타야' : '방콕') + ' 숙소 · 누르면 영어 이름과 주소가 크게 떠요';
    const order = STAYS[c].slice().sort((a, b) => (a === mine ? 0 : 1) - (b === mine ? 0 : 1));
    $('spList').innerHTML = order.map(id => `<button class="wn-close wn-ghost" type="button" data-stay="${id}">${id === mine ? '⭐ 내 숙소 · ' : '🏠 '}${PLACES[id].ko}</button>`).join('');
    $('spWho').innerHTML = FAMS.flatMap(f => f.rows).map(r => `<button class="whoami-chip${r.n === store.myName ? ' on' : ''}" type="button" data-n="${r.n}" aria-pressed="${r.n === store.myName}">${r.n}</button>`).join('');
  }
  function openPicker(){
    if(!sc) build(); fill();
    prev = document.activeElement; sc.hidden = false; document.documentElement.style.overflow = 'hidden'; void sc.offsetHeight; sc.classList.add('on');
    try{ sc.querySelector('[data-stay]').focus({ preventScroll: true }); }catch(e){}
  }
  function close(keep){
    if(!sc || sc.hidden) return; sc.classList.remove('on'); if(keep !== true) document.documentElement.style.overflow = '';
    setTimeout(() => { sc.hidden = true; }, 340); if(keep !== true){ try{ prev && prev.focus && prev.focus(); }catch(e){} haptic('tap'); }
  }
  home.addEventListener('click', () => {
    haptic('tap'); const id = store.myName && stayFor(store.myName);
    if(id) window.__showDriver(PLACES[id].en, grabAddr(PLACES[id]), { more: openPicker }); else openPicker();
  });
})();

/* ── "나" 모드: 내가 누군지 고르면 내 라운드에 표시하고 인사말에 이름을 불러줘요 ── */
(function(){
  window.__markMine = () => { const me = store.myName; document.querySelectorAll('.gcard[data-p]').forEach(c => c.classList.toggle('mine', !!me && c.dataset.p.split(',').includes(me))); };
  window.__markMine();
})();

/* ── 여행 중엔 "한국은 지금" 시각을 카운트다운 아래 줄에 보여줘요(집에 연락할 시간인지 바로 알 수 있게) ── */
(function(){
  const sub = $('cdSub'); if(!sub) return;
  const orig = sub.textContent, p2 = n => String(n).padStart(2, '0');
  const tick = () => {
    const n = Date.now();
    if(n < tripDate('depart').getTime() || n > tripDate('end', true).getTime()){ sub.textContent = orig; return; }
    const k = new Date(n + 9 * 36e5); sub.textContent = `🇰🇷 서울 ${p2(k.getUTCHours())}:${p2(k.getUTCMinutes())} · 한국이 2시간 빨라요`;
  };
  tick(); setInterval(tick, 30000);
})();

/* ── 히어로 연출: 도시 실루엣(파타야 야자수·방콕 스카이라인) · 더운 날 아지랑이 · 폰 기울이면 층이 움직임 ── */
(function(){
  const hero = document.querySelector('header.hero'); if(!hero) return;
  const sync = () => {
    const c = document.querySelector('.wx-c.on'); hero.dataset.city = c && c.dataset.city === '방콕' ? 'bkk' : 'pat';
    const t = parseInt(($('wxTemp') || {}).textContent, 10);
    if(t >= 32) hero.dataset.heat = '1'; else delete hero.dataset.heat;
  };
  sync(); document.addEventListener('wx:updated', sync);

  // 기울이기: 안드로이드는 바로, 아이폰은 켜기 버튼을 눌러 허용했을 때만(권한 창은 눌러야 떠요)
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, row = $('tiltRow'), btn = $('tiltBtn');
  if(rm || !('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches) return;
  const needPerm = typeof DeviceOrientationEvent.requestPermission === 'function', KEY = 'thai2026_tilt';
  let on = false, b0 = null, raf = 0, tx = 0, ty = 0;
  const apply = () => { raf = 0; hero.style.setProperty('--tx', tx.toFixed(1)); hero.style.setProperty('--ty', ty.toFixed(1)); };
  const onO = e => {
    if(e.gamma == null || e.beta == null) return; if(b0 == null) b0 = e.beta;
    tx = Math.max(-24, Math.min(24, e.gamma)) / 24 * 10; ty = Math.max(-24, Math.min(24, e.beta - b0)) / 24 * 6;
    if(!raf) raf = requestAnimationFrame(apply);
  };
  const paint = () => { if(btn){ btn.setAttribute('aria-pressed', String(on)); btn.textContent = '📱 폰을 기울이면 히어로가 움직여요 · ' + (on ? '켜짐' : '꺼짐'); } };
  const enable = () => { if(on) return; on = true; b0 = null; addEventListener('deviceorientation', onO, { passive: true }); paint(); };
  const disable = () => { on = false; removeEventListener('deviceorientation', onO); b0 = null; tx = ty = 0; apply(); paint(); };
  let pref = null; try{ pref = localStorage.getItem(KEY); }catch(e){}
  if(row) row.hidden = false; paint();
  if(pref === 'on' || (pref == null && !needPerm)) enable();
  if(btn) btn.addEventListener('click', async () => {
    haptic('tap');
    if(on){ disable(); try{ localStorage.setItem(KEY, 'off'); }catch(e){} return; }
    if(needPerm){ try{ if(await DeviceOrientationEvent.requestPermission() !== 'granted') return; }catch(e){ return; } }
    enable(); try{ localStorage.setItem(KEY, 'on'); }catch(e){}
  });
})();

/* ── 히어로가 화면 밖으로 스크롤되면 그 안의 애니메이션을 멈춰요(배터리·프레임) ── */
(function(){
  const hero = document.querySelector('header.hero'); if(!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => es.forEach(e => hero.classList.toggle('hero-off', !e.isIntersecting)), { threshold: 0 }).observe(hero);
})();
