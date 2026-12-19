// Landing page: four languages, latest release read from the GitHub API (falls back to the
// releases page when the API is unreachable or rate-limited).
(() => {
  const REPO = "Dennis5882/MIDAS-API-Viewer";
  const RELEASES = `https://github.com/${REPO}/releases`;
  const OFFICIAL = "https://support.midasuser.com/hc/en-us/articles/33016922742937-MIDAS-API-Online-Manual";
  const MANUAL_REPO = "https://github.com/Dennis5882/MIDAS-API/issues";
  const VIEWER_REPO = `https://github.com/${REPO}/issues`;

  const I18N = {
    "zh-CN": {
      "lang.label": "语言",
      "nav.notes": "版本说明", "notes.title": "版本说明", "notes.github": "在 GitHub 上查看全部版本 →", "notes.view": "在 GitHub 上查看",
      "nav.features": "功能", "nav.shots": "截图", "nav.download": "下载", "nav.faq": "常见问题",
      "hero.title": "MIDAS NX Open API 手册，离线随时查",
      "hero.lead": "在 Windows 上离线检索和阅读 MIDAS Civil NX / Gen NX Open API 的端点、JSON 结构与示例。",
      "hero.facts": "Windows 10 / 11 (64 位) · 免费 · 开源 · 非官方参考版",
      "dl.installer": "安装版", "dl.portable": "免安装版", "dl.get": "下载",
      "dl.loading": "", "dl.release": "最新版本 v{v}（{date}）",
      "features.title": "功能",
      "f.search.t": "快速检索",
      "f.search.d": "输入 URI、Key 或标题（如 NODE、BEAMFORCE）即可找到端点，可按 DB、OPE、POST 等领域筛选。Ctrl+K 直接开始搜索。",
      "f.chapter.t": "完整章节",
      "f.chapter.d": "按章节阅读整本手册：JSON Schema、参数说明、请求示例一应俱全，点击端点即可跳到对应段落。",
      "f.lang.t": "四种语言",
      "f.lang.d": "界面支持简体中文、繁體中文、한국어、English。章节正文以界面语言显示译文，也可一键查看韩文原文。",
      "f.update.t": "自动更新",
      "f.update.d": "启动时检查新版本，安装版点击“立即更新”即可完成更新。不需要时可在“关于”菜单中关闭检查。",
      "shots.title": "界面一览", "shots.home": "首页", "shots.search": "搜索", "shots.chapter": "章节",
      "shots.home.cap": "首页：按领域浏览端点，附 API 基本信息。",
      "shots.search.cap": "搜索：输入关键字后选择结果，即可查看 JSON Schema 和参数说明。",
      "shots.chapter.cap": "章节：以界面语言阅读译文，顶部可切换到韩文原文。",
      "download.title": "下载",
      "cmp.setup.1": "安装到 C:\\Program Files",
      "cmp.setup.2": "点击“立即更新”自动完成更新",
      "cmp.setup.3": "安装和更新需要管理员权限",
      "cmp.setup.for": "推荐长期使用。",
      "cmp.portable.1": "无需安装，放在任意文件夹直接运行",
      "cmp.portable.2": "有新版本时会提示，需手动替换文件",
      "cmp.portable.3": "不需要管理员权限",
      "cmp.portable.for": "适合没有管理员权限的电脑或临时使用。",
      "steps.title": "安装步骤",
      "steps.1": "下载<b>安装版</b>并运行。",
      "steps.2": "选择安装程序的语言（默认跟随 Windows 显示语言）。",
      "steps.3": "允许管理员权限，按提示完成安装。",
      "req.title": "系统要求",
      "req.text": "Windows 10 / 11（64 位）。需要 Microsoft Edge WebView2：Windows 11 已内置；Windows 10 如果没有，安装版会自动安装（需要联网）。",
      "news.title": "更新内容", "news.titleV": "v{v} 更新内容", "news.all": "全部版本说明 →",
      "faq.title": "常见问题",
      "faq.q1": "这是官方工具吗？",
      "faq.a1": "不是。本工具整理自 MIDAS 官方在线手册，为非官方参考版，原文权利归 MIDASIT 所有。正式内容请以<a href=\"{official}\">官方手册</a>为准。",
      "faq.q2": "运行时出现“Windows 已保护你的电脑”怎么办？",
      "faq.a2": "程序没有代码签名，首次运行时 SmartScreen 可能会提示。点击<b>更多信息</b> → <b>仍要运行</b>即可。请只从本页面或 GitHub 发布页面下载。",
      "faq.q3": "需要联网吗？",
      "faq.a3": "搜索和阅读完全离线。只有检查更新和打开官方文章链接时需要联网。网页版首次打开时需要联网。",
      "faq.q4": "手册内容怎么更新？",
      "faq.a4": "手册数据随程序一起发布。新版本发布后，更新程序即可获得最新内容。",
      "faq.q5": "怎样关闭更新提示？",
      "faq.a5": "在<b>关于</b>菜单中取消勾选<b>启动时检查更新</b>。之后仍可通过<b>检查更新</b>手动检查。",
      "faq.q6": "发现内容有误怎么办？",
      "faq.a6": "手册内容的问题请在 <a href=\"{manual}\">MIDAS-API</a> 提交 Issue，程序的问题请在 <a href=\"{viewer}\">MIDAS-API-Viewer</a> 提交。",
      "faq.q7": "怎样卸载？",
      "faq.a7": "在 Windows <b>设置 → 应用 → 已安装的应用</b>中卸载。免安装版直接删除文件即可。",
      "footer.notice": "本工具整理自 MIDAS 官方在线手册，为非官方参考版，原文权利归 MIDASIT 所有。正式内容请以<a href=\"{official}\">官方手册</a>为准。",
      "footer.source": "源代码", "footer.data": "手册数据", "footer.releases": "版本说明",
      "web.open": "网页版", "web.short": "手机、平板也能用", "web.title": "网页版", "web.1": "在浏览器中直接使用，支持手机、平板和电脑", "web.2": "打开过一次后可离线阅读", "web.3": "可“添加到主屏幕”，像应用一样打开", "web.for": "适合手机或无法安装程序的电脑。", "faq.q8": "手机上能用吗？", "faq.a8": "可以，请使用<a href=\"app/\">网页版</a>。Android 用 Chrome 打开后，在菜单中选择<b>添加到主屏幕</b>（或<b>安装应用</b>）；iPhone 用 Safari 打开后，点<b>分享</b> → <b>添加到主屏幕</b>。打开过一次后即可离线阅读。",
    },
    "zh-TW": {
      "lang.label": "語言",
      "nav.notes": "版本說明", "notes.title": "版本說明", "notes.github": "在 GitHub 上查看所有版本 →", "notes.view": "在 GitHub 上查看",
      "nav.features": "功能", "nav.shots": "畫面", "nav.download": "下載", "nav.faq": "常見問題",
      "hero.title": "MIDAS NX Open API 手冊，離線隨時查",
      "hero.lead": "在 Windows 上離線搜尋與閱讀 MIDAS Civil NX / Gen NX Open API 的端點、JSON 結構與範例。",
      "hero.facts": "Windows 10 / 11（64 位元）· 免費 · 開放原始碼 · 非官方參考版",
      "dl.installer": "安裝版", "dl.portable": "免安裝版", "dl.get": "下載",
      "dl.loading": "", "dl.release": "最新版本 v{v}（{date}）",
      "features.title": "功能",
      "f.search.t": "快速搜尋",
      "f.search.d": "輸入 URI、Key 或標題（如 NODE、BEAMFORCE）即可找到端點，可依 DB、OPE、POST 等領域篩選。按 Ctrl+K 直接開始搜尋。",
      "f.chapter.t": "完整章節",
      "f.chapter.d": "依章節閱讀整本手冊：JSON Schema、參數說明、請求範例一應俱全，點選端點即可跳到對應段落。",
      "f.lang.t": "四種語言",
      "f.lang.d": "介面支援简体中文、繁體中文、한국어、English。章節內文以介面語言顯示譯文，也能一鍵查看韓文原文。",
      "f.update.t": "自動更新",
      "f.update.d": "啟動時檢查新版本，安裝版點選「立即更新」即可完成更新。不需要時可在「關於」選單中關閉檢查。",
      "shots.title": "畫面一覽", "shots.home": "首頁", "shots.search": "搜尋", "shots.chapter": "章節",
      "shots.home.cap": "首頁：依領域瀏覽端點，並附 API 基本資訊。",
      "shots.search.cap": "搜尋：輸入關鍵字後選擇結果，即可查看 JSON Schema 與參數說明。",
      "shots.chapter.cap": "章節：以介面語言閱讀譯文，上方可切換到韓文原文。",
      "download.title": "下載",
      "cmp.setup.1": "安裝到 C:\\Program Files",
      "cmp.setup.2": "點選「立即更新」自動完成更新",
      "cmp.setup.3": "安裝與更新需要系統管理員權限",
      "cmp.setup.for": "建議長期使用時選擇。",
      "cmp.portable.1": "不需安裝，放在任何資料夾直接執行",
      "cmp.portable.2": "有新版本時會通知，需手動取代檔案",
      "cmp.portable.3": "不需要系統管理員權限",
      "cmp.portable.for": "適合沒有系統管理員權限的電腦或臨時使用。",
      "steps.title": "安裝步驟",
      "steps.1": "下載<b>安裝版</b>並執行。",
      "steps.2": "選擇安裝程式的語言（預設依 Windows 顯示語言）。",
      "steps.3": "允許系統管理員權限，依畫面指示完成安裝。",
      "req.title": "系統需求",
      "req.text": "Windows 10 / 11（64 位元）。需要 Microsoft Edge WebView2：Windows 11 已內建；Windows 10 若沒有，安裝版會自動安裝（需要網路）。",
      "news.title": "更新內容", "news.titleV": "v{v} 更新內容", "news.all": "所有版本說明 →",
      "faq.title": "常見問題",
      "faq.q1": "這是官方工具嗎？",
      "faq.a1": "不是。本工具整理自 MIDAS 官方線上手冊，為非官方參考版，原文權利歸 MIDASIT 所有。正式內容請以<a href=\"{official}\">官方手冊</a>為準。",
      "faq.q2": "執行時出現「Windows 已保護您的電腦」怎麼辦？",
      "faq.a2": "程式沒有程式碼簽章，第一次執行時 SmartScreen 可能會提示。點選<b>其他資訊</b> → <b>仍要執行</b>即可。請只從本頁面或 GitHub 發行頁面下載。",
      "faq.q3": "需要網路嗎？",
      "faq.a3": "搜尋與閱讀完全離線。只有檢查更新和開啟官方文章連結時需要網路。網頁版第一次開啟時需要網路。",
      "faq.q4": "手冊內容如何更新？",
      "faq.a4": "手冊資料隨程式一起發行。新版本推出後，更新程式即可取得最新內容。",
      "faq.q5": "如何關閉更新通知？",
      "faq.a5": "在<b>關於</b>選單中取消勾選<b>啟動時檢查更新</b>。之後仍可透過<b>檢查更新</b>手動檢查。",
      "faq.q6": "發現內容有誤怎麼辦？",
      "faq.a6": "手冊內容的問題請到 <a href=\"{manual}\">MIDAS-API</a> 提交 Issue，程式的問題請到 <a href=\"{viewer}\">MIDAS-API-Viewer</a> 提交。",
      "faq.q7": "如何解除安裝？",
      "faq.a7": "在 Windows <b>設定 → 應用程式 → 已安裝的應用程式</b>中解除安裝。免安裝版直接刪除檔案即可。",
      "footer.notice": "本工具整理自 MIDAS 官方線上手冊，為非官方參考版，原文權利歸 MIDASIT 所有。正式內容請以<a href=\"{official}\">官方手冊</a>為準。",
      "footer.source": "原始碼", "footer.data": "手冊資料", "footer.releases": "版本說明",
      "web.open": "網頁版", "web.short": "手機、平板也能用", "web.title": "網頁版", "web.1": "在瀏覽器中直接使用，支援手機、平板與電腦", "web.2": "開啟過一次後即可離線閱讀", "web.3": "可「加入主畫面」，像應用程式一樣開啟", "web.for": "適合手機或無法安裝程式的電腦。", "faq.q8": "手機上能用嗎？", "faq.a8": "可以，請使用<a href=\"app/\">網頁版</a>。Android 以 Chrome 開啟後，在選單中選擇<b>加到主畫面</b>（或<b>安裝應用程式</b>）；iPhone 以 Safari 開啟後，點選<b>分享</b> → <b>加入主畫面</b>。開啟過一次後即可離線閱讀。",
    },
    ko: {
      "lang.label": "언어",
      "nav.notes": "릴리스 노트", "notes.title": "릴리스 노트", "notes.github": "GitHub에서 전체 릴리스 보기 →", "notes.view": "GitHub에서 보기",
      "nav.features": "기능", "nav.shots": "화면", "nav.download": "다운로드", "nav.faq": "FAQ",
      "hero.title": "MIDAS NX Open API 매뉴얼을 오프라인으로",
      "hero.lead": "MIDAS Civil NX / Gen NX Open API의 엔드포인트, JSON 구조, 예제를 Windows에서 인터넷 없이 검색하고 읽습니다.",
      "hero.facts": "Windows 10 / 11 (64비트) · 무료 · 오픈 소스 · 비공식 참조본",
      "dl.installer": "설치본", "dl.portable": "무설치 exe", "dl.get": "다운로드",
      "dl.loading": "", "dl.release": "최신 버전 v{v} ({date})",
      "features.title": "기능",
      "f.search.t": "빠른 검색",
      "f.search.d": "URI, Key, 제목(예: NODE, BEAMFORCE)으로 엔드포인트를 찾고 DB, OPE, POST 등 영역으로 좁힙니다. Ctrl+K로 바로 검색합니다.",
      "f.chapter.t": "챕터 전체 열람",
      "f.chapter.d": "매뉴얼을 챕터별로 읽습니다. JSON Schema, 항목 설명, 요청 예제가 모두 있고, 엔드포인트를 누르면 해당 섹션으로 이동합니다.",
      "f.lang.t": "4개 언어",
      "f.lang.d": "화면은 简体中文, 繁體中文, 한국어, English를 지원합니다. 챕터 본문은 화면 언어의 번역본으로 열리고, 한 번에 한국어 원문으로 바꿀 수 있습니다.",
      "f.update.t": "자동 업데이트",
      "f.update.d": "켤 때 새 버전을 확인하고, 설치본은 지금 업데이트 한 번으로 업데이트됩니다. 원하지 않으면 정보 메뉴에서 확인을 끌 수 있습니다.",
      "shots.title": "화면 보기", "shots.home": "시작 화면", "shots.search": "검색", "shots.chapter": "챕터",
      "shots.home.cap": "시작 화면: 영역별로 엔드포인트를 둘러보고 API 기본 정보를 확인합니다.",
      "shots.search.cap": "검색: 키워드를 입력하고 결과를 고르면 JSON Schema와 항목 설명이 열립니다.",
      "shots.chapter.cap": "챕터: 화면 언어의 번역본으로 읽고, 위쪽에서 한국어 원문으로 바꿀 수 있습니다.",
      "download.title": "다운로드",
      "cmp.setup.1": "C:\\Program Files에 설치",
      "cmp.setup.2": "지금 업데이트를 누르면 자동으로 업데이트",
      "cmp.setup.3": "설치와 업데이트에 관리자 권한 필요",
      "cmp.setup.for": "계속 쓸 PC라면 설치본을 권장합니다.",
      "cmp.portable.1": "설치 없이 아무 폴더에서 바로 실행",
      "cmp.portable.2": "새 버전 알림은 오고, 파일은 직접 바꿔야 함",
      "cmp.portable.3": "관리자 권한 필요 없음",
      "cmp.portable.for": "관리자 권한이 없는 PC나 잠깐 쓸 때 적합합니다.",
      "steps.title": "설치 방법",
      "steps.1": "<b>설치본</b>을 내려받아 실행합니다.",
      "steps.2": "설치 프로그램 언어를 고릅니다(기본값은 Windows 표시 언어).",
      "steps.3": "관리자 권한을 허용하고 안내에 따라 설치를 마칩니다.",
      "req.title": "시스템 요구 사항",
      "req.text": "Windows 10 / 11 (64비트). Microsoft Edge WebView2가 필요합니다. Windows 11에는 기본으로 있고, Windows 10에서 없으면 설치본이 자동으로 설치합니다(인터넷 필요).",
      "news.title": "업데이트 내용", "news.titleV": "v{v} 업데이트 내용", "news.all": "전체 릴리스 노트 →",
      "faq.title": "FAQ",
      "faq.q1": "공식 도구인가요?",
      "faq.a1": "아닙니다. MIDAS 공식 온라인 매뉴얼을 정리한 비공식 참조본이며, 원문의 권리는 MIDASIT에 있습니다. 정본은 <a href=\"{official}\">공식 매뉴얼</a>을 확인하세요.",
      "faq.q2": "실행할 때 \"Windows의 PC 보호\" 창이 뜹니다.",
      "faq.a2": "코드 서명이 없는 프로그램이라 처음 실행할 때 SmartScreen이 경고할 수 있습니다. <b>추가 정보</b> → <b>실행</b>을 누르세요. 파일은 이 페이지나 GitHub 릴리스에서만 받으세요.",
      "faq.q3": "인터넷이 필요한가요?",
      "faq.a3": "검색과 열람은 완전히 오프라인입니다. 업데이트 확인과 공식 문서 링크를 열 때만 인터넷을 씁니다. 웹 버전은 처음 열 때 인터넷이 필요합니다.",
      "faq.q4": "매뉴얼 내용은 어떻게 갱신되나요?",
      "faq.a4": "매뉴얼 데이터는 앱과 함께 배포됩니다. 새 버전이 나오면 업데이트로 최신 내용을 받습니다.",
      "faq.q5": "업데이트 알림을 끄려면?",
      "faq.a5": "<b>정보</b> 메뉴에서 <b>시작할 때 업데이트 확인</b>의 체크를 해제하세요. 그 뒤에도 <b>업데이트 확인</b>으로 직접 확인할 수 있습니다.",
      "faq.q6": "내용 오류를 발견했어요.",
      "faq.a6": "매뉴얼 내용은 <a href=\"{manual}\">MIDAS-API</a>, 앱 문제는 <a href=\"{viewer}\">MIDAS-API-Viewer</a>에 Issue로 남겨 주세요.",
      "faq.q7": "제거하려면?",
      "faq.a7": "Windows <b>설정 → 앱 → 설치된 앱</b>에서 제거합니다. 무설치 exe는 파일만 지우면 됩니다.",
      "footer.notice": "MIDAS 공식 온라인 매뉴얼을 정리한 비공식 참조본입니다. 원문의 권리는 MIDASIT에 있습니다. 정본은 <a href=\"{official}\">공식 매뉴얼</a>을 확인하세요.",
      "footer.source": "소스 코드", "footer.data": "매뉴얼 데이터", "footer.releases": "릴리스 노트",
      "web.open": "웹 버전", "web.short": "휴대폰·태블릿에서도", "web.title": "웹 버전", "web.1": "브라우저에서 바로 사용, 휴대폰·태블릿·PC 지원", "web.2": "한 번 열면 오프라인으로도 열람 가능", "web.3": "홈 화면에 추가하면 앱처럼 실행", "web.for": "휴대폰이나 프로그램을 설치할 수 없는 PC에 적합합니다.", "faq.q8": "휴대폰에서도 쓸 수 있나요?", "faq.a8": "네, <a href=\"app/\">웹 버전</a>을 쓰세요. Android는 Chrome으로 열고 메뉴에서 <b>홈 화면에 추가</b>(또는 <b>앱 설치</b>), iPhone은 Safari로 열고 <b>공유</b> → <b>홈 화면에 추가</b>를 누르세요. 한 번 열면 오프라인으로도 읽을 수 있습니다.",
    },
    en: {
      "lang.label": "Language",
      "nav.notes": "Release notes", "notes.title": "Release notes", "notes.github": "All releases on GitHub →", "notes.view": "View on GitHub",
      "nav.features": "Features", "nav.shots": "Screenshots", "nav.download": "Download", "nav.faq": "FAQ",
      "hero.title": "The MIDAS NX Open API manual, offline",
      "hero.lead": "Search and read the endpoints, JSON structures and examples of the MIDAS Civil NX / Gen NX Open API on Windows, without an internet connection.",
      "hero.facts": "Windows 10 / 11 (64-bit) · Free · Open source · Unofficial reference",
      "dl.installer": "Installer", "dl.portable": "Portable exe", "dl.get": "Download",
      "dl.loading": "", "dl.release": "Latest v{v} ({date})",
      "features.title": "Features",
      "f.search.t": "Fast search",
      "f.search.d": "Find endpoints by URI, key or title (e.g. NODE, BEAMFORCE) and narrow them by area: DB, OPE, POST and more. Ctrl+K jumps to search.",
      "f.chapter.t": "Full chapters",
      "f.chapter.d": "Read the whole manual by chapter, with JSON schemas, field tables and request examples. Picking an endpoint opens its section.",
      "f.lang.t": "Four languages",
      "f.lang.d": "The interface comes in 简体中文, 繁體中文, 한국어 and English. Chapters open in the translation for your language, one click away from the Korean original.",
      "f.update.t": "Automatic updates",
      "f.update.d": "The app checks for a new version at launch; the installed app updates with one click on Update now. You can turn the check off in the About menu.",
      "shots.title": "Screenshots", "shots.home": "Home", "shots.search": "Search", "shots.chapter": "Chapter",
      "shots.home.cap": "Home: browse endpoints by area, with the API basics at hand.",
      "shots.search.cap": "Search: type a keyword and pick a result to see its JSON schema and fields.",
      "shots.chapter.cap": "Chapter: read the translation for your language and switch to the Korean original at the top.",
      "download.title": "Download",
      "cmp.setup.1": "Installs to C:\\Program Files",
      "cmp.setup.2": "Updates itself when you click Update now",
      "cmp.setup.3": "Needs administrator approval to install and update",
      "cmp.setup.for": "Recommended for everyday use.",
      "cmp.portable.1": "No installation; run it from any folder",
      "cmp.portable.2": "Tells you about new versions; you replace the file",
      "cmp.portable.3": "No administrator rights needed",
      "cmp.portable.for": "For PCs without administrator rights or a quick look.",
      "steps.title": "How to install",
      "steps.1": "Download the <b>installer</b> and run it.",
      "steps.2": "Choose the installer language (your Windows display language is preselected).",
      "steps.3": "Approve the administrator prompt and finish the setup.",
      "req.title": "Requirements",
      "req.text": "Windows 10 / 11 (64-bit) with Microsoft Edge WebView2. Windows 11 includes it; on Windows 10 the installer adds it if missing (internet required).",
      "news.title": "What's new", "news.titleV": "What's new in v{v}", "news.all": "All release notes →",
      "faq.title": "FAQ",
      "faq.q1": "Is this an official tool?",
      "faq.a1": "No. It is an unofficial reference compiled from the MIDAS online manual; the original content is © MIDASIT. Check the <a href=\"{official}\">official manual</a> for the authoritative text.",
      "faq.q2": "Windows says \"Windows protected your PC\".",
      "faq.a2": "The program is not code-signed, so SmartScreen may warn on first run. Click <b>More info</b> → <b>Run anyway</b>. Download only from this page or the GitHub releases.",
      "faq.q3": "Does it need the internet?",
      "faq.a3": "Search and reading work fully offline. Only the update check and links to official articles go online. The web version needs the internet on its first visit.",
      "faq.q4": "How does the manual content get updated?",
      "faq.a4": "The manual data ships with the app. When a new version comes out, updating brings the latest content.",
      "faq.q5": "How do I turn off the update notice?",
      "faq.a5": "In the <b>About</b> menu, clear <b>Check for updates at startup</b>. <b>Check for updates</b> still works on demand.",
      "faq.q6": "I found an error in the content.",
      "faq.a6": "Report manual content in <a href=\"{manual}\">MIDAS-API</a> issues and app problems in <a href=\"{viewer}\">MIDAS-API-Viewer</a> issues.",
      "faq.q7": "How do I uninstall it?",
      "faq.a7": "Use Windows <b>Settings → Apps → Installed apps</b>. For the portable exe, just delete the file.",
      "footer.notice": "Unofficial reference compiled from the MIDAS online manual. Original content © MIDASIT. Check the <a href=\"{official}\">official manual</a> for the authoritative text.",
      "footer.source": "Source code", "footer.data": "Manual data", "footer.releases": "Release notes",
      "web.open": "Web version", "web.short": "Phones and tablets too", "web.title": "Web version", "web.1": "Runs in the browser on phones, tablets and PCs", "web.2": "Reads offline after the first visit", "web.3": "Add it to the home screen to open it like an app", "web.for": "For phones or PCs where you can't install software.", "faq.q8": "Can I use it on my phone?", "faq.a8": "Yes, use the <a href=\"app/\">web version</a>. On Android, open it in Chrome and choose <b>Add to Home screen</b> (or <b>Install app</b>) from the menu; on iPhone, open it in Safari and tap <b>Share</b> → <b>Add to Home Screen</b>. After the first visit it reads offline.",
    },
  };
  // Release notes carry one section per language under these headings.
  const NOTE_HEAD = { ko: "한국어", en: "English", "zh-TW": "繁體中文", "zh-CN": "简体中文" };

  const LINKS = { official: OFFICIAL, manual: MANUAL_REPO, viewer: VIEWER_REPO };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && I18N[q]) return q;
    const saved = store.get("siteLang");
    if (saved && I18N[saved]) return saved;
    for (const l of navigator.languages || [navigator.language || ""]) {
      const n = l.toLowerCase();
      if (/^zh-(tw|hk|mo|hant)/.test(n)) return "zh-TW";
      if (n.startsWith("zh")) return "zh-CN";
      if (n.startsWith("ko")) return "ko";
      if (n.startsWith("en")) return "en";
    }
    return "zh-CN";
  }

  let LANG = pickLang();
  let REL = null;
  let ALL = null;
  let TAB = "home";
  const t = (k, vars = {}) => fill(I18N[LANG][k] ?? I18N.en[k] ?? "", { ...LINKS, ...vars });

  function setShot(img, name) {
    img.src = `img/${LANG}-${name}.webp`;
    img.alt = t(`shots.${name}.cap`);
    if (img.parentElement.matches("a.zoom")) img.parentElement.href = img.src;
  }

  function render() {
    document.documentElement.lang = LANG;
    document.getElementById("lang").value = LANG;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll("img[data-shot]:not(#gallery)").forEach((img) => setShot(img, img.dataset.shot));
    setShot(document.getElementById("gallery"), TAB);
    document.getElementById("shot-cap").textContent = t(`shots.${TAB}.cap`);
    renderRelease();
    renderNotes();
  }

  function mb(bytes) { return (bytes / 1048576).toFixed(1) + " MB"; }

  function renderRelease() {
    if (!REL) return;
    const v = REL.tag_name.replace(/^v/, "");
    const date = (REL.published_at || "").slice(0, 10);
    document.getElementById("rel-line").textContent = t("dl.release", { v, date }) + " · ";
    for (const [kind, asset] of Object.entries(REL.files)) {
      if (!asset) continue;
      document.querySelectorAll(`[data-dl="${kind}"]`).forEach((el) => { el.textContent = `v${v} · ${mb(asset.size)}`; });
    }
    document.getElementById("news-title").textContent = t("news.titleV", { v });
    document.getElementById("news-list").innerHTML = listHtml(notesFor(REL.body || "", LANG));
  }

  function listHtml(items) {
    return items.map((it) => `<li>${it.text}${it.sub.length ? `<ul>${it.sub.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</li>`).join("");
  }

  function renderNotes() {
    if (!ALL) return;
    document.getElementById("notes-list").innerHTML = ALL.map((rel, i) => {
      const items = notesFor(rel.body || "", LANG);
      const date = (rel.published_at || "").slice(0, 10);
      return `<details class="rel"${i === 0 ? " open" : ""}><summary><b>${esc(rel.tag_name)}</b><span>${date}</span></summary>` +
        (items.length ? `<ul>${listHtml(items)}</ul>` : "") +
        `<p class="more"><a href="${esc(rel.html_url)}">${esc(t("notes.view"))}</a></p></details>`;
    }).join("");
  }

  // Bullets of the language's section (one nesting level), with **bold** and `code` kept.
  function notesFor(body, lang) {
    const lines = body.replace(/\r/g, "").split("\n");
    const start = lines.findIndex((l) => l.trim() === `## ${NOTE_HEAD[lang]}`);
    if (start < 0) return [];
    const out = [];
    for (const l of lines.slice(start + 1)) {
      if (l.startsWith("## ")) break;
      const m = /^( *)- (.*)$/.exec(l);
      if (!m) continue;
      const text = esc(m[2]).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>");
      if (m[1] && out.length) out[out.length - 1].sub.push(text); else out.push({ text, sub: [] });
    }
    return out;
  }

  async function loadRelease() {
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return;
      const rel = await r.json();
      const assets = rel.assets || [];
      rel.files = {
        setup: assets.find((a) => /_x64-setup\.exe$/i.test(a.name)),
        portable: assets.find((a) => /_x64\.exe$/i.test(a.name)),
      };
      REL = rel;
      if (rel.files.setup) document.querySelectorAll('#dl-setup, [data-dl-link="setup"]').forEach((a) => { a.href = rel.files.setup.browser_download_url; });
      if (rel.files.portable) document.querySelectorAll('#dl-portable, [data-dl-link="portable"]').forEach((a) => { a.href = rel.files.portable.browser_download_url; });
      renderRelease();
    } catch { /* keep the releases-page links */ }
  }

  async function loadAll() {
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return;
      ALL = (await r.json()).filter((x) => !x.draft && !x.prerelease);
      renderNotes();
    } catch { /* the GitHub link stays */ }
  }

  document.getElementById("lang").addEventListener("change", (e) => { LANG = e.target.value; store.set("siteLang", LANG); render(); });
  document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => {
    TAB = b.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
    setShot(document.getElementById("gallery"), TAB);
    document.getElementById("shot-cap").textContent = t(`shots.${TAB}.cap`);
  }));
  render();
  loadRelease();
  loadAll();
})();
