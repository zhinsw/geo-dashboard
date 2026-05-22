import { useState, useEffect, useCallback, useRef } from "react";

const TEAMS = ["운영팀", "개발팀", "법무팀", "데이터팀", "PR팀", "디자인팀", "HR팀"];

const TEAM_COLORS = {
  "운영팀":  { bg:"#EEF2FF", text:"#3730A3", border:"#C7D2FE" },
  "개발팀":  { bg:"#F0FDF4", text:"#166534", border:"#BBF7D0" },
  "법무팀":  { bg:"#FFF7ED", text:"#9A3412", border:"#FED7AA" },
  "데이터팀":{ bg:"#F0F9FF", text:"#0C4A6E", border:"#BAE6FD" },
  "PR팀":   { bg:"#FDF4FF", text:"#7E22CE", border:"#E9D5FF" },
  "디자인팀":{ bg:"#FFF1F2", text:"#9F1239", border:"#FECDD3" },
  "HR팀":   { bg:"#F0FDFA", text:"#134E4A", border:"#99F6E4" },
};

const STATUS_CONFIG = {
  "미시작": { color:"#94A3B8", bg:"#F8FAFC", border:"#E2E8F0" },
  "진행중": { color:"#D97706", bg:"#FFFBEB", border:"#FDE68A" },
  "완료":   { color:"#059669", bg:"#F0FDF4", border:"#A7F3D0" },
  "보류":   { color:"#DC2626", bg:"#FEF2F2", border:"#FECACA" },
};

const PRIORITY_CONFIG = {
  P0: { color:"#DC2626", bg:"#FEF2F2", border:"#FECACA", label:"🔴 P0" },
  P1: { color:"#D97706", bg:"#FFFBEB", border:"#FDE68A", label:"🟡 P1" },
  P2: { color:"#059669", bg:"#F0FDF4", border:"#A7F3D0", label:"🟢 P2" },
};

const ITEMS = [
  {
    id:1, priority:"P0", name:"앱마켓 4종 문구 최신화", week:"W1", eta:"3 영업일",
    bg:"현재 구글플레이 보호자 앱 설명에 \"5년 연속 소비자만족도 1위\", \"누적 50만 회원\" 문구가 잡혀 있어 공식 홈페이지(6년 연속, 82만+)와 불일치. GEO 분석에서 채널 간 메시지 충돌이 신뢰도 저하 원인으로 지목됨.",
    todos:["Google Play 보호자 앱 설명 문구 교체 (표준 문구 적용)","Google Play 케어메이트 앱 설명 문구 교체 (공급자 관점 별도 작성)","Apple App Store 보호자 앱 설명 문구 교체","Apple App Store 케어메이트 앱 설명 문구 교체","영문 앱마켓 첫 문장 교체 (기준 문장 적용)","업데이트 전/후 스크린샷 비교 보고서 작성","다음 분기 정기 업데이트 일정 수립"],
    outputs:["4개 앱마켓 페이지 문구 업데이트 완료","케어메이트용 앱 버전 문구 별도 작성","업데이트 전/후 스크린샷 비교 보고서","다음 분기 정기 업데이트 일정표"],
    collab:["앱 운영자"], defaultTeams:["운영팀"],
  },
  {
    id:2, priority:"P0", name:"\"1위\" 표현 사내 가이드라인 배포", week:"W1", eta:"3 영업일",
    bg:"표시광고법 §3 부당광고 리스크 확인 (과징금 최대 2억 600만 원 사례). 현재 채널별로 \"6년 연속 1위\", \"5년 연속 1위\" 등 연차 불일치 + 출처 미명시 표현이 산재되어 있음.",
    todos:["\"1위 표현 가이드라인 v1\" Word 문서 작성","승인된 표현 5종 정리 (출처+기간+카테고리 3요소 포함)","금지 표현 목록 정리","외부 채널별 적용 매핑표 작성","분기별 출처 데이터 업데이트 일정표 작성","법무(GC 오학준) 검수 요청","전 직원 배포 + 외주 작성자 전달 시스템 마련"],
    outputs:["\"1위 표현 가이드라인 v1\" Word 문서","외부 채널별 적용 매핑표","분기별 출처 데이터 업데이트 일정","외주 콘텐츠 작성자 전달 시스템"],
    collab:["법무팀(GC 오학준)"], defaultTeams:["운영팀"],
  },
  {
    id:3, priority:"P0", name:"회사 정의 문장 5채널 통일", week:"W1", eta:"5 영업일",
    bg:"NotebookLM 분석 결과 회사 정의 문장이 채널별로 분기되어 있음. GEO 4엔진이 케어네이션을 \"간병 매칭 앱\"으로 좁게 인식하는 핵심 원인.",
    todos:["공식 홈페이지(한국어) 문장 교체 → 개발팀 인계","영문 페이지 문장 교체 → 개발팀 인계","앱마켓 문장 교체 (01번 작업과 병행)","보도자료 Boilerplate 표준화","LinkedIn·Crunchbase 영문 문장 교체","채널별 적용 전/후 스크린샷 수집","분기별 업데이트 SOP 문서 작성","사내 전 직원 대상 표준 문장 가이드 공유"],
    outputs:["5개 채널 문장 교체 완료","채널별 적용 전/후 스크린샷","분기별 업데이트 SOP 문서"],
    collab:["개발팀","PR팀"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:4, priority:"P1", name:"방문요양 콘텐츠 클러스터 6종 작성", week:"W2~W3", eta:"10 영업일",
    bg:"GEO 4엔진 결과 방문요양 카테고리 #1율 0%. 케어링이 별도 랜딩+후기+가이드 허브로 운영 중. 케어네이션은 /service/longterm-care 단일 페이지만 운영.",
    todos:["장기요양등급 신청 방법 (2000자+) 초안 작성","방문요양 본인부담금 계산 (1800자+) 초안 작성","가족요양 60분·90분 조건 (1500자+) 초안 작성","요양보호사 매칭 방법 (1500자+) 초안 작성","주간보호 vs 방문요양 비교 (1500자+) 초안 작성","재가센터 선택 기준 (1500자+) 초안 작성","각 콘텐츠당 FAQ 7~10개 + 메타 설명 + title 작성","내부 링크 3~5개 설계","외부 신뢰 출처 인용 (보건복지부, 국민건강보험공단)","개발팀 인계 (페이지 신설)","발행 후 GSC 인덱싱 확인"],
    outputs:["6개 콘텐츠 초안 (Google Docs)","각 콘텐츠당 FAQ 7~10개 + 메타 설명 + title","개발팀 인계 완료","발행 후 GSC 인덱싱 확인"],
    collab:["개발팀","데이터팀"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:5, priority:"P1", name:"시니어하우징 콘텐츠 4종 작성", week:"W2~W3", eta:"8 영업일",
    bg:"GEO 시니어하우징 카테고리 #1율 0% + 케어닥이 carehome 브랜드로 독점. 케어네이션은 직접 운영하지 않으므로 \"시설 정보 + 매칭 라우팅 플랫폼\" 관점으로 콘텐츠 작성.",
    todos:["시니어 하우징 종류와 선택 가이드 작성","프리미엄 요양원 vs 일반 요양원 비교 작성","케어홈 입소 절차 및 비용 가이드 작성","도심형 vs 교외형 시니어 시설 비교 작성","시설 정보 비교 표 (객관적 데이터 기준) 작성","직접 운영하지 않는다는 점 명확 표시 확인","경쟁사 브랜드 직접 비교 금지 확인 (공정거래법 §23)","개발팀 인계 (/service/senior-housing 페이지)"],
    outputs:["4개 콘텐츠 초안","/service/senior-housing 페이지 콘텐츠 (개발팀 인계)","시설 정보 비교 표"],
    collab:["개발팀"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:6, priority:"P1", name:"외부 DB 5개 회사 정보 통일", week:"W3~W4", eta:"10 영업일",
    bg:"GPT 분석 결과 케어닥은 LinkedIn에서 메시지 일관 사용. 케어네이션은 외부 DB 5개에서 회사 정보가 분산. Series C Due Diligence 시 투자자가 가장 먼저 확인하는 채널.",
    todos:["LinkedIn 회사 소개 업데이트","Crunchbase 프로필 업데이트","TheVC 프로필 업데이트","PitchBook 업데이트 (한국 액세스 경로 사전 확인)","Tracxn 업데이트","각 DB: Key Facts 영문 반영 (회원 82만+, 매출 86.6억, 거래액 603억)","Founders 정보 입력 (김건원 대표 + 서대건 각자대표)","Funding 정보 (Series C 진행 중) 표기","변경 전/후 비교 보고서 작성","분기별 정기 업데이트 일정 수립"],
    outputs:["5개 외부 DB 업데이트 완료 스크린샷","변경 전/후 비교 보고서","분기별 정기 업데이트 일정"],
    collab:["PR팀"], defaultTeams:["운영팀","PR팀"],
  },
  {
    id:7, priority:"P1", name:"위키백과 \"논란\" 섹션 대응", week:"W3~W4", eta:"10 영업일",
    bg:"한국어 위키백과 케어네이션 페이지에 \"논란/경쟁사와의 법적 분쟁/기술 및 서비스 유사성 논란\" 섹션 존재. LLM 학습 데이터 핵심 소스이자 Series C Due Diligence 시 투자자 최우선 확인 자료.",
    todos:["위키백과 \"논란\" 섹션 전문 분석 (사실관계·출처·편향성)","나무위키 \"케어네이션\" 페이지 동일 점검","케어닥 위키백과 페이지 케어네이션 언급 부분 점검","토론란(Talk Page) 공식 정정 요청 5건 이상 작성","데이터팀과 변경 모니터링 시스템 구축","IR Due Diligence용 사실관계 자료 정리 (법무 협업)"],
    outputs:["위키백과/나무위키 \"논란\" 섹션 분석 보고서","정정 요청 토론란 글 5건+","변경 모니터링 시스템","IR Due Diligence용 사실관계 자료"],
    collab:["데이터팀","법무팀"], defaultTeams:["운영팀","데이터팀"],
  },
  {
    id:8, priority:"P2", name:"2025 케어네이션 돌봄 데이터 리포트 랜딩페이지", week:"W4~W6", eta:"15 영업일",
    bg:"케어네이션의 가장 강력한 GEO 자산은 객관적 숫자(회원 82만+, 거래액 603억, 다운로드 205만). 이를 하나의 독립 랜딩페이지로 정리하면 LLM이 인용하기 가장 좋은 구조가 됨.",
    todos:["페이지 콘텐츠 작성 (약 3000자, 6개 섹션)","데이터 시각화 5개 기획","모든 숫자에 기준일·출처·산정방식 표기","FAQPage JSON-LD 5~7개 Q 작성","PDF 다운로드 버전 기획 (24페이지+)","카드뉴스 10장 제작 (SNS 배포용)","보도자료 작성 (전자신문·벤처스퀘어·플래텀 동시 배포)","개발팀 인계 (/insights/2025-care-data-report)"],
    outputs:["랜딩페이지 콘텐츠 + 디자인","PDF 다운로드 버전 (24페이지+)","카드뉴스 10장","보도자료"],
    collab:["데이터팀","개발팀","디자인팀"], defaultTeams:["운영팀","데이터팀"],
  },
  {
    id:9, priority:"P2", name:"케어메이트 채용 퍼널 분리 (Honor 모델)", week:"W5~W7", eta:"15 영업일",
    bg:"Honor는 보호자용 브랜드 퍼널과 Care Pro 채용 퍼널을 도메인 레벨에서 분리. 케어네이션은 케어메이트 채용 메시지가 보호자 메시지와 혼재되어 양쪽 SEO 효율이 저하된 상태.",
    todos:["케어메이트 전용 서브도메인 검토 (caregiver.carenation.kr)","케어메이트 등록 절차 가이드 작성","케어메이트 수익 구조 안내 페이지 작성","케어메이트 교육·자격 지원 프로그램 안내 작성","케어메이트 후기 + 성공 사례 콘텐츠 작성","케어메이트 채용 키워드 20개 발굴","개발팀 인계 (랜딩 5~6개 페이지 신설 + Google for Jobs schema)"],
    outputs:["케어메이트 전용 랜딩 5~6개 페이지","케어메이트 채용 키워드 20개 콘텐츠 적용","Google for Jobs schema 적용 확인"],
    collab:["개발팀","HR팀"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:10, priority:"P2", name:"지역 랜딩 페이지 — 서울 25개 구 (Care.com 모델)", week:"W5~W8", eta:"20 영업일",
    bg:"Care.com 모델은 카테고리×지역×비용 가이드 롱테일 콘텐츠 대량 생산으로 검색 점유율 확보. 케어네이션은 \"서울 강남구 간병인\" 등 지역 키워드 검색에서 노출이 약함.",
    todos:["서울 25개 구 URL 구조 설계 (/service/protector/seoul/{gu})","각 페이지 콘텐츠 작성 (800자+ × 25개)","지역 소개 + 해당 지역 매칭 통계 + 케어메이트 수 + FAQ 구성","개발팀 인계 (25개 URL 생성 + Local Business Schema)","Google My Business 연동 (가능한 지역)","발행 후 GSC 인덱싱 확인"],
    outputs:["서울 25개 구 지역 랜딩 페이지","각 페이지당 800자+ 콘텐츠","Local Business Schema 적용 확인"],
    collab:["개발팀"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:11, priority:"P2", name:"케어네이션 케어 모델 Thought Leadership (Buurtzorg 모델)", week:"W6~W8", eta:"15 영업일",
    bg:"Buurtzorg는 자사 돌봄 모델 자체를 설명하는 페이지를 두고 thought leadership 콘텐츠로 전환. 케어네이션도 \"3-Layer BM\"(매칭+SaaS+핀테크) 모델을 정식 명명하고 사이트에 페이지 신설 필요.",
    todos:["\"케어네이션 모델\" 또는 \"3-Layer Care Platform\" 정식 명명 확정","/about/carenation-model 페이지 콘텐츠 작성 (3000자+)","모델 도식화 기획 (4개 요소 시너지 설명)","국제 비교 섹션 작성 (Honor·Care.com·Buurtzorg 차별점)","영문 페이지 작성 (글로벌 IR용)","LinkedIn thought leadership 글 시리즈 5편 작성","김건원 대표이사 직접 검토 요청"],
    outputs:["\"케어네이션 모델\" 페이지 (3000자+, 도식 5개)","영문 페이지 (글로벌 IR용)","LinkedIn thought leadership 글 시리즈 5편"],
    collab:["개발팀","디자인팀","대표이사"], defaultTeams:["운영팀","개발팀"],
  },
  {
    id:12, priority:"P2", name:"신뢰장치 메시지 전면화 (CareLinx 모델)", week:"W7~W8", eta:"10 영업일",
    bg:"CareLinx는 배경조회·훈련·실시간 가시성·보험·추천기관 보증 등 신뢰장치를 검색 랜딩 전면에 배치. 케어네이션도 신뢰장치를 보유하나 전면 노출이 약한 상태.",
    todos:["신뢰장치 메시지 7종 최종 문구 확정","메인 페이지 신뢰장치 섹션 기획 → 개발팀 인계","모든 서비스 페이지 상단 신뢰장치 배지 기획 → 개발팀 인계","신뢰장치 인포그래픽 제작 (SNS·블로그 배포용)"],
    outputs:["메인 페이지 신뢰장치 섹션 (개발팀 협업)","모든 서비스 페이지 상단 신뢰장치 배지","신뢰장치 인포그래픽 (SNS·블로그 배포용)"],
    collab:["개발팀","디자인팀"], defaultTeams:["운영팀","개발팀"],
  },
];

function initDefault(item) {
  return {
    checked: false, status: "미시작", memo: "",
    teams: [...item.defaultTeams],
    todos: item.todos.map(() => false),
    startDate: "", endDate: "",
  };
}

function TeamTag({ name }) {
  const c = TEAM_COLORS[name] || { bg:"#F1F5F9", text:"#475569", border:"#E2E8F0" };
  return (
    <span style={{ fontSize:11, padding:"2px 7px", borderRadius:6, background:c.bg, color:c.text, border:`1px solid ${c.border}`, fontWeight:500, whiteSpace:"nowrap" }}>
      {name}
    </span>
  );
}

function DateField({ label, value, onChange }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
      <label style={{ fontSize:11, color:"#94A3B8", fontWeight:600, letterSpacing:"0.04em" }}>{label}</label>
      <input
        type="date" value={value}
        onChange={e => onChange(e.target.value)}
        onClick={e => e.stopPropagation()}
        style={{ fontSize:13, padding:"6px 10px", border:"1px solid #E2E8F0", borderRadius:8, color: value ? "#1E293B" : "#94A3B8", background:"#F8FAFC", cursor:"pointer", outline:"none", width:145 }}
      />
    </div>
  );
}

function Row({ item, state, onUpdate, syncing }) {
  const [open, setOpen] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const pc = PRIORITY_CONFIG[item.priority];
  const sc = STATUS_CONFIG[state.status];
  const doneCount = state.todos.filter(Boolean).length;
  const progress = Math.round((doneCount / item.todos.length) * 100);

  function update(patch) { onUpdate(item.id, patch); }

  function toggleTodo(i) {
    const todos = [...state.todos];
    todos[i] = !todos[i];
    update({ todos });
  }

  function toggleTeam(t) {
    const teams = state.teams.includes(t) ? state.teams.filter(x => x !== t) : [...state.teams, t];
    update({ teams });
  }

  return (
    <div style={{ background:"#fff", border:"1px solid #F1F5F9", borderRadius:12, marginBottom:8, overflow:"hidden", boxShadow: open ? "0 4px 16px rgba(0,0,0,0.07)" : "none" }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{ display:"grid", gridTemplateColumns:"36px 90px 1fr 180px 90px 110px 30px", gap:10, alignItems:"center", padding:"12px 16px", cursor:"pointer", background: open ? "#F8FAFC" : "#fff" }}
      >
        <div
          onClick={e => { e.stopPropagation(); update({ checked: !state.checked }); }}
          style={{ width:20, height:20, borderRadius:6, border: state.checked ? "none" : "2px solid #CBD5E1", background: state.checked ? "#059669" : "transparent", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}
        >
          {state.checked && <span style={{ color:"#fff", fontSize:12, fontWeight:700 }}>✓</span>}
        </div>

        <span style={{ fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:20, background:pc.bg, color:pc.color, border:`1px solid ${pc.border}`, textAlign:"center" }}>
          {pc.label}
        </span>

        <div>
          <div style={{ fontSize:11, color:"#94A3B8", marginBottom:2 }}>#{String(item.id).padStart(2,"0")} · {item.week} · ETA {item.eta}</div>
          <div style={{ fontSize:14, fontWeight:600, color: state.checked ? "#94A3B8" : "#1E293B", textDecoration: state.checked ? "line-through" : "none" }}>
            {item.name}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:5 }}>
            <div style={{ flex:1, height:3, background:"#F1F5F9", borderRadius:99, overflow:"hidden" }}>
              <div style={{ width:`${progress}%`, height:"100%", background:"#059669", borderRadius:99, transition:"width .3s" }} />
            </div>
            <span style={{ fontSize:11, color:"#94A3B8" }}>{doneCount}/{item.todos.length}</span>
          </div>
        </div>

        <div style={{ display:"flex", flexWrap:"wrap", gap:4 }}>
          {state.teams.map(t => <TeamTag key={t} name={t} />)}
        </div>

        <div style={{ fontSize:11, color:"#94A3B8", lineHeight:1.7 }}>
          {state.startDate ? <div>▶ {state.startDate}</div> : <div style={{ color:"#CBD5E1" }}>시작일 미정</div>}
          {state.endDate   ? <div>■ {state.endDate}</div>   : <div style={{ color:"#CBD5E1" }}>완료일 미정</div>}
        </div>

        <select
          value={state.status}
          onClick={e => e.stopPropagation()}
          onChange={e => update({ status: e.target.value })}
          style={{ fontSize:12, padding:"4px 8px", borderRadius:8, border:`1px solid ${sc.border}`, background:sc.bg, color:sc.color, fontWeight:600, cursor:"pointer", outline:"none" }}
        >
          {Object.keys(STATUS_CONFIG).map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <span style={{ fontSize:16, color:"#CBD5E1", transform: open ? "rotate(180deg)" : "rotate(0deg)", transition:"transform .2s" }}>⌄</span>
      </div>

      {open && (
        <div style={{ padding:"20px", borderTop:"1px solid #F1F5F9", background:"#FAFBFC" }}>
          {syncing && (
            <div style={{ fontSize:11, color:"#059669", marginBottom:12, display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:"#059669", animation:"pulse 1s infinite" }} />
              Notion에 저장 중...
            </div>
          )}

          <p style={{ fontSize:13, color:"#64748B", lineHeight:1.7, marginBottom:20, background:"#fff", border:"1px solid #F1F5F9", borderRadius:8, padding:"12px 14px" }}>
            {item.bg}
          </p>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
            <div>
              <div style={{ fontSize:11, fontWeight:700, color:"#94A3B8", marginBottom:10, letterSpacing:"0.06em" }}>세부 할 일</div>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {item.todos.map((t, i) => (
                  <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", cursor:"pointer" }} onClick={() => toggleTodo(i)}>
                    <div style={{ width:16, height:16, borderRadius:4, flexShrink:0, marginTop:2, border: state.todos[i] ? "none" : "1.5px solid #CBD5E1", background: state.todos[i] ? "#059669" : "transparent", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      {state.todos[i] && <span style={{ color:"#fff", fontSize:10, fontWeight:700 }}>✓</span>}
                    </div>
                    <span style={{ fontSize:13, color: state.todos[i] ? "#94A3B8" : "#374151", textDecoration: state.todos[i] ? "line-through" : "none", lineHeight:1.5 }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div>
                <div style={{ fontSize:11, fontWeight:700, color:"#94A3B8", marginBottom:10, letterSpacing:"0.06em" }}>산출물</div>
                {item.outputs.map((o, i) => (
                  <div key={i} style={{ display:"flex", gap:6, fontSize:13, color:"#374151", marginBottom:4 }}>
                    <span style={{ color:"#CBD5E1" }}>→</span>{o}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize:11, fontWeight:700, color:"#94A3B8", marginBottom:8, letterSpacing:"0.06em" }}>협업 부서</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {item.collab.map(c => (
                    <span key={c} style={{ fontSize:12, padding:"3px 10px", borderRadius:20, background:"#E0F2FE", color:"#0C4A6E", border:"1px solid #BAE6FD" }}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display:"flex", gap:16, alignItems:"flex-end", background:"#fff", border:"1px solid #F1F5F9", borderRadius:10, padding:"14px 16px", marginBottom:16 }}>
            <span style={{ fontSize:12, fontWeight:700, color:"#94A3B8", letterSpacing:"0.06em", alignSelf:"center" }}>일정</span>
            <DateField label="시작일" value={state.startDate} onChange={v => update({ startDate: v })} />
            <span style={{ color:"#CBD5E1", fontSize:18, alignSelf:"flex-end", paddingBottom:6 }}>→</span>
            <DateField label="완료일" value={state.endDate} onChange={v => update({ endDate: v })} />
            {state.startDate && state.endDate && (
              <div style={{ alignSelf:"flex-end", paddingBottom:6, fontSize:12, color:"#059669", fontWeight:600 }}>
                {Math.ceil((new Date(state.endDate) - new Date(state.startDate)) / 86400000)}일
              </div>
            )}
          </div>

          {/* Team picker */}
          <div style={{ background:"#fff", border:"1px solid #F1F5F9", borderRadius:10, padding:"14px 16px", marginBottom:16 }}>
            <div style={{ fontSize:11, fontWeight:700, color:"#94A3B8", marginBottom:10, letterSpacing:"0.06em" }}>담당팀 설정</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {TEAMS.map(t => {
                const sel = state.teams.includes(t);
                const c = TEAM_COLORS[t] || { bg:"#F1F5F9", text:"#475569", border:"#E2E8F0" };
                return (
                  <button key={t} onClick={() => toggleTeam(t)} style={{ fontSize:12, padding:"4px 12px", borderRadius:20, cursor:"pointer", border: sel ? `1px solid ${c.border}` : "1px solid #E2E8F0", background: sel ? c.bg : "transparent", color: sel ? c.text : "#94A3B8", fontWeight: sel ? 600 : 400 }}>
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Memo */}
          <div style={{ background:"#fff", border:"1px solid #F1F5F9", borderRadius:10, padding:"14px 16px" }}>
            <div style={{ fontSize:11, fontWeight:700, color:"#94A3B8", marginBottom:8, letterSpacing:"0.06em" }}>메모</div>
            <textarea
              value={state.memo}
              onChange={e => update({ memo: e.target.value })}
              placeholder="메모를 입력하세요..."
              style={{ width:"100%", minHeight:72, resize:"vertical", border:"1px solid #E2E8F0", borderRadius:8, padding:"8px 10px", fontSize:13, color:"#374151", background:"#F8FAFC", outline:"none", fontFamily:"inherit", boxSizing:"border-box" }}
            />
            {savedMsg && <div style={{ fontSize:12, color:"#059669", fontWeight:600, marginTop:6 }}>Notion에 저장됨 ✓</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [allState, setAllState] = useState(() => {
    const s = {};
    ITEMS.forEach(item => { s[item.id] = initDefault(item); });
    return s;
  });
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);
  const [error, setError] = useState(null);
  const debounceRef = useRef({});

  // Load from Notion on mount
  useEffect(() => {
    fetch("/api/notion")
      .then(r => r.json())
      .then(rows => {
        setAllState(prev => {
          const next = { ...prev };
          rows.forEach(row => {
            if (row.itemId && next[row.itemId]) {
              const item = ITEMS.find(i => i.id === row.itemId);
              next[row.itemId] = {
                ...initDefault(item),
                checked: row.checked,
                status: row.status,
                memo: row.memo,
                teams: row.teams.length ? row.teams : [...item.defaultTeams],
                startDate: row.startDate,
                endDate: row.endDate,
                todos: row.todos.length === item.todos.length ? row.todos : item.todos.map(() => false),
              };
            }
          });
          return next;
        });
        setLoading(false);
      })
      .catch(() => { setError("Notion 연결 실패. 환경변수를 확인해주세요."); setLoading(false); });
  }, []);

  // Debounced save to Notion
  function syncToNotion(id, newState) {
    if (debounceRef.current[id]) clearTimeout(debounceRef.current[id]);
    debounceRef.current[id] = setTimeout(async () => {
      setSyncingId(id);
      try {
        await fetch("/api/notion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: id, ...newState }),
        });
      } catch {}
      setSyncingId(null);
    }, 800);
  }

  function updateItem(id, patch) {
    setAllState(prev => {
      const next = { ...prev, [id]: { ...prev[id], ...patch } };
      syncToNotion(id, next[id]);
      return next;
    });
  }

  const counts = {
    done: ITEMS.filter(i => allState[i.id]?.status === "완료").length,
    prog: ITEMS.filter(i => allState[i.id]?.status === "진행중").length,
    todo: ITEMS.filter(i => allState[i.id]?.status === "미시작").length,
  };

  const filtered = ITEMS.filter(item => {
    if (filter === "P0" || filter === "P1" || filter === "P2") return item.priority === filter;
    if (filter === "done") return allState[item.id]?.status === "완료";
    if (filter === "undone") return allState[item.id]?.status !== "완료";
    return true;
  });

  const FILTERS = [
    { key:"all", label:"전체" }, { key:"P0", label:"🔴 P0" },
    { key:"P1", label:"🟡 P1" }, { key:"P2", label:"🟢 P2" },
    { key:"done", label:"완료" }, { key:"undone", label:"미완료" },
  ];

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh", fontFamily:"'Noto Sans KR',sans-serif", color:"#94A3B8", fontSize:14 }}>
      Notion에서 데이터 불러오는 중...
    </div>
  );

  return (
    <div style={{ maxWidth:980, margin:"0 auto", padding:"28px 20px", fontFamily:"'Noto Sans KR',sans-serif" }}>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} } * { box-sizing:border-box; }`}</style>

      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:11, fontWeight:700, color:"#059669", letterSpacing:"0.1em", marginBottom:6 }}>케어네이션 · GEO PROJECT</div>
        <h1 style={{ fontSize:22, fontWeight:700, color:"#0F172A", margin:"0 0 4px" }}>SEO / GEO 최적화 프로젝트 대시보드</h1>
        <p style={{ fontSize:13, color:"#94A3B8", margin:0 }}>8주 로드맵 · 12개 항목 · 운영팀(마케팅·콘텐츠·PR) · Notion 실시간 동기화</p>
        {error && <p style={{ fontSize:13, color:"#DC2626", marginTop:8, background:"#FEF2F2", padding:"8px 12px", borderRadius:8, border:"1px solid #FECACA" }}>⚠️ {error}</p>}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:20 }}>
        {[["전체 항목", 12, "#1E293B"], ["완료", counts.done, "#059669"], ["진행중", counts.prog, "#D97706"], ["미시작", counts.todo, "#94A3B8"]].map(([label, val, color]) => (
          <div key={label} style={{ background:"#fff", border:"1px solid #F1F5F9", borderRadius:12, padding:"14px 18px" }}>
            <div style={{ fontSize:12, color:"#94A3B8", marginBottom:4, fontWeight:500 }}>{label}</div>
            <div style={{ fontSize:26, fontWeight:700, color }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:16 }}>
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{ fontSize:12, padding:"5px 14px", borderRadius:20, cursor:"pointer", border: filter === f.key ? "1px solid #0F172A" : "1px solid #E2E8F0", background: filter === f.key ? "#0F172A" : "transparent", color: filter === f.key ? "#fff" : "#64748B", fontWeight: filter === f.key ? 600 : 400 }}>
            {f.label}
          </button>
        ))}
        <span style={{ fontSize:12, color:"#CBD5E1", alignSelf:"center", marginLeft:4 }}>{filtered.length}개 항목</span>
        {syncingId && <span style={{ fontSize:12, color:"#059669", alignSelf:"center", marginLeft:8 }}>● Notion 동기화 중...</span>}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"36px 90px 1fr 180px 90px 110px 30px", gap:10, padding:"6px 16px", fontSize:11, fontWeight:700, color:"#94A3B8", letterSpacing:"0.05em", marginBottom:6 }}>
        <div /><div>우선순위</div><div>항목</div><div>담당팀</div><div>일정</div><div>상태</div><div />
      </div>

      {filtered.map(item => (
        <Row key={item.id} item={item} state={allState[item.id]} onUpdate={updateItem} syncing={syncingId === item.id} />
      ))}

      <div style={{ marginTop:24, fontSize:11, color:"#CBD5E1", textAlign:"center" }}>
        변경사항은 Notion DB에 자동 저장됩니다 · 매주 금요일 18:00 Slack #seo-geo-project 보고
      </div>
    </div>
  );
}
