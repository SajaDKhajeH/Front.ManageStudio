(function () {
    'use strict';
    var root = document.getElementById('customerDashboard');
    if (!root) return;
    var api = String(window.customerApiBaseUrl || '').replace(/\/$/, '');
    var demoQuery = new URLSearchParams(window.location.search).get('demo');
    var demoMode = demoQuery === '1';
    var state = { token: null, projects: [], selectedProjectId: null, decisions: Object.create(null), isToman: true, toastTimer: null, request: 0, demo: demoMode };
    var byId = function (id) { return document.getElementById(id); };

    function getSession() {
        var stored = window.getLocalStorage('login-customer');
        if (!stored) return null;
        try { var session = JSON.parse(stored); return session && session.token ? session : null; }
        catch (_) { window.removeLocalStorage('login-customer'); return null; }
    }
    function apiRequest(path, options) {
        options = options || {};
        var headers = { Accept: 'application/json', Authorization: 'Bearer ' + state.token };
        if (options.body !== undefined) headers['Content-Type'] = 'application/json; charset=utf-8';
        return window.fetch(api + path, { method: options.method || 'GET', headers: headers, body: options.body === undefined ? undefined : JSON.stringify(options.body), credentials: 'omit' })
            .catch(function (err) {
                window.dispatchEvent(new CustomEvent('studio:maintenance-suspect')); // network-level failure: let studio-maintenance-v1.js check the API
                throw err;
            })
            .then(function (response) {
                return response.text().then(function (text) {
                    var body = null;
                    try { body = text ? JSON.parse(text) : null; } catch (_) { body = null; }
                    if (response.status === 401) {
                        window.removeLocalStorage('login-customer');
                        window.location.replace('/Panels/Customer/CustomerLogin.aspx');
                        throw new Error('نشست شما پایان یافته است. دوباره وارد شوید.');
                    }
                    if (body && typeof body.success === 'boolean') {
                        if (!body.success) throw new Error(body.message || 'انجام درخواست ممکن نشد.');
                        return body.data;
                    }
                    if (!response.ok) throw new Error(body && (body.message || body.title) || 'ارتباط با سامانه برقرار نشد.');
                    return body;
                });
            });
    }
    function showToast(message, kind) {
        var toast = byId('toast'); toast.textContent = message; toast.dataset.kind = kind || 'success'; toast.hidden = false;
        if (state.toastTimer) window.clearTimeout(state.toastTimer);
        state.toastTimer = window.setTimeout(function () { toast.hidden = true; }, 4200);
    }
    function formatNumber(value) { return Number(value || 0).toLocaleString('fa-IR'); }
    function hideError() { byId('dashboardError').hidden = true; }
    function showError(message) { byId('errorMessage').textContent = message || 'دریافت اطلاعات با مشکل مواجه شد.'; byId('dashboardError').hidden = false; }
    function safeUrl(value) {
        try { var url = new URL(value, window.location.origin); return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : ''; }
        catch (_) { return ''; }
    }
    function makeDemoImage(palette, label, mark) {
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 675"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="' + palette[0] + '"/><stop offset="1" stop-color="' + palette[1] + '"/></linearGradient></defs><rect width="900" height="675" fill="url(#s)"/><circle cx="690" cy="175" r="72" fill="#f4dfb5" opacity=".92"/><path d="M0 430Q190 285 370 423T760 386T1000 420V675H0Z" fill="' + palette[2] + '"/><path d="M0 520Q220 410 430 525T900 490V675H0Z" fill="' + palette[3] + '"/><text x="450" y="610" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="28" opacity=".82">' + label + ' · ' + mark + '</text></svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    function demoDashboard() {
        var palettes = [['#b5d6df','#f3d7bd','#688f89','#426c70'],['#c8d9d1','#e8d0a8','#7f9b83','#526f73'],['#c6d7e9','#efdcb8','#738ba0','#566c80'],['#b4c9c9','#f0d5ba','#738b7c','#485f62']];
        function photo(id, code, index, feedback) { return { id:id, title:code, codes:code, url:makeDemoImage(palettes[index%palettes.length], 'گالری خاطره‌ها', code), hasFeedback:!!feedback, isApproved:feedback==='approved', rejectionReason:feedback==='revise'?'لطفاً نور این عکس کمی اصلاح شود.':'' }; }
        return {
            customerName:'نگار احمدی', isToman:true, debitPrice:1250000,
            projects:[
                { id:91001, title:'جشن تولد یک‌سالگی آوین', statusTitle:'آماده انتخاب', statusColor:'#36737a', deliverDate:'۱۴۰۵/۰۸/۲۸', pictures:[photo(92001,'۰۰۱۲',0,'approved'),photo(92002,'۰۰۱۳',1,null),photo(92003,'۰۰۱۷',2,null),photo(92004,'۰۰۲۱',3,'revise')] },
                { id:91002, title:'عکاسی خانوادگی پاییز', statusTitle:'در حال آماده‌سازی', statusColor:'#b08a4e', deliverDate:'۱۴۰۵/۰۹/۱۲', pictures:[photo(92011,'۰۰۳۱',2,null),photo(92012,'۰۰۳۴',3,null),photo(92013,'۰۰۳۸',0,null)] }
            ]
        };
    }
    function normalizeDashboard(payload) {
        payload = payload || {};
        return {
            customerName: payload.customerName || '',
            debitPrice: Number(payload.debitPrice) || 0,
            isToman: payload.isToman !== false && payload.isToman !== 0 && payload.isToman !== '0',
            projects: (Array.isArray(payload.projects) ? payload.projects : []).map(function (project) {
                return {
                    id: Number(project.id), title: project.title || '', statusTitle: project.statusTitle || '',
                    statusColor: project.statusColor || '', deliverDate: project.deliverDate || '',
                    pictures: (Array.isArray(project.pictures) ? project.pictures : []).map(function (photo) {
                        return { id:Number(photo.id), title:photo.title || '', codes:photo.codes || photo.title || '', url:photo.url || '', hasFeedback:!!photo.hasFeedback, isApproved:!!photo.isApproved, rejectionReason:photo.rejectionReason || '' };
                    })
                };
            })
        };
    }
    function make(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }
    function renderProjects() {
        var host = byId('projectList'); host.replaceChildren();
        if (!state.projects.length) {
            host.hidden = true; byId('emptyProjects').hidden = false; byId('projectTotal').textContent = '۰ پروژه';
            byId('projectCount').textContent = '۰'; byId('photoCount').textContent = '۰'; return;
        }
        host.hidden = false; byId('emptyProjects').hidden = true;
        var totalPhotos = state.projects.reduce(function (sum, project) { return sum + (project.pictures || []).length; }, 0);
        byId('projectCount').textContent = formatNumber(state.projects.length);
        byId('photoCount').textContent = formatNumber(totalPhotos);
        byId('projectTotal').textContent = formatNumber(state.projects.length) + ' پروژه';
        state.projects.forEach(function (project) {
            var card = make('button', 'cp-project-card'); card.type = 'button'; card.dataset.projectId = String(project.id);
            card.setAttribute('aria-pressed', String(Number(project.id) === Number(state.selectedProjectId)));
            card.appendChild(make('span', 'cp-project-arrow', '‹'));
            card.appendChild(make('span', 'cp-project-title', project.title || 'پروژه بدون عنوان'));
            var meta = make('span', 'cp-project-meta');
            meta.appendChild(make('span', 'cp-status', project.statusTitle || 'در جریان'));
            meta.appendChild(make('span', '', formatNumber((project.pictures || []).length) + ' عکس'));
            card.appendChild(meta); host.appendChild(card);
        });
    }
    function getDecision(photoId) { return state.decisions[String(photoId)] || null; }
    function updateDecisionCount() {
        var keys = Object.keys(state.decisions); var count = keys.length;
        byId('selectedCount').textContent = formatNumber(count) + ' عکس برای بازبینی';
        byId('feedbackBar').hidden = count === 0;
    }
    function renderPhotos(project) {
        var section = byId('gallerySection'), grid = byId('photoGrid');
        if (!project) { section.hidden = true; return; }
        section.hidden = false; grid.replaceChildren();
        byId('gallerySubtitle').textContent = project.title || '';
        var photos = project.pictures || [];
        byId('galleryCount').textContent = formatNumber(photos.length) + ' عکس';
        var feedback = photos.filter(function (p) { return p.hasFeedback; }).length;
        byId('feedbackCount').textContent = feedback ? formatNumber(feedback) + ' بازخورد ثبت‌شده' : '';
        if (!photos.length) {
            grid.appendChild(make('div', 'cp-loading', 'هنوز عکسی برای این پروژه آماده مشاهده نیست.'));
            byId('feedbackBar').hidden = true; return;
        }
        photos.forEach(function (photo) {
            var card = make('article', 'cp-photo-card');
            var media = make('div', 'cp-photo-image');
            var url = state.demo && /^data:image\/svg\+xml;charset=utf-8,/.test(photo.url || '') ? photo.url : safeUrl(photo.url);
            if (url) {
                var image = document.createElement('img'); image.src = url; image.alt = photo.title ? 'عکس با کد ' + photo.title : 'عکس پروژه'; image.loading = 'lazy';
                image.onerror = function () { image.removeAttribute('src'); media.classList.add('cp-image-unavailable'); };
                media.appendChild(image);
            } else media.classList.add('cp-image-unavailable');
            var code = photo.codes || photo.title || 'بدون کد'; media.appendChild(make('span', 'cp-photo-code', code));
            card.appendChild(media);
            var body = make('div', 'cp-photo-body'); body.appendChild(make('div', 'cp-photo-title', photo.hasFeedback ? (photo.isApproved ? 'بازبینی: مورد تأیید شما' : 'بازبینی: نیازمند اصلاح') : 'برای ثبت نظر، یکی از گزینه‌ها را انتخاب کنید.'));
            var actions = make('div', 'cp-photo-actions');
            var current = getDecision(photo.id);
            var approve = make('button', 'cp-photo-action approve', 'مورد تأیید است'); approve.type = 'button'; approve.setAttribute('aria-pressed', String(current === 'approve'));
            approve.addEventListener('click', function () { setDecision(photo.id, current === 'approve' ? null : 'approve'); });
            var revise = make('button', 'cp-photo-action revise', 'درخواست اصلاح'); revise.type = 'button'; revise.setAttribute('aria-pressed', String(current === 'revise'));
            revise.addEventListener('click', function () { setDecision(photo.id, current === 'revise' ? null : 'revise'); });
            actions.append(approve, revise); body.appendChild(actions);
            if (current) body.appendChild(make('div', 'cp-photo-status', current === 'approve' ? 'برای ثبت بازخورد انتخاب شده' : 'برای درخواست اصلاح انتخاب شده'));
            else if (photo.hasFeedback) body.appendChild(make('div', 'cp-photo-status', photo.rejectionReason || 'بازخورد قبلی شما ثبت شده است'));
            card.appendChild(body); grid.appendChild(card);
        });
        updateDecisionCount();
    }
    function setDecision(photoId, decision) {
        var key = String(photoId);
        if (decision) state.decisions[key] = decision; else delete state.decisions[key];
        renderPhotos(state.projects.find(function (p) { return Number(p.id) === Number(state.selectedProjectId); }));
    }
    function selectProject(projectId) {
        state.selectedProjectId = Number(projectId); renderProjects();
        renderPhotos(state.projects.find(function (project) { return Number(project.id) === state.selectedProjectId; }));
        byId('gallerySection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function loadDashboard() {
        var session = getSession();
        // On localhost only, an unauthenticated visit is a design preview by default. Production always requires login.
        var isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (state.demo || (!session && isLocal && demoQuery !== '0')) {
            state.demo = true;
            byId('demoBanner').hidden = false;
            byId('customerName').textContent = 'خوش آمدید، نگار احمدی';
            applyDashboardData(demoDashboard());
            return;
        }
        if (!session) { window.location.replace('/Panels/Customer/CustomerLogin.aspx'); return; }
        state.token = session.token;
        byId('customerName').textContent = session.customerName ? 'خوش آمدید، ' + session.customerName : 'به پنل مشتری خوش آمدید';
        hideError();
        var requestId = ++state.request;
        byId('projectList').replaceChildren();
        var loading = make('div', 'cp-loading'); loading.append(make('span', 'cp-spinner'), document.createTextNode('در حال دریافت پروژه‌ها…')); byId('projectList').appendChild(loading);
        Promise.all([
            apiRequest('/Project/GetCustomerProjects'),
            apiRequest('/Setting/IsToman').catch(function () { return '1'; })
        ]).then(function (results) {
            if (requestId !== state.request) return;
            var panel = normalizeDashboard(Object.assign({}, results[0] || {}, { isToman: results[1] }));
            applyDashboardData(panel);
        }).catch(function (error) { if (requestId === state.request) showError(error.message); });
    }
    function applyDashboardData(panel) {
            state.isToman = panel.isToman;
            byId('balanceAmount').textContent = formatNumber(panel.debitPrice) + ' ' + (state.isToman ? 'تومان' : 'ریال');
            byId('balanceUnit').textContent = Number(panel.debitPrice || 0) > 0 ? 'مانده قابل پرداخت' : 'حساب تسویه است';
            state.projects = Array.isArray(panel.projects) ? panel.projects : [];
            state.decisions = Object.create(null);
            renderProjects();
            if (state.projects.length) {
                var initial = state.projects.find(function (p) { return (p.pictures || []).length > 0; }) || state.projects[0];
                state.selectedProjectId = Number(initial.id); renderProjects(); renderPhotos(initial);
            } else { byId('gallerySection').hidden = true; }
    }
    function submitFeedback() {
        var project = state.projects.find(function (p) { return Number(p.id) === Number(state.selectedProjectId); });
        if (!project) return;
        var approved = [], rejected = [];
        Object.keys(state.decisions).forEach(function (id) {
            if (state.decisions[id] === 'approve') approved.push(Number(id));
            else if (state.decisions[id] === 'revise') rejected.push({ id: Number(id), reason: 'لطفاً برای این عکس اصلاح انجام شود.' });
        });
        if (!approved.length && !rejected.length) return;
        if (state.demo) { state.decisions = Object.create(null); updateDecisionCount(); showToast('حالت پیش‌نمایش: بازخورد نمونه ثبت یا به سرور ارسال نمی‌شود.', 'success'); return; }
        var button = byId('submitFeedback'); button.disabled = true; button.textContent = 'در حال ثبت…';
        apiRequest('/Project/SaveCustomerReactions', { method: 'POST', body: { projectId: project.id, approved: approved, rejected: rejected, overallNote: '' } })
            .then(function () { showToast('بازخورد شما برای آتلیه ثبت شد.', 'success'); state.decisions = Object.create(null); loadDashboard(); })
            .catch(function (error) { showToast(error.message, 'error'); })
            .finally(function () { button.disabled = false; button.textContent = 'ثبت بازخورد'; });
    }
    byId('projectList').addEventListener('click', function (event) { var card = event.target.closest('[data-project-id]'); if (card) selectProject(card.dataset.projectId); });
    byId('retryButton').addEventListener('click', loadDashboard);
    byId('submitFeedback').addEventListener('click', submitFeedback);
    byId('logoutButton').addEventListener('click', function () { window.removeLocalStorage('login-customer'); window.location.replace('/Panels/Customer/CustomerLogin.aspx'); });
    loadDashboard();
})();
