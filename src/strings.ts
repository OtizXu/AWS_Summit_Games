import { registerStrings } from './i18n';

// All bilingual copy lives here. zh = 繁體中文, en = English.
registerStrings({
  // ---- App / menu ----
  'app.title': { zh: 'AWS Summit 機房維修挑戰', en: 'AWS Summit Server Troubleshooting' },
  'app.titleHero': { zh: 'AWS Summit\n機房維修挑戰', en: 'AWS Summit\nServer\nTroubleshooting' },
  'app.subtitle': { zh: 'InfraOps / DCO 攤位 — 動手修好故障主機', en: 'InfraOps / DCO Booth — Diagnose & Fix the Server' },
  'menu.pickDifficulty': { zh: '選擇難度', en: 'Select Difficulty' },
  'menu.leaderboard': { zh: '排行榜', en: 'Leaderboard' },
  'menu.start': { zh: '開始挑戰', en: 'Start' },
  'diff.easy': { zh: '簡單', en: 'Easy' },
  'diff.medium': { zh: '中等', en: 'Medium' },
  'diff.hard': { zh: '困難', en: 'Hard' },
  'diff.easy.desc': { zh: '家用主機 · 明顯的單一故障', en: 'Home PC · one obvious fault' },
  'diff.medium.desc': { zh: '伺服器級 · 單純故障與少量陷阱', en: 'Server class · simple fault with a few decoys' },
  'diff.hard.desc': { zh: '雙 CPU / 16 DIMM · 隔離測試 (ISO test)', en: 'Dual CPU / 16 DIMM · isolation (ISO) test' },

  // ---- Game screen ----
  'game.symptom': { zh: '故障現象', en: 'Symptom' },
  'game.hint': { zh: '提示', en: 'Hint' },
  'game.bootTest': { zh: '開機測試', en: 'Boot Test' },
  'game.spare': { zh: '備品區 (Spare Parts)', en: 'Spare Parts' },
  'game.broken': { zh: '故障品區 (Broken)', en: 'Broken Parts' },
  'game.removeAll': { zh: '⤓ 移除所有模組', en: '⤓ Remove All Modules' },
  'game.machine': { zh: '主機', en: 'Machine' },
  'game.quit': { zh: '返回選單', en: 'Back to Menu' },
  'game.time': { zh: '剩餘時間', en: 'Time Left' },
  'game.empty': { zh: '(空)', en: '(empty)' },
  'game.diagnostics': { zh: '診斷輸出', en: 'Diagnostics' },
  'game.pressBoot': { zh: '完成你的判斷後,按「開機測試」驗證。', en: 'Press "Boot Test" to verify your fix.' },
  'game.bootPassed': { zh: '✓ 開機成功', en: '✓ Boot Successful' },
  'game.bootPartial': { zh: '◐ 可 POST,組態未完整', en: '◐ POSTs, config incomplete' },
  'game.bootFailed': { zh: '✕ 開機失敗', en: '✕ Boot Failed' },
  'game.continueRepair': { zh: '繼續維修', en: 'Continue Repair' },
  'game.timerPaused': { zh: '⏸ 測試中,計時暫停', en: '⏸ Testing — timer paused' },
});

registerStrings({
  // ---- Win / lose ----
  'win.title': { zh: '開機成功!', en: 'System Booted!' },
  'win.time': { zh: '完成時間', en: 'Completion Time' },
  'win.enterName': { zh: '輸入暱稱登上排行榜', en: 'Enter a nickname for the leaderboard' },
  'win.nickname': { zh: '暱稱', en: 'Nickname' },
  'win.save': { zh: '儲存成績', en: 'Save Score' },
  'win.skip': { zh: '略過', en: 'Skip' },
  'lose.title': { zh: '時間到!', en: "Time's Up!" },
  'lose.desc': { zh: '別氣餒,再挑戰一次!', en: 'Nice try — give it another go!' },
  'common.retry': { zh: '再玩一次', en: 'Play Again' },
  'common.menu': { zh: '回選單', en: 'Menu' },
  'common.back': { zh: '返回', en: 'Back' },
  'common.lang': { zh: 'EN', en: '中文' },

  // ---- Leaderboard ----
  'lb.title': { zh: '排行榜', en: 'Leaderboard' },
  'lb.rank': { zh: '排名', en: 'Rank' },
  'lb.name': { zh: '暱稱', en: 'Nickname' },
  'lb.timeCol': { zh: '時間', en: 'Time' },
  'lb.date': { zh: '日期', en: 'Date' },
  'lb.empty': { zh: '尚無紀錄', en: 'No records yet' },
  'lb.exportCsv': { zh: '匯出 CSV', en: 'Export CSV' },
  'lb.clear': { zh: '清除此難度紀錄', en: 'Clear This Board' },
  'lb.clearConfirm': { zh: '確定清除此難度的所有紀錄?', en: 'Clear all records for this difficulty?' },

  // ---- Diagnostics (category level — never reveals the exact slot) ----
  'diag.boot.ok': { zh: 'POST 通過,系統正常開機 ✅', en: 'POST passed. System booting normally ✅' },
  'diag.faulty.memory': { zh: '⛔ POST 中止:偵測到記憶體模組錯誤', en: '⛔ POST halted: faulty memory module detected' },
  'diag.faulty.cpu': { zh: '⛔ POST 中止:CPU 故障', en: '⛔ POST halted: CPU failure' },
  'diag.faulty.power': { zh: '⛔ 電源異常:供電元件故障', en: '⛔ Power fault: a power component has failed' },
  'diag.faulty.video': { zh: '⛔ 無視訊輸出:訊號線故障', en: '⛔ No video output: faulty display cable' },
  'diag.faulty.graphics': { zh: '⛔ 顯示卡故障', en: '⛔ Graphics card failure' },
  'diag.faulty.storage': { zh: '⚠️ 儲存裝置故障', en: '⚠️ Storage device failure' },
  'diag.faulty.cooling': { zh: '⛔ 散熱故障:風扇未運轉', en: '⛔ Thermal fault: cooling fan not spinning' },
  'diag.faulty.network': { zh: '⚠️ 網路介面故障', en: '⚠️ Network interface failure' },
});

registerStrings({
  'diag.missing.memory': { zh: '⛔ 未偵測到記憶體 / 有插槽未安裝模組', en: '⛔ No / missing memory module in a required slot' },
  'diag.missing.cpu': { zh: '⛔ 未偵測到 CPU', en: '⛔ No CPU detected' },
  'diag.missing.power': { zh: '⛔ 未供電:電源線未連接', en: '⛔ No power: power cable not connected' },
  'diag.missing.video': { zh: '⛔ 螢幕無訊號:視訊線未連接', en: '⛔ No signal: display cable not connected' },
  'diag.missing.graphics': { zh: '⛔ 未偵測到顯示卡', en: '⛔ No graphics card detected' },
  'diag.missing.storage': { zh: '⛔ 找不到開機磁碟', en: '⛔ No bootable storage found' },
  'diag.missing.cooling': { zh: '⛔ 散熱不足:有風扇未連接', en: '⛔ Insufficient cooling: a fan is disconnected' },
  'diag.missing.network': { zh: '⚠️ 未連接網路', en: '⚠️ Network not connected' },

  // ---- Part labels ----
  'part.cable-hdmi': { zh: 'HDMI 線', en: 'HDMI cable' },
  'part.cable-vga': { zh: 'VGA 線', en: 'VGA cable' },
  'part.cable-dp': { zh: 'DisplayPort 線', en: 'DisplayPort cable' },
  'part.cable-monitor-power': { zh: '螢幕電源線', en: 'Monitor power cable' },
  'part.cable-pc-power': { zh: '主機電源線', en: 'PC power cable' },
  'part.cable-sata': { zh: 'SATA 線', en: 'SATA cable' },
  'part.cable-network': { zh: '網路線', en: 'Network cable' },
  'part.dimm-ddr4': { zh: 'DDR4 記憶體', en: 'DDR4 DIMM' },
  'part.dimm-ecc': { zh: 'ECC 記憶體', en: 'ECC DIMM' },
  'part.cpu': { zh: 'CPU', en: 'CPU' },
  'part.gpu': { zh: '顯示卡', en: 'Graphics card' },
  'part.psu': { zh: '電源供應器', en: 'Power supply (PSU)' },
  'part.psu-redundant': { zh: '備援電源', en: 'Redundant PSU' },
  'part.hdd': { zh: '硬碟 (HDD)', en: 'Hard drive (HDD)' },
  'part.ssd': { zh: '固態硬碟 (SSD)', en: 'SSD' },
  'part.cooler': { zh: 'CPU 散熱器', en: 'CPU cooler' },
  'part.nic': { zh: '網路卡', en: 'Network card (NIC)' },
});

registerStrings({
  // ===== EASY scenarios =====
  'sc.e1.title': { zh: '家用主機:螢幕黑畫面', en: 'Home PC: black screen' },
  'sc.e1.symptom': { zh: '主機電源燈亮、風扇有轉,但螢幕完全沒畫面。', en: 'PC powers on (fans spinning) but the monitor shows nothing.' },
  'sc.e1.hint': { zh: '先確認螢幕到主機的訊號線。', en: 'Check the signal cable between PC and monitor first.' },

  'sc.e2.title': { zh: '家用主機:螢幕沒反應', en: 'Home PC: dead monitor' },
  'sc.e2.symptom': { zh: '主機正常,但螢幕指示燈完全不亮。', en: 'PC is fine, but the monitor has no power light at all.' },
  'sc.e2.hint': { zh: '螢幕也需要電。', en: 'The monitor needs power too.' },

  'sc.e3.title': { zh: '家用主機:完全不開機', en: 'Home PC: no power' },
  'sc.e3.symptom': { zh: '按下電源鍵毫無反應,風扇也不轉。', en: 'Pressing power does nothing — no fans, no lights.' },
  'sc.e3.hint': { zh: '電從哪裡來?', en: 'Where does the power come from?' },

  'sc.e4.title': { zh: '家用主機:畫面閃爍後黑掉', en: 'Home PC: flickers then black' },
  'sc.e4.symptom': { zh: '螢幕亮一下就沒訊號,像是線材接觸不良。', en: 'Screen flashes then loses signal — looks like a bad cable.' },
  'sc.e4.hint': { zh: '線可能壞了,換一條好的。', en: 'The cable may be faulty — swap in a good one.' },

  'sc.e5.title': { zh: '家用主機:不認硬碟', en: 'Home PC: no boot device' },
  'sc.e5.symptom': { zh: '畫面顯示「No bootable device」。', en: 'Screen shows "No bootable device".' },
  'sc.e5.hint': { zh: '開機磁碟還在嗎?', en: 'Is the boot drive present?' },
});

registerStrings({
  // ===== MEDIUM scenarios (server class, a few decoys) =====
  'sc.m1.title': { zh: '伺服器:單顆記憶體故障', en: 'Server: one bad DIMM' },
  'sc.m1.symptom': { zh: '伺服器無法 POST,嗶聲異常。共 4 條記憶體。', en: 'Server fails to POST with beep codes. 4 DIMMs installed.' },
  'sc.m1.hint': { zh: '其中一條記憶體可能壞了,但別急著亂換其他零件。', en: 'One DIMM may be bad — don\'t swap unrelated parts.' },

  'sc.m2.title': { zh: '伺服器:電源供應器故障', en: 'Server: PSU failure' },
  'sc.m2.symptom': { zh: '伺服器完全不通電,電源燈號為紅色。', en: 'Server is completely dead; PSU LED is red.' },
  'sc.m2.hint': { zh: '紅燈通常代表該模組要換了。', en: 'A red LED usually means that module must be replaced.' },

  'sc.m3.title': { zh: '伺服器:顯示卡故障', en: 'Server: GPU fault' },
  'sc.m3.symptom': { zh: '機器有電但無視訊輸出,風扇全速運轉。', en: 'Powers on, no video, fans at full speed.' },
  'sc.m3.hint': { zh: '視訊從哪裡輸出?該元件是否健康?', en: 'Where is video output from — is that part healthy?' },

  'sc.m4.title': { zh: '伺服器:CPU 散熱器掉了', en: 'Server: missing CPU cooler' },
  'sc.m4.symptom': { zh: '開機後立即關機,過熱保護觸發。', en: 'Boots then immediately shuts down — thermal protection.' },
  'sc.m4.hint': { zh: '過熱 = 散熱出問題。', en: 'Overheating means a cooling problem.' },

  'sc.m5.title': { zh: '伺服器:開機磁碟故障', en: 'Server: failed boot SSD' },
  'sc.m5.symptom': { zh: 'POST 正常但找不到作業系統。', en: 'POST is fine but the OS cannot be found.' },
  'sc.m5.hint': { zh: '開機碟壞了就換掉它。', en: 'Replace the failed boot drive.' },
});

registerStrings({
  // ===== HARD scenarios (dual CPU / 16 DIMM ISO test) =====
  'sc.h.title': { zh: '資料中心伺服器:ISO 隔離測試', en: 'DC Server: ISO isolation test' },
  'sc.h.symptom': { zh: '伺服器無法正常開機,且沒有任何錯誤代碼。請使用 ISO 隔離法找出故障的模組,移到故障品區換上良品,並裝回所有模組讓系統正常開機。', en: 'The server will not boot and shows no error code at all. Use the ISO isolation method to find the faulty module, swap it for a good one in Broken, reinstall every module, and boot.' },
  'sc.h.hint': { zh: '最小開機組態為 CPU×1 + DIMM×1。先抽到最小組態確認能開機,再逐一裝回模組並測試,直到找出讓系統無法 POST 的那一個。', en: 'Minimal boot config is 1 CPU + 1 DIMM. Strip to minimal to confirm it POSTs, then add modules back one at a time and re-test until you find the one that breaks POST.' },

  // win condition note shown when DIMM bad removed but slots not full
  'diag.partial.memory': { zh: 'ℹ️ POST 通過,但記憶體未插滿 ({n}/{total}),請補滿所有插槽。', en: 'ℹ️ POST OK, but memory not fully populated ({n}/{total}). Fill every slot.' },

  // ---- ISO mode (hard) — never reveals which component is faulty ----
  'diag.iso.minimal': { zh: '⚠ 未達最小開機組態:至少需要 CPU×1 + DIMM×1。', en: '⚠ Minimal config not met: at least 1 CPU + 1 DIMM required.' },
  'diag.iso.nopost': { zh: '⛔ 系統無法完成 POST,無錯誤代碼。請以 ISO 隔離法逐一排查。', en: '⛔ System failed to POST. No error code. Use the ISO isolation method.' },
  'diag.iso.postok': { zh: '✓ POST 通過:目前安裝的模組皆正常。', en: '✓ POST passed: all currently installed modules are healthy.' },
  'diag.iso.incomplete': { zh: 'ℹ️ 但尚有模組未安裝 ({n}/{total}),請裝回所有模組才算修復完成。', en: 'ℹ️ But modules are still missing ({n}/{total}). Reinstall every module to finish.' },

  // ---- Desktop mode (easy) — friendly, points at the exact cable ----
  'diag.pc.on': { zh: '✓ 主機已供電,系統開機', en: '✓ PC powered on, system booting' },
  'diag.pc.off': { zh: '⛔ 主機未供電:請接上主機電源線', en: '⛔ PC has no power: connect the PC power cable' },
  'diag.mon.off': { zh: 'ℹ️ 螢幕黑屏:請接上螢幕電源線', en: 'ℹ️ Black screen: connect the monitor power cable' },
  'diag.mon.nosignal': { zh: 'ℹ️ 螢幕顯示「無訊號」:請接好 HDMI 線兩端', en: 'ℹ️ Monitor shows "No Signal": connect both ends of the HDMI cable' },
  'diag.mon.ok': { zh: '✓ 螢幕顯示正常', en: '✓ Display output OK' },
  'diag.net.off': { zh: 'ℹ️ 無法連線網路:請接上網路線(主機 ↔ 路由器)', en: 'ℹ️ No network: connect the LAN cable (PC ↔ router)' },
  'diag.net.ok': { zh: '✓ 網路連線正常', en: '✓ Network link up' },
  'diag.desktop.ok': { zh: '✓ 系統與網路皆正常,修復完成!', en: '✓ System and network all good — fixed!' },

  // ---- On-screen monitor visual ----
  'fx.noSignal': { zh: '無訊號 No Signal', en: 'No Signal' },
  'fx.noInternet': { zh: '未連線到網際網路', en: 'No internet connection' },

  // ---- Prize-survey QR on result popup ----
  'qr.caption': { zh: '掃描 QR Code 填問卷,領取精美好禮 🎁', en: 'Scan the QR code to take the survey and claim a prize 🎁' },
});

registerStrings({
  // ---- Panel titles ----
  'panel.monitor': { zh: '螢幕', en: 'Monitor' },
  'panel.pc': { zh: '主機背板', en: 'PC Back Panel' },
  'panel.memory': { zh: '記憶體插槽', en: 'Memory Slots' },
  'panel.core': { zh: '核心元件', en: 'Core Components' },
  'panel.cpu0': { zh: 'CPU 0 + 記憶體通道', en: 'CPU 0 + Memory Channels' },
  'panel.cpu1': { zh: 'CPU 1 + 記憶體通道', en: 'CPU 1 + Memory Channels' },

  // ---- Slot labels ----
  'slot.videoOut': { zh: '視訊輸出', en: 'Video Out' },
  'slot.monPower': { zh: '螢幕電源', en: 'Monitor Power' },
  'slot.pcPower': { zh: '主機電源', en: 'PC Power' },
  'slot.dimm': { zh: 'DIMM', en: 'DIMM' },
  'slot.cpu': { zh: 'CPU', en: 'CPU' },
  'slot.psu': { zh: 'PSU', en: 'PSU' },
  'slot.gpu': { zh: '顯示卡', en: 'GPU' },
  'slot.cooler': { zh: '散熱器', en: 'Cooler' },
  'slot.bootDrive': { zh: '開機碟', en: 'Boot Drive' },
});

registerStrings({
  // ---- Hero / landing ----
  'hero.eyebrow': { zh: 'AWS Summit Taipei · InfraOps / DCO', en: 'AWS Summit Taipei · InfraOps / DCO' },
  'hero.tagline': {
    zh: '主機掛了,你能多快讓它重新開機?',
    en: 'A server is down. How fast can you bring it back?',
  },
  'hero.cta': { zh: '開始挑戰', en: 'Start Challenge' },
  'hero.ctaBoard': { zh: '排行榜', en: 'Leaderboard' },
  'hero.stat.scenarios': { zh: '故障情境', en: 'Scenarios' },
  'hero.stat.levels': { zh: '難度等級', en: 'Levels' },
  'hero.stat.timeLimit': { zh: '每局限時', en: 'Time Limit' },
  'hero.minutes': { zh: '60 秒', en: '60 sec' },

  // ---- How to play ----
  'howto.title': { zh: '怎麼玩', en: 'How to Play' },
  'howto.s1.t': { zh: '1 · 讀懂故障', en: '1 · Read the Symptom' },
  'howto.s1.d': { zh: '觀察主機現象,判斷可能的故障元件。', en: 'Observe the symptom and reason about the likely faulty component.' },
  'howto.s2.t': { zh: '2 · 動手維修', en: '2 · Swap Parts' },
  'howto.s2.d': { zh: '從備品區拖曳零件替換,把壞的丟進故障品區。', en: 'Drag parts from Spare, move broken ones to the Broken bin.' },
  'howto.s3.t': { zh: '3 · 開機測試', en: '3 · Boot Test' },
  'howto.s3.d': { zh: '按開機測試讀取 POST 結果,直到系統成功開機。', en: 'Run Boot Test to read POST output until the system boots.' },
});

registerStrings({
  // ---- Difficulty card meta ----
  'card.scenarios': { zh: '情境數', en: 'Scenarios' },
  'card.timeLimit': { zh: '限時', en: 'Time limit' },
  'card.best': { zh: '最佳成績', en: 'Best time' },
  'card.noBest': { zh: '尚無紀錄', en: 'No record' },
  'card.play': { zh: '開始', en: 'Play' },
  'card.skills': { zh: '考驗', en: 'Tests' },
  'skills.easy': { zh: '線材 / 基本接線', en: 'Cabling / basics' },
  'skills.medium': { zh: '元件辨識 / 排除干擾', en: 'Component ID / decoys' },
  'skills.hard': { zh: '二分法隔離 (ISO test)', en: 'Binary-search isolation' },

  // ---- POST pass lines ----
  'diag.pass.power': { zh: '✓ 電源子系統:供電正常', en: '✓ Power subsystem: OK' },
  'diag.pass.cpu': { zh: '✓ 處理器:偵測正常', en: '✓ Processor(s): detected' },
  'diag.pass.cooling': { zh: '✓ 散熱:風扇運轉正常', en: '✓ Cooling: fans nominal' },
  'diag.pass.memory': { zh: '✓ 記憶體:全部模組通過', en: '✓ Memory: all modules passed' },
  'diag.pass.graphics': { zh: '✓ 顯示卡:初始化完成', en: '✓ Graphics: initialized' },
  'diag.pass.video': { zh: '✓ 視訊輸出:訊號正常', en: '✓ Video output: signal OK' },
  'diag.pass.storage': { zh: '✓ 儲存:找到開機磁碟', en: '✓ Storage: boot device found' },
  'diag.pass.network': { zh: '✓ 網路:連線正常', en: '✓ Network: link up' },
  'diag.post.start': { zh: '▶ 執行開機自我測試 (POST)…', en: '▶ Running power-on self test (POST)…' },

  // ---- Game controls / breadcrumb / progress ----
  'game.attempts': { zh: '開機嘗試', en: 'Boot attempts' },
  'game.reset': { zh: '重置零件', en: 'Reset parts' },
  'game.progress': { zh: '必要插槽就緒', en: 'Required slots ready' },
  'game.objective': { zh: '任務目標', en: 'Objective' },
  'crumb.home': { zh: '首頁', en: 'Home' },
  'win.attempts': { zh: '開機嘗試次數', en: 'Boot attempts' },
  'win.difficulty': { zh: '難度', en: 'Difficulty' },
  'footer.text': { zh: 'AWS Summit Taipei · InfraOps / Powered by Kiro', en: 'AWS Summit Taipei · InfraOps / Powered by Kiro' },
});

registerStrings({
  // ---- accelerator (Nitro card) diagnostics ----
  'diag.faulty.accelerator': { zh: '⛔ Nitro 卡故障', en: '⛔ Nitro card failure' },
  'diag.missing.accelerator': { zh: '⛔ 未偵測到 Nitro 卡', en: '⛔ No Nitro card detected' },
  'diag.pass.accelerator': { zh: '✓ Nitro 卡:就緒', en: '✓ Nitro card: ready' },

  // ---- new part labels ----
  'part.power-24pin': { zh: '24-pin 主電源', en: '24-pin main power' },
  'part.power-8pin': { zh: '8-pin 電源', en: '8-pin power' },
  'part.fan': { zh: '系統風扇', en: 'System fan' },
  'part.nitro-card': { zh: 'Nitro 卡 (PCIe)', en: 'Nitro card (PCIe)' },

  // ---- new slot labels ----
  'slot.power24': { zh: '24-pin', en: '24-pin' },
  'slot.power8': { zh: '8-pin', en: '8-pin' },
  'slot.fan': { zh: '風扇', en: 'Fan' },
  'slot.nitro': { zh: 'PCIe / Nitro', en: 'PCIe / Nitro' },

  // ---- hard variants: Nitro fault & fan fault ----
  'sc.hnitro.title': { zh: '資料中心伺服器:Nitro 卡故障', en: 'DC Server: Nitro card fault' },
  'sc.hnitro.symptom': {
    zh: '伺服器無法開機。記憶體看似正常,問題疑似出在 PCIe 上的 Nitro 卡。請判讀 POST、隔離故障的卡並換上良品。',
    en: 'Server will not boot. Memory looks fine — the fault seems to be the Nitro card on PCIe. Read POST, isolate the bad card and replace it.',
  },
  'sc.hnitro.hint': { zh: '看 POST 指向哪個子系統,把故障的 Nitro 卡移到故障品區,從備品換上良品。', en: 'Let POST point to the subsystem; move the bad Nitro card to Broken and fit a good one from spares.' },
  'sc.hfan.title': { zh: '資料中心伺服器:風扇未連接', en: 'DC Server: disconnected fan' },
  'sc.hfan.symptom': { zh: '伺服器開機後立即關機(過熱保護)。有一個系統風扇沒有接上。', en: 'Server powers on then shuts down (thermal protection). A system fan is unplugged.' },
  'sc.hfan.hint': { zh: '過熱代表散熱問題,把缺少的風扇接回對應的 fan 接頭。', en: 'Overheating is a cooling issue — reconnect the missing fan to its header.' },
});

registerStrings({
  // ---- Peccy briefing ----
  'peccy.name': { zh: 'Peccy', en: 'Peccy' },
  'peccy.greeting': { zh: '嗨,工程師!我們有狀況', en: 'Hey engineer! We have a situation' },
  'peccy.problemLabel': { zh: '問題', en: 'Problem' },
  'peccy.hintLabel': { zh: 'Peccy 的提示', en: "Peccy's tip" },
  'peccy.timeNote': { zh: '⏱ 你有 60 秒,板上會有微光指引你,加油!', en: '⏱ You have 60 seconds. Watch for the glowing areas on the board. Good luck!' },
  'peccy.start': { zh: '開始維修 →', en: 'Start Repair →' },
});

registerStrings({
  // ---- new panels / slots / parts ----
  'panel.ports': { zh: '連接埠', en: 'Ports' },
  'panel.expansion': { zh: '擴充卡', en: 'Expansion' },
  'panel.power': { zh: '電源', en: 'Power' },
  'panel.cooling': { zh: '散熱', en: 'Cooling' },
  'slot.hdmi': { zh: 'HDMI', en: 'HDMI' },
  'slot.net': { zh: '網路', en: 'Network' },
  'slot.typec': { zh: 'Type-C', en: 'Type-C' },
  'slot.audio': { zh: 'Audio Out', en: 'Audio Out' },
  'slot.lan': { zh: 'LAN', en: 'LAN' },
  'slot.wan': { zh: 'WAN', en: 'WAN' },
  'slot.riser': { zh: 'Riser', en: 'Riser' },
  'slot.pstore': { zh: 'M.2 NVMe SSD', en: 'M.2 NVMe SSD' },
  'part.riser-dongle': { zh: 'Riser + Dongle', en: 'Riser + dongle' },
  'part.pstore': { zh: 'M.2 NVMe SSD', en: 'M.2 NVMe SSD' },

  // ---- expansion (riser/dongle) diagnostics ----
  'diag.faulty.expansion': { zh: '⛔ 擴充卡 (Riser/Dongle) 故障', en: '⛔ Expansion card (riser/dongle) failure' },
  'diag.missing.expansion': { zh: '⛔ 未偵測到擴充卡', en: '⛔ No expansion card detected' },
  'diag.pass.expansion': { zh: '✓ 擴充卡:就緒', en: '✓ Expansion card: ready' },
});

registerStrings({
  // ---- EASY (cable not plugged) ----
  'sc.e.pc.title': { zh: '家用主機:沒有電', en: 'Home PC: no power' },
  'sc.e.pc.symptom': { zh: '按下電源鍵毫無反應,風扇也不轉。', en: 'Pressing power does nothing — no fans, no lights.' },
  'sc.e.pc.hint': { zh: '檢查主機電源線有沒有接上。', en: 'Check that the PC power cable is connected.' },
  'sc.e.mon.title': { zh: '家用主機:螢幕沒反應', en: 'Home PC: dead monitor' },
  'sc.e.mon.symptom': { zh: '主機正常,但螢幕電源燈完全不亮。', en: 'PC is fine, but the monitor has no power light.' },
  'sc.e.mon.hint': { zh: '螢幕也需要電,檢查螢幕電源線。', en: 'The monitor needs power too — check its power cable.' },
  'sc.e.hdmi.title': { zh: '家用主機:螢幕無訊號', en: 'Home PC: no signal' },
  'sc.e.hdmi.symptom': { zh: '主機已開機,螢幕卻顯示「無訊號」。', en: 'The PC is on but the monitor shows "No signal".' },
  'sc.e.hdmi.hint': { zh: '檢查螢幕與主機之間的 HDMI 線。', en: 'Check the HDMI cable between PC and monitor.' },
  'sc.e.net.title': { zh: '家用主機:無法上網', en: 'Home PC: no network' },
  'sc.e.net.symptom': { zh: '右下角網路圖示顯示未連線。', en: 'The network icon shows "not connected".' },
  'sc.e.net.hint': { zh: '檢查網路線 (RJ45) 有沒有插上。', en: 'Check that the network (RJ45) cable is plugged in.' },
});

registerStrings({
  // ---- MEDIUM (server module faulty → replace) ----
  'sc.m.riser.title': { zh: '伺服器:Riser/Dongle 故障', en: 'Server: riser/dongle fault' },
  'sc.m.riser.symptom': { zh: '伺服器運作異常,擴充卡狀態燈亮紅。', en: 'Server misbehaving; an expansion card status LED is red.' },
  'sc.m.riser.hint': { zh: '找出故障的 Riser/Dongle,換上良品。', en: 'Find the bad riser/dongle and replace it.' },
  'sc.m.psu.title': { zh: '伺服器:電源供應器故障', en: 'Server: PSU fault' },
  'sc.m.psu.symptom': { zh: '電源燈號亮紅,系統供電不穩。', en: 'A PSU LED is red; power is unstable.' },
  'sc.m.psu.hint': { zh: '其中一顆 PSU 壞了,換掉它。', en: 'One PSU has failed — swap it out.' },
  'sc.m.fan.title': { zh: '伺服器:風扇故障', en: 'Server: fan fault' },
  'sc.m.fan.symptom': { zh: '機箱過熱告警,有一個風扇停轉。', en: 'Overheat alarm — one fan has stopped spinning.' },
  'sc.m.fan.hint': { zh: '找出停轉的風扇並更換。', en: 'Find the dead fan and replace it.' },
  'sc.m.dimm.title': { zh: '伺服器:記憶體故障', en: 'Server: memory fault' },
  'sc.m.dimm.symptom': { zh: 'POST 回報記憶體錯誤。', en: 'POST reports a memory error.' },
  'sc.m.dimm.hint': { zh: '更換故障的記憶體模組。', en: 'Replace the faulty memory module.' },
  'sc.m.cpu.title': { zh: '伺服器:CPU 故障', en: 'Server: CPU fault' },
  'sc.m.cpu.symptom': { zh: '系統無法 POST,CPU 狀態異常。', en: 'System fails to POST; CPU status abnormal.' },
  'sc.m.cpu.hint': { zh: '更換故障的 CPU。', en: 'Replace the faulty CPU.' },

  // ---- HARD extra variants ----
  'sc.h.cpu.title': { zh: '資料中心:CPU 故障', en: 'DC Server: CPU fault' },
  'sc.h.cpu.symptom': { zh: '伺服器無法 POST,POST 指向 CPU 故障。', en: 'Server fails to POST; POST points to a CPU fault.' },
  'sc.h.cpu.hint': { zh: '依 POST 指引,換掉故障的 CPU。', en: 'Follow the POST output and replace the bad CPU.' },
  'sc.h.pstore.title': { zh: '資料中心:pStore 故障', en: 'DC Server: pStore fault' },
  'sc.h.pstore.symptom': { zh: '系統找不到開機儲存,pStore 異常。', en: 'No boot storage found; pStore is faulty.' },
  'sc.h.pstore.hint': { zh: '更換故障的 pStore 模組。', en: 'Replace the faulty pStore module.' },
});

registerStrings({
  // ---- HARD: riser/dongle fault ----
  'sc.h.riser.title': { zh: '資料中心:Riser/Dongle 故障', en: 'DC Server: riser/dongle fault' },
  'sc.h.riser.symptom': { zh: '伺服器無法開機,POST 指向 PCIe 擴充卡 (Riser/Dongle)。', en: 'Server will not boot; POST points to the PCIe riser/dongle.' },
  'sc.h.riser.hint': { zh: '依 POST 指引,把故障的 Riser/Dongle 換成良品。', en: 'Follow POST and swap the bad riser/dongle for a good one.' },
});

registerStrings({
  'part.cable-typec': { zh: 'Type-C 線', en: 'Type-C cable' },
  'part.cable-audio': { zh: '音源線', en: 'Audio cable' },
});
