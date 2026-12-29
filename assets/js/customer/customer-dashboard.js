/*
 * Customer panel (Panels/Customer/CustomerPanel.aspx): appointments, projects, finance and, when the studio has shared photos,
 * the photo review. Data: GET /CustomerPanel/Overview; photos: GET /Project/GetCustomerProjects.
 * Every text from the API is written with textContent.
 */
(function () {
    'use strict';
    var root = document.getElementById('customerDashboard');
    if (!root) return;

    var LOGIN_PAGE = '/Panels/Customer/CustomerLogin.aspx';
    var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    var WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
    var APPOINTMENT_STATES = {
        confirmed: { text: 'قطعی', tone: 'success' },
        awaitingDeposit: { text: 'در انتظار بیعانه', tone: 'warning', hint: 'برای قطعی شدن نوبت، بیعانه را از لینکی که پیامک شده بپردازید یا با آتلیه تماس بگیرید.' },
        awaitingReview: { text: 'در انتظار تأیید آتلیه', tone: 'info', hint: 'درخواست شما ثبت شده و آتلیه آن را بررسی می‌کند.' },
        past: { text: 'برگزار شده', tone: 'neutral' },
        canceled: { text: 'لغو شده', tone: 'danger' }
    };
    var PROJECT_TONES = { active: 'info', done: 'success', stopped: 'danger' };
    var PAYMENT_KINDS = { payment: 'پرداخت', deposit: 'بیعانه', refund: 'بازپرداخت به شما' };
    var LIST_LIMIT = 5;

    var api = String(window.customerApiBaseUrl || '').replace(/\/$/, '');
    var demoQuery = new URLSearchParams(window.location.search).get('demo');
    var state = { token: null, currency: 'تومان', galleries: [], selectedProjectId: null, decisions: Object.create(null), toastTimer: null, request: 0, demo: demoQuery === '1' };
    var byId = function (id) { return document.getElementById(id); };

    // ---- helpers ----

    function getSession() {
        var stored = window.getLocalStorage('login-customer');
        if (!stored) return null;
        try { var session = JSON.parse(stored); return session && session.token ? session : null; }
        catch (_) { window.removeLocalStorage('login-customer'); return null; }
    }
    function goToLogin() {
        window.removeLocalStorage('login-customer');
        window.location.replace(LOGIN_PAGE);
    }
    function apiRequest(path, options) {
        options = options || {};
        var headers = { Accept: 'application/json', Authorization: 'Bearer ' + state.token };
        if (options.method === 'POST') headers['Content-Type'] = 'application/json; charset=utf-8';
        return window.fetch(api + path, { method: options.method || 'GET', headers: headers, body: options.method === 'POST' ? JSON.stringify(options.body || {}) : undefined, credentials: 'omit' })
            .catch(function () {
                window.dispatchEvent(new CustomEvent('studio:maintenance-suspect')); // network-level failure: let studio-maintenance-v1.js check the API
                throw new Error('ارتباط با سامانه برقرار نشد. اتصال اینترنت را بررسی کنید.');
            })
            .then(function (response) {
                return response.text().then(function (text) {
                    var body = null;
                    try { body = text ? JSON.parse(text) : null; } catch (_) { body = null; }
                    if (response.status === 401) {
                        goToLogin();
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
        state.toastTimer = window.setTimeout(function () { toast.hidden = true; }, 5000);
    }
    function showView(view, message) { // loading | error | body
        byId('dashboardLoading').hidden = view !== 'loading';
        byId('dashboardError').hidden = view !== 'error';
        byId('dashboardBody').hidden = view !== 'body';
        if (view === 'error') byId('errorMessage').textContent = message || 'دریافت اطلاعات با مشکل مواجه شد.';
    }
    function make(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }
    function array(value) { return Array.isArray(value) ? value : []; }
    function join(separator, parts) { return parts.filter(Boolean).join(separator); }
    function digits(value) { return String(value == null ? '' : value).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
    function formatNumber(value) { return Number(value || 0).toLocaleString('fa-IR'); }
    function money(value) { return formatNumber(value) + ' ' + state.currency; }
    /** 1405/10/12 → «شنبه ۱۲ دی ۱۴۰۵»; anything else is shown as it came. */
    function longDate(value, withWeekday) {
        var match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(value || '');
        if (!match || !MONTHS[match[2] - 1]) return digits(value);
        var text = digits(Number(match[3])) + ' ' + MONTHS[match[2] - 1] + ' ' + digits(match[1]);
        if (!withWeekday || !window.jalaali) return text;
        var g = window.jalaali.toGregorian(Number(match[1]), Number(match[2]), Number(match[3]));
        return WEEKDAYS[new Date(Date.UTC(g.gy, g.gm - 1, g.gd)).getUTCDay()] + ' ' + text;
    }
    function timeRange(item) {
        if (!item.time) return '';
        return 'ساعت ' + digits(item.time) + (item.endTime && item.endTime !== item.time ? ' تا ' + digits(item.endTime) : '');
    }
    function chip(text, tone) { return make('span', 'cp-chip is-' + (tone || 'neutral'), text); }
    function empty(text) { return make('p', 'cp-empty', text); }

    /** Renders the first rows and a button for the rest. */
    function renderList(host, items, renderRow, emptyText) {
        host.replaceChildren();
        if (!items.length) { host.appendChild(empty(emptyText)); return; }
        items.slice(0, LIST_LIMIT).forEach(function (item) { host.appendChild(renderRow(item)); });
        if (items.length <= LIST_LIMIT) return;
        var more = make('button', 'cp-more', 'نمایش همه (' + formatNumber(items.length) + ')'); more.type = 'button';
        more.addEventListener('click', function () {
            more.remove();
            var firstNew = null;
            items.slice(LIST_LIMIT).forEach(function (item) { var row = renderRow(item); firstNew = firstNew || row; host.appendChild(row); });
            firstNew.tabIndex = -1; firstNew.focus(); // keyboard users continue where the list grew
        });
        host.appendChild(more);
    }

    // ---- account ----

    function renderAccount(panel) {
        var debt = Number(panel.debt) || 0, credit = Number(panel.credit) || 0;
        byId('accountCard').dataset.state = debt > 0 ? 'debt' : credit > 0 ? 'credit' : 'settled';
        byId('accountLabel').textContent = debt > 0 ? 'مانده قابل پرداخت' : credit > 0 ? 'اعتبار شما نزد آتلیه' : 'مانده حساب';
        byId('accountAmount').textContent = debt > 0 ? money(debt) : credit > 0 ? money(credit) : 'حساب شما تسویه است';
        byId('accountHint').textContent = debt > 0 && !panel.canPayOnline ? 'برای پرداخت با آتلیه هماهنگ کنید.' : '';
        byId('payButton').hidden = !(debt > 0 && panel.canPayOnline);
    }
    function setPaying(busy) {
        var button = byId('payButton');
        button.disabled = busy;
        button.setAttribute('aria-busy', String(busy));
        button.textContent = busy ? 'در حال انتقال به درگاه…' : 'پرداخت آنلاین';
    }
    function pay() {
        if (state.demo) { showToast('حالت پیش‌نمایش: پرداختی انجام نمی‌شود.'); return; }
        setPaying(true);
        apiRequest('/PaymentGateway/CreateCustomerPayment', { method: 'POST' })
            .then(function (url) {
                // Only a known gateway host (or this site) may receive the customer; the button stays busy while the page leaves.
                if (!window.safeRedirect(url)) throw new Error('آدرس درگاه پرداخت معتبر نیست. با آتلیه تماس بگیرید.');
            })
            .catch(function (error) { setPaying(false); showToast(error.message, 'error'); });
    }

    // ---- appointments ----

    function appointmentRow(item) {
        var info = APPOINTMENT_STATES[item.state] || APPOINTMENT_STATES.past;
        var row = make('article', 'cp-row');
        var main = make('div', 'cp-row-main');
        main.appendChild(make('b', '', item.topic || 'نوبت'));
        main.appendChild(make('span', 'cp-row-strong', join('، ', [longDate(item.date, true), timeRange(item)])));
        var place = join('، ', [item.branch, item.hall]);
        if (place) main.appendChild(make('span', '', place));
        var isUpcoming = item.state !== 'past' && item.state !== 'canceled';
        var address = isUpcoming ? join('، ', [item.city, item.address]) : '';
        if (address) main.appendChild(make('span', '', 'نشانی: ' + address));
        if (info.hint) main.appendChild(make('span', 'cp-row-hint', info.hint));
        row.append(main, chip(info.text, info.tone));
        return row;
    }
    function renderAppointments(items) {
        var upcoming = items.filter(function (x) { return x.state !== 'past' && x.state !== 'canceled'; });
        var history = items.filter(function (x) { return x.state === 'past' || x.state === 'canceled'; });
        renderList(byId('appointmentList'), upcoming, appointmentRow, 'نوبت پیش رویی ندارید.');
        byId('appointmentHistory').hidden = !history.length;
        byId('appointmentHistoryTitle').textContent = 'نوبت‌های قبلی (' + formatNumber(history.length) + ')';
        if (history.length) renderList(byId('appointmentHistoryList'), history, appointmentRow, '');
        var next = upcoming[0];
        byId('nextAppointment').textContent = next
            ? 'نوبت بعدی شما: ' + join('، ', [longDate(next.date, true), timeRange(next), next.branch])
            : 'نوبت‌ها، پروژه‌ها و حساب مالی شما در یک صفحه';
    }

    // ---- projects ----

    function fact(label, value) {
        var line = make('div', 'cp-fact');
        line.append(make('span', '', label), make('b', '', value));
        return line;
    }
    function projectCard(project) {
        var card = make('article', 'cp-project-card');
        var head = make('div', 'cp-project-head');
        var title = make('div', 'cp-project-title');
        title.appendChild(make('b', '', project.title || 'پروژه'));
        if (project.code) { var code = make('small', '', 'کد '); code.appendChild(make('bdi', '', project.code)); title.appendChild(code); }
        head.append(title, chip(project.status || 'در جریان', PROJECT_TONES[project.state]));
        card.appendChild(head);
        array(project.times).forEach(function (time, index, all) {
            card.appendChild(fact(all.length > 1 ? 'تایم ' + formatNumber(index + 1) : 'تاریخ عکاسی',
                join('، ', [longDate(time.date), timeRange(time), time.branch, time.hall])));
        });
        if (project.deliveryDate) card.appendChild(fact('تحویل (برنامه‌ریزی آتلیه)', longDate(project.deliveryDate)));
        var balance = Number(project.balance) || 0;
        if (balance) card.appendChild(fact(balance > 0 ? 'مانده این پروژه' : 'پیش‌پرداخت این پروژه', money(Math.abs(balance))));
        if (project.photoCount > 0) {
            var photos = make('button', 'cp-secondary-button', 'دیدن عکس‌ها (' + formatNumber(project.photoCount) + ')');
            photos.type = 'button'; photos.dataset.projectId = String(project.id);
            card.appendChild(photos);
        }
        return card;
    }
    function renderProjects(projects) {
        var host = byId('projectList'); host.replaceChildren();
        if (!projects.length) { host.appendChild(empty('هنوز پروژه‌ای برای شما ثبت نشده است.')); return; }
        projects.forEach(function (project) { host.appendChild(projectCard(project)); });
    }

    // ---- finance ----

    function invoiceRow(invoice) {
        var row = make('article', 'cp-row');
        var main = make('div', 'cp-row-main');
        main.appendChild(make('b', '', 'فاکتور ' + digits(invoice.number)));
        main.appendChild(make('span', '', join('، ', [longDate(invoice.date), invoice.project])));
        main.appendChild(make('span', 'cp-row-strong', money(invoice.payable)));
        if (!state.demo) {
            var link = make('a', 'cp-link', 'مشاهده فاکتور');
            link.href = '/r?invoice=' + encodeURIComponent(invoice.guid); link.target = '_blank'; link.rel = 'noopener';
            main.appendChild(link);
        }
        var balance = Number(invoice.balance) || 0;
        row.append(main, balance > 0 ? chip('مانده ' + money(balance), 'warning') : chip('تسویه شده', 'success'));
        return row;
    }
    function paymentRow(payment) {
        var row = make('article', 'cp-row');
        var main = make('div', 'cp-row-main');
        main.appendChild(make('b', '', join('، ', [PAYMENT_KINDS[payment.kind] || PAYMENT_KINDS.payment, payment.project])));
        main.appendChild(make('span', '', join('، ', [longDate(payment.date), payment.method])));
        row.append(main, make('span', 'cp-amount' + (payment.kind === 'refund' ? ' is-refund' : ''), money(payment.amount)));
        return row;
    }

    // ---- photos ----

    function safeUrl(value) {
        try { var url = new URL(value, window.location.origin); return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : ''; }
        catch (_) { return ''; }
    }
    function selectedGallery() {
        return state.galleries.find(function (project) { return project.id === state.selectedProjectId; });
    }
    function updateDecisionCount() {
        var count = Object.keys(state.decisions).length;
        byId('selectedCount').textContent = formatNumber(count) + ' عکس برای بازبینی';
        byId('feedbackBar').hidden = count === 0;
    }
    function setDecision(photoId, decision) {
        if (decision) state.decisions[photoId] = decision; else delete state.decisions[photoId];
        renderPhotos();
    }
    function decisionButton(photo, value, text) {
        var current = state.decisions[photo.id] === value;
        var button = make('button', 'cp-photo-action ' + value, text); button.type = 'button';
        button.setAttribute('aria-pressed', String(current));
        button.addEventListener('click', function () { setDecision(photo.id, current ? null : value); });
        return button;
    }
    function photoCard(photo) {
        var card = make('article', 'cp-photo-card');
        var media = make('div', 'cp-photo-image');
        var code = photo.codes || photo.title || 'بدون کد';
        var url = state.demo && /^data:image\/svg\+xml;charset=utf-8,/.test(photo.url || '') ? photo.url : safeUrl(photo.url);
        if (url) {
            var image = document.createElement('img'); image.src = url; image.alt = 'عکس با کد ' + code; image.loading = 'lazy';
            image.addEventListener('error', function () { image.remove(); media.classList.add('cp-image-unavailable'); });
            media.appendChild(image);
        } else media.classList.add('cp-image-unavailable');
        media.appendChild(make('span', 'cp-photo-code', code));
        var current = state.decisions[photo.id];
        var status = current ? (current === 'approve' ? 'برای ثبت تأیید انتخاب شده' : 'برای درخواست اصلاح انتخاب شده')
            : photo.hasFeedback ? (photo.isApproved ? 'نظر قبلی شما: مورد تأیید' : 'نظر قبلی شما: نیازمند اصلاح')
            : 'نظرتان را درباره این عکس انتخاب کنید.';
        var body = make('div', 'cp-photo-body');
        body.appendChild(make('div', 'cp-photo-title', status));
        var actions = make('div', 'cp-photo-actions');
        actions.append(decisionButton(photo, 'approve', 'مورد تأیید است'), decisionButton(photo, 'revise', 'درخواست اصلاح'));
        body.appendChild(actions);
        card.append(media, body);
        return card;
    }
    function renderPhotos() {
        var project = selectedGallery();
        byId('gallerySection').hidden = byId('galleryTab').hidden = !project;
        if (!project) return;
        var photos = project.pictures;
        byId('gallerySubtitle').textContent = project.title || '';
        byId('galleryCount').textContent = formatNumber(photos.length) + ' عکس';
        var feedback = photos.filter(function (p) { return p.hasFeedback; }).length;
        byId('feedbackCount').textContent = feedback ? formatNumber(feedback) + ' بازخورد ثبت‌شده' : '';
        byId('photoGrid').replaceChildren.apply(byId('photoGrid'), photos.map(photoCard));
        updateDecisionCount();
    }
    function applyGalleries(projects) {
        state.decisions = Object.create(null);
        state.galleries = array(projects).map(function (project) {
            return { id: Number(project.id), title: project.title || '', pictures: array(project.pictures) };
        }).filter(function (project) { return project.pictures.length; });
        if (!selectedGallery()) state.selectedProjectId = state.galleries.length ? state.galleries[0].id : null;
        renderPhotos();
    }
    function openGallery(projectId) {
        if (projectId !== state.selectedProjectId) { state.selectedProjectId = projectId; state.decisions = Object.create(null); }
        renderPhotos();
        byId('gallerySection').scrollIntoView({ block: 'start' });
    }
    function submitFeedback() {
        var project = selectedGallery();
        if (!project) return;
        var approved = [], rejected = [];
        Object.keys(state.decisions).forEach(function (id) {
            if (state.decisions[id] === 'approve') approved.push(Number(id));
            else rejected.push({ id: Number(id), reason: 'لطفاً برای این عکس اصلاح انجام شود.' });
        });
        if (!approved.length && !rejected.length) return;
        if (state.demo) { state.decisions = Object.create(null); renderPhotos(); showToast('حالت پیش‌نمایش: بازخورد نمونه ثبت یا به سرور ارسال نمی‌شود.'); return; }
        var button = byId('submitFeedback'); button.disabled = true; button.textContent = 'در حال ثبت…';
        apiRequest('/Project/SaveCustomerReactions', { method: 'POST', body: { projectId: project.id, approved: approved, rejected: rejected, overallNote: '' } })
            .then(function () { showToast('بازخورد شما برای آتلیه ثبت شد.'); return loadGalleries(state.request); })
            .catch(function (error) { showToast(error.message, 'error'); })
            .finally(function () { button.disabled = false; button.textContent = 'ثبت بازخورد'; });
    }
    function loadGalleries(requestId) {
        return apiRequest('/Project/GetCustomerProjects').then(function (data) {
            if (requestId === state.request) applyGalleries(data && data.projects);
        });
    }

    // ---- page ----

    function render(panel) {
        panel = panel || {};
        state.currency = panel.currency || 'تومان';
        if (panel.customerName) byId('customerName').textContent = panel.customerName;
        renderAccount(panel);
        renderAppointments(array(panel.appointments));
        renderProjects(array(panel.projects));
        renderList(byId('invoiceList'), array(panel.invoices), invoiceRow, 'فاکتوری برای شما ثبت نشده است.');
        renderList(byId('paymentList'), array(panel.payments), paymentRow, 'پرداختی برای شما ثبت نشده است.');
        showView('body');
    }
    function load() {
        var session = getSession();
        // On localhost only, an unauthenticated visit is a design preview by default. Production always requires login.
        var isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (state.demo || (!session && isLocal && demoQuery !== '0')) {
            state.demo = true;
            byId('demoBanner').hidden = false;
            var demo = demoPanel();
            render(demo);
            applyGalleries(demo.galleries);
            return;
        }
        if (!session) { goToLogin(); return; }
        state.token = session.token;
        if (session.customerName) byId('customerName').textContent = session.customerName;
        var requestId = ++state.request;
        showView('loading');
        apiRequest('/CustomerPanel/Overview').then(function (panel) {
            if (requestId !== state.request) return;
            render(panel);
            var hasPhotos = array(panel && panel.projects).some(function (project) { return project.photoCount > 0; });
            if (hasPhotos) loadGalleries(requestId).catch(function (error) { showToast(error.message, 'error'); });
            else applyGalleries([]);
        }).catch(function (error) { if (requestId === state.request) showView('error', error.message); });
    }
    function logout() {
        if (state.demo) { goToLogin(); return; }
        byId('logoutButton').disabled = true;
        // The server ends the session, so a copied token stops working too. The browser signs out whatever the answer is.
        apiRequest('/CustomerPanel/Logout', { method: 'POST' }).catch(function () { }).finally(goToLogin);
    }

    function demoPanel() {
        var palettes = [['#b5d6df', '#f3d7bd', '#688f89', '#426c70'], ['#c8d9d1', '#e8d0a8', '#7f9b83', '#526f73'], ['#c6d7e9', '#efdcb8', '#738ba0', '#566c80'], ['#b4c9c9', '#f0d5ba', '#738b7c', '#485f62']];
        function photo(id, code, index, feedback) {
            var c = palettes[index % palettes.length];
            var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 675"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs><rect width="900" height="675" fill="url(#s)"/><circle cx="690" cy="175" r="72" fill="#f4dfb5" opacity=".92"/><path d="M0 430Q190 285 370 423T760 386T1000 420V675H0Z" fill="' + c[2] + '"/><path d="M0 520Q220 410 430 525T900 490V675H0Z" fill="' + c[3] + '"/></svg>';
            return { id: id, codes: code, url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), hasFeedback: !!feedback, isApproved: feedback === 'approved' };
        }
        return {
            customerName: 'نگار احمدی', currency: 'تومان', debt: 3250000, credit: 0, canPayOnline: true,
            appointments: [
                { id: 1, topic: 'عکاسی تولد', date: '1405/10/17', time: '16:30', endTime: '18:00', branch: 'شعبه مرکزی', hall: 'سالن آبی', city: 'تهران', address: 'خیابان نمونه، پلاک ۱۲', state: 'confirmed' },
                { id: 2, topic: 'عکاسی خانوادگی', date: '1405/11/03', time: '11:00', endTime: '12:00', branch: 'شعبه مرکزی', hall: 'سالن چوبی', city: 'تهران', address: 'خیابان نمونه، پلاک ۱۲', state: 'awaitingDeposit' },
                { id: 3, topic: 'عکاسی نوزاد', date: '1405/06/20', time: '10:00', endTime: '11:30', branch: 'شعبه مرکزی', hall: 'سالن آبی', state: 'past' },
                { id: 4, topic: 'عکاسی بارداری', date: '1405/03/08', time: '17:00', endTime: '18:00', branch: 'شعبه مرکزی', hall: 'سالن چوبی', state: 'canceled' }
            ],
            projects: [
                { id: 91001, code: '1405-118', title: 'نوزاد', status: 'در حال طراحی آلبوم', state: 'active', deliveryDate: '1405/11/20', balance: 3250000, photoCount: 4, times: [{ date: '1405/06/20', time: '10:00', branch: 'شعبه مرکزی', hall: 'سالن آبی' }, { date: '1405/07/04', time: '12:00', branch: 'شعبه مرکزی', hall: 'سالن چوبی' }] },
                { id: 91002, code: '1404-093', title: 'خانوادگی', status: 'تحویل شده', state: 'done', deliveryDate: '1404/11/05', balance: 0, photoCount: 0, times: [{ date: '1404/09/12', time: '18:00', branch: 'شعبه مرکزی', hall: 'سالن چوبی' }] }
            ],
            invoices: [
                { guid: '', number: '1208', date: '1405/06/22', project: 'نوزاد', payable: 8250000, paid: 5000000, balance: 3250000 },
                { guid: '', number: '1077', date: '1404/09/15', project: 'خانوادگی', payable: 4600000, paid: 4600000, balance: 0 }
            ],
            payments: [
                { date: '1405/06/22', kind: 'payment', method: 'کارت‌خوان', project: 'نوزاد', amount: 4000000 },
                { date: '1405/06/10', kind: 'deposit', method: 'درگاه پرداخت', project: 'نوزاد', amount: 1000000 },
                { date: '1404/09/15', kind: 'payment', method: 'کارت به کارت', project: 'خانوادگی', amount: 4600000 }
            ],
            galleries: [{ id: 91001, title: 'نوزاد', pictures: [photo(92001, '0012', 0, 'approved'), photo(92002, '0013', 1), photo(92003, '0017', 2), photo(92004, '0021', 3, 'revise')] }]
        };
    }

    byId('projectList').addEventListener('click', function (event) {
        var button = event.target.closest('[data-project-id]');
        if (button) openGallery(Number(button.dataset.projectId));
    });
    byId('retryButton').addEventListener('click', load);
    byId('payButton').addEventListener('click', pay);
    byId('submitFeedback').addEventListener('click', submitFeedback);
    byId('logoutButton').addEventListener('click', logout);
    // Back from the gateway may restore this page as it was left: the balance may have changed and the button is still busy.
    window.addEventListener('pageshow', function (event) { if (event.persisted) { setPaying(false); load(); } });
    load();
})();
