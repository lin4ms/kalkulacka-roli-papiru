import { BUILTIN_CATALOG, FACTORY_REELS } from './catalog.js?v=2';
import {
  getCloudUser,
  isCloudAdmin,
  onCloudAuthChange,
  signInCloud,
  signOutCloud,
  saveLogEntryToCloud,
  deleteLogEntriesFromCloud,
  deleteCloudEntriesByOwners,
  saveMetaToCloud,
  syncWithCloud,
  fetchAllAccountsLogs
} from './cloud.js?v=2';

    const STORAGE_CUSTOM_KEY = 'paper_roll_calc_custom_v1';
    const STORAGE_COMPARE_KEY = 'paper_roll_calc_compare_v1';
    const STORAGE_LOG_KEY = 'paper_roll_calc_log_v1';
    const STORAGE_SESSION_KEY = 'paper_roll_calc_session_v1';

    let customPapers = [];
    let compareList = [];
    let queryLog = [];
    let recordSession = { active: false, start: null, end: null };
    let activeTab = 'calc'; // 'calc' | 'job' | 'catalog' | 'log'
    let lastCalcSource = 'calc'; // 'calc' | 'job'
    let currentMode = 'dim'; // 'dim' | 'length' | 'weight'
    let dimType = 'diameter'; // 'diameter' | 'radius'
    let prevWidthUnit = 'mm';
    let lastResult = null;
    let lastJobResult = null;
    let isInitialized = false;
    let lastLoggedCalcSig = '';
    let lastLoggedJobSig = '';
    let autoLogCalcTimer = null;
    let autoLogJobTimer = null;

    // === Helpers ===
    const fmtNum = (val, decimals = 1) => {
      if (!Number.isFinite(val)) return '—';
      return val.toLocaleString('cs-CZ', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    };

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, s => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[s]);
    }

    function pluralRole(n) {
      if (n === 1) return '1 role';
      if (n >= 2 && n <= 4) return `${n} role`;
      return `${n} rolí`;
    }

    function pad2(n) {
      return String(n).padStart(2, '0');
    }

    function toDateTimeLocal(isoStr) {
      if (!isoStr) return '';
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '';
      return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    }

    function formatDateTimeCs(isoStr) {
      if (!isoStr) return '—';
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '—';
      return d.toLocaleString('cs-CZ', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }

    function loadStorage() {
      try {
        const c = JSON.parse(localStorage.getItem(STORAGE_CUSTOM_KEY) || '[]');
        if (Array.isArray(c)) customPapers = c;
      } catch {}
      try {
        const l = JSON.parse(localStorage.getItem(STORAGE_COMPARE_KEY) || '[]');
        if (Array.isArray(l)) compareList = l;
      } catch {}
      try {
        const q = JSON.parse(localStorage.getItem(STORAGE_LOG_KEY) || '[]');
        if (Array.isArray(q)) queryLog = q;
      } catch {}
      try {
        const s = JSON.parse(localStorage.getItem(STORAGE_SESSION_KEY) || 'null');
        if (s && typeof s === 'object') {
          recordSession = {
            active: Boolean(s.active),
            start: s.start || null,
            end: s.end || null
          };
        }
      } catch {}
    }

    function saveStorage() {
      try {
        localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customPapers));
        localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(compareList));
      } catch {}
    }

    function saveLogStorage(triggerBackup = true) {
      try {
        localStorage.setItem(STORAGE_LOG_KEY, JSON.stringify(queryLog));
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(recordSession));
      } catch {}
      if (triggerBackup && isInitialized) {
        writeAutoBackup('auto');
      }
    }

    function getFullCatalog() {
      const map = new Map();
      for (const group of BUILTIN_CATALOG) {
        map.set(group.manufacturer, [...group.grades]);
      }
      for (const cp of customPapers) {
        const key = cp.manufacturer || 'Vlastní výrobce';
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(cp);
      }
      return Array.from(map.entries()).map(([manufacturer, grades]) => ({ manufacturer, grades }));
    }

    // === DOM Elements ===
    const el = {
      tabCalc: document.getElementById('tab-calc'),
      tabJob: document.getElementById('tab-job'),
      tabCatalog: document.getElementById('tab-catalog'),
      tabLog: document.getElementById('tab-log'),
      tabGuide: document.getElementById('tab-guide'),

      btnHeaderRecord: document.getElementById('btnHeaderRecord'),
      headerRecDot: document.getElementById('headerRecDot'),
      headerRecLabel: document.getElementById('headerRecLabel'),
      tabLogCount: document.getElementById('tabLogCount'),

      btnStartRecord: document.getElementById('btnStartRecord'),
      btnStopRecord: document.getElementById('btnStopRecord'),
      logSessionStatus: document.getElementById('logSessionStatus'),
      logSessionStartText: document.getElementById('logSessionStartText'),
      logSessionEndText: document.getElementById('logSessionEndText'),
      logFromInput: document.getElementById('logFromInput'),
      logToInput: document.getElementById('logToInput'),
      logTypeFilter: document.getElementById('logTypeFilter'),
      logAccountFilterWrap: document.getElementById('logAccountFilterWrap'),
      logAccountFilter: document.getElementById('logAccountFilter'),
      btnFilterSession: document.getElementById('btnFilterSession'),
      btnFilterToday: document.getElementById('btnFilterToday'),
      btnFilterAll: document.getElementById('btnFilterAll'),
      btnSaveCurrentCalc: document.getElementById('btnSaveCurrentCalc'),
      logGroupToggle: document.getElementById('logGroupToggle'),
      logFilteredSummary: document.getElementById('logFilteredSummary'),
      btnExportLogCsv: document.getElementById('btnExportLogCsv'),
      btnClearLog: document.getElementById('btnClearLog'),
      logTableHead: document.getElementById('logTableHead'),
      logTableBody: document.getElementById('logTableBody'),
      logTableFoot: document.getElementById('logTableFoot'),

      btnPickBackupFile: document.getElementById('btnPickBackupFile'),
      btnReconnectBackup: document.getElementById('btnReconnectBackup'),
      btnDisconnectBackup: document.getElementById('btnDisconnectBackup'),
      btnDownloadBackupJson: document.getElementById('btnDownloadBackupJson'),
      btnRestoreBackup: document.getElementById('btnRestoreBackup'),
      restoreBackupInput: document.getElementById('restoreBackupInput'),
      backupStatusText: document.getElementById('backupStatusText'),
      backupFallbackWrap: document.getElementById('backupFallbackWrap'),
      backupAutoDownloadToggle: document.getElementById('backupAutoDownloadToggle'),

      btnHeaderCloud: document.getElementById('btnHeaderCloud'),
      headerCloudDot: document.getElementById('headerCloudDot'),
      headerCloudLabel: document.getElementById('headerCloudLabel'),
      btnCloudSignIn: document.getElementById('btnCloudSignIn'),
      btnCloudSyncNow: document.getElementById('btnCloudSyncNow'),
      btnCloudSignOut: document.getElementById('btnCloudSignOut'),
      cloudStatusText: document.getElementById('cloudStatusText'),
      authPromptModal: document.getElementById('authPromptModal'),
      btnModalCloudSignIn: document.getElementById('btnModalCloudSignIn'),
      btnModalSkipAuth: document.getElementById('btnModalSkipAuth'),
      authModalStatus: document.getElementById('authModalStatus'),

      paperCatFilter: document.getElementById('paperCatFilter'),
      paperSearchInput: document.getElementById('paperSearchInput'),
      paperSearchResults: document.getElementById('paperSearchResults'),
      svgDetails: document.getElementById('svgDetails'),

      mobileActionBar: document.getElementById('mobileActionBar'),
      mobileBarPrimary: document.getElementById('mobileBarPrimary'),
      mobileBarSecondary: document.getElementById('mobileBarSecondary'),
      btnMobileConfirm: document.getElementById('btnMobileConfirm'),

      manufacturerSelect: document.getElementById('manufacturerSelect'),
      gradeSelect: document.getElementById('gradeSelect'),
      gradeCategoryLabel: document.getElementById('gradeCategoryLabel'),
      grammageChips: document.getElementById('grammageChips'),
      grammageInput: document.getElementById('grammageInput'),
      thicknessInput: document.getElementById('thicknessInput'),
      bulkInput: document.getElementById('bulkInput'),
      paperDensityBadge: document.getElementById('paperDensityBadge'),

      modeDimPanel: document.getElementById('modeDimPanel'),
      modeLengthPanel: document.getElementById('modeLengthPanel'),
      modeWeightPanel: document.getElementById('modeWeightPanel'),

      btnUseDiameter: document.getElementById('btnUseDiameter'),
      btnUseRadius: document.getElementById('btnUseRadius'),
      outerDimLabel: document.getElementById('outerDimLabel'),
      outerDimInput: document.getElementById('outerDimInput'),
      dimUnitSelect: document.getElementById('dimUnitSelect'),

      targetLengthInput: document.getElementById('targetLengthInput'),
      lengthUnitSelect: document.getElementById('lengthUnitSelect'),
      targetWeightInput: document.getElementById('targetWeightInput'),

      coreDiaInput: document.getElementById('coreDiaInput'),
      coreWallInput: document.getElementById('coreWallInput'),
      effectiveCoreBadge: document.getElementById('effectiveCoreBadge'),
      widthInput: document.getElementById('widthInput'),
      widthUnitSelect: document.getElementById('widthUnitSelect'),
      coreWeightInput: document.getElementById('coreWeightInput'),
      tightnessInput: document.getElementById('tightnessInput'),

      errorBanner: document.getElementById('errorBanner'),
      resWeightKg: document.getElementById('resWeightKg'),
      resWeightSub: document.getElementById('resWeightSub'),
      resLengthKm: document.getElementById('resLengthKm'),
      resLengthM: document.getElementById('resLengthM'),
      resDia: document.getElementById('resDia'),
      resRadius: document.getElementById('resRadius'),
      resWidth: document.getElementById('resWidth'),
      resArea: document.getElementById('resArea'),
      resWraps: document.getElementById('resWraps'),
      resLayerHeight: document.getElementById('resLayerHeight'),
      svgSummaryLabel: document.getElementById('svgSummaryLabel'),
      rollSvg: document.getElementById('rollSvg'),

      compareBody: document.getElementById('compareBody'),
      compareFoot: document.getElementById('compareFoot'),
      compareCount: document.getElementById('compareCount'),
      compareTotalKm: document.getElementById('compareTotalKm'),
      compareTotalKg: document.getElementById('compareTotalKg'),

      jobMfgSelect: document.getElementById('jobMfgSelect'),
      jobGradeSelect: document.getElementById('jobGradeSelect'),
      jobGrammageInput: document.getElementById('jobGrammageInput'),
      jobThicknessInput: document.getElementById('jobThicknessInput'),
      jobRollWidthInput: document.getElementById('jobRollWidthInput'),
      jobRollLenKmInput: document.getElementById('jobRollLenKmInput'),
      jobRollRefBadge: document.getElementById('jobRollRefBadge'),
      jobLengthInput: document.getElementById('jobLengthInput'),
      jobWidthInput: document.getElementById('jobWidthInput'),
      jobQtyInput: document.getElementById('jobQtyInput'),
      jobAutoLanes: document.getElementById('jobAutoLanes'),
      jobLanesInput: document.getElementById('jobLanesInput'),
      jobGapInput: document.getElementById('jobGapInput'),
      jobReservePctInput: document.getElementById('jobReservePctInput'),
      jobSetupMetersInput: document.getElementById('jobSetupMetersInput'),
      jobCoreWasteInput: document.getElementById('jobCoreWasteInput'),
      jobWarnBanner: document.getElementById('jobWarnBanner'),
      jobExactRolls: document.getElementById('jobExactRolls'),
      jobWholeRolls: document.getElementById('jobWholeRolls'),
      jobWholeRollsKg: document.getElementById('jobWholeRollsKg'),
      jobLastRollPct: document.getElementById('jobLastRollPct'),
      jobLastRollBar: document.getElementById('jobLastRollBar'),
      jobLeftoverInfo: document.getElementById('jobLeftoverInfo'),
      jobTotalKm: document.getElementById('jobTotalKm'),
      jobNetKm: document.getElementById('jobNetKm'),
      jobTotalKg: document.getElementById('jobTotalKg'),
      jobReserveInfo: document.getElementById('jobReserveInfo'),
      jobWidthUsage: document.getElementById('jobWidthUsage'),

      catalogFilterSelect: document.getElementById('catalogFilterSelect'),
      factoryCatalogBody: document.getElementById('factoryCatalogBody'),

      customModal: document.getElementById('customModal'),
      customPaperForm: document.getElementById('customPaperForm'),
      customMfg: document.getElementById('customMfg'),
      customName: document.getElementById('customName'),
      customGrammage: document.getElementById('customGrammage'),
      customThickness: document.getElementById('customThickness'),
      customBulkPreview: document.getElementById('customBulkPreview')
    };

    // === Top-Level Tab Switching ===
    function setTab(tab) {
      activeTab = tab;
      if (tab === 'calc' || tab === 'job') lastCalcSource = tab;
      document.querySelectorAll('.app-tab').forEach(btn => {
        const active = btn.dataset.tab === tab;
        btn.className = `app-tab flex-auto sm:flex-1 whitespace-nowrap px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition cursor-pointer ${
          active
            ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
            : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]'
        }`;
      });
      el.tabCalc.classList.toggle('hidden', tab !== 'calc');
      el.tabJob.classList.toggle('hidden', tab !== 'job');
      el.tabCatalog.classList.toggle('hidden', tab !== 'catalog');
      el.tabLog.classList.toggle('hidden', tab !== 'log');
      el.tabGuide.classList.toggle('hidden', tab !== 'guide');
      if (tab === 'job') calculateJob();
      if (tab === 'log') renderLogTable();
      updateMobileBar();
    }

    // === Paper Category Filter, Quick Search & Sticky Mobile Bar ===
    let paperCategory = 'all'; // 'all' | 'forms' | 'rolls' | 'bags'

    function normalizeSearchText(str) {
      return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }

    function matchesPaperCategory(grade, cat) {
      if (cat === 'all') return true;
      const c = normalizeSearchText(grade.category || '');
      const n = normalizeSearchText(grade.name || '');
      if (cat === 'forms') {
        return c.includes('tiskopis') || c.includes('preprint') || c.includes('ofset') || c.includes('objem') || c.includes('ncr') || c.includes('lwc') || c.includes('natiran') || c.includes('hlazen') || c.includes('vlastni');
      }
      if (cat === 'rolls') {
        return c.includes('kotouck') || c.includes('termo') || n.includes('kotouck') || c.includes('vlastni');
      }
      if (cat === 'bags') {
        return c.includes('sack') || c.includes('pecic') || c.includes('gastro') || c.includes('kraft') || c.includes('barier') || c.includes('laminac') || c.includes('glassine') || c.includes('nepromast') || c.includes('vlastni');
      }
      return true;
    }

    function getFilteredCatalogForTab1() {
      const full = getFullCatalog();
      if (paperCategory === 'all') return full;
      const filtered = [];
      for (const group of full) {
        const grades = group.grades.filter(g => matchesPaperCategory(g, paperCategory));
        if (grades.length > 0) {
          filtered.push({ manufacturer: group.manufacturer, grades });
        }
      }
      return filtered.length > 0 ? filtered : full;
    }

    function setPaperCategory(cat) {
      paperCategory = cat;
      document.querySelectorAll('.paper-cat-btn').forEach(btn => {
        const active = btn.dataset.pcat === cat;
        btn.className = `paper-cat-btn px-2.5 py-1 text-xs rounded-md border cursor-pointer transition ${
          active
            ? 'font-semibold border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
            : 'font-medium border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[var(--foreground)]'
        }`;
      });
      populateManufacturers(el.manufacturerSelect.value);
    }

    function updateMobileBar() {
      if (!el.mobileActionBar) return;
      const show = activeTab === 'calc' || activeTab === 'job';
      el.mobileActionBar.classList.toggle('hidden', !show);
      if (!show) return;

      const sessionCount = recordSession.active ? getSessionCount() : 0;
      const countSuffix = recordSession.active ? ` (${sessionCount})` : '';

      if (activeTab === 'job') {
        if (lastJobResult) {
          el.mobileBarPrimary.textContent = `${pluralRole(lastJobResult.wholeRolls)} · ${fmtNum(lastJobResult.totalKm, 2)} km`;
          el.mobileBarSecondary.textContent = `${fmtNum(lastJobResult.totalKg, 0)} kg · ${lastJobResult.manufacturer}`;
        } else {
          el.mobileBarPrimary.textContent = 'Zadejte parametry zakázky';
          el.mobileBarSecondary.textContent = 'Připraveno k uložení';
        }
        if (!el.btnMobileConfirm._flashing) {
          el.btnMobileConfirm.textContent = `✓ Uložit zakázku${countSuffix}`;
        }
      } else {
        if (lastResult) {
          el.mobileBarPrimary.textContent = `${fmtNum(lastResult.M_kg, lastResult.M_kg >= 100 ? 1 : 2)} kg · ${fmtNum(lastResult.L_km, 3)} km`;
          el.mobileBarSecondary.textContent = `${lastResult.gradeName} · Š ${fmtNum(lastResult.width, 0)} mm`;
        } else {
          el.mobileBarPrimary.textContent = 'Zadejte rozměr role';
          el.mobileBarSecondary.textContent = 'Připraveno k uložení';
        }
        if (!el.btnMobileConfirm._flashing) {
          el.btnMobileConfirm.textContent = `✓ Uložit roli${countSuffix}`;
        }
      }
    }

    // === Catalog Rendering ===
    function populateManufacturers(selectedMfg) {
      const catalog = getFilteredCatalogForTab1();
      el.manufacturerSelect.innerHTML = '';
      for (const group of catalog) {
        const opt = document.createElement('option');
        opt.value = group.manufacturer;
        opt.textContent = group.manufacturer;
        el.manufacturerSelect.appendChild(opt);
      }
      if (selectedMfg && catalog.some(g => g.manufacturer === selectedMfg)) {
        el.manufacturerSelect.value = selectedMfg;
      }
      populateGrades();
    }

    function populateGrades(selectedGradeId, skipApply = false) {
      const catalog = getFilteredCatalogForTab1();
      const group = catalog.find(g => g.manufacturer === el.manufacturerSelect.value) || catalog[0];
      el.gradeSelect.innerHTML = '';
      for (const grade of group.grades) {
        const opt = document.createElement('option');
        opt.value = grade.id;
        opt.textContent = `${grade.name} (vol. ${fmtNum(grade.bulk, 2)})`;
        el.gradeSelect.appendChild(opt);
      }
      if (selectedGradeId && group.grades.some(g => g.id === selectedGradeId)) {
        el.gradeSelect.value = selectedGradeId;
      }
      if (!skipApply) applySelectedGrade();
    }

    function getCurrentGrade() {
      const catalog = getFullCatalog();
      for (const group of catalog) {
        const found = group.grades.find(g => g.id === el.gradeSelect.value);
        if (found) return { manufacturer: group.manufacturer, grade: found };
      }
      return { manufacturer: BUILTIN_CATALOG[0].manufacturer, grade: BUILTIN_CATALOG[0].grades[0] };
    }

    function applySelectedGrade() {
      const { grade } = getCurrentGrade();
      el.gradeCategoryLabel.textContent = grade.category ? `Typ: ${grade.category}` : '';
      el.bulkInput.value = grade.bulk.toFixed(2);

      const nextG = grade.defaultG || (grade.grammages.includes(80) ? 80 : grade.grammages[0]);
      const nextT = +(nextG * grade.bulk).toFixed(1);
      el.grammageInput.value = nextG;
      el.thicknessInput.value = nextT;

      // Update core & wall
      const coreIn = grade.defaultCore ?? 76;
      const coreWall = grade.defaultWall ?? 8;
      el.coreDiaInput.value = coreIn;
      el.coreWallInput.value = coreWall;
      const dOut = coreIn + 2 * coreWall;

      // Update width (respecting selected width unit)
      const widthMm = grade.defaultWidth ?? 240;
      const wu = el.widthUnitSelect.value;
      el.widthInput.value = wu === 'm' ? +(widthMm / 1000).toFixed(3) : wu === 'cm' ? +(widthMm / 10).toFixed(1) : widthMm;

      // Update default factory roll length, diameter/radius & weight
      const lenKm = grade.defaultLenKm ?? 11.5;
      const lenM = lenKm * 1000;
      const diaMm = Math.round(Math.sqrt(dOut * dOut + (4 * lenM * nextT) / Math.PI));
      const weightKg = (lenM * widthMm * nextG) / 1_000_000;

      const dimFactor = el.dimUnitSelect.value === 'cm' ? 10 : 1;
      const dimVal = (dimType === 'radius' ? diaMm / 2 : diaMm) / dimFactor;
      el.outerDimInput.value = +dimVal.toFixed(1);

      el.targetLengthInput.value = el.lengthUnitSelect.value === 'm' ? Math.round(lenM) : +lenKm.toFixed(2);
      el.targetWeightInput.value = +weightKg.toFixed(1);

      renderGrammageChips(grade.grammages, nextG);
      calculate();
    }

    function renderGrammageChips(grammages, activeG) {
      el.grammageChips.innerHTML = '';
      for (const g of grammages) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActive = Math.abs(g - activeG) < 0.01;
        btn.className = `px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition cursor-pointer ${
          isActive
            ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)] font-semibold'
            : 'bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--secondary)]'
        }`;
        btn.textContent = `${g} g`;
        btn.addEventListener('click', () => {
          el.grammageInput.value = g;
          const bulk = parseFloat(el.bulkInput.value) || 1.25;
          el.thicknessInput.value = (g * bulk).toFixed(1);
          renderGrammageChips(grammages, g);
          calculate();
        });
        el.grammageChips.appendChild(btn);
      }
    }

    // === Mode & DimType Switching ===
    function setMode(mode) {
      currentMode = mode;
      document.querySelectorAll('.mode-tab').forEach(btn => {
        const active = btn.dataset.mode === mode;
        btn.className = `mode-tab flex-1 whitespace-nowrap px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
          active
            ? 'bg-[var(--secondary)] text-[var(--foreground)] font-semibold border border-[var(--border)]'
            : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
        }`;
      });
      el.modeDimPanel.classList.toggle('hidden', mode !== 'dim');
      el.modeLengthPanel.classList.toggle('hidden', mode !== 'length');
      el.modeWeightPanel.classList.toggle('hidden', mode !== 'weight');
      calculate();
    }

    function setDimType(type) {
      if (dimType !== type) {
        const val = parseFloat(el.outerDimInput.value);
        if (Number.isFinite(val) && val > 0) {
          el.outerDimInput.value = type === 'radius' ? +(val / 2).toFixed(2) : +(val * 2).toFixed(2);
        }
      }
      dimType = type;
      const activeCls = 'dim-type-btn px-2.5 py-1 rounded-md font-medium transition cursor-pointer bg-[var(--primary)] text-[var(--primary-foreground)]';
      const idleCls = 'dim-type-btn px-2.5 py-1 rounded-md font-medium transition cursor-pointer text-[var(--muted-foreground)] hover:text-[var(--foreground)]';
      el.btnUseDiameter.className = type === 'diameter' ? activeCls : idleCls;
      el.btnUseRadius.className = type === 'radius' ? activeCls : idleCls;
      el.outerDimLabel.textContent = type === 'diameter' ? 'Vnější průměr role (D)' : 'Vnější poloměr role (r)';
      calculate();
    }

    // === Core Physics Calculation ===
    function calculate() {
      const g = parseFloat(el.grammageInput.value);
      const t = parseFloat(el.thicknessInput.value);
      const bulk = parseFloat(el.bulkInput.value);
      const coreIn = parseFloat(el.coreDiaInput.value) || 0;
      const coreWall = parseFloat(el.coreWallInput.value) || 0;
      const dOut = coreIn + 2 * coreWall; // mm
      const rawWidth = parseFloat(el.widthInput.value);
      const widthFactor = el.widthUnitSelect.value === 'm' ? 1000 : (el.widthUnitSelect.value === 'cm' ? 10 : 1);
      const width = rawWidth * widthFactor; // mm
      const coreWeight = parseFloat(el.coreWeightInput.value) || 0;
      const tightness = (parseFloat(el.tightnessInput.value) || 100) / 100;

      el.effectiveCoreBadge.textContent = `Vnější Ø dutinky: ${fmtNum(dOut, coreWall % 1 ? 1 : 0)} mm`;

      if (g > 0 && t > 0) {
        el.paperDensityBadge.textContent = `${fmtNum(g / t, 2)} g/cm³`;
      } else {
        el.paperDensityBadge.textContent = '—';
      }

      const showError = (msg) => {
        el.errorBanner.textContent = msg;
        el.errorBanner.classList.remove('hidden');
        lastResult = null;
      };
      el.errorBanner.classList.add('hidden');

      if (!(g > 0) || !(t > 0) || !(width > 0) || dOut < 0 || !(tightness > 0)) {
        showError('Zadejte prosím kladné hodnoty pro gramáž, tloušťku papíru a šířku role.');
        return;
      }

      let D_mm = 0;
      let L_m = 0;
      let M_kg = 0;

      if (currentMode === 'dim') {
        const rawDim = parseFloat(el.outerDimInput.value);
        const factor = el.dimUnitSelect.value === 'cm' ? 10 : 1;
        if (!(rawDim > 0)) {
          showError('Zadejte kladný průměr nebo poloměr role.');
          return;
        }
        D_mm = (dimType === 'radius' ? rawDim * 2 : rawDim) * factor;
        if (D_mm <= dOut) {
          showError(`Vnější průměr role (${fmtNum(D_mm, 0)} mm) musí být větší než vnější průměr dutinky (${fmtNum(dOut, 0)} mm).`);
          renderSvg(D_mm, dOut, coreIn, width);
          return;
        }
        L_m = (Math.PI * (D_mm * D_mm - dOut * dOut)) / (4 * t) * tightness;
        M_kg = (L_m * width * g) / 1_000_000;
      } else if (currentMode === 'length') {
        const rawLen = parseFloat(el.targetLengthInput.value);
        if (!(rawLen > 0)) {
          showError('Zadejte kladnou délku návinu.');
          return;
        }
        L_m = el.lengthUnitSelect.value === 'km' ? rawLen * 1000 : rawLen;
        D_mm = Math.sqrt(dOut * dOut + (4 * L_m * t) / (Math.PI * tightness));
        M_kg = (L_m * width * g) / 1_000_000;
      } else if (currentMode === 'weight') {
        const rawW = parseFloat(el.targetWeightInput.value);
        if (!(rawW > 0)) {
          showError('Zadejte kladnou hmotnost papíru.');
          return;
        }
        M_kg = rawW;
        L_m = (M_kg * 1_000_000) / (width * g);
        D_mm = Math.sqrt(dOut * dOut + (4 * L_m * t) / (Math.PI * tightness));
      }

      const R_mm = D_mm / 2;
      const L_km = L_m / 1000;
      const area_m2 = L_m * (width / 1000);
      const layerHeight_mm = (D_mm - dOut) / 2;
      const wraps = (layerHeight_mm * 1000) / t * tightness;
      const brutto_kg = M_kg + coreWeight;

      el.resWeightKg.textContent = `${fmtNum(M_kg, M_kg >= 100 ? 1 : 2)} kg`;
      el.resWeightSub.textContent = coreWeight > 0
        ? `Brutto (s dutinkou): ${fmtNum(brutto_kg, 1)} kg`
        : `${fmtNum(M_kg / (width / 1000), 1)} kg na 1 m šířky`;

      el.resLengthKm.textContent = `${fmtNum(L_km, 3)} km`;
      el.resLengthM.textContent = `${fmtNum(L_m, 0)} m`;

      el.resDia.textContent = `${fmtNum(D_mm, 1)} mm`;
      el.resRadius.textContent = `${fmtNum(R_mm, 1)} mm`;
      el.resWidth.textContent = `${fmtNum(width, 0)} mm`;
      el.resArea.textContent = `${fmtNum(area_m2, 0)} m²`;
      el.resWraps.textContent = fmtNum(wraps, 0);
      el.resLayerHeight.textContent = `${fmtNum(layerHeight_mm, 1)} mm`;
      el.svgSummaryLabel.textContent = `Ø ${fmtNum(D_mm, 0)} × Š ${fmtNum(width, 0)} mm`;

      const { manufacturer, grade } = getCurrentGrade();
      lastResult = {
        id: Date.now(),
        manufacturer,
        gradeName: grade.name,
        grammage: g,
        thickness: t,
        bulk,
        D_mm,
        dOut,
        width,
        L_km,
        M_kg,
        brutto_kg
      };

      renderSvg(D_mm, dOut, coreIn, width);
      updateMobileBar();
    }

    // === Independent Paper Selector for Tab 2 (Job) ===
    function populateJobManufacturers(selectedMfg) {
      const catalog = getFullCatalog();
      const prev = selectedMfg || el.jobMfgSelect.value;
      el.jobMfgSelect.innerHTML = '';
      for (const group of catalog) {
        const opt = document.createElement('option');
        opt.value = group.manufacturer;
        opt.textContent = group.manufacturer;
        el.jobMfgSelect.appendChild(opt);
      }
      if (prev && catalog.some(g => g.manufacturer === prev)) {
        el.jobMfgSelect.value = prev;
      }
      populateJobGrades();
    }

    function populateJobGrades(selectedGradeId, skipApply = false) {
      const catalog = getFullCatalog();
      const group = catalog.find(g => g.manufacturer === el.jobMfgSelect.value) || catalog[0];
      el.jobGradeSelect.innerHTML = '';
      for (const grade of group.grades) {
        const opt = document.createElement('option');
        opt.value = grade.id;
        opt.textContent = `${grade.name} (vol. ${fmtNum(grade.bulk, 2)})`;
        el.jobGradeSelect.appendChild(opt);
      }
      if (selectedGradeId && group.grades.some(g => g.id === selectedGradeId)) {
        el.jobGradeSelect.value = selectedGradeId;
      }
      if (!skipApply) applyJobGrade();
    }

    function getCurrentJobGrade() {
      const catalog = getFullCatalog();
      for (const group of catalog) {
        const found = group.grades.find(g => g.id === el.jobGradeSelect.value);
        if (found) return { manufacturer: group.manufacturer, grade: found };
      }
      return { manufacturer: BUILTIN_CATALOG[0].manufacturer, grade: BUILTIN_CATALOG[0].grades[0] };
    }

    function applyJobGrade() {
      const { grade } = getCurrentJobGrade();
      const nextG = grade.defaultG || (grade.grammages.includes(80) ? 80 : grade.grammages[0]);
      el.jobGrammageInput.value = nextG;
      el.jobThicknessInput.value = (nextG * grade.bulk).toFixed(1);
      el.jobRollWidthInput.value = grade.defaultWidth ?? 240;
      el.jobRollLenKmInput.value = grade.defaultLenKm ?? 11.5;
      calculateJob();
    }

    function copyTab1ToJob() {
      if (!lastResult) return;
      el.jobMfgSelect.value = lastResult.manufacturer;
      const { grade } = getCurrentGrade();
      populateJobGrades(grade.id, true);
      el.jobGrammageInput.value = lastResult.grammage;
      el.jobThicknessInput.value = lastResult.thickness;
      el.jobRollWidthInput.value = Math.round(lastResult.width);
      el.jobRollLenKmInput.value = +lastResult.L_km.toFixed(3);
      calculateJob();
    }

    // === Job & Roll Count Calculation (Tab 2 — fully independent) ===
    function calculateJob() {
      el.jobWarnBanner.classList.add('hidden');
      const warn = (msg) => {
        el.jobWarnBanner.textContent = msg;
        el.jobWarnBanner.classList.remove('hidden');
      };

      const g = parseFloat(el.jobGrammageInput.value);
      const t = parseFloat(el.jobThicknessInput.value);
      const rollWidth = parseFloat(el.jobRollWidthInput.value);
      const rollLenKm = parseFloat(el.jobRollLenKmInput.value);

      if (!(g > 0) || !(rollWidth > 0) || !(rollLenKm > 0)) {
        el.jobRollRefBadge.textContent = '1 role = —';
        warn('Zadejte kladnou gramáž, šířku role a návin 1 celé role (km).');
        return;
      }

      const rollLenM = rollLenKm * 1000;
      const rollKg = (rollLenM * rollWidth * g) / 1_000_000;
      const estDiaMm = t > 0 ? Math.sqrt(92 * 92 + (4 * rollLenM * t) / Math.PI) : 0;

      el.jobRollRefBadge.textContent = estDiaMm > 0
        ? `1 role = ${fmtNum(rollLenKm, 2)} km / ${fmtNum(rollKg, 1)} kg (~Ø ${fmtNum(estDiaMm, 0)} mm)`
        : `1 role = ${fmtNum(rollLenKm, 2)} km / ${fmtNum(rollKg, 1)} kg`;

      const cutLen = parseFloat(el.jobLengthInput.value);
      const itemW = parseFloat(el.jobWidthInput.value);
      const qty = parseFloat(el.jobQtyInput.value);
      const gap = parseFloat(el.jobGapInput.value) || 0;
      const reservePct = parseFloat(el.jobReservePctInput.value) || 0;
      const setupM = parseFloat(el.jobSetupMetersInput.value) || 0;
      const coreWasteM = parseFloat(el.jobCoreWasteInput.value) || 0;

      if (el.jobAutoLanes.checked && itemW > 0 && rollWidth > 0) {
        const autoL = Math.max(1, Math.floor(rollWidth / itemW));
        el.jobLanesInput.value = autoL;
      }

      const lanes = Math.max(1, Math.floor(parseFloat(el.jobLanesInput.value) || 1));

      if (!(cutLen > 0) || !(qty > 0)) {
        warn('Zadejte kladnou délku výtisku (krok řezu) a celkový náklad.');
        return;
      }

      const usableRollM = rollLenM - coreWasteM;
      if (usableRollM <= 0) {
        warn(`Zbytek na dutince (${fmtNum(coreWasteM, 0)} m) je větší nebo roven délce celé role (${fmtNum(rollLenM, 0)} m).`);
        return;
      }

      const usedWidth = itemW > 0 ? lanes * itemW : 0;
      if (usedWidth > rollWidth + 0.01) {
        warn(`Pozor: ${lanes} × ${fmtNum(itemW, 1)} mm = ${fmtNum(usedWidth, 1)} mm přesahuje šířku role (${fmtNum(rollWidth, 0)} mm)!`);
      }

      if (usedWidth > 0) {
        const trimMm = rollWidth - usedWidth;
        const trimPct = (trimMm / rollWidth) * 100;
        el.jobWidthUsage.textContent = trimMm >= 0
          ? `${lanes} × ${fmtNum(itemW, 1)} = ${fmtNum(usedWidth, 1)} mm (ořez ${fmtNum(trimMm, 1)} mm / ${fmtNum(trimPct, 1)} %)`
          : `${lanes} × ${fmtNum(itemW, 1)} = ${fmtNum(usedWidth, 1)} mm (přesah ${fmtNum(-trimMm, 1)} mm)`;
      } else {
        el.jobWidthUsage.textContent = `${lanes} užitků vedle sebe`;
      }

      const rowsNeeded = Math.ceil(qty / lanes);
      const netMeters = (rowsNeeded * (cutLen + gap)) / 1000;
      const reserveMeters = netMeters * (reservePct / 100) + setupM;
      const totalMeters = netMeters + reserveMeters;

      const netKm = netMeters / 1000;
      const reserveKm = reserveMeters / 1000;
      const totalKm = totalMeters / 1000;

      const totalKg = (totalMeters * rollWidth * g) / 1_000_000;
      const reserveKg = (reserveMeters * rollWidth * g) / 1_000_000;

      const exactRolls = totalMeters / usableRollM;
      const wholeRolls = Math.ceil(exactRolls);
      const wholeRollsTotalKg = wholeRolls * rollKg;

      const frac = exactRolls - Math.floor(exactRolls);
      const lastRollPct = frac === 0 && exactRolls > 0 ? 100 : frac * 100;
      const leftoverUsableM = wholeRolls * usableRollM - totalMeters;
      const leftoverTotalM = leftoverUsableM + coreWasteM;
      const leftoverKg = (leftoverTotalM * rollWidth * g) / 1_000_000;

      el.jobWholeRolls.textContent = pluralRole(wholeRolls);
      el.jobExactRolls.textContent = `Přesně: ${fmtNum(exactRolls, 2)} rolí`;
      el.jobWholeRollsKg.textContent = `(celkem ${fmtNum(wholeRollsTotalKg, 0)} kg)`;

      el.jobLastRollPct.textContent = `${fmtNum(lastRollPct, 1)} %`;
      el.jobLastRollBar.style.width = `${Math.min(100, Math.max(0, lastRollPct)).toFixed(1)}%`;
      el.jobLeftoverInfo.textContent = `Zůstatek na poslední roli: ${fmtNum(leftoverTotalM / 1000, 2)} km (${fmtNum(leftoverKg, 1)} kg)`;

      el.jobTotalKm.textContent = `${fmtNum(totalKm, 3)} km`;
      el.jobNetKm.textContent = `Čistá: ${fmtNum(netKm, 3)} km`;
      el.jobTotalKg.textContent = `${fmtNum(totalKg, 1)} kg`;
      el.jobReserveInfo.textContent = `Rezerva: +${fmtNum(reserveKm, 2)} km (+${fmtNum(reserveKg, 1)} kg)`;

      const { manufacturer, grade } = getCurrentJobGrade();
      lastJobResult = {
        manufacturer,
        gradeName: grade.name,
        grammage: g,
        thickness: t > 0 ? t : +(g * grade.bulk).toFixed(1),
        rollWidth,
        rollLenKm,
        itemW: itemW > 0 ? itemW : 0,
        cutLen,
        gap,
        qty,
        lanes,
        reservePct,
        setupM,
        coreWasteM,
        netKm,
        totalKm,
        totalKg,
        wholeRolls,
        exactRolls,
        wholeRollsTotalKg
      };
      updateMobileBar();
    }

    // === Live SVG Roll Cross-Section ===
    function renderSvg(D_mm, dOut_mm, dIn_mm, width_mm = 240) {
      const svg = el.rollSvg;
      const cx = 135;
      const cy = 110;
      const maxR = 84;

      const valid = D_mm > dOut_mm && D_mm > 0;
      const outerR = maxR;
      const coreOutR = valid ? Math.max(10, (dOut_mm / D_mm) * maxR) : 20;
      const coreInR = valid && dIn_mm > 0 ? Math.max(5, (dIn_mm / D_mm) * maxR) : coreOutR * 0.8;

      let rings = '';
      if (valid) {
        const steps = 6;
        for (let i = 1; i < steps; i++) {
          const r = coreOutR + ((outerR - coreOutR) * i) / steps;
          rings += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="var(--border)" stroke-width="0.8" stroke-dasharray="3 3" opacity="0.7" />`;
        }
      }

      const layerMm = valid ? (D_mm - dOut_mm) / 2 : 0;

      svg.innerHTML = `
        <circle cx="${cx}" cy="${cy}" r="${outerR}" fill="var(--secondary)" stroke="var(--primary)" stroke-width="2.5" />
        ${rings}
        <circle cx="${cx}" cy="${cy}" r="${coreOutR.toFixed(1)}" fill="var(--muted-foreground)" opacity="0.35" stroke="var(--foreground)" stroke-width="1.5" />
        <circle cx="${cx}" cy="${cy}" r="${coreInR.toFixed(1)}" fill="var(--card)" stroke="var(--border)" stroke-width="1" />
        <circle cx="${cx}" cy="${cy}" r="2.2" fill="var(--foreground)" />

        <line x1="${cx}" y1="${cy}" x2="${cx + outerR}" y2="${cy}" stroke="var(--primary)" stroke-width="1.8" />
        <text x="${cx + outerR * 0.55}" y="${cy - 6}" text-anchor="middle" fill="var(--primary)" font-size="12" font-family="monospace" font-weight="600">r</text>

        <line x1="${cx - outerR}" y1="${cy}" x2="${cx - coreOutR}" y2="${cy}" stroke="var(--foreground)" stroke-width="1.4" stroke-dasharray="2 2" />
        <text x="${cx - (outerR + coreOutR) / 2}" y="${cy - 6}" text-anchor="middle" fill="var(--foreground)" font-size="12" font-family="monospace">h</text>

        <line x1="${cx - outerR}" y1="${cy + outerR + 14}" x2="${cx + outerR}" y2="${cy + outerR + 14}" stroke="var(--muted-foreground)" stroke-width="1.2" />
        <line x1="${cx - outerR}" y1="${cy + outerR + 9}" x2="${cx - outerR}" y2="${cy + outerR + 19}" stroke="var(--muted-foreground)" stroke-width="1.2" />
        <line x1="${cx + outerR}" y1="${cy + outerR + 9}" x2="${cx + outerR}" y2="${cy + outerR + 19}" stroke="var(--muted-foreground)" stroke-width="1.2" />
        <text x="${cx}" y="${cy + outerR + 27}" text-anchor="middle" fill="var(--muted-foreground)" font-size="12" font-family="monospace">D = ${valid ? fmtNum(D_mm, 0) : '—'} mm</text>

        <g transform="translate(245, 32)" font-size="12" fill="var(--foreground)">
          <circle cx="6" cy="0" r="5" fill="var(--secondary)" stroke="var(--primary)" stroke-width="1.5" />
          <text x="18" y="4" font-weight="600">Návin papíru</text>
          <text x="18" y="21" fill="var(--muted-foreground)" font-family="monospace">r = ${valid ? fmtNum(D_mm / 2, 1) : '—'} mm</text>
          <text x="18" y="38" fill="var(--muted-foreground)" font-family="monospace">h = ${valid ? fmtNum(layerMm, 1) : '—'} mm</text>
          <text x="18" y="55" fill="var(--muted-foreground)" font-family="monospace">Š = ${fmtNum(width_mm, 0)} mm</text>

          <circle cx="6" cy="84" r="5" fill="var(--muted-foreground)" opacity="0.45" stroke="var(--foreground)" stroke-width="1" />
          <text x="18" y="88" font-weight="600">Dutinka</text>
          <text x="18" y="105" fill="var(--muted-foreground)" font-family="monospace">Ø vnější = ${fmtNum(dOut_mm, 0)} mm</text>
          <text x="18" y="122" fill="var(--muted-foreground)" font-family="monospace">Ø vnitřní = ${fmtNum(dIn_mm, 0)} mm</text>
        </g>
      `;
    }

    // === Factory Catalog Reference Table (Tab 3) ===
    function renderFactoryCatalog() {
      const filter = el.catalogFilterSelect.value;
      const items = filter === 'all' ? FACTORY_REELS : FACTORY_REELS.filter(r => r.cat === filter);
      el.factoryCatalogBody.innerHTML = '';

      for (const r of items) {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-[var(--background)] transition';
        tr.innerHTML = `
          <td class="py-2 pr-3 font-medium text-[var(--foreground)]">${escapeHtml(r.label)}</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(r.g, 0)} g/m²</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(r.t, 0)} µm</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${r.core} mm</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold text-[var(--primary)]">${fmtNum(r.lenKm, r.lenKm % 1 ? 3 : 1)} km</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">~${fmtNum(r.diaMm, 0)} mm</td>
          <td class="py-2 px-2 text-[var(--muted-foreground)]">${escapeHtml(r.widths)}</td>
          <td class="py-2 pl-2 text-right">
            <button type="button" class="load-factory-btn px-2.5 py-1 text-xs font-medium rounded-md bg-[var(--secondary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[var(--foreground)] transition cursor-pointer">
              Načíst
            </button>
          </td>
        `;
        tr.querySelector('.load-factory-btn').addEventListener('click', () => {
          el.manufacturerSelect.value = r.mfg;
          populateGrades(r.gradeId, true);
          el.grammageInput.value = r.g;
          el.thicknessInput.value = r.t;
          el.bulkInput.value = (r.t / r.g).toFixed(2);
          const { grade } = getCurrentGrade();
          el.gradeCategoryLabel.textContent = grade.category ? `Typ: ${grade.category}` : '';
          renderGrammageChips(grade.grammages, r.g);

          el.coreDiaInput.value = r.core;
          el.coreWallInput.value = r.wall;
          el.widthUnitSelect.value = 'mm';
          prevWidthUnit = 'mm';
          el.widthInput.step = '5';
          el.widthInput.value = r.defaultW;

          if (r.loadMode === 'length') {
            el.lengthUnitSelect.value = 'km';
            el.targetLengthInput.value = r.lenKm;
            setMode('length');
          } else {
            el.dimUnitSelect.value = 'mm';
            setDimType('diameter');
            el.outerDimInput.value = r.diaMm;
            setMode('dim');
          }
          setTab('calc');
        });
        el.factoryCatalogBody.appendChild(tr);
      }
    }

    // === Comparison Table ===
    function renderCompareTable() {
      el.compareBody.innerHTML = '';
      if (compareList.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="8" class="py-5 text-center text-xs text-[var(--muted-foreground)]">Zatím prázdné — klikněte na „+ Přidat do srovnání“ pro uložení aktuální role.</td>`;
        el.compareBody.appendChild(tr);
        el.compareFoot.classList.add('hidden');
        return;
      }

      let totalKm = 0;
      let totalKg = 0;

      for (const item of compareList) {
        totalKm += item.L_km;
        totalKg += item.M_kg;
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-[var(--background)] transition';
        tr.innerHTML = `
          <td class="py-2 pr-3">
            <div class="font-medium text-[var(--foreground)]">${escapeHtml(item.manufacturer)}</div>
            <div class="text-[var(--muted-foreground)]">${escapeHtml(item.gradeName)}</div>
          </td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(item.grammage, 0)} g/m²</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(item.thickness, 1)} µm</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(item.D_mm, 0)} / ${fmtNum(item.dOut, 0)} mm</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums">${fmtNum(item.width, 0)} mm</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold text-[var(--primary)]">${fmtNum(item.L_km, 3)} km</td>
          <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold">${fmtNum(item.M_kg, 1)} kg</td>
          <td class="py-2 pl-2 text-right">
            <button data-remove="${item.id}" type="button" class="text-xs text-[var(--muted-foreground)] hover:text-[var(--error)] cursor-pointer px-1.5 py-0.5" title="Odebrat">✕</button>
          </td>
        `;
        el.compareBody.appendChild(tr);
      }

      el.compareFoot.classList.remove('hidden');
      el.compareCount.textContent = compareList.length;
      el.compareTotalKm.textContent = `${fmtNum(totalKm, 3)} km`;
      el.compareTotalKg.textContent = `${fmtNum(totalKg, 1)} kg`;

      el.compareBody.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.remove);
          compareList = compareList.filter(i => i.id !== id);
          saveStorage();
          renderCompareTable();
        });
      });
    }

    function exportCsv() {
      if (compareList.length === 0) return;
      const header = ['Vyrobce', 'Papir', 'Gramaz_gm2', 'Tloustka_um', 'Volumen_cm3g', 'Prumer_role_mm', 'Prumer_dutinky_mm', 'Sirka_mm', 'Navin_km', 'Hmotnost_kg'];
      const rows = compareList.map(i => [
        `"${i.manufacturer.replace(/"/g, '""')}"`,
        `"${i.gradeName.replace(/"/g, '""')}"`,
        i.grammage,
        i.thickness.toFixed(1),
        i.bulk.toFixed(2),
        i.D_mm.toFixed(1),
        i.dOut.toFixed(1),
        i.width,
        i.L_km.toFixed(3),
        i.M_kg.toFixed(2)
      ].join(';'));
      const csv = '\uFEFF' + [header.join(';'), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'role_papiru_srovnani.csv';
      a.click();
      URL.revokeObjectURL(url);
    }

    // === Query Log, Start/Stop Recording Session & Date-Range Export (Tab 4) ===
    const MAX_LOG_ENTRIES = 2000;

    function buildLogSignature(type, data) {
      if (type === 'calc') {
        return [
          'calc',
          data.manufacturer,
          data.gradeName,
          Math.round(data.grammage * 10),
          Math.round(data.thickness * 10),
          Math.round(data.D_mm * 10),
          Math.round(data.dOut * 10),
          Math.round(data.width * 10),
          Math.round(data.L_km * 1000),
          Math.round(data.M_kg * 100)
        ].join('|');
      }
      return [
        'job',
        data.manufacturer,
        data.gradeName,
        Math.round(data.grammage * 10),
        Math.round(data.rollWidth * 10),
        Math.round(data.rollLenKm * 1000),
        Math.round(data.itemW * 10),
        Math.round(data.cutLen * 10),
        Math.round(data.gap * 100),
        Math.round(data.qty),
        data.lanes,
        Math.round(data.reservePct * 10),
        Math.round(data.setupM),
        Math.round(data.coreWasteM)
      ].join('|');
    }

    function recordLogEntry(kind, force = false) {
      if (kind === 'job' && !lastJobResult) calculateJob();
      if (kind === 'calc' && !lastResult) calculate();
      const source = kind === 'job' ? lastJobResult : lastResult;
      if (!source) return false;

      const sig = buildLogSignature(kind, source);
      if (!force) {
        if (kind === 'calc' && sig === lastLoggedCalcSig) return false;
        if (kind === 'job' && sig === lastLoggedJobSig) return false;
      }

      if (kind === 'calc') lastLoggedCalcSig = sig;
      else lastLoggedJobSig = sig;

      const nowIso = new Date().toISOString();
      const entry = kind === 'calc'
        ? {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: nowIso,
            type: 'calc',
            manufacturer: source.manufacturer,
            gradeName: source.gradeName,
            grammage: source.grammage,
            thickness: source.thickness,
            D_mm: source.D_mm,
            dOut: source.dOut,
            width: source.width,
            L_km: source.L_km,
            M_kg: source.M_kg
          }
        : {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: nowIso,
            type: 'job',
            manufacturer: source.manufacturer,
            gradeName: source.gradeName,
            grammage: source.grammage,
            thickness: source.thickness,
            width: source.rollWidth,
            rollLenKm: source.rollLenKm,
            itemW: source.itemW,
            cutLen: source.cutLen,
            gap: source.gap,
            qty: source.qty,
            lanes: source.lanes,
            reservePct: source.reservePct,
            L_km: source.totalKm,
            M_kg: source.totalKg,
            wholeRolls: source.wholeRolls,
            exactRolls: source.exactRolls
          };

      queryLog.push(entry);
      if (queryLog.length > MAX_LOG_ENTRIES) {
        queryLog = queryLog.slice(queryLog.length - MAX_LOG_ENTRIES);
      }

      // If not in an active session, ensure a stale date filter doesn't hide the newly saved roll
      if (!recordSession.active) {
        const entryMs = new Date(nowIso).getTime();
        const toMs = parseFilterTimestamp(el.logToInput.value, true);
        if (toMs !== null && toMs < entryMs) {
          el.logToInput.value = '';
        }
        const fromMs = parseFilterTimestamp(el.logFromInput.value, false);
        if (fromMs !== null && fromMs > entryMs) {
          el.logFromInput.value = '';
        }
      }

      saveLogStorage();
      pushEntryToCloud(entry);
      updateRecordingUi();
      renderLogTable();
      return true;
    }

    function scheduleAutoLog(kind) {
      if (kind === 'calc') {
        clearTimeout(autoLogCalcTimer);
        autoLogCalcTimer = setTimeout(() => {
          autoLogCalcTimer = null;
          recordLogEntry('calc', false);
        }, 1200);
      } else {
        clearTimeout(autoLogJobTimer);
        autoLogJobTimer = setTimeout(() => {
          autoLogJobTimer = null;
          recordLogEntry('job', false);
        }, 1200);
      }
    }

    function flushPendingAutoLogs() {
      if (autoLogCalcTimer) {
        clearTimeout(autoLogCalcTimer);
        autoLogCalcTimer = null;
        recordLogEntry('calc', false);
      }
      if (autoLogJobTimer) {
        clearTimeout(autoLogJobTimer);
        autoLogJobTimer = null;
        recordLogEntry('job', false);
      }
    }

    function parseFilterTimestamp(val, isEnd = false) {
      if (!val) return null;
      const ms = new Date(val).getTime();
      if (Number.isNaN(ms)) return null;
      if (isEnd && val.length === 16) return ms + 59_999;
      if (isEnd) return ms + 999;
      return ms;
    }

    let adminAllLogs = [];
    let adminAccounts = [];

    function populateAccountFilter() {
      if (!el.logAccountFilterWrap || !el.logAccountFilter) return;
      const admin = isCloudAdmin();
      el.logAccountFilterWrap.classList.toggle('hidden', !admin);
      if (!admin) return;
      const prev = el.logAccountFilter.value || '__all__';
      el.logAccountFilter.innerHTML = `
        <option value="__all__">Všechny účty (rozděleno)</option>
        <option value="__mine__">Jen můj účet</option>
      `;
      for (const acc of adminAccounts) {
        const opt = document.createElement('option');
        opt.value = acc.uid;
        opt.textContent = acc.email || acc.displayName || acc.uid;
        el.logAccountFilter.appendChild(opt);
      }
      const valid = Array.from(el.logAccountFilter.options).some(o => o.value === prev);
      el.logAccountFilter.value = valid ? prev : '__all__';
    }

    function isAdminMultiView() {
      return isCloudAdmin() && el.logAccountFilter && el.logAccountFilter.value !== '__mine__';
    }

    function isSplitByAccount() {
      return isCloudAdmin() && el.logAccountFilter && el.logAccountFilter.value === '__all__';
    }

    function getActiveLogSource() {
      if (isAdminMultiView()) {
        return adminAllLogs.length > 0 ? adminAllLogs : queryLog;
      }
      return queryLog;
    }

    function formatOwnerLabel(item) {
      return item.ownerEmail || item.ownerName || item.ownerUid || 'Lokální';
    }

    function getFilteredLogs() {
      const fromMs = parseFilterTimestamp(el.logFromInput.value, false);
      const toMs = parseFilterTimestamp(el.logToInput.value, true);
      const typeFilter = el.logTypeFilter.value;
      const accountFilter = isCloudAdmin() && el.logAccountFilter ? el.logAccountFilter.value : '__mine__';
      const source = getActiveLogSource();

      return source.filter(entry => {
        if (accountFilter !== '__all__' && accountFilter !== '__mine__') {
          if ((entry.ownerUid || '') !== accountFilter) return false;
        }
        if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
        const ts = new Date(entry.timestamp).getTime();
        if (fromMs !== null && ts < fromMs) return false;
        if (toMs !== null && ts > toMs) return false;
        return true;
      });
    }

    function getSessionCount() {
      if (!recordSession.start) return 0;
      const startMs = new Date(recordSession.start).getTime();
      const endMs = recordSession.end ? new Date(recordSession.end).getTime() : Infinity;
      return queryLog.filter(e => {
        const ts = new Date(e.timestamp).getTime();
        return ts >= startMs && ts <= endMs;
      }).length;
    }

    function updateRecordingUi() {
      if (el.tabLogCount) {
        el.tabLogCount.textContent = `(${getActiveLogSource().length})`;
      }

      const sessionCount = getSessionCount();
      if (recordSession.active) {
        el.btnHeaderRecord.className = 'px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--error)] bg-[var(--card)] hover:bg-[var(--secondary)] text-[var(--error)] transition cursor-pointer flex items-center gap-1.5';
        el.headerRecDot.className = 'inline-block w-2 h-2 rounded-full bg-[var(--error)] animate-pulse';
        el.headerRecLabel.textContent = `Ukončit záznam (${sessionCount})`;

        el.btnStartRecord.disabled = true;
        el.btnStartRecord.classList.add('opacity-40', 'cursor-not-allowed');
        el.btnStopRecord.disabled = false;

        el.logSessionStatus.textContent = `Probíhá záznam (${sessionCount} dotazů v relaci)`;
        el.logSessionStatus.className = 'font-semibold text-[var(--error)] mt-0.5';
      } else {
        el.btnHeaderRecord.className = 'px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--secondary)] text-[var(--foreground)] transition cursor-pointer flex items-center gap-1.5';
        el.headerRecDot.className = 'inline-block w-2 h-2 rounded-full bg-[var(--error)]';
        el.headerRecLabel.textContent = 'Spustit záznam';

        el.btnStartRecord.disabled = false;
        el.btnStartRecord.classList.remove('opacity-40', 'cursor-not-allowed');
        el.btnStopRecord.disabled = true;

        if (recordSession.start && recordSession.end) {
          el.logSessionStatus.textContent = `Dokončená relace (${sessionCount} dotazů) — připraveno k exportu`;
          el.logSessionStatus.className = 'font-semibold text-[var(--primary)] mt-0.5';
        } else {
          el.logSessionStatus.textContent = 'Neaktivní (ukládají se jen potvrzené výpočty)';
          el.logSessionStatus.className = 'font-semibold text-[var(--foreground)] mt-0.5';
        }
      }

      el.logSessionStartText.textContent = formatDateTimeCs(recordSession.start);
      el.logSessionEndText.textContent = recordSession.active ? 'Probíhá…' : formatDateTimeCs(recordSession.end);
      updateMobileBar();
    }

    function startRecording() {
      const nowIso = new Date().toISOString();
      recordSession = { active: true, start: nowIso, end: null };
      lastLoggedCalcSig = '';
      lastLoggedJobSig = '';
      el.logFromInput.value = toDateTimeLocal(nowIso);
      el.logToInput.value = '';
      saveLogStorage();
      pushMetaToCloud();
      updateRecordingUi();
      renderLogTable();
    }

    function stopRecording() {
      if (!recordSession.active) return;
      flushPendingAutoLogs();
      const nowIso = new Date().toISOString();
      recordSession.active = false;
      recordSession.end = nowIso;
      el.logFromInput.value = toDateTimeLocal(recordSession.start);
      el.logToInput.value = toDateTimeLocal(nowIso);
      saveLogStorage();
      pushMetaToCloud();
      updateRecordingUi();
      setTab('log');
    }

    function summarizeLogs(entries, splitByAccount = false) {
      const map = new Map();
      for (const item of entries) {
        const gKey = Math.round((Number(item.grammage) || 0) * 10) / 10;
        const wKey = Math.round((Number(item.width) || 0) * 10) / 10;
        const ownerKey = splitByAccount ? (item.ownerUid || item.ownerEmail || 'local') : '';
        const key = splitByAccount
          ? `${ownerKey}||${item.manufacturer}||${item.gradeName}||${gKey}||${wKey}`
          : `${item.manufacturer}||${item.gradeName}||${gKey}||${wKey}`;

        if (!map.has(key)) {
          map.set(key, {
            key,
            ownerUid: item.ownerUid || null,
            ownerEmail: formatOwnerLabel(item),
            manufacturer: item.manufacturer,
            gradeName: item.gradeName,
            grammage: gKey,
            width: wKey,
            count: 0,
            calcCount: 0,
            jobCount: 0,
            totalKm: 0,
            totalKg: 0,
            totalQty: 0,
            totalWholeRolls: 0,
            totalExactRolls: 0,
            firstTs: item.timestamp,
            lastTs: item.timestamp,
            entryIds: [],
            entryItems: []
          });
        }
        const grp = map.get(key);
        grp.count += 1;
        if (item.type === 'job') {
          grp.jobCount += 1;
          grp.totalQty += Number(item.qty) || 0;
          grp.totalWholeRolls += Number(item.wholeRolls) || 0;
          grp.totalExactRolls += Number(item.exactRolls) || 0;
        } else {
          grp.calcCount += 1;
        }
        grp.totalKm += Number(item.L_km) || 0;
        grp.totalKg += Number(item.M_kg) || 0;
        if (item.timestamp < grp.firstTs) grp.firstTs = item.timestamp;
        if (item.timestamp > grp.lastTs) grp.lastTs = item.timestamp;
        grp.entryIds.push(item.id);
        grp.entryItems.push({ id: item.id, ownerUid: item.ownerUid || null });
      }

      return Array.from(map.values()).sort((a, b) =>
        (splitByAccount ? a.ownerEmail.localeCompare(b.ownerEmail, 'cs') : 0)
        || a.manufacturer.localeCompare(b.manufacturer, 'cs')
        || a.gradeName.localeCompare(b.gradeName, 'cs')
        || (a.grammage - b.grammage)
        || (a.width - b.width)
      );
    }

    function renderLogTable() {
      const filtered = getFilteredLogs();
      const isGrouped = Boolean(el.logGroupToggle && el.logGroupToggle.checked);
      const splitByAccount = isSplitByAccount();
      const showAccountCol = isAdminMultiView();
      const groups = isGrouped ? summarizeLogs(filtered, splitByAccount) : [];
      const activeTotal = getActiveLogSource().length;

      if (isGrouped) {
        el.logFilteredSummary.textContent = filtered.length > 0
          ? `Souhrn: ${groups.length} položek (sečteno z ${filtered.length} dotazů)`
          : `Souhrn: 0 položek (z ${activeTotal} celkem)`;
        el.btnExportLogCsv.textContent = `Export CSV souhrn (${groups.length})`;
      } else {
        el.logFilteredSummary.textContent = `Zobrazeno ${filtered.length} z ${activeTotal} záznamů`;
        el.btnExportLogCsv.textContent = `Export CSV (${filtered.length})`;
      }

      el.btnExportLogCsv.disabled = filtered.length === 0;
      el.btnExportLogCsv.classList.toggle('opacity-40', filtered.length === 0);
      el.btnExportLogCsv.classList.toggle('cursor-not-allowed', filtered.length === 0);

      if (isGrouped) {
        el.logTableHead.innerHTML = `
          <tr class="border-b border-[var(--border)] text-[var(--muted-foreground)]">
            ${showAccountCol ? '<th class="py-2 pr-2 font-medium">Účet</th>' : ''}
            <th class="py-2 ${showAccountCol ? 'px-2' : 'pr-2'} font-medium">Výrobce &amp; papír</th>
            <th class="py-2 px-2 font-medium text-right">Gramáž</th>
            <th class="py-2 px-2 font-medium text-right">Šířka role</th>
            <th class="py-2 px-2 font-medium text-right">Počet</th>
            <th class="py-2 px-2 font-medium text-right">Celkem délka (km)</th>
            <th class="py-2 px-2 font-medium text-right">Celkem hmotnost (kg)</th>
            <th class="py-2 px-2 font-medium text-right">Zakázky / Rolí</th>
            <th class="py-2 pl-2 font-medium text-right">Akce</th>
          </tr>
        `;
      } else {
        el.logTableHead.innerHTML = `
          <tr class="border-b border-[var(--border)] text-[var(--muted-foreground)]">
            ${showAccountCol ? '<th class="py-2 pr-2 font-medium">Účet</th>' : ''}
            <th class="py-2 ${showAccountCol ? 'px-2' : 'pr-2'} font-medium whitespace-nowrap">Datum a čas</th>
            <th class="py-2 px-2 font-medium">Typ</th>
            <th class="py-2 px-2 font-medium">Výrobce &amp; papír</th>
            <th class="py-2 px-2 font-medium">Parametry</th>
            <th class="py-2 px-2 font-medium text-right">Délka (km)</th>
            <th class="py-2 px-2 font-medium text-right">Hmotnost (kg)</th>
            <th class="py-2 px-2 font-medium text-right">Zakázka / Rolí</th>
            <th class="py-2 pl-2 font-medium text-right">Akce</th>
          </tr>
        `;
      }

      el.logTableBody.innerHTML = '';
      if (filtered.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="${showAccountCol ? 9 : 8}" class="py-6 text-center text-xs text-[var(--muted-foreground)]">V zadaném časovém rozmezí nejsou žádné záznamy. Proveďte výpočet v záložce 1 nebo 2, nebo upravte filtr data.</td>`;
        el.logTableBody.appendChild(tr);
        el.logTableFoot.classList.add('hidden');
        return;
      }

      let grandKm = 0;
      let grandKg = 0;
      let grandWholeRolls = 0;
      let grandExactRolls = 0;
      let grandJobCount = 0;

      if (isGrouped) {
        for (const grp of groups) {
          grandKm += grp.totalKm;
          grandKg += grp.totalKg;
          grandWholeRolls += grp.totalWholeRolls;
          grandExactRolls += grp.totalExactRolls;
          grandJobCount += grp.jobCount;

          const countParts = [];
          if (grp.calcCount > 0) countParts.push(`${grp.calcCount}× role`);
          if (grp.jobCount > 0) countParts.push(`${grp.jobCount}× zakázka`);

          const jobCol = grp.jobCount > 0
            ? `<div class="font-semibold text-[var(--primary)]">${pluralRole(grp.totalWholeRolls)} <span class="font-normal text-[var(--muted-foreground)]">(${fmtNum(grp.totalExactRolls, 2)})</span></div><div class="text-[var(--muted-foreground)]">${fmtNum(grp.totalQty, 0)} ks</div>`
            : '<span class="text-[var(--muted-foreground)]">—</span>';

          const tr = document.createElement('tr');
          tr.className = 'hover:bg-[var(--background)] transition';
          tr.innerHTML = `
            ${showAccountCol ? `<td class="py-2 pr-2 text-xs font-medium text-[var(--primary)] whitespace-nowrap">${escapeHtml(grp.ownerEmail)}</td>` : ''}
            <td class="py-2 ${showAccountCol ? 'px-2' : 'pr-2'}">
              <div class="font-medium text-[var(--foreground)]">${escapeHtml(grp.manufacturer)}</div>
              <div class="text-[var(--muted-foreground)]">${escapeHtml(grp.gradeName)}</div>
            </td>
            <td class="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">${fmtNum(grp.grammage, 0)} g/m²</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold">${fmtNum(grp.width, 0)} mm</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">
              <div class="font-semibold text-[var(--foreground)]">${grp.count}×</div>
              <div class="text-[10px] text-[var(--muted-foreground)]">${escapeHtml(countParts.join(', '))}</div>
            </td>
            <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold text-[var(--primary)]">${fmtNum(grp.totalKm, 3)} km</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold">${fmtNum(grp.totalKg, 1)} kg</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">${jobCol}</td>
            <td class="py-2 pl-2 text-right">
              <button data-remove-group="${escapeHtml(grp.key)}" type="button" class="text-xs text-[var(--muted-foreground)] hover:text-[var(--error)] cursor-pointer px-1.5 py-0.5" title="Odebrat všechny záznamy této skupiny">✕</button>
            </td>
          `;
          el.logTableBody.appendChild(tr);
        }

        el.logTableBody.querySelectorAll('[data-remove-group]').forEach(btn => {
          btn.addEventListener('click', () => {
            const grp = groups.find(g => g.key === btn.dataset.removeGroup);
            if (!grp) return;
            const idSet = new Set(grp.entryIds);
            queryLog = queryLog.filter(entry => !idSet.has(entry.id));
            adminAllLogs = adminAllLogs.filter(entry => !idSet.has(entry.id));
            saveLogStorage();
            if (isAdminMultiView()) {
              deleteCloudEntriesByOwners(grp.entryItems).catch(err => console.error('Admin cloud delete error:', err));
            } else {
              removeEntriesFromCloud(grp.entryIds);
            }
            updateRecordingUi();
            renderLogTable();
          });
        });
      } else {
        for (const item of [...filtered].reverse()) {
          grandKm += Number(item.L_km) || 0;
          grandKg += Number(item.M_kg) || 0;
          if (item.type === 'job') {
            grandJobCount += 1;
            grandWholeRolls += Number(item.wholeRolls) || 0;
            grandExactRolls += Number(item.exactRolls) || 0;
          }

          const tr = document.createElement('tr');
          tr.className = 'hover:bg-[var(--background)] transition';

          const typeBadge = item.type === 'job'
            ? '<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--primary)] font-semibold">Zakázka</span>'
            : '<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] font-medium">Role</span>';

          const paramsText = item.type === 'job'
            ? `${fmtNum(item.grammage, 0)} g/m² · Š ${fmtNum(item.width, 0)} mm · ${fmtNum(item.itemW, 0)}×${fmtNum(item.cutLen, 1)} mm · rez. ${fmtNum(item.reservePct, 1)} %`
            : `${fmtNum(item.grammage, 0)} g/m² · ${fmtNum(item.thickness, 1)} µm · Ø ${fmtNum(item.D_mm, 0)} / ${fmtNum(item.dOut, 0)} mm · Š ${fmtNum(item.width, 0)} mm`;

          const jobCol = item.type === 'job'
            ? `<div class="font-semibold text-[var(--primary)]">${pluralRole(item.wholeRolls)} <span class="font-normal text-[var(--muted-foreground)]">(${fmtNum(item.exactRolls, 2)})</span></div><div class="text-[var(--muted-foreground)]">${fmtNum(item.qty, 0)} ks</div>`
            : '<span class="text-[var(--muted-foreground)]">—</span>';

          tr.innerHTML = `
            ${showAccountCol ? `<td class="py-2 pr-2 text-xs font-medium text-[var(--primary)] whitespace-nowrap">${escapeHtml(formatOwnerLabel(item))}</td>` : ''}
            <td class="py-2 ${showAccountCol ? 'px-2' : 'pr-2'} font-mono tabular-nums whitespace-nowrap text-[var(--muted-foreground)]">${escapeHtml(formatDateTimeCs(item.timestamp))}</td>
            <td class="py-2 px-2 whitespace-nowrap">${typeBadge}</td>
            <td class="py-2 px-2">
              <div class="font-medium text-[var(--foreground)]">${escapeHtml(item.manufacturer)}</div>
              <div class="text-[var(--muted-foreground)]">${escapeHtml(item.gradeName)}</div>
            </td>
            <td class="py-2 px-2 text-[var(--muted-foreground)] font-mono tabular-nums">${escapeHtml(paramsText)}</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold text-[var(--primary)]">${fmtNum(item.L_km, 3)} km</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums font-semibold">${fmtNum(item.M_kg, 1)} kg</td>
            <td class="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">${jobCol}</td>
            <td class="py-2 pl-2 text-right">
              <button data-remove-log="${escapeHtml(item.id)}" type="button" class="text-xs text-[var(--muted-foreground)] hover:text-[var(--error)] cursor-pointer px-1.5 py-0.5" title="Odebrat záznam">✕</button>
            </td>
          `;
          el.logTableBody.appendChild(tr);
        }

        el.logTableBody.querySelectorAll('[data-remove-log]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.removeLog;
            const removedItem = filtered.find(e => e.id === id);
            queryLog = queryLog.filter(entry => entry.id !== id);
            adminAllLogs = adminAllLogs.filter(entry => entry.id !== id);
            saveLogStorage();
            if (isAdminMultiView() && removedItem) {
              deleteCloudEntriesByOwners([{ id: removedItem.id, ownerUid: removedItem.ownerUid || null }])
                .catch(err => console.error('Admin cloud delete error:', err));
            } else {
              removeEntriesFromCloud([id]);
            }
            updateRecordingUi();
            renderLogTable();
          });
        });
      }

      el.logTableFoot.classList.remove('hidden');
      const footLabel = isGrouped
        ? `Celkem (${groups.length} typů / ${filtered.length} dotazů)`
        : `Celkem (${filtered.length} dotazů)`;
      const footRoles = grandJobCount > 0
        ? `${pluralRole(grandWholeRolls)} (${fmtNum(grandExactRolls, 2)})`
        : '—';

      el.logTableFoot.innerHTML = `
        <tr>
          <td colspan="${showAccountCol ? 5 : 4}" class="py-2.5 pr-2 text-[var(--foreground)]">${escapeHtml(footLabel)}</td>
          <td class="py-2.5 px-2 text-right font-mono tabular-nums text-[var(--primary)]">${fmtNum(grandKm, 3)} km</td>
          <td class="py-2.5 px-2 text-right font-mono tabular-nums text-[var(--foreground)]">${fmtNum(grandKg, 1)} kg</td>
          <td class="py-2.5 px-2 text-right font-mono tabular-nums text-[var(--primary)]">${escapeHtml(footRoles)}</td>
          <td></td>
        </tr>
      `;
    }

    function exportLogCsv() {
      const filtered = getFilteredLogs();
      if (filtered.length === 0) return;

      const isGrouped = Boolean(el.logGroupToggle && el.logGroupToggle.checked);
      const splitByAccount = isSplitByAccount();
      const showAccountCol = isAdminMultiView();
      const csvEscape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

      let header;
      let rows;
      let filename;

      if (isGrouped) {
        const groups = summarizeLogs(filtered, splitByAccount);
        header = [
          ...(showAccountCol ? ['Ucet'] : []),
          'Vyrobce',
          'Papir',
          'Gramaz_gm2',
          'Sirka_role_mm',
          'Pocet_zaznamu',
          'Pocet_roli_vypocet',
          'Pocet_zakazek',
          'Celkem_delka_km',
          'Celkem_hmotnost_kg',
          'Celkem_naklad_ks',
          'Celkem_roli_cele',
          'Celkem_roli_presne',
          'Od_casu',
          'Do_casu'
        ];
        rows = groups.map(g => [
          ...(showAccountCol ? [csvEscape(g.ownerEmail)] : []),
          csvEscape(g.manufacturer),
          csvEscape(g.gradeName),
          g.grammage,
          g.width,
          g.count,
          g.calcCount,
          g.jobCount,
          g.totalKm.toFixed(3),
          g.totalKg.toFixed(2),
          g.jobCount > 0 ? g.totalQty : '',
          g.jobCount > 0 ? g.totalWholeRolls : '',
          g.jobCount > 0 ? g.totalExactRolls.toFixed(2) : '',
          csvEscape(formatDateTimeCs(g.firstTs)),
          csvEscape(formatDateTimeCs(g.lastTs))
        ].join(';'));
        filename = `kalkulacka_roli_souhrn_${stamp}.csv`;
      } else {
        header = [
          ...(showAccountCol ? ['Ucet'] : []),
          'Datum_Cas',
          'Typ',
          'Vyrobce',
          'Papir',
          'Gramaz_gm2',
          'Tloustka_um',
          'Prumer_role_mm',
          'Dutinka_mm',
          'Sirka_role_mm',
          'Delka_km',
          'Hmotnost_kg',
          'Format_mm',
          'Naklad_ks',
          'Rezerva_pct',
          'Pocet_roli_cele',
          'Pocet_roli_presne'
        ];
        rows = filtered.map(i => [
          ...(showAccountCol ? [csvEscape(formatOwnerLabel(i))] : []),
          csvEscape(formatDateTimeCs(i.timestamp)),
          csvEscape(i.type === 'job' ? 'Zakázka' : 'Přepočet role'),
          csvEscape(i.manufacturer),
          csvEscape(i.gradeName),
          i.grammage,
          Number.isFinite(i.thickness) ? i.thickness.toFixed(1) : '',
          i.type === 'calc' && Number.isFinite(i.D_mm) ? i.D_mm.toFixed(1) : '',
          i.type === 'calc' && Number.isFinite(i.dOut) ? i.dOut.toFixed(1) : '',
          i.width,
          Number.isFinite(i.L_km) ? i.L_km.toFixed(3) : '',
          Number.isFinite(i.M_kg) ? i.M_kg.toFixed(2) : '',
          i.type === 'job' ? csvEscape(`${i.itemW}x${i.cutLen}`) : '',
          i.type === 'job' ? i.qty : '',
          i.type === 'job' ? i.reservePct : '',
          i.type === 'job' ? i.wholeRolls : '',
          i.type === 'job' && Number.isFinite(i.exactRolls) ? i.exactRolls.toFixed(2) : ''
        ].join(';'));
        filename = `kalkulacka_roli_dotazy_${stamp}.csv`;
      }

      const csv = '\uFEFF' + [header.join(';'), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }

    // === Automatic Local File Backup (File System Access API + IndexedDB) & Restore ===
    const BACKUP_DB_NAME = 'paper_roll_calc_backup_db_v1';
    const BACKUP_STORE_NAME = 'handles';
    const BACKUP_HANDLE_KEY = 'auto_backup_file';
    const STORAGE_AUTO_DL_KEY = 'paper_roll_calc_auto_dl_v1';

    let backupFileHandle = null;
    let backupPermissionGranted = false;
    let lastBackupAt = null;
    let backupWriteQueue = Promise.resolve();

    function openBackupDb() {
      return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = indexedDB.open(BACKUP_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(BACKUP_STORE_NAME)) {
            db.createObjectStore(BACKUP_STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function saveBackupHandleToDb(handle) {
      try {
        const db = await openBackupDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(BACKUP_STORE_NAME, 'readwrite');
          tx.objectStore(BACKUP_STORE_NAME).put(handle, BACKUP_HANDLE_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {}
    }

    async function loadBackupHandleFromDb() {
      try {
        const db = await openBackupDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(BACKUP_STORE_NAME, 'readonly');
          const req = tx.objectStore(BACKUP_STORE_NAME).get(BACKUP_HANDLE_KEY);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
      } catch {
        return null;
      }
    }

    async function clearBackupHandleFromDb() {
      try {
        const db = await openBackupDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(BACKUP_STORE_NAME, 'readwrite');
          tx.objectStore(BACKUP_STORE_NAME).delete(BACKUP_HANDLE_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {}
    }

    function buildBackupJsonString() {
      return JSON.stringify({
        app: 'kalkulacka-roli-papiru',
        version: 1,
        exportedAt: new Date().toISOString(),
        queryLog,
        recordSession,
        customPapers,
        compareList
      }, null, 2);
    }

    function buildBackupCsvString() {
      const csvEscape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const isGrouped = Boolean(el.logGroupToggle && el.logGroupToggle.checked);
      if (isGrouped) {
        const groups = summarizeLogs(queryLog);
        const header = [
          'Vyrobce', 'Papir', 'Gramaz_gm2', 'Sirka_role_mm', 'Pocet_zaznamu',
          'Pocet_roli_vypocet', 'Pocet_zakazek', 'Celkem_delka_km', 'Celkem_hmotnost_kg',
          'Celkem_naklad_ks', 'Celkem_roli_cele', 'Celkem_roli_presne', 'Od_casu', 'Do_casu'
        ];
        const rows = groups.map(g => [
          csvEscape(g.manufacturer),
          csvEscape(g.gradeName),
          g.grammage,
          g.width,
          g.count,
          g.calcCount,
          g.jobCount,
          g.totalKm.toFixed(3),
          g.totalKg.toFixed(2),
          g.jobCount > 0 ? g.totalQty : '',
          g.jobCount > 0 ? g.totalWholeRolls : '',
          g.jobCount > 0 ? g.totalExactRolls.toFixed(2) : '',
          csvEscape(formatDateTimeCs(g.firstTs)),
          csvEscape(formatDateTimeCs(g.lastTs))
        ].join(';'));
        return '\uFEFF' + [header.join(';'), ...rows].join('\n');
      }

      const header = [
        'Datum_Cas', 'Typ', 'Vyrobce', 'Papir', 'Gramaz_gm2', 'Tloustka_um',
        'Prumer_role_mm', 'Dutinka_mm', 'Sirka_role_mm', 'Delka_km', 'Hmotnost_kg',
        'Format_mm', 'Naklad_ks', 'Rezerva_pct', 'Pocet_roli_cele', 'Pocet_roli_presne'
      ];
      const rows = queryLog.map(i => [
        csvEscape(formatDateTimeCs(i.timestamp)),
        csvEscape(i.type === 'job' ? 'Zakázka' : 'Přepočet role'),
        csvEscape(i.manufacturer),
        csvEscape(i.gradeName),
        i.grammage,
        Number.isFinite(i.thickness) ? i.thickness.toFixed(1) : '',
        i.type === 'calc' && Number.isFinite(i.D_mm) ? i.D_mm.toFixed(1) : '',
        i.type === 'calc' && Number.isFinite(i.dOut) ? i.dOut.toFixed(1) : '',
        i.width,
        Number.isFinite(i.L_km) ? i.L_km.toFixed(3) : '',
        Number.isFinite(i.M_kg) ? i.M_kg.toFixed(2) : '',
        i.type === 'job' ? csvEscape(`${i.itemW}x${i.cutLen}`) : '',
        i.type === 'job' ? i.qty : '',
        i.type === 'job' ? i.reservePct : '',
        i.type === 'job' ? i.wholeRolls : '',
        i.type === 'job' && Number.isFinite(i.exactRolls) ? i.exactRolls.toFixed(2) : ''
      ].join(';'));
      return '\uFEFF' + [header.join(';'), ...rows].join('\n');
    }

    function downloadBackupJson() {
      const json = buildBackupJsonString();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      a.href = url;
      a.download = `kalkulacka_roli_zaloha_${stamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }

    function updateBackupUi(customMsg = null, isError = false) {
      if (!el.backupStatusText) return;
      const supportsFs = typeof window.showSaveFilePicker === 'function';

      if (!supportsFs) {
        if (el.btnPickBackupFile) el.btnPickBackupFile.classList.add('hidden');
        if (el.btnReconnectBackup) el.btnReconnectBackup.classList.add('hidden');
        if (el.btnDisconnectBackup) el.btnDisconnectBackup.classList.add('hidden');
        if (el.backupFallbackWrap) el.backupFallbackWrap.classList.remove('hidden');
        el.backupStatusText.textContent = customMsg
          || 'Tento prohlížeč nepodporuje přímý přepis souboru — použijte automatické stažení nebo tlačítko „Stáhnout zálohu (JSON)“.';
        el.backupStatusText.className = isError ? 'text-[var(--error)] font-medium' : 'text-[var(--muted-foreground)]';
        return;
      }

      if (backupFileHandle && backupPermissionGranted) {
        el.btnReconnectBackup.classList.add('hidden');
        el.btnDisconnectBackup.classList.remove('hidden');
        el.btnPickBackupFile.textContent = 'Změnit soubor zálohy';
        const timePart = lastBackupAt ? ` · poslední uložení ${formatDateTimeCs(lastBackupAt)}` : '';
        el.backupStatusText.textContent = customMsg
          || `✓ Aktivní auto-záloha: „${backupFileHandle.name}“ (${queryLog.length} záznamů${timePart})`;
        el.backupStatusText.className = isError ? 'text-[var(--error)] font-medium' : 'text-[var(--primary)] font-medium';
      } else if (backupFileHandle && !backupPermissionGranted) {
        el.btnReconnectBackup.classList.remove('hidden');
        el.btnDisconnectBackup.classList.remove('hidden');
        el.btnPickBackupFile.textContent = 'Vybrat jiný soubor';
        el.backupStatusText.textContent = customMsg
          || `Zapamatovaný soubor „${backupFileHandle.name}“ — klikněte na „Obnovit zápis do souboru“ pro pokračování auto-zálohy.`;
        el.backupStatusText.className = 'text-[var(--warning)] font-medium';
      } else {
        el.btnReconnectBackup.classList.add('hidden');
        el.btnDisconnectBackup.classList.add('hidden');
        el.btnPickBackupFile.textContent = 'Vybrat soubor pro auto-zálohu';
        el.backupStatusText.textContent = customMsg
          || 'Auto-záloha do souboru není nastavena (záznamy jsou uloženy v prohlížeči).';
        el.backupStatusText.className = isError ? 'text-[var(--error)] font-medium' : 'text-[var(--muted-foreground)]';
      }
    }

    function writeAutoBackup(reason = 'auto') {
      const supportsFs = typeof window.showSaveFilePicker === 'function';
      if (!supportsFs) {
        if (reason === 'auto' && el.backupAutoDownloadToggle && el.backupAutoDownloadToggle.checked) {
          downloadBackupJson();
        }
        return Promise.resolve(false);
      }

      if (!backupFileHandle) return Promise.resolve(false);

      backupWriteQueue = backupWriteQueue.then(async () => {
        try {
          const perm = await backupFileHandle.queryPermission({ mode: 'readwrite' });
          if (perm !== 'granted') {
            backupPermissionGranted = false;
            updateBackupUi();
            return false;
          }
          backupPermissionGranted = true;
          const isCsv = backupFileHandle.name.toLowerCase().endsWith('.csv');
          const content = isCsv ? buildBackupCsvString() : buildBackupJsonString();
          const writable = await backupFileHandle.createWritable();
          await writable.write(content);
          await writable.close();
          lastBackupAt = new Date().toISOString();
          updateBackupUi();
          return true;
        } catch (err) {
          console.error('Auto-backup write error:', err);
          updateBackupUi(`Chyba při zápisu do „${backupFileHandle.name}“ — zkuste soubor vybrat znovu.`, true);
          return false;
        }
      });

      return backupWriteQueue;
    }

    async function pickBackupFile() {
      if (typeof window.showSaveFilePicker !== 'function') {
        downloadBackupJson();
        return;
      }
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: 'kalkulacka_roli_zaloha.json',
          types: [
            {
              description: 'Záloha kalkulačky rolí (JSON — plná obnova)',
              accept: { 'application/json': ['.json'] }
            },
            {
              description: 'Tabulka záznamů pro Excel (CSV)',
              accept: { 'text/csv': ['.csv'] }
            }
          ]
        });
        backupFileHandle = handle;
        backupPermissionGranted = true;
        await saveBackupHandleToDb(handle);
        await writeAutoBackup('init');
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        updateBackupUi('Nepodařilo se otevřít soubor pro zálohu.', true);
      }
    }

    async function reconnectBackupFile() {
      if (!backupFileHandle) return;
      try {
        const perm = await backupFileHandle.requestPermission({ mode: 'readwrite' });
        backupPermissionGranted = perm === 'granted';
        if (backupPermissionGranted) {
          await writeAutoBackup('reconnect');
        } else {
          updateBackupUi('Oprávnění k zápisu do souboru nebylo uděleno.', true);
        }
      } catch {
        updateBackupUi('Nepodařilo se obnovit zápis — vyberte soubor znovu.', true);
      }
    }

    async function disconnectBackupFile() {
      backupFileHandle = null;
      backupPermissionGranted = false;
      lastBackupAt = null;
      await clearBackupHandleFromDb();
      updateBackupUi('Auto-záloha do souboru byla odpojena.');
    }

    async function restoreBackupFromFile(file) {
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || !Array.isArray(data.queryLog)) {
          updateBackupUi('Vybraný soubor nemá platný formát zálohy kalkulačky (.json).', true);
          return;
        }

        const existingIds = new Set(queryLog.map(item => item.id));
        let addedCount = 0;
        for (const item of data.queryLog) {
          if (!item || !item.id || !item.timestamp) continue;
          if (!existingIds.has(item.id)) {
            queryLog.push(item);
            existingIds.add(item.id);
            addedCount++;
          }
        }
        queryLog.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        if (queryLog.length > MAX_LOG_ENTRIES) {
          queryLog = queryLog.slice(queryLog.length - MAX_LOG_ENTRIES);
        }

        if (Array.isArray(data.customPapers) && data.customPapers.length > 0) {
          const existingCustomIds = new Set(customPapers.map(p => p.id));
          let addedPapers = 0;
          for (const cp of data.customPapers) {
            if (cp && cp.id && !existingCustomIds.has(cp.id)) {
              customPapers.push(cp);
              existingCustomIds.add(cp.id);
              addedPapers++;
            }
          }
          if (addedPapers > 0) {
            saveStorage();
            populateManufacturers(el.manufacturerSelect.value);
            populateJobManufacturers(el.jobMfgSelect.value);
          }
        }

        saveLogStorage(true);
        updateRecordingUi();
        renderLogTable();
        updateBackupUi(`✓ Obnoveno ze zálohy „${file.name}“: přidáno ${addedCount} nových záznamů (celkem ${queryLog.length}).`);
      } catch {
        updateBackupUi('Nepodařilo se načíst záložní soubor — zkontrolujte, že jde o platný .json.', true);
      }
    }

    async function initAutoBackup() {
      const supportsFs = typeof window.showSaveFilePicker === 'function';
      if (!supportsFs) {
        try {
          if (el.backupAutoDownloadToggle) {
            el.backupAutoDownloadToggle.checked = localStorage.getItem(STORAGE_AUTO_DL_KEY) === '1';
          }
        } catch {}
        updateBackupUi();
        return;
      }

      const savedHandle = await loadBackupHandleFromDb();
      if (savedHandle) {
        backupFileHandle = savedHandle;
        try {
          const perm = await savedHandle.queryPermission({ mode: 'readwrite' });
          backupPermissionGranted = perm === 'granted';
        } catch {
          backupPermissionGranted = false;
        }
      }
      updateBackupUi();
    }

    // === Cloud Backup (Firebase Auth + Firestore) ===
    let lastCloudSyncAt = null;
    let cloudSyncInProgress = false;

    function updateCloudUi(customMsg = null, isError = false) {
      const user = getCloudUser();
      if (el.btnHeaderCloud) {
        if (user) {
          el.headerCloudDot.className = 'inline-block w-2 h-2 rounded-full bg-emerald-500';
          el.headerCloudLabel.textContent = 'Cloud aktivní';
          el.btnHeaderCloud.title = `Cloudová záloha aktivní (${user.email || user.displayName || 'Google'})`;
        } else {
          el.headerCloudDot.className = 'inline-block w-2 h-2 rounded-full bg-[var(--muted-foreground)]';
          el.headerCloudLabel.textContent = 'Cloud záloha';
          el.btnHeaderCloud.title = 'Přihlásit se Google účtem pro cloudovou zálohu';
        }
      }

      if (!el.cloudStatusText) return;
      if (user) {
        el.btnCloudSignIn.classList.add('hidden');
        el.btnCloudSyncNow.classList.remove('hidden');
        el.btnCloudSignOut.classList.remove('hidden');
        const label = user.email || user.displayName || 'Google účet';
        const timePart = lastCloudSyncAt ? ` · uloženo ${formatDateTimeCs(lastCloudSyncAt)}` : '';
        el.cloudStatusText.textContent = customMsg
          || `✓ Cloud aktivní (${label}) · ${queryLog.length} záznamů${timePart}`;
        el.cloudStatusText.className = isError ? 'text-[var(--error)] font-medium' : 'text-[var(--primary)] font-medium';
      } else {
        el.btnCloudSignIn.classList.remove('hidden');
        el.btnCloudSyncNow.classList.add('hidden');
        el.btnCloudSignOut.classList.add('hidden');
        el.cloudStatusText.textContent = customMsg
          || 'Nepřihlášeno — pro automatickou zálohu do cloudu se přihlaste Google účtem.';
        el.cloudStatusText.className = isError ? 'text-[var(--error)] font-medium' : 'text-[var(--muted-foreground)]';
      }
    }

    async function pushEntryToCloud(entry) {
      const user = getCloudUser();
      if (!user) return;
      try {
        await saveLogEntryToCloud(entry);
        if (isCloudAdmin()) {
          const enriched = {
            ...entry,
            ownerUid: user.uid,
            ownerEmail: user.email || '',
            ownerName: user.displayName || ''
          };
          const idx = adminAllLogs.findIndex(e => e.id === entry.id);
          if (idx >= 0) adminAllLogs[idx] = enriched;
          else adminAllLogs.push(enriched);
          if (!adminAccounts.some(a => a.uid === user.uid)) {
            adminAccounts.push({ uid: user.uid, email: user.email || '', displayName: user.displayName || '' });
            populateAccountFilter();
          }
          if (isAdminMultiView()) {
            updateRecordingUi();
            renderLogTable();
          }
        }
        lastCloudSyncAt = new Date().toISOString();
        updateCloudUi();
      } catch (err) {
        console.error('Cloud save error:', err);
        updateCloudUi('Nepodařilo se zálohovat záznam do cloudu (zkontrolujte připojení).', true);
      }
    }

    async function removeEntriesFromCloud(ids) {
      if (!getCloudUser() || !ids || ids.length === 0) return;
      try {
        await deleteLogEntriesFromCloud(ids);
        lastCloudSyncAt = new Date().toISOString();
        updateCloudUi();
      } catch (err) {
        console.error('Cloud delete error:', err);
      }
    }

    async function pushMetaToCloud() {
      if (!getCloudUser()) return;
      try {
        await saveMetaToCloud({ recordSession, customPapers });
        lastCloudSyncAt = new Date().toISOString();
        updateCloudUi();
      } catch (err) {
        console.error('Cloud meta save error:', err);
      }
    }

    async function runCloudSync() {
      if (!getCloudUser() || cloudSyncInProgress) return;
      cloudSyncInProgress = true;
      updateCloudUi('Synchronizuji s cloudem…');
      try {
        const res = await syncWithCloud(queryLog, customPapers, recordSession);
        if (!res) return;

        queryLog = res.mergedLogs.slice(-MAX_LOG_ENTRIES);
        if (res.mergedCustomPapers.length !== customPapers.length) {
          customPapers = res.mergedCustomPapers;
          saveStorage();
          populateManufacturers(el.manufacturerSelect.value);
          populateJobManufacturers(el.jobMfgSelect.value);
        }
        if (res.mergedSession && !recordSession.active && res.mergedSession.start) {
          recordSession = res.mergedSession;
          if (recordSession.active) {
            el.logFromInput.value = toDateTimeLocal(recordSession.start);
            el.logToInput.value = '';
          }
        }

        saveLogStorage(true);

        if (isCloudAdmin()) {
          const adminRes = await fetchAllAccountsLogs();
          if (adminRes) {
            adminAllLogs = adminRes.allLogs;
            adminAccounts = adminRes.accounts;
          }
        } else {
          adminAllLogs = [];
          adminAccounts = [];
        }
        populateAccountFilter();

        updateRecordingUi();
        renderLogTable();
        lastCloudSyncAt = new Date().toISOString();
        const user = getCloudUser();
        const label = user ? (user.email || user.displayName || 'Google') : '';
        if (isCloudAdmin() && adminAllLogs.length > 0) {
          updateCloudUi(`✓ Synchronizováno (${label}) · ${adminAllLogs.length} záznamů ze ${adminAccounts.length} účtů (${formatDateTimeCs(lastCloudSyncAt)})`);
        } else {
          updateCloudUi(`✓ Synchronizováno (${label}) · celkem ${queryLog.length} záznamů (${formatDateTimeCs(lastCloudSyncAt)})`);
        }
      } catch (err) {
        console.error('Cloud sync error:', err);
        updateCloudUi('Chyba synchronizace s cloudem — zkuste znovu.', true);
      } finally {
        cloudSyncInProgress = false;
      }
    }

    const STORAGE_SKIP_AUTH_KEY = 'paper_roll_calc_skip_auth_v1';
    let authPromptHandled = false;

    function showAuthPromptModal() {
      if (!el.authPromptModal) return;
      if (el.authModalStatus) el.authModalStatus.classList.add('hidden');
      el.authPromptModal.classList.remove('hidden');
    }

    function hideAuthPromptModal() {
      if (!el.authPromptModal) return;
      el.authPromptModal.classList.add('hidden');
    }

    function initCloudBackup() {
      onCloudAuthChange((user) => {
        updateCloudUi();
        if (user) {
          authPromptHandled = true;
          hideAuthPromptModal();
          try { localStorage.removeItem(STORAGE_SKIP_AUTH_KEY); } catch {}
          populateAccountFilter();
          runCloudSync();
        } else {
          adminAllLogs = [];
          adminAccounts = [];
          populateAccountFilter();
          updateRecordingUi();
          renderLogTable();
          if (!authPromptHandled) {
            authPromptHandled = true;
            let skipped = false;
            try { skipped = localStorage.getItem(STORAGE_SKIP_AUTH_KEY) === '1'; } catch {}
            if (!skipped) {
              showAuthPromptModal();
            }
          }
        }
      });
    }

    // === Event Listeners ===
    document.querySelectorAll('.app-tab').forEach(btn => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });
    document.getElementById('btnGoToJob').addEventListener('click', () => {
      copyTab1ToJob();
      setTab('job');
    });
    document.getElementById('btnCopyFromTab1').addEventListener('click', copyTab1ToJob);

    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    el.btnUseDiameter.addEventListener('click', () => setDimType('diameter'));
    el.btnUseRadius.addEventListener('click', () => setDimType('radius'));

    el.manufacturerSelect.addEventListener('change', () => populateGrades());
    el.gradeSelect.addEventListener('change', () => applySelectedGrade());

    el.grammageInput.addEventListener('input', () => {
      const g = parseFloat(el.grammageInput.value);
      const bulk = parseFloat(el.bulkInput.value);
      if (g > 0 && bulk > 0) el.thicknessInput.value = (g * bulk).toFixed(1);
      const { grade } = getCurrentGrade();
      renderGrammageChips(grade.grammages, g);
      calculate();
    });

    el.thicknessInput.addEventListener('input', () => {
      const g = parseFloat(el.grammageInput.value);
      const t = parseFloat(el.thicknessInput.value);
      if (g > 0 && t > 0) el.bulkInput.value = (t / g).toFixed(2);
      calculate();
    });

    el.bulkInput.addEventListener('input', () => {
      const g = parseFloat(el.grammageInput.value);
      const bulk = parseFloat(el.bulkInput.value);
      if (g > 0 && bulk > 0) el.thicknessInput.value = (g * bulk).toFixed(1);
      calculate();
    });

    [
      el.outerDimInput, el.dimUnitSelect, el.targetLengthInput, el.lengthUnitSelect,
      el.targetWeightInput, el.coreDiaInput, el.coreWallInput, el.widthInput,
      el.coreWeightInput, el.tightnessInput
    ].forEach(input => input.addEventListener('input', calculate));

    el.widthUnitSelect.addEventListener('change', () => {
      const toMm = (u) => (u === 'm' ? 1000 : u === 'cm' ? 10 : 1);
      const val = parseFloat(el.widthInput.value);
      const newUnit = el.widthUnitSelect.value;
      if (Number.isFinite(val) && val > 0) {
        const mm = val * toMm(prevWidthUnit);
        const converted = mm / toMm(newUnit);
        el.widthInput.value = +converted.toFixed(newUnit === 'm' ? 3 : newUnit === 'cm' ? 1 : 0);
      }
      el.widthInput.step = newUnit === 'm' ? '0.05' : newUnit === 'cm' ? '1' : '5';
      prevWidthUnit = newUnit;
      calculate();
    });

    document.querySelectorAll('.dia-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const diaMm = parseFloat(btn.dataset.dia);
        const factor = el.dimUnitSelect.value === 'cm' ? 10 : 1;
        const val = (dimType === 'radius' ? diaMm / 2 : diaMm) / factor;
        el.outerDimInput.value = +val.toFixed(1);
        calculate();
      });
    });

    document.querySelectorAll('.len-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const km = parseFloat(btn.dataset.lenKm);
        el.targetLengthInput.value = el.lengthUnitSelect.value === 'm' ? km * 1000 : km;
        calculate();
      });
    });

    document.querySelectorAll('.core-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        el.coreDiaInput.value = btn.dataset.core;
        el.coreWallInput.value = btn.dataset.wall;
        calculate();
      });
    });

    document.querySelectorAll('.width-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const mm = parseFloat(btn.dataset.width);
        const u = el.widthUnitSelect.value;
        el.widthInput.value = u === 'm' ? +(mm / 1000).toFixed(3) : u === 'cm' ? +(mm / 10).toFixed(1) : mm;
        calculate();
      });
    });

    document.querySelectorAll('.apply-width-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const mm = parseFloat(btn.dataset.applyWidth);
        el.widthUnitSelect.value = 'mm';
        prevWidthUnit = 'mm';
        el.widthInput.step = '5';
        el.widthInput.value = mm;
        calculate();
        setTab('calc');
      });
    });

    el.catalogFilterSelect.addEventListener('change', renderFactoryCatalog);

    // Job Calculator listeners (independent paper & roll selection)
    el.jobMfgSelect.addEventListener('change', () => populateJobGrades());
    el.jobGradeSelect.addEventListener('change', () => applyJobGrade());

    el.jobGrammageInput.addEventListener('input', () => {
      const g = parseFloat(el.jobGrammageInput.value);
      const { grade } = getCurrentJobGrade();
      if (g > 0 && grade && grade.bulk > 0) {
        el.jobThicknessInput.value = (g * grade.bulk).toFixed(1);
      }
      calculateJob();
    });

    [
      el.jobThicknessInput, el.jobRollWidthInput, el.jobRollLenKmInput,
      el.jobLengthInput, el.jobWidthInput, el.jobQtyInput, el.jobGapInput,
      el.jobReservePctInput, el.jobSetupMetersInput, el.jobCoreWasteInput
    ].forEach(input => input.addEventListener('input', calculateJob));

    document.querySelectorAll('.job-rw-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        el.jobRollWidthInput.value = btn.dataset.jobRw;
        calculateJob();
      });
    });

    document.querySelectorAll('.job-rlen-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        el.jobRollLenKmInput.value = btn.dataset.jobRlen;
        calculateJob();
      });
    });

    el.jobAutoLanes.addEventListener('change', calculateJob);
    el.jobLanesInput.addEventListener('input', () => {
      el.jobAutoLanes.checked = false;
      calculateJob();
    });

    document.querySelectorAll('.fmt-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        el.jobWidthInput.value = btn.dataset.fmtW;
        el.jobLengthInput.value = btn.dataset.fmtL;
        el.jobGapInput.value = btn.dataset.fmtGap ?? 0;
        if (btn.dataset.fmtRw) el.jobRollWidthInput.value = btn.dataset.fmtRw;
        el.jobAutoLanes.checked = true;
        calculateJob();
      });
    });

    document.getElementById('btnAddCompare').addEventListener('click', () => {
      if (!lastResult) return;
      compareList.push({ ...lastResult, id: Date.now() + Math.random() });
      saveStorage();
      renderCompareTable();
    });

    function flashConfirmButton(btn, originalText) {
      const hasBackup = Boolean(getCloudUser() || (backupFileHandle && backupPermissionGranted));
      btn._flashing = true;
      btn.textContent = hasBackup
        ? '✓ Uloženo & zálohováno'
        : '✓ Uloženo do záznamu';
      clearTimeout(btn._flashTimer);
      btn._flashTimer = setTimeout(() => {
        btn._flashing = false;
        btn.textContent = originalText;
        updateMobileBar();
      }, 1200);
    }

    const btnConfirmCalcLog = document.getElementById('btnConfirmCalcLog');
    if (btnConfirmCalcLog) {
      btnConfirmCalcLog.addEventListener('click', () => {
        if (recordLogEntry('calc', true)) {
          flashConfirmButton(btnConfirmCalcLog, '✓ Potvrdit do záznamu');
        }
      });
    }

    const btnConfirmJobLog = document.getElementById('btnConfirmJobLog');
    if (btnConfirmJobLog) {
      btnConfirmJobLog.addEventListener('click', () => {
        if (recordLogEntry('job', true)) {
          flashConfirmButton(btnConfirmJobLog, '✓ Potvrdit zakázku do záznamu');
        }
      });
    }

    if (el.btnMobileConfirm) {
      el.btnMobileConfirm.addEventListener('click', () => {
        const kind = activeTab === 'job' ? 'job' : 'calc';
        if (recordLogEntry(kind, true)) {
          flashConfirmButton(el.btnMobileConfirm, kind === 'job' ? '✓ Uložit zakázku' : '✓ Uložit roli');
        }
      });
    }

    // Paper Category Filter & Quick Search Listeners
    document.querySelectorAll('.paper-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => setPaperCategory(btn.dataset.pcat));
    });

    if (el.paperSearchInput && el.paperSearchResults) {
      const hideSearchResults = () => {
        el.paperSearchResults.classList.add('hidden');
        el.paperSearchResults.innerHTML = '';
      };

      const renderSearchResults = (query) => {
        const q = normalizeSearchText(query).trim();
        if (!q) {
          hideSearchResults();
          return;
        }
        const terms = q.split(/\s+/).filter(Boolean);
        const matches = [];
        const full = getFullCatalog();
        for (const group of full) {
          for (const grade of group.grades) {
            const hay = normalizeSearchText(`${group.manufacturer} ${grade.name} ${grade.category || ''} ${(grade.grammages || []).join(' ')}`);
            if (terms.every(t => hay.includes(t))) {
              matches.push({ manufacturer: group.manufacturer, grade });
            }
          }
        }

        el.paperSearchResults.innerHTML = '';
        if (matches.length === 0) {
          el.paperSearchResults.innerHTML = '<div class="px-3 py-2.5 text-xs text-[var(--muted-foreground)]">Žádný papír neodpovídá hledání.</div>';
          el.paperSearchResults.classList.remove('hidden');
          return;
        }

        for (const item of matches.slice(0, 15)) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full text-left px-3 py-2 hover:bg-[var(--secondary)] transition cursor-pointer flex flex-col gap-0.5';
          btn.innerHTML = `
            <div class="text-xs font-semibold text-[var(--foreground)]">${escapeHtml(item.grade.name)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">${escapeHtml(item.manufacturer)} · ${escapeHtml(item.grade.category || '')}</div>
          `;
          btn.addEventListener('click', () => {
            if (paperCategory !== 'all' && !matchesPaperCategory(item.grade, paperCategory)) {
              setPaperCategory('all');
            }
            el.manufacturerSelect.value = item.manufacturer;
            populateGrades(item.grade.id, false);
            el.paperSearchInput.value = '';
            hideSearchResults();
          });
          el.paperSearchResults.appendChild(btn);
        }
        el.paperSearchResults.classList.remove('hidden');
      };

      el.paperSearchInput.addEventListener('input', () => renderSearchResults(el.paperSearchInput.value));
      el.paperSearchInput.addEventListener('focus', () => {
        if (el.paperSearchInput.value.trim()) renderSearchResults(el.paperSearchInput.value);
      });
      document.addEventListener('click', (e) => {
        if (!el.paperSearchInput.contains(e.target) && !el.paperSearchResults.contains(e.target)) {
          hideSearchResults();
        }
      });
    }

    // Cloud Backup Listeners (Firebase Auth + Firestore)
    const handleCloudSignIn = async () => {
      try {
        updateCloudUi('Otevírám přihlášení Google…');
        if (el.authModalStatus && el.authPromptModal && !el.authPromptModal.classList.contains('hidden')) {
          el.authModalStatus.textContent = 'Otevírám přihlášení Google…';
          el.authModalStatus.className = 'text-xs px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)]';
          el.authModalStatus.classList.remove('hidden');
        }
        await signInCloud();
      } catch (err) {
        if (err && err.code === 'auth/popup-closed-by-user') {
          updateCloudUi();
          if (el.authModalStatus) el.authModalStatus.classList.add('hidden');
          return;
        }
        console.error('Google Sign-In error:', err);
        const msg = `Přihlášení se nezdařilo (${err?.code || 'chyba'}). Povolte vyskakovací okna a zkuste znovu.`;
        updateCloudUi(msg, true);
        if (el.authModalStatus && el.authPromptModal && !el.authPromptModal.classList.contains('hidden')) {
          el.authModalStatus.textContent = msg;
          el.authModalStatus.className = 'text-xs px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--error)] text-[var(--error)] font-medium';
          el.authModalStatus.classList.remove('hidden');
        }
      }
    };

    if (el.btnModalCloudSignIn) {
      el.btnModalCloudSignIn.addEventListener('click', handleCloudSignIn);
    }
    if (el.btnModalSkipAuth) {
      el.btnModalSkipAuth.addEventListener('click', () => {
        try { localStorage.setItem(STORAGE_SKIP_AUTH_KEY, '1'); } catch {}
        hideAuthPromptModal();
      });
    }

    if (el.btnHeaderCloud) {
      el.btnHeaderCloud.addEventListener('click', () => {
        if (getCloudUser()) setTab('log');
        else handleCloudSignIn();
      });
    }
    if (el.btnCloudSignIn) el.btnCloudSignIn.addEventListener('click', handleCloudSignIn);
    if (el.btnCloudSyncNow) el.btnCloudSyncNow.addEventListener('click', runCloudSync);
    if (el.btnCloudSignOut) {
      el.btnCloudSignOut.addEventListener('click', async () => {
        try {
          try { localStorage.setItem(STORAGE_SKIP_AUTH_KEY, '1'); } catch {}
          await signOutCloud();
          lastCloudSyncAt = null;
          updateCloudUi('Odhlášeno z cloudu (lokální záznamy zůstávají v prohlížeči).');
        } catch (err) {
          console.error('Sign-Out error:', err);
        }
      });
    }

    // Automatic Local File Backup & Restore Listeners
    if (el.btnPickBackupFile) el.btnPickBackupFile.addEventListener('click', pickBackupFile);
    if (el.btnReconnectBackup) el.btnReconnectBackup.addEventListener('click', reconnectBackupFile);
    if (el.btnDisconnectBackup) el.btnDisconnectBackup.addEventListener('click', disconnectBackupFile);
    if (el.btnDownloadBackupJson) el.btnDownloadBackupJson.addEventListener('click', downloadBackupJson);
    if (el.btnRestoreBackup && el.restoreBackupInput) {
      el.btnRestoreBackup.addEventListener('click', () => el.restoreBackupInput.click());
      el.restoreBackupInput.addEventListener('change', async () => {
        const file = el.restoreBackupInput.files && el.restoreBackupInput.files[0];
        if (file) await restoreBackupFromFile(file);
        el.restoreBackupInput.value = '';
      });
    }
    if (el.backupAutoDownloadToggle) {
      el.backupAutoDownloadToggle.addEventListener('change', () => {
        try {
          localStorage.setItem(STORAGE_AUTO_DL_KEY, el.backupAutoDownloadToggle.checked ? '1' : '0');
        } catch {}
      });
    }

    // Query Log & Recording Session Listeners
    el.logFromInput.step = '1';
    el.logToInput.step = '1';

    el.btnHeaderRecord.addEventListener('click', () => {
      if (recordSession.active) stopRecording();
      else startRecording();
    });
    el.btnStartRecord.addEventListener('click', startRecording);
    el.btnStopRecord.addEventListener('click', stopRecording);

    [el.logFromInput, el.logToInput, el.logTypeFilter, el.logGroupToggle].forEach(ctrl => {
      ctrl.addEventListener('input', renderLogTable);
      ctrl.addEventListener('change', renderLogTable);
    });
    if (el.logAccountFilter) {
      el.logAccountFilter.addEventListener('change', () => {
        updateRecordingUi();
        renderLogTable();
      });
    }

    el.btnFilterSession.addEventListener('click', () => {
      if (!recordSession.start) return;
      el.logFromInput.value = toDateTimeLocal(recordSession.start);
      el.logToInput.value = recordSession.end ? toDateTimeLocal(recordSession.end) : '';
      renderLogTable();
    });

    el.btnFilterToday.addEventListener('click', () => {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      el.logFromInput.value = toDateTimeLocal(startOfDay.toISOString());
      el.logToInput.value = '';
      renderLogTable();
    });

    el.btnFilterAll.addEventListener('click', () => {
      el.logFromInput.value = '';
      el.logToInput.value = '';
      el.logTypeFilter.value = 'all';
      if (isCloudAdmin() && el.logAccountFilter) {
        el.logAccountFilter.value = '__all__';
      }
      updateRecordingUi();
      renderLogTable();
    });

    el.btnSaveCurrentCalc.addEventListener('click', () => {
      if (lastCalcSource === 'job' && lastJobResult) {
        recordLogEntry('job', true);
      } else if (lastResult) {
        recordLogEntry('calc', true);
      }
      renderLogTable();
    });

    el.btnExportLogCsv.addEventListener('click', exportLogCsv);

    el.btnClearLog.addEventListener('click', () => {
      if (queryLog.length === 0) return;
      if (!window.confirm(`Opravdu chcete vymazat celou historii dotazů (${queryLog.length} záznamů)?`)) return;
      const removedIds = queryLog.map(e => e.id);
      queryLog = [];
      lastLoggedCalcSig = '';
      lastLoggedJobSig = '';
      saveLogStorage();
      removeEntriesFromCloud(removedIds);
      updateRecordingUi();
      renderLogTable();
    });

    document.getElementById('btnClearCompare').addEventListener('click', () => {
      compareList = [];
      saveStorage();
      renderCompareTable();
    });

    document.getElementById('btnExportCsv').addEventListener('click', exportCsv);

    document.getElementById('btnReset').addEventListener('click', () => {
      el.dimUnitSelect.value = 'mm';
      setDimType('diameter');
      el.outerDimInput.value = 1000;
      el.coreDiaInput.value = 76;
      el.coreWallInput.value = 8;
      el.widthUnitSelect.value = 'mm';
      prevWidthUnit = 'mm';
      el.widthInput.step = '5';
      el.widthInput.value = 240;
      el.coreWeightInput.value = 0;
      el.tightnessInput.value = 100;
      el.targetLengthInput.value = 11.5;
      el.targetWeightInput.value = 250;

      el.jobRollWidthInput.value = 240;
      el.jobRollLenKmInput.value = 11.5;
      el.jobLengthInput.value = 304.8;
      el.jobWidthInput.value = 240;
      el.jobQtyInput.value = 50000;
      el.jobAutoLanes.checked = true;
      el.jobGapInput.value = 0;
      el.jobReservePctInput.value = 5;
      el.jobSetupMetersInput.value = 200;
      el.jobCoreWasteInput.value = 50;

      populateManufacturers('Amber (Arctic Paper)');
      populateJobManufacturers('Amber (Arctic Paper)');
      setMode('dim');
    });

    // Custom Paper Modal
    const updateCustomBulk = () => {
      const g = parseFloat(el.customGrammage.value);
      const t = parseFloat(el.customThickness.value);
      el.customBulkPreview.textContent = (g > 0 && t > 0) ? `${fmtNum(t / g, 2)} cm³/g` : '—';
    };
    el.customGrammage.addEventListener('input', updateCustomBulk);
    el.customThickness.addEventListener('input', updateCustomBulk);

    const closeModal = () => el.customModal.classList.add('hidden');
    document.getElementById('btnOpenCustomModal').addEventListener('click', () => {
      el.customModal.classList.remove('hidden');
      updateCustomBulk();
    });
    document.getElementById('btnCloseCustomModal').addEventListener('click', closeModal);
    document.getElementById('btnCancelCustom').addEventListener('click', closeModal);
    el.customModal.addEventListener('click', (e) => {
      if (e.target === el.customModal) closeModal();
    });

    el.customPaperForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const mfg = el.customMfg.value.trim();
      const name = el.customName.value.trim();
      const g = parseFloat(el.customGrammage.value);
      const t = parseFloat(el.customThickness.value);
      if (!mfg || !name || !(g > 0) || !(t > 0)) return;

      const newId = `custom-${Date.now()}`;
      const newGrade = {
        id: newId,
        manufacturer: mfg,
        name,
        category: 'Vlastní',
        bulk: +(t / g).toFixed(3),
        grammages: [g]
      };
      customPapers.push(newGrade);
      saveStorage();
      pushMetaToCloud();
      populateManufacturers(mfg);
      populateGrades(newId);
      populateJobManufacturers(el.jobMfgSelect.value);
      el.customPaperForm.reset();
      closeModal();
    });

    // === Init ===
    loadStorage();
    populateManufacturers('Amber (Arctic Paper)');
    populateJobManufacturers('Amber (Arctic Paper)');
    setDimType('diameter');
    setMode('dim');
    setTab('calc');
    renderCompareTable();
    renderFactoryCatalog();
    if (recordSession.active && recordSession.start) {
      el.logFromInput.value = toDateTimeLocal(recordSession.start);
      el.logToInput.value = '';
    }
    if (el.svgDetails && window.innerWidth < 1024) {
      el.svgDetails.open = false;
    }
    updateRecordingUi();
    renderLogTable();
    initAutoBackup();
    initCloudBackup();
    updateMobileBar();
    isInitialized = true;

    // === Light / Dark Theme Toggle ===
    const THEME_KEY = 'paper_roll_calc_theme_v1';
    function applyTheme(mode) {
      document.documentElement.classList.toggle('dark', mode === 'dark');
    }
    const savedTheme = localStorage.getItem(THEME_KEY)
      || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme);
    const btnTheme = document.getElementById('btnToggleTheme');
    if (btnTheme) {
      btnTheme.addEventListener('click', () => {
        const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch {}
      });
    }

    // === Automatic New Version Check ===
    const updateBanner = document.getElementById('updateBanner');
    const updateBannerText = document.getElementById('updateBannerText');
    const btnReloadApp = document.getElementById('btnReloadApp');
    const btnDismissUpdate = document.getElementById('btnDismissUpdate');
    const appVersionBadge = document.getElementById('appVersionBadge');

    let loadedVersion = null;
    let dismissedVersion = null;

    async function fetchRemoteVersion() {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    }

    async function checkForUpdate() {
      const info = await fetchRemoteVersion();
      if (!info || !info.version) return;

      if (!loadedVersion) {
        loadedVersion = info.version;
        if (appVersionBadge) {
          appVersionBadge.textContent = `v ${info.version}`;
          appVersionBadge.title = info.message ? `${info.message} (${info.builtAt || ''})` : info.version;
          appVersionBadge.classList.remove('hidden');
        }
        return;
      }

      if (info.version !== loadedVersion && info.version !== dismissedVersion && updateBanner) {
        const note = info.message ? ` (${info.message})` : '';
        updateBannerText.textContent = `Je dostupná nová verze aplikace${note}.`;
        updateBanner.classList.remove('hidden');
      }
    }

    if (btnReloadApp) {
      btnReloadApp.addEventListener('click', () => {
        window.location.reload();
      });
    }
    if (btnDismissUpdate) {
      btnDismissUpdate.addEventListener('click', async () => {
        const info = await fetchRemoteVersion();
        if (info && info.version) dismissedVersion = info.version;
        if (updateBanner) updateBanner.classList.add('hidden');
      });
    }

    checkForUpdate();
    setInterval(checkForUpdate, 60_000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
    window.addEventListener('focus', checkForUpdate);
