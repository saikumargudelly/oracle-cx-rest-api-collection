(() => {
  'use strict';

  const STORAGE_KEYS = {
    CREDS: 'cx_workbench_creds',
    REMEMBER: 'cx_workbench_remember',
    SIDEBAR_W: 'cx_workbench_sidebar_w',
    PANE_RATIO: 'cx_workbench_pane_ratio',
    SPLIT_DIR: 'cx_workbench_split_dir_v2',
    SIDEBAR_COLLAPSED: 'cx_workbench_sidebar_collapsed',
    CUSTOM_EPS: 'cx_workbench_custom_endpoints_v1',
    HISTORY: 'cx_workbench_history_v1'
  };

  const SEARCH_DEBOUNCE_MS = 120;
  const SEARCH_MODULE_CAP = 100;
  const SEARCH_AUTO_EXPAND_LIMIT = 250;

  const state = {
    collection: null,
    endpoints: [],
    endpointById: new Map(),
    customEndpoints: [],
    history: [],
    sidebarView: 'collection',
    activeEndpoint: null,
    authMode: 'basic',
    creds: {
      baseUrl: '',
      username: '',
      password: '',
      bearerToken: '',
      version: 'latest',
      restFrameworkVersion: '4',
      proxyUrl: ''
    },
    rememberLocal: false,
    pathParams: {},
    queryParams: [],
    headers: [],
    bodyText: '',
    lastResponseText: '',
    codeLang: 'curl',
    splitDir: 'vertical'
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    topProgress: $('top-progress'),
    sidebarToggle: $('sidebar-toggle'),
    versionBadge: $('version-badge'),
    connPill: $('conn-pill'),
    connStatusDot: $('conn-status-dot'),
    connPodLabel: $('conn-pod-label'),
    connAuthLabel: $('conn-auth-label'),
    connDrawer: $('conn-drawer'),
    inputBaseUrl: $('input-base-url'),
    authModeBasic: $('auth-mode-basic'),
    authModeBearer: $('auth-mode-bearer'),
    basicFields: $('basic-fields'),
    bearerFields: $('bearer-fields'),
    inputUsername: $('input-username'),
    inputPassword: $('input-password'),
    btnTogglePw: $('btn-toggle-pw'),
    inputBearer: $('input-bearer'),
    btnToggleBearer: $('btn-toggle-bearer'),
    inputVersion: $('input-version'),
    inputFwVersion: $('input-fw-version'),
    inputProxyUrl: $('input-proxy-url'),
    btnProxyToggle: $('btn-proxy-toggle'),
    btnCheckUpdates: $('btn-check-updates'),
    updateBanner: $('update-banner'),
    updateBannerText: $('update-banner-text'),
    updateBannerLink: $('update-banner-link'),
    btnDismissUpdate: $('btn-dismiss-update'),
    proxyPopover: $('proxy-popover'),
    btnAdvancedConn: $('btn-advanced-conn'),
    advancedConnFields: $('advanced-conn-fields'),
    chkRemember: $('chk-remember'),
    btnClearCreds: $('btn-clear-creds'),
    btnTestConn: $('btn-test-conn'),
    testConnResult: $('test-conn-result'),
    workbench: $('workbench'),
    sidebar: $('sidebar'),
    sidebarSearch: $('sidebar-search'),
    tabSidebarCollection: $('tab-sidebar-collection'),
    tabSidebarHistory: $('tab-sidebar-history'),
    historyCount: $('history-count'),
    historyPanel: $('history-panel'),
    historyList: $('history-list'),
    btnClearHistory: $('btn-clear-history'),
    btnNewEp: $('btn-new-ep'),
    endpointCount: $('endpoint-count'),
    btnCollapseAll: $('btn-collapse-all'),
    collectionTree: $('collection-tree'),
    splitterSidebar: $('splitter-sidebar'),
    splitterPanes: $('splitter-panes'),
    requestPane: $('request-pane'),
    responsePane: $('response-pane'),
    reqMethodBadge: $('req-method-badge'),
    reqMethodSelect: $('req-method-select'),
    reqUrlDisplay: $('req-url-display'),
    reqUrlInput: $('req-url-input'),
    btnSend: $('btn-send'),
    btnCodeDrawer: $('btn-code-drawer'),
    reqMetaBar: $('req-meta-bar'),
    reqTitle: $('req-title'),
    reqTitleInput: $('req-title-input'),
    reqCategory: $('req-category'),
    btnDeleteEp: $('btn-delete-ep'),
    badgePath: $('badge-path'),
    badgeQuery: $('badge-query'),
    badgeHeaders: $('badge-headers'),
    pathParamsList: $('path-params-list'),
    btnAddQueryParam: $('btn-add-query-param'),
    queryParamsList: $('query-params-list'),
    headersList: $('headers-list'),
    btnPrettifyJson: $('btn-prettify-json'),
    reqBodyEditor: $('req-body-editor'),
    reqDocsContent: $('req-docs-content'),
    resStatusBadge: $('res-status-badge'),
    resLatency: $('res-latency'),
    resSize: $('res-size'),
    btnSplitToggle: $('btn-split-toggle'),
    btnCopyRes: $('btn-copy-res'),
    btnDownloadRes: $('btn-download-res'),
    corsBanner: $('cors-banner'),
    corsOriginText: $('cors-origin-text'),
    btnDismissCors: $('btn-dismiss-cors'),
    corsProxyCmd: $('cors-proxy-cmd'),
    btnCopyProxyCmd: $('btn-copy-proxy-cmd'),
    btnUseProxyRetry: $('btn-use-proxy-retry'),
    btnCorsCopyCurl: $('btn-cors-copy-curl'),
    responseEmpty: $('response-empty'),
    responseViewer: $('response-viewer'),
    badgeResHeaders: $('badge-res-headers'),
    resHeadersList: $('res-headers-list'),
    codeDrawer: $('code-drawer'),
    btnCopyCode: $('btn-copy-code'),
    btnCloseCode: $('btn-close-code'),
    codeSnippetPre: $('code-snippet-pre'),
    toastContainer: $('toast-container')
  };

  function storageGet(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    els.toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function methodCssClass(method) {
    const safe = String(method || 'GET').toLowerCase().replace(/[^a-z]/g, '');
    return ['get', 'post', 'patch', 'put', 'delete'].includes(safe) ? safe : 'get';
  }

  async function fetchLocalJson(filename) {
    const res = await fetch(`./${filename}`);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${filename}`);
    return await res.json();
  }

  function loadCreds() {
    state.rememberLocal = localStorage.getItem(STORAGE_KEYS.REMEMBER) === 'true';
    els.chkRemember.checked = state.rememberLocal;
    const raw = state.rememberLocal
      ? localStorage.getItem(STORAGE_KEYS.CREDS)
      : sessionStorage.getItem(STORAGE_KEYS.CREDS);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        Object.assign(state.creds, parsed.creds || {});
        state.authMode = parsed.authMode || 'basic';
      } catch (_) {}
    }
    syncCredsToInputs();
    if (!state.creds.baseUrl) {
      els.connDrawer.classList.remove('hidden');
      els.connPill.setAttribute('aria-expanded', 'true');
    }
  }

  function saveCreds() {
    const payload = JSON.stringify({ creds: state.creds, authMode: state.authMode });
    localStorage.setItem(STORAGE_KEYS.REMEMBER, String(state.rememberLocal));
    if (state.rememberLocal) {
      localStorage.setItem(STORAGE_KEYS.CREDS, payload);
      sessionStorage.removeItem(STORAGE_KEYS.CREDS);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.CREDS, payload);
      localStorage.removeItem(STORAGE_KEYS.CREDS);
    }
    updateConnPill();
  }

  function syncCredsToInputs() {
    els.inputBaseUrl.value = state.creds.baseUrl;
    els.inputUsername.value = state.creds.username;
    els.inputPassword.value = state.creds.password;
    els.inputBearer.value = state.creds.bearerToken;
    els.inputVersion.value = state.creds.version || 'latest';
    els.inputFwVersion.value = state.creds.restFrameworkVersion || '4';
    els.inputProxyUrl.value = state.creds.proxyUrl || '';
    setAuthMode(state.authMode, false);
    updateConnPill();
  }

  function setAuthMode(mode, persist = true) {
    state.authMode = mode;
    els.authModeBasic.classList.toggle('active', mode === 'basic');
    els.authModeBearer.classList.toggle('active', mode === 'bearer');
    els.basicFields.classList.toggle('hidden', mode !== 'basic');
    els.bearerFields.classList.toggle('hidden', mode !== 'bearer');
    if (persist) saveCreds();
    renderUrlDisplay();
    renderCodeSnippet();
  }

  function normalizePodUrl(val) {
    const trimmed = val.trim().replace(/\/+$/, '');
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.includes('.')) return `https://${trimmed}`;
    return `https://${trimmed}.fa.ocs.oraclecloud.com`;
  }

  function updateConnPill() {
    const base = state.creds.baseUrl;
    let podLabel = 'Not configured';
    if (base) {
      try {
        podLabel = new URL(base).hostname.split('.')[0];
      } catch (_) {
        podLabel = base;
      }
    }
    els.connPodLabel.textContent = podLabel;
    els.connAuthLabel.textContent = state.authMode === 'basic' ? 'Basic' : 'Bearer';
  }

  function ingestNormalizedCollection(col) {
    const result = [];
    for (const mod of col.modules || []) {
      const modName = mod.name || 'General';
      for (const ep of mod.endpoints || []) {
        const item = {
          id: ep.id,
          name: ep.name,
          category: ep.category || modName,
          topCategory: modName,
          method: (ep.method || 'GET').toUpperCase(),
          rawUrl: ep.url || '{{base_url}}',
          isCustom: false,
          request: {
            method: (ep.method || 'GET').toUpperCase(),
            header: ep.headers || [],
            url: {
              raw: ep.url || '{{base_url}}',
              query: (ep.queryParams || []).map((q) => ({
                key: q.key,
                value: q.value || '',
                disabled: !q.enabled
              })),
              variable: Object.entries(ep.pathParams || {}).map(([k, desc]) => ({
                key: k,
                value: '',
                description: desc
              }))
            },
            body: ep.body ? { mode: 'raw', raw: ep.body } : { mode: 'raw', raw: '' },
            description: ep.desc || ''
          }
        };
        result.push(item);
        state.endpointById.set(item.id, item);
      }
    }
    return result;
  }

  function loadHistory() {
    state.history = storageGet(STORAGE_KEYS.HISTORY, []);
    els.historyCount.textContent = state.history.length;
  }

  function saveHistory() {
    state.history = state.history.slice(0, 20);
    els.historyCount.textContent = state.history.length;
    storageSet(STORAGE_KEYS.HISTORY, state.history);
  }

  function recordHistory(entry) {
    state.history.unshift({
      id: `hist-${Date.now()}`,
      method: entry.method,
      name: entry.name,
      rawUrl: entry.rawUrl,
      resolvedPath: entry.resolvedPath,
      pathParams: { ...state.pathParams },
      queryParams: JSON.parse(JSON.stringify(state.queryParams)),
      bodyText: entry.bodyText || '',
      status: entry.status,
      statusText: entry.statusText || '',
      latency: entry.latency,
      responsePreview: (entry.responsePreview || '').slice(0, 16384),
      timestamp: Date.now()
    });
    saveHistory();
    renderHistory(els.sidebarSearch.value);
  }

  function formatRelativeTime(ts) {
    const sec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    return `${Math.floor(hr / 24)}d ago`;
  }

  function renderHistory(filter = '') {
    const q = filter.trim().toLowerCase();
    const items = q
      ? state.history.filter((h) =>
          h.name.toLowerCase().includes(q) ||
          h.method.toLowerCase().includes(q) ||
          h.resolvedPath.toLowerCase().includes(q) ||
          String(h.status).toLowerCase().includes(q)
        )
      : state.history;

    els.historyList.innerHTML = items.length === 0
      ? '<div class="muted-label" style="padding:12px;">No history runs yet.</div>'
      : '';

    items.forEach((h) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';
      const isErr = h.status === 'ERR' || Number(h.status) >= 400;
      const mClass = methodCssClass(h.method);
      btn.innerHTML = `
        <div class="history-row-top">
          <span class="method-micro method-${mClass}">${escapeHtml(h.method)}</span>
          <span class="history-name">${escapeHtml(h.name)}</span>
          <span class="history-save-btn" title="Save to Custom">Save to Custom</span>
        </div>
        <div class="history-row-meta mono">
          <span class="status-pill ${isErr ? 'status-4xx' : 'status-2xx'}">${escapeHtml(h.status)}</span>
          <span>${escapeHtml(h.latency)}ms</span>
          <span>${escapeHtml(formatRelativeTime(h.timestamp))}</span>
        </div>
      `;
      btn.querySelector('.history-save-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        cloneEndpoint({
          name: h.name,
          method: h.method,
          rawUrl: h.rawUrl,
          request: {
            method: h.method,
            header: [{ key: 'REST-Framework-Version', value: '4' }],
            url: {
              raw: h.rawUrl,
              query: (h.queryParams || []).map((qp) => ({ key: qp.key, value: qp.value, disabled: !qp.enabled })),
              variable: Object.entries(h.pathParams || {}).map(([k, v]) => ({ key: k, value: v }))
            },
            body: { mode: 'raw', raw: h.bodyText || '' },
            description: `Saved from history (${h.resolvedPath})`
          }
        });
      });
      btn.addEventListener('click', () => {
        selectEndpoint({
          id: h.id,
          name: h.name,
          category: 'History',
          topCategory: 'History',
          method: h.method,
          rawUrl: h.rawUrl,
          isCustom: false,
          request: {
            method: h.method,
            header: [{ key: 'REST-Framework-Version', value: '4' }],
            url: {
              raw: h.rawUrl,
              query: (h.queryParams || []).map((qp) => ({ key: qp.key, value: qp.value, disabled: !qp.enabled })),
              variable: Object.entries(h.pathParams || {}).map(([k, v]) => ({ key: k, value: v }))
            },
            body: { mode: 'raw', raw: h.bodyText || '' },
            description: `Historical run (${new Date(h.timestamp).toLocaleString()})`
          }
        }, false);
        if (h.responsePreview) {
          state.lastResponseText = h.responsePreview;
          els.responseEmpty.classList.add('hidden');
          els.responseViewer.classList.remove('hidden');
          els.responseViewer.innerHTML = highlightJson(h.responsePreview);
          els.resStatusBadge.textContent = `${h.status} ${h.statusText}`.trim();
          els.resStatusBadge.className = `status-pill ${isErr ? 'status-4xx' : 'status-2xx'}`;
          els.resStatusBadge.classList.remove('hidden');
          els.resLatency.textContent = `${h.latency} ms`;
          els.resLatency.classList.remove('hidden');
          els.btnCopyRes.disabled = false;
          els.btnDownloadRes.disabled = false;
        }
      });
      els.historyList.appendChild(btn);
    });
  }

  function loadCustomEndpoints() {
    state.customEndpoints = storageGet(STORAGE_KEYS.CUSTOM_EPS, []);
  }

  function saveCustomEndpoints() {
    storageSet(STORAGE_KEYS.CUSTOM_EPS, state.customEndpoints);
  }

  function exportCustomCollection() {
    const col = {
      info: {
        name: 'Oracle CX Custom Endpoints',
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
      },
      item: state.customEndpoints.map((ep) => ({
        name: ep.name,
        request: ep.request
      }))
    };
    const blob = new Blob([JSON.stringify(col, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'oracle-cx-custom.postman_collection.json';
    a.click();
    toast('Exported custom collection');
  }

  function createEmptyEndpoint() {
    const id = `custom-${Date.now()}`;
    const ep = {
      id,
      name: 'Untitled Request',
      category: 'Custom',
      topCategory: 'Custom',
      method: 'GET',
      rawUrl: '{{base_url}}/crmRestApi/resources/{{apiVersion}}/',
      isCustom: true,
      request: {
        method: 'GET',
        header: [{ key: 'REST-Framework-Version', value: '4' }],
        url: { raw: '{{base_url}}/crmRestApi/resources/{{apiVersion}}/', query: [], variable: [] },
        body: { mode: 'raw', raw: '' },
        description: 'Local custom request.'
      }
    };
    state.customEndpoints.unshift(ep);
    saveCustomEndpoints();
    renderSidebar(els.sidebarSearch.value);
    selectEndpoint(ep);
    toast('Created new request');
  }

  function cloneEndpoint(sourceEp) {
    if (!sourceEp) return;
    const reqClone = JSON.parse(JSON.stringify(sourceEp.request));
    const id = `custom-${Date.now()}`;
    const ep = {
      id,
      name: `${sourceEp.name} (Copy)`,
      category: 'Custom',
      topCategory: 'Custom',
      method: sourceEp.method,
      rawUrl: sourceEp.rawUrl,
      isCustom: true,
      request: reqClone
    };
    state.customEndpoints.unshift(ep);
    saveCustomEndpoints();
    renderSidebar(els.sidebarSearch.value);
    selectEndpoint(ep);
    toast('Cloned to Custom');
  }

  function deleteCustomEndpoint(ep) {
    if (!ep?.isCustom) return;
    state.customEndpoints = state.customEndpoints.filter((item) => item.id !== ep.id);
    saveCustomEndpoints();
    renderSidebar(els.sidebarSearch.value);
    const next = state.customEndpoints[0] || state.endpoints[0];
    if (next) selectEndpoint(next);
    toast('Endpoint deleted');
  }

  function createEndpointButton(ep) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `ep-item${state.activeEndpoint?.id === ep.id ? ' active' : ''}`;
    btn.dataset.id = ep.id;
    const mClass = methodCssClass(ep.method);
    btn.innerHTML = `<span class="method-micro method-${mClass}">${escapeHtml(ep.method)}</span><span class="ep-name">${escapeHtml(ep.name)}</span><span class="ep-clone-hover" title="Clone">Clone</span>`;
    btn.querySelector('.ep-clone-hover').addEventListener('click', (e) => {
      e.stopPropagation();
      cloneEndpoint(ep);
    });
    btn.addEventListener('click', () => selectEndpoint(ep));
    return btn;
  }

  function buildSubfolderTree(eps) {
    const root = { name: '', directEndpoints: [], children: new Map(), totalCount: 0 };
    for (const ep of eps) {
      root.totalCount++;
      const parts = (ep.category || '').split(' / ').map((s) => s.trim()).filter(Boolean);
      let cur = root;
      for (const part of parts) {
        if (!cur.children.has(part)) {
          cur.children.set(part, { name: part, directEndpoints: [], children: new Map(), totalCount: 0 });
        }
        cur = cur.children.get(part);
        cur.totalCount++;
      }
      cur.directEndpoints.push(ep);
    }
    return root;
  }

  function populateTreeNode(itemsWrap, node, autoExpand = false, cap = Infinity) {
    if (itemsWrap.dataset.rendered === 'true') return;
    itemsWrap.dataset.rendered = 'true';
    const frag = document.createDocumentFragment();

    for (const [subName, subNode] of node.children.entries()) {
      const subGroup = document.createElement('div');
      subGroup.className = 'cat-group';
      subGroup.dataset.folder = subName;

      const subHeader = document.createElement('button');
      subHeader.type = 'button';
      subHeader.className = 'cat-header sub-header';
      subHeader.innerHTML = `<span class="cat-label">&#9656; ${escapeHtml(subName)}</span><span class="cat-count">${escapeHtml(subNode.totalCount)}</span>`;

      const subItems = document.createElement('div');
      subItems.className = 'cat-items';
      if (!autoExpand) subItems.classList.add('hidden');
      if (autoExpand) {
        populateTreeNode(subItems, subNode, autoExpand, cap);
      }

      subHeader.addEventListener('click', () => {
        if (subItems.dataset.rendered !== 'true') {
          populateTreeNode(subItems, subNode, false, cap);
        }
        subItems.classList.toggle('hidden');
      });

      subGroup._node = subNode;
      subGroup._itemsWrap = subItems;
      subGroup.appendChild(subHeader);
      subGroup.appendChild(subItems);
      frag.appendChild(subGroup);
    }

    const eps = node.directEndpoints;
    const limit = Math.min(eps.length, cap);
    for (let i = 0; i < limit; i++) {
      frag.appendChild(createEndpointButton(eps[i]));
    }
    if (eps.length > limit) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'ep-item muted-label';
      moreBtn.textContent = `Show ${eps.length - limit} more...`;
      moreBtn.addEventListener('click', () => {
        moreBtn.remove();
        const restFrag = document.createDocumentFragment();
        for (let i = limit; i < eps.length; i++) {
          restFrag.appendChild(createEndpointButton(eps[i]));
        }
        itemsWrap.appendChild(restFrag);
      });
      frag.appendChild(moreBtn);
    }
    itemsWrap.appendChild(frag);
  }

  function renderSidebar(filter = '') {
    const q = filter.trim().toLowerCase();
    const matches = (ep) =>
      ep.name.toLowerCase().includes(q) ||
      ep.category.toLowerCase().includes(q) ||
      ep.method.toLowerCase().includes(q) ||
      ep.rawUrl.toLowerCase().includes(q);

    const filteredCustom = q ? state.customEndpoints.filter(matches) : state.customEndpoints;
    const filteredOfficial = q ? state.endpoints.filter(matches) : state.endpoints;

    els.endpointCount.textContent = `${filteredCustom.length + filteredOfficial.length} endpoints`;

    const groups = new Map();
    for (const ep of filteredOfficial) {
      if (!groups.has(ep.topCategory)) groups.set(ep.topCategory, []);
      groups.get(ep.topCategory).push(ep);
    }

    const frag = document.createDocumentFragment();

    if (filteredCustom.length > 0) {
      const customGroup = document.createElement('div');
      customGroup.className = 'cat-group';
      customGroup.dataset.module = 'Custom';
      const headerRow = document.createElement('div');
      headerRow.className = 'cat-header-row';
      const headerBtn = document.createElement('button');
      headerBtn.type = 'button';
      headerBtn.className = 'cat-header';
      headerBtn.innerHTML = `<span>Custom</span><span class="cat-count">${escapeHtml(filteredCustom.length)}</span>`;
      const exportBtn = document.createElement('button');
      exportBtn.type = 'button';
      exportBtn.className = 'btn btn-ghost btn-sm btn-export-custom';
      exportBtn.textContent = 'Export Custom';
      exportBtn.addEventListener('click', exportCustomCollection);
      headerRow.appendChild(headerBtn);
      headerRow.appendChild(exportBtn);

      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'cat-items';
      headerBtn.addEventListener('click', () => itemsWrap.classList.toggle('hidden'));
      const customFrag = document.createDocumentFragment();
      for (const ep of filteredCustom) {
        customFrag.appendChild(createEndpointButton(ep));
      }
      itemsWrap.appendChild(customFrag);

      customGroup.appendChild(headerRow);
      customGroup.appendChild(itemsWrap);
      frag.appendChild(customGroup);
    }

    const shouldAutoExpand = Boolean(q) && filteredOfficial.length <= SEARCH_AUTO_EXPAND_LIMIT;

    for (const [catName, eps] of groups.entries()) {
      const groupEl = document.createElement('div');
      groupEl.className = 'cat-group';
      groupEl.dataset.module = catName;

      const headerBtn = document.createElement('button');
      headerBtn.type = 'button';
      headerBtn.className = 'cat-header';
      headerBtn.innerHTML = `<span class="cat-label">&#9656; ${escapeHtml(catName)}</span><span class="cat-count">${escapeHtml(eps.length)}</span>`;

      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'cat-items';
      if (!shouldAutoExpand) itemsWrap.classList.add('hidden');

      const treeNode = buildSubfolderTree(eps);
      const cap = q ? SEARCH_MODULE_CAP : Infinity;
      if (shouldAutoExpand) {
        populateTreeNode(itemsWrap, treeNode, true, cap);
      }

      headerBtn.addEventListener('click', () => {
        if (itemsWrap.dataset.rendered !== 'true') {
          populateTreeNode(itemsWrap, treeNode, false, cap);
        }
        itemsWrap.classList.toggle('hidden');
      });

      groupEl._node = treeNode;
      groupEl._itemsWrap = itemsWrap;
      groupEl.appendChild(headerBtn);
      groupEl.appendChild(itemsWrap);
      frag.appendChild(groupEl);
    }

    els.collectionTree.innerHTML = '';
    els.collectionTree.appendChild(frag);
  }

  function selectEndpoint(ep, updateHash = true) {
    state.activeEndpoint = ep;
    if (updateHash) {
      history.replaceState(null, '', `#endpoint=${encodeURIComponent(ep.id)}`);
    }

    // Lazily populate module & subfolder DOM along ep.category path
    const modEl = Array.from(els.collectionTree.children).find(
      (g) => g.dataset.module === ep.topCategory
    );
    if (modEl && modEl._itemsWrap) {
      if (modEl._itemsWrap.dataset.rendered !== 'true') {
        populateTreeNode(modEl._itemsWrap, modEl._node);
      }
      modEl._itemsWrap.classList.remove('hidden');
      let curWrap = modEl._itemsWrap;
      const parts = (ep.category || '').split(' / ').map((s) => s.trim()).filter(Boolean);
      for (const part of parts) {
        const subEl = Array.from(curWrap.children).find(
          (g) => g.classList?.contains('cat-group') && g.dataset.folder === part
        );
        if (!subEl || !subEl._itemsWrap) break;
        if (subEl._itemsWrap.dataset.rendered !== 'true') {
          populateTreeNode(subEl._itemsWrap, subEl._node);
        }
        subEl._itemsWrap.classList.remove('hidden');
        curWrap = subEl._itemsWrap;
      }
    }

    document.querySelectorAll('.ep-item.active').forEach((el) => el.classList.remove('active'));
    const activeBtn = els.collectionTree.querySelector(`.ep-item[data-id="${CSS.escape(ep.id)}"]`);
    if (activeBtn) {
      activeBtn.classList.add('active');
      activeBtn.scrollIntoView({ block: 'nearest' });
    }

    const isCustom = Boolean(ep.isCustom);
    els.reqMethodBadge.classList.toggle('hidden', isCustom);
    els.reqMethodSelect.classList.toggle('hidden', !isCustom);
    els.reqUrlDisplay.classList.toggle('hidden', isCustom);
    els.reqUrlInput.classList.toggle('hidden', !isCustom);
    els.reqTitle.classList.toggle('hidden', isCustom);
    els.reqTitleInput.classList.toggle('hidden', !isCustom);
    els.btnDeleteEp.classList.toggle('hidden', !isCustom);

    els.reqMethodBadge.textContent = ep.method;
    els.reqMethodBadge.className = `method-badge method-${methodCssClass(ep.method)}${isCustom ? ' hidden' : ''}`;
    els.reqMethodSelect.value = ep.method;
    els.reqUrlInput.value = ep.rawUrl;
    els.reqTitleInput.value = ep.name;

    els.reqMetaBar.classList.remove('hidden');
    els.reqTitle.textContent = ep.name;
    els.reqCategory.textContent = ep.category;
    els.btnSend.disabled = false;
    els.btnCodeDrawer.disabled = false;

    state.pathParams = {};
    const urlObj = typeof ep.request.url === 'object' ? ep.request.url : {};
    (urlObj.variable || []).forEach((v) => {
      state.pathParams[v.key] = v.value || '';
    });
    const colonMatches = ep.rawUrl.match(/:([a-zA-Z0-9_]+)/g) || [];
    colonMatches.forEach((m) => {
      const key = m.slice(1);
      if (!(key in state.pathParams)) state.pathParams[key] = '';
    });

    state.queryParams = (urlObj.query || []).map((q) => ({
      key: q.key || '',
      value: q.value || '',
      enabled: !q.disabled
    }));

    state.headers = (ep.request.header || []).map((h) => ({
      key: h.key || '',
      value: h.value || '',
      enabled: !h.disabled
    }));

    state.bodyText = ep.request.body?.raw || '';
    els.reqBodyEditor.value = state.bodyText;

    els.reqDocsContent.textContent = ep.request.description || 'No documentation provided.';

    renderParamEditors();
    renderUrlDisplay();
    renderCodeSnippet();
  }

  function renderParamEditors() {
    const pathKeys = Object.keys(state.pathParams);
    els.badgePath.textContent = pathKeys.length;
    els.pathParamsList.innerHTML = pathKeys.length === 0
      ? '<div class="muted-label">No path parameters</div>'
      : '';
    pathKeys.forEach((key) => {
      const row = document.createElement('div');
      row.className = 'kv-row no-check';
      row.innerHTML = `<input type="text" class="mono" value="${escapeHtml(key)}" readonly /><input type="text" class="mono" value="${escapeHtml(state.pathParams[key])}" placeholder="Value" />`;
      row.querySelectorAll('input')[1].addEventListener('input', (e) => {
        state.pathParams[key] = e.target.value;
        renderUrlDisplay();
        renderCodeSnippet();
      });
      els.pathParamsList.appendChild(row);
    });

    els.badgeQuery.textContent = state.queryParams.filter((q) => q.enabled).length;
    els.queryParamsList.innerHTML = state.queryParams.length === 0
      ? '<div class="muted-label">No query parameters</div>'
      : '';
    state.queryParams.forEach((qp) => {
      const row = document.createElement('div');
      row.className = 'kv-row';
      row.innerHTML = `<input type="checkbox" ${qp.enabled ? 'checked' : ''} /><input type="text" class="mono" value="${escapeHtml(qp.key)}" /><input type="text" class="mono" value="${escapeHtml(qp.value)}" placeholder="Value" />`;
      const [chk, kIn, vIn] = row.querySelectorAll('input');
      chk.addEventListener('change', () => {
        qp.enabled = chk.checked;
        els.badgeQuery.textContent = state.queryParams.filter((q) => q.enabled).length;
        renderUrlDisplay();
        renderCodeSnippet();
      });
      kIn.addEventListener('input', () => { qp.key = kIn.value; renderUrlDisplay(); renderCodeSnippet(); });
      vIn.addEventListener('input', () => { qp.value = vIn.value; renderUrlDisplay(); renderCodeSnippet(); });
      els.queryParamsList.appendChild(row);
    });

    els.badgeHeaders.textContent = state.headers.filter((h) => h.enabled).length;
    els.headersList.innerHTML = '';
    state.headers.forEach((hd) => {
      const row = document.createElement('div');
      row.className = 'kv-row';
      row.innerHTML = `<input type="checkbox" ${hd.enabled ? 'checked' : ''} /><input type="text" class="mono" value="${escapeHtml(hd.key)}" /><input type="text" class="mono" value="${escapeHtml(hd.value)}" />`;
      const [chk, kIn, vIn] = row.querySelectorAll('input');
      chk.addEventListener('change', () => {
        hd.enabled = chk.checked;
        els.badgeHeaders.textContent = state.headers.filter((h) => h.enabled).length;
        renderCodeSnippet();
      });
      kIn.addEventListener('input', () => { hd.key = kIn.value; renderCodeSnippet(); });
      vIn.addEventListener('input', () => { hd.value = vIn.value; renderCodeSnippet(); });
      els.headersList.appendChild(row);
    });
  }

  function resolveUrl(useProxy = false) {
    if (!state.activeEndpoint) return '';
    let url = state.activeEndpoint.rawUrl.split('?')[0];
    const base = state.creds.baseUrl || '{{base_url}}';
    url = url.replace(/\{\{base_url\}\}|\{\{baseUrl\}\}/g, base);
    url = url.replace(/\{\{apiVersion\}\}|\{\{version\}\}/g, state.creds.version || 'latest');
    for (const [k, v] of Object.entries(state.pathParams)) {
      url = url.replace(new RegExp(`:${k}\\b`, 'g'), encodeURIComponent(v || `:${k}`));
    }
    const activeQuery = state.queryParams.filter((q) => q.enabled && q.key);
    if (activeQuery.length) {
      const qs = activeQuery.map((q) => `${encodeURIComponent(q.key)}=${encodeURIComponent(q.value)}`).join('&');
      url += `?${qs}`;
    }
    if (useProxy && state.creds.proxyUrl && state.creds.baseUrl && url.startsWith(state.creds.baseUrl)) {
      const proxy = state.creds.proxyUrl.replace(/\/+$/, '');
      url = proxy + url.slice(state.creds.baseUrl.length);
    }
    return url;
  }

  function renderUrlDisplay() {
    if (!state.activeEndpoint) return;
    const raw = state.activeEndpoint.rawUrl.split('?')[0];
    const resolved = resolveUrl(false);

    const resolveToken = (token) => {
      if (token === '{{base_url}}' || token === '{{baseUrl}}') return state.creds.baseUrl || '';
      if (token === '{{apiVersion}}' || token === '{{version}}') return state.creds.version || 'latest';
      if (token.startsWith(':')) return state.pathParams[token.slice(1)] || '';
      return '';
    };

    const html = escapeHtml(raw).replace(
      /(\{\{[^}]+\}\}|:[a-zA-Z0-9_]+)/g,
      (tok) => {
        const val = resolveToken(tok);
        if (val) {
          return `<span class="var-token" title="${escapeHtml(tok)} = ${escapeHtml(val)}">${escapeHtml(val)}</span>`;
        }
        return `<span class="var-token var-unset" title="${escapeHtml(tok)} is unset">${escapeHtml(tok)}</span>`;
      }
    );
    els.reqUrlDisplay.innerHTML = html;
    els.reqUrlDisplay.title = resolved;
  }

  function buildHeaders() {
    const out = {};
    for (const h of state.headers) {
      if (!h.enabled || !h.key) continue;
      out[h.key] = h.value.replace(/\{\{restFrameworkVersion\}\}/g, state.creds.restFrameworkVersion || '4');
    }
    if (state.authMode === 'basic' && (state.creds.username || state.creds.password)) {
      out['Authorization'] = `Basic ${btoa(`${state.creds.username}:${state.creds.password}`)}`;
    } else if (state.authMode === 'bearer' && state.creds.bearerToken) {
      out['Authorization'] = `Bearer ${state.creds.bearerToken}`;
    }
    return out;
  }

  function highlightJson(text) {
    try {
      const formatted = JSON.stringify(JSON.parse(text), null, 2);
      const highlighted = escapeHtml(formatted).replace(
        /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
        (match) => {
          let cls = 'json-num';
          if (/^&quot;/.test(match)) {
            cls = /:$/.test(match) ? 'json-key' : 'json-str';
          } else if (/true|false/.test(match)) {
            cls = 'json-bool';
          } else if (/null/.test(match)) {
            cls = 'json-null';
          }
          return `<span class="${cls}">${match}</span>`;
        }
      );
      return highlighted
        .split('\n')
        .map((line, i) => `<span class="json-ln">${i + 1}</span>${line}`)
        .join('\n');
    } catch (_) {
      return escapeHtml(text);
    }
  }

  async function sendRequest() {
    if (!state.activeEndpoint) return;
    if (!state.creds.baseUrl) {
      els.connDrawer.classList.remove('hidden');
      els.inputBaseUrl.focus();
      toast('Enter a CX Base URL first');
      return;
    }

    els.corsBanner.classList.add('hidden');
    els.topProgress.className = 'top-progress active';
    const url = resolveUrl(true);
    const headers = buildHeaders();
    const method = state.activeEndpoint.method;
    const opts = { method, headers };
    if (!['GET', 'HEAD'].includes(method) && els.reqBodyEditor.value.trim()) {
      opts.body = els.reqBodyEditor.value;
      if (!headers['Content-Type']) headers['Content-Type'] = 'application/vnd.oracle.adf.resourceitem+json';
    }

    const t0 = performance.now();
    try {
      const res = await fetch(url, opts);
      const elapsed = Math.round(performance.now() - t0);
      const text = await res.text();
      state.lastResponseText = text;
      const kb = (new Blob([text]).size / 1024).toFixed(2);

      els.resStatusBadge.textContent = `${res.status} ${res.statusText}`;
      els.resStatusBadge.className = `status-pill ${res.ok ? 'status-2xx' : 'status-4xx'}`;
      els.resLatency.textContent = `${elapsed} ms`;
      els.resSize.textContent = `${kb} KB`;
      els.resStatusBadge.classList.remove('hidden');
      els.resLatency.classList.remove('hidden');
      els.resSize.classList.remove('hidden');

      els.responseEmpty.classList.add('hidden');
      els.responseViewer.classList.remove('hidden');
      els.responseViewer.innerHTML = highlightJson(text);

      const resHeaders = Array.from(res.headers.entries());
      els.badgeResHeaders.textContent = resHeaders.length;
      els.resHeadersList.innerHTML = resHeaders.map(([k, v]) =>
        `<div class="kv-row no-check"><input type="text" class="mono" value="${escapeHtml(k)}" readonly /><input type="text" class="mono" value="${escapeHtml(v)}" readonly /></div>`
      ).join('') || '<div class="muted-label">No response headers</div>';

      els.btnCopyRes.disabled = false;
      els.btnDownloadRes.disabled = false;
      els.connStatusDot.className = `status-dot ${res.ok ? 'status-ok' : 'status-err'}`;
      recordHistory({
        method,
        name: state.activeEndpoint.name,
        rawUrl: state.activeEndpoint.rawUrl,
        resolvedPath: url,
        bodyText: opts.body || '',
        status: res.status,
        statusText: res.statusText,
        latency: elapsed,
        responsePreview: text
      });
    } catch (_) {
      els.connStatusDot.className = 'status-dot status-err';
      els.corsProxyCmd.textContent = `npx local-cors-proxy --proxyUrl ${state.creds.baseUrl} --port 8010`;
      els.corsBanner.classList.remove('hidden');
      toast('Request blocked (CORS or network error)');
      recordHistory({
        method,
        name: state.activeEndpoint.name,
        rawUrl: state.activeEndpoint.rawUrl,
        resolvedPath: url,
        bodyText: opts.body || '',
        status: 'ERR',
        statusText: 'CORS/Network Error',
        latency: Math.round(performance.now() - t0),
        responsePreview: ''
      });
    } finally {
      els.topProgress.className = 'top-progress done';
      setTimeout(() => { els.topProgress.className = 'top-progress'; }, 250);
    }
  }

  async function testConnection() {
    if (!state.creds.baseUrl) {
      toast('Enter a Base URL first');
      return;
    }
    els.testConnResult.textContent = 'Testing...';
    const base = state.creds.proxyUrl
      ? state.creds.proxyUrl.replace(/\/+$/, '')
      : state.creds.baseUrl;
    const url = `${base}/crmRestApi/resources/${state.creds.version || 'latest'}/accounts?limit=1`;
    const headers = buildHeaders();
    const t0 = performance.now();
    try {
      const res = await fetch(url, { method: 'GET', headers });
      const ms = Math.round(performance.now() - t0);
      els.testConnResult.textContent = `${res.status} ${res.statusText} · ${ms}ms`;
      els.connStatusDot.className = `status-dot ${res.ok ? 'status-ok' : 'status-err'}`;
      toast(res.ok ? `Connected · ${ms}ms` : `HTTP ${res.status}`);
    } catch (_) {
      els.testConnResult.textContent = 'CORS / Network Error';
      els.connStatusDot.className = 'status-dot status-err';
      els.corsProxyCmd.textContent = `npx local-cors-proxy --proxyUrl ${state.creds.baseUrl} --port 8010`;
      els.corsBanner.classList.remove('hidden');
    }
  }

  function renderCodeSnippet() {
    if (!state.activeEndpoint) return;
    const url = resolveUrl(false);
    const method = state.activeEndpoint.method;
    const headers = buildHeaders();
    const body = els.reqBodyEditor.value.trim();

    if (state.codeLang === 'curl') {
      const lines = [`curl -X ${method} "${url}"`];
      for (const [k, v] of Object.entries(headers)) {
        lines.push(`  -H "${k}: ${v}"`);
      }
      if (!['GET', 'HEAD'].includes(method) && body) {
        lines.push(`  -d '${body.replace(/'/g, "'\\''")}'`);
      }
      els.codeSnippetPre.textContent = lines.join(' \\\n');
    } else if (state.codeLang === 'fetch') {
      const opts = { method, headers };
      if (!['GET', 'HEAD'].includes(method) && body) opts.body = body;
      els.codeSnippetPre.textContent = `const res = await fetch("${url}", ${JSON.stringify(opts, null, 2)});\nconst data = await res.json();\nconsole.log(data);`;
    } else {
      const pyHeaders = JSON.stringify(headers, null, 2);
      els.codeSnippetPre.textContent = `import requests\n\nres = requests.request(\n  "${method}",\n  "${url}",\n  headers=${pyHeaders}\n)\nprint(res.status_code, res.json())`;
    }
  }

  function initSplitters() {
    const savedW = localStorage.getItem(STORAGE_KEYS.SIDEBAR_W);
    if (savedW) els.sidebar.style.width = `${savedW}px`;
    if (localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true') {
      els.sidebar.classList.add('collapsed');
    }
    const savedDir = localStorage.getItem(STORAGE_KEYS.SPLIT_DIR) || 'vertical';
    setSplitDir(savedDir, false);
    const savedRatio = localStorage.getItem(STORAGE_KEYS.PANE_RATIO);
    if (savedRatio) {
      els.requestPane.style.flex = `0 0 ${savedRatio}%`;
      els.responsePane.style.flex = '1';
    }

    let dragTarget = null;
    els.splitterSidebar.addEventListener('mousedown', () => {
      dragTarget = 'sidebar';
      els.splitterSidebar.classList.add('dragging');
    });
    els.splitterPanes.addEventListener('mousedown', () => {
      dragTarget = 'panes';
      els.splitterPanes.classList.add('dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragTarget) return;
      if (dragTarget === 'sidebar') {
        const w = Math.max(180, Math.min(520, e.clientX));
        els.sidebar.classList.remove('collapsed');
        els.sidebar.style.width = `${w}px`;
        localStorage.setItem(STORAGE_KEYS.SIDEBAR_W, String(w));
      } else if (dragTarget === 'panes') {
        const rect = els.requestPane.parentElement.getBoundingClientRect();
        if (state.splitDir === 'horizontal') {
          const pct = Math.max(25, Math.min(75, ((e.clientX - rect.left) / rect.width) * 100));
          els.requestPane.style.flex = `0 0 ${pct}%`;
          els.responsePane.style.flex = '1';
          localStorage.setItem(STORAGE_KEYS.PANE_RATIO, pct.toFixed(2));
        } else {
          const pct = Math.max(25, Math.min(75, ((e.clientY - rect.top) / rect.height) * 100));
          els.requestPane.style.flex = `0 0 ${pct}%`;
          els.responsePane.style.flex = '1';
          localStorage.setItem(STORAGE_KEYS.PANE_RATIO, pct.toFixed(2));
        }
      }
    });

    window.addEventListener('mouseup', () => {
      if (!dragTarget) return;
      els.splitterSidebar.classList.remove('dragging');
      els.splitterPanes.classList.remove('dragging');
      dragTarget = null;
    });
  }

  function setSplitDir(dir, persist = true) {
    state.splitDir = dir;
    els.workbench.classList.toggle('split-horizontal', dir === 'horizontal');
    els.workbench.classList.toggle('split-vertical', dir === 'vertical');
    els.splitterPanes.className = `splitter ${dir === 'horizontal' ? 'splitter-v' : 'splitter-h'}`;
    els.btnSplitToggle.textContent = dir === 'horizontal' ? 'Split: Vertical' : 'Split: Horizontal';
    els.requestPane.style.flex = '1';
    els.responsePane.style.flex = '1';
    if (persist) localStorage.setItem(STORAGE_KEYS.SPLIT_DIR, dir);
  }

  function compareOracleRelease(a, b) {
    const parse = (v) => {
      const m = String(v || '').trim().toUpperCase().match(/^(\d{2})([A-D])(?:\.(\d+))?$/);
      if (!m) return [0, 0, 0];
      return [parseInt(m[1], 10), m[2].charCodeAt(0), parseInt(m[3] || '0', 10)];
    };
    const pa = parse(a);
    const pb = parse(b);
    for (let i = 0; i < 3; i++) {
      if (pa[i] > pb[i]) return 1;
      if (pa[i] < pb[i]) return -1;
    }
    return 0;
  }

  async function checkForUpdates() {
    els.btnCheckUpdates.disabled = true;
    const prevText = els.btnCheckUpdates.textContent;
    els.btnCheckUpdates.textContent = 'Checking...';
    try {
      const res = await fetch('https://api.github.com/repos/saikumargudelly/oracle-cx-rest-api-collection/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (res.status === 404) {
        toast('No published GitHub releases yet');
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const latestTag = String(data.tag_name || '').trim();
      const localTag = state.collection?.info?.collectionVersion || '26D';
      if (latestTag && compareOracleRelease(latestTag, localTag) > 0) {
        const title = String(data.name || latestTag).trim();
        els.updateBannerText.textContent = `Update available: ${latestTag} — ${title} (local: ${localTag})`;
        const safeUrl = String(data.html_url || '').startsWith('https://github.com/')
          ? data.html_url
          : 'https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases';
        els.updateBannerLink.href = safeUrl;
        els.updateBanner.classList.remove('hidden');
      } else {
        toast(`Up to date (${localTag})`);
      }
    } catch (_) {
      toast('Unable to check updates (offline or rate-limited)');
    } finally {
      els.btnCheckUpdates.textContent = prevText;
      els.btnCheckUpdates.disabled = false;
    }
  }

  function bindEvents() {
    document.querySelectorAll('.pw-form').forEach((form) => {
      form.addEventListener('submit', (e) => e.preventDefault());
    });

    els.sidebarToggle.addEventListener('click', () => {
      els.sidebar.classList.toggle('collapsed');
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(els.sidebar.classList.contains('collapsed')));
    });

    els.connPill.addEventListener('click', () => {
      const hidden = els.connDrawer.classList.toggle('hidden');
      els.connPill.setAttribute('aria-expanded', String(!hidden));
    });

    els.btnProxyToggle.addEventListener('click', () => {
      els.proxyPopover.classList.toggle('hidden');
    });

    els.btnCheckUpdates.addEventListener('click', checkForUpdates);
    els.btnDismissUpdate.addEventListener('click', () => {
      els.updateBanner.classList.add('hidden');
    });

    els.btnAdvancedConn.addEventListener('click', () => {
      els.advancedConnFields.classList.toggle('hidden');
    });

    els.inputBaseUrl.addEventListener('blur', () => {
      const norm = normalizePodUrl(els.inputBaseUrl.value);
      els.inputBaseUrl.value = norm;
      state.creds.baseUrl = norm;
      saveCreds();
      renderUrlDisplay();
      renderCodeSnippet();
    });

    [
      [els.inputUsername, 'username'],
      [els.inputPassword, 'password'],
      [els.inputBearer, 'bearerToken'],
      [els.inputVersion, 'version'],
      [els.inputFwVersion, 'restFrameworkVersion'],
      [els.inputProxyUrl, 'proxyUrl']
    ].forEach(([el, key]) => {
      el.addEventListener('input', () => {
        state.creds[key] = el.value.trim();
        saveCreds();
        renderUrlDisplay();
        renderCodeSnippet();
      });
    });

    const EYE_OPEN = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>';
    const EYE_OFF = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/><line x1="2" y1="14" x2="14" y2="2"/></svg>';

    els.btnTogglePw.addEventListener('click', () => {
      const isPw = els.inputPassword.type === 'password';
      els.inputPassword.type = isPw ? 'text' : 'password';
      els.btnTogglePw.innerHTML = isPw ? EYE_OFF : EYE_OPEN;
      els.btnTogglePw.setAttribute('aria-pressed', String(isPw));
    });

    els.btnToggleBearer.addEventListener('click', () => {
      const isPw = els.inputBearer.type === 'password';
      els.inputBearer.type = isPw ? 'text' : 'password';
      els.btnToggleBearer.innerHTML = isPw ? EYE_OFF : EYE_OPEN;
      els.btnToggleBearer.setAttribute('aria-pressed', String(isPw));
    });

    document.querySelectorAll('.res-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.res-tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.res-tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        $(`res-tab-${btn.dataset.resTab}`).classList.add('active');
      });
    });

    els.authModeBasic.addEventListener('click', () => setAuthMode('basic'));
    els.authModeBearer.addEventListener('click', () => setAuthMode('bearer'));

    els.chkRemember.addEventListener('change', () => {
      state.rememberLocal = els.chkRemember.checked;
      saveCreds();
    });

    els.btnClearCreds.addEventListener('click', () => {
      state.creds = { baseUrl: '', username: '', password: '', bearerToken: '', version: 'latest', restFrameworkVersion: '4', proxyUrl: '' };
      sessionStorage.removeItem(STORAGE_KEYS.CREDS);
      localStorage.removeItem(STORAGE_KEYS.CREDS);
      syncCredsToInputs();
      toast('Credentials cleared');
    });

    els.btnTestConn.addEventListener('click', testConnection);
    els.btnNewEp.addEventListener('click', createEmptyEndpoint);
    els.btnDeleteEp.addEventListener('click', () => deleteCustomEndpoint(state.activeEndpoint));

    els.reqMethodSelect.addEventListener('change', () => {
      if (!state.activeEndpoint?.isCustom) return;
      state.activeEndpoint.method = els.reqMethodSelect.value;
      state.activeEndpoint.request.method = els.reqMethodSelect.value;
      saveCustomEndpoints();
      renderSidebar(els.sidebarSearch.value);
      renderCodeSnippet();
    });

    els.reqTitleInput.addEventListener('input', () => {
      if (!state.activeEndpoint?.isCustom) return;
      state.activeEndpoint.name = els.reqTitleInput.value || 'Untitled Request';
      saveCustomEndpoints();
      renderSidebar(els.sidebarSearch.value);
    });

    els.reqUrlInput.addEventListener('input', () => {
      if (!state.activeEndpoint?.isCustom) return;
      const raw = els.reqUrlInput.value;
      state.activeEndpoint.rawUrl = raw;
      if (typeof state.activeEndpoint.request.url === 'object') {
        state.activeEndpoint.request.url.raw = raw;
      } else {
        state.activeEndpoint.request.url = raw;
      }
      const colonMatches = raw.match(/:([a-zA-Z0-9_]+)/g) || [];
      const nextParams = {};
      colonMatches.forEach((m) => {
        const k = m.slice(1);
        nextParams[k] = state.pathParams[k] || '';
      });
      state.pathParams = nextParams;
      saveCustomEndpoints();
      renderParamEditors();
      renderCodeSnippet();
    });

    let searchTimer = null;
    els.sidebarSearch.addEventListener('input', (e) => {
      const val = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        renderSidebar(val);
        renderHistory(val);
      }, SEARCH_DEBOUNCE_MS);
    });

    els.tabSidebarCollection.addEventListener('click', () => {
      state.sidebarView = 'collection';
      els.tabSidebarCollection.classList.add('active');
      els.tabSidebarHistory.classList.remove('active');
      els.collectionTree.classList.remove('hidden');
      els.historyPanel.classList.add('hidden');
    });
    els.tabSidebarHistory.addEventListener('click', () => {
      state.sidebarView = 'history';
      els.tabSidebarHistory.classList.add('active');
      els.tabSidebarCollection.classList.remove('active');
      els.historyPanel.classList.remove('hidden');
      els.collectionTree.classList.add('hidden');
      renderHistory(els.sidebarSearch.value);
    });
    els.btnClearHistory.addEventListener('click', () => {
      state.history = [];
      saveHistory();
      renderHistory(els.sidebarSearch.value);
      toast('History cleared');
    });
    els.btnCollapseAll.addEventListener('click', () => {
      els.collectionTree.querySelectorAll('.cat-items').forEach((el) => el.classList.add('hidden'));
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        $(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    els.btnAddQueryParam.addEventListener('click', () => {
      state.queryParams.push({ key: '', value: '', enabled: true });
      renderParamEditors();
      renderUrlDisplay();
      renderCodeSnippet();
    });

    els.btnPrettifyJson.addEventListener('click', () => {
      try {
        els.reqBodyEditor.value = JSON.stringify(JSON.parse(els.reqBodyEditor.value), null, 2);
      } catch (_) {
        toast('Invalid JSON body');
      }
    });

    els.reqBodyEditor.addEventListener('input', renderCodeSnippet);
    els.btnSend.addEventListener('click', sendRequest);
    els.btnSplitToggle.addEventListener('click', () => {
      setSplitDir(state.splitDir === 'horizontal' ? 'vertical' : 'horizontal');
    });

    els.btnCopyRes.addEventListener('click', () => {
      navigator.clipboard.writeText(state.lastResponseText);
      toast('Copied response');
    });

    els.btnDownloadRes.addEventListener('click', () => {
      const blob = new Blob([state.lastResponseText], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${state.activeEndpoint?.id || 'response'}.json`;
      a.click();
    });

    els.btnCodeDrawer.addEventListener('click', () => {
      els.codeDrawer.classList.toggle('hidden');
      renderCodeSnippet();
    });
    els.btnCloseCode.addEventListener('click', () => els.codeDrawer.classList.add('hidden'));
    els.btnCopyCode.addEventListener('click', () => {
      navigator.clipboard.writeText(els.codeSnippetPre.textContent);
      toast(`Copied ${state.codeLang.toUpperCase()}`);
    });

    els.codeDrawer.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        els.codeDrawer.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.codeLang = btn.dataset.lang;
        renderCodeSnippet();
      });
    });

    els.btnDismissCors.addEventListener('click', () => els.corsBanner.classList.add('hidden'));
    els.btnCopyProxyCmd.addEventListener('click', () => {
      navigator.clipboard.writeText(els.corsProxyCmd.textContent);
      toast('Copied proxy command');
    });
    els.btnUseProxyRetry.addEventListener('click', () => {
      state.creds.proxyUrl = 'http://localhost:8010/proxy';
      els.inputProxyUrl.value = state.creds.proxyUrl;
      saveCreds();
      sendRequest();
    });
    els.btnCorsCopyCurl.addEventListener('click', () => {
      state.codeLang = 'curl';
      renderCodeSnippet();
      navigator.clipboard.writeText(els.codeSnippetPre.textContent);
      toast('Copied cURL');
    });

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        sendRequest();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        els.sidebarSearch.focus();
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createEmptyEndpoint();
      } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        els.sidebarSearch.focus();
      } else if (e.key === '[' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        els.sidebarToggle.click();
      } else if (e.key === 'Escape') {
        els.codeDrawer.classList.add('hidden');
        els.connDrawer.classList.add('hidden');
        els.proxyPopover.classList.add('hidden');
      }
    });
  }

  async function init() {
    els.corsOriginText.textContent = window.location.origin;
    loadCreds();
    loadCustomEndpoints();
    loadHistory();
    initSplitters();
    bindEvents();

    try {
      const col = await fetchLocalJson('cx-collection.json');
      state.collection = col;
      if (col.info) {
        els.versionBadge.textContent = col.info.collectionVersion || '26D';
        if (col.info.generatedAt) {
          els.versionBadge.title = `Generated: ${col.info.generatedAt}`;
        }
      }

      state.endpoints = ingestNormalizedCollection(col);
      renderSidebar();

      const hashId = decodeURIComponent(location.hash.replace(/^#endpoint=/, ''));
      const initial = state.endpointById.get(hashId) || state.endpoints[0];
      if (initial) selectEndpoint(initial, false);
    } catch (err) {
      els.collectionTree.innerHTML = `<div class="muted-label" style="padding:12px;">Failed to load collection: ${escapeHtml(err.message)}</div>`;
    }
  }

  init();
})();
