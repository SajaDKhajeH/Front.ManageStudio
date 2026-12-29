/* گزارش‌های خطا: platform-admin page. Everything in a report was typed by someone else: textContent only. */
(function () {
    'use strict';
    var root = document.getElementById('supportAdminApp');
    if (!root) return;
    var C = window.CRM;
    if (!C.requireAuth()) return;

    var STATUS = { 1: 'جدید', 2: 'در حال بررسی', 3: 'نیاز به اطلاعات', 4: 'رفع شد (در انتظار انتشار)', 5: 'منتشر شد', 6: 'بسته', 7: 'رد شد', 8: 'تکراری' };
    var SEVERITY = { 1: 'کار متوقف شده', 2: 'راه دیگری دارد', 3: 'ظاهری' };
    var PAGE_SIZE = 20;
    var state = { seq: 0, detailSeq: 0, pageIndex: 0, tenant: null, current: null, requestId: null, urls: [] };

    function byId(id) { return document.getElementById(id); }
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }
    function when(utc) {
        // The API sends UTC without a zone mark.
        var date = new Date(/Z|[+-]\d\d:\d\d$/.test(utc) ? utc : utc + 'Z');
        return date.toLocaleString('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'short', timeStyle: 'medium' });
    }
    function message(id, text, tone) {
        var box = byId(id);
        box.textContent = text || '';
        box.className = 'st-message ' + (tone || '');
    }
    function fail(error) {
        var box = byId('stError');
        box.textContent = error.message || 'خطا در ارتباط با سرور';
        box.hidden = false;
    }

    function fill(select, map, selected) {
        Object.keys(map).forEach(function (key) { select.append(new Option(map[key], key, false, String(selected) === key)); });
    }
    fill(byId('stFilterStatus'), STATUS);
    fill(byId('stFilterSeverity'), SEVERITY);
    fill(byId('stStatus'), STATUS);

    function load() {
        var seq = ++state.seq;
        var query = new URLSearchParams({ kind: 1, pageIndex: state.pageIndex, pageSize: PAGE_SIZE }); // questions of users are on FaqAdmin.aspx
        if (byId('stFilterStatus').value) query.set('status', byId('stFilterStatus').value);
        if (byId('stFilterSeverity').value) query.set('severity', byId('stFilterSeverity').value);
        if (state.tenant) query.set('tenantId', state.tenant.id);
        byId('stListState').textContent = 'در حال دریافت…';
        byId('stError').hidden = true;

        C.api('GET', '/SupportTicket/Manage?' + query).then(function (res) {
            if (seq !== state.seq) return;
            var data = res.data;
            var rows = byId('stRows');
            rows.replaceChildren();
            data.items.forEach(function (item) { rows.appendChild(row(item)); });
            byId('stListState').textContent = data.items.length ? '' : 'گزارشی وجود ندارد.';
            var badge = byId('stNewCount');
            badge.hidden = !data.newCount;
            badge.textContent = data.newCount.toLocaleString('fa-IR') + ' جدید';
            var pages = Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE));
            byId('stPageInfo').textContent = 'صفحه ' + (state.pageIndex + 1).toLocaleString('fa-IR') + ' از ' + pages.toLocaleString('fa-IR');
            byId('stPrev').disabled = state.pageIndex === 0;
            byId('stNext').disabled = state.pageIndex + 1 >= pages;
        }).catch(function (error) {
            if (seq !== state.seq) return;
            byId('stListState').textContent = '';
            fail(error);
        });
    }

    function row(item) {
        var tr = element('tr');
        var code = element('button', 'st-link', 'ER-' + item.id);
        code.type = 'button';
        code.addEventListener('click', function () { openDetail(item.id); });
        var tenant = element('button', 'st-link', item.tenantName || String(item.tenantId));
        tenant.type = 'button';
        tenant.title = 'فقط گزارش‌های این آتلیه';
        tenant.addEventListener('click', function () { setTenant({ id: item.tenantId, name: item.tenantName }); });

        var status = element('span', null, STATUS[item.status]);
        if (item.awaitingSupport) status.append(' ', element('span', 'st-badge', 'منتظر پاسخ'));

        [code, tenant, item.reporterName, item.description, SEVERITY[item.severity], status, when(item.createdUtc)].forEach(function (value) {
            var td = element('td');
            if (value instanceof Node) td.appendChild(value); else td.textContent = value || '-';
            tr.appendChild(td);
        });
        return tr;
    }

    function setTenant(tenant) {
        state.tenant = tenant;
        state.pageIndex = 0;
        var chip = byId('stTenantChip');
        chip.hidden = !tenant;
        chip.textContent = tenant ? 'آتلیه: ' + tenant.name + ' ✕' : '';
        load();
    }

    function addField(label, value, ltr) {
        if (value == null || value === '') return;
        byId('stFields').append(element('dt', null, label), element('dd', ltr ? 'st-ltr' : '', value));
    }

    function contextLines(json) {
        var data;
        try { data = JSON.parse(json) || {}; } catch (e) { return {}; }
        return {
            api: (data.apiErrors || []).map(function (x) {
                return [x.at, x.method, x.route, x.status, x.traceId, x.message].filter(function (v) { return v != null && v !== ''; }).join('  ');
            }).join('\n'),
            js: (data.jsErrors || []).map(function (x) {
                return [x.at, x.source, x.line, x.message].filter(function (v) { return v != null && v !== ''; }).join('  ');
            }).join('\n')
        };
    }

    function clearImages() {
        state.urls.forEach(function (url) { URL.revokeObjectURL(url); });
        state.urls = [];
        byId('stImages').replaceChildren();
    }

    /* An <img src> would not carry the token, so each picture is fetched and shown from an object URL. */
    function loadImage(id, seq) {
        fetch(String(window.TENANTCRM_API_BASE || '') + '/SupportTicket/ManageAttachment?id=' + encodeURIComponent(id),
            { headers: { Authorization: 'Bearer ' + C.getToken() } })
            .then(function (response) { if (!response.ok) throw Error('دریافت تصویر ناموفق بود'); return response.blob(); })
            .then(function (blob) {
                if (seq !== state.detailSeq) return;
                var url = URL.createObjectURL(blob);
                state.urls.push(url);
                var link = element('a');
                link.href = url;
                link.download = 'attachment-' + id;
                var image = element('img');
                image.src = url;
                image.alt = 'تصویر پیوست';
                link.appendChild(image);
                byId('stImages').appendChild(link);
            })
            .catch(function (error) { if (seq === state.detailSeq) message('stDetailMessage', error.message, 'bad'); });
    }

    function renderThread(messages) {
        var list = byId('stThread');
        list.replaceChildren();
        messages.forEach(function (m) {
            var li = element('li', m.isInternal ? 'internal' : (m.sender === 2 ? 'support' : ''));
            var who = (m.senderName || '-') + (m.isInternal ? ' — یادداشت داخلی' : '');
            li.append(element('div', 'st-muted', who + ' · ' + when(m.createdUtc)), element('div', 'st-text', m.text));
            list.appendChild(li);
        });
    }

    function resetReply() {
        state.requestId = null;
        byId('stReply').value = '';
        byId('stInternal').checked = false;
    }

    function newId() {
        if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
        return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
    }

    function openDetail(id) {
        var seq = ++state.detailSeq;
        byId('stError').hidden = true;
        C.api('GET', '/SupportTicket/ManageGet?id=' + encodeURIComponent(id)).then(function (res) {
            if (seq !== state.detailSeq) return;
            var t = res.data;
            if (state.current !== t.id) resetReply();
            state.current = t.id;
            renderThread(t.messages);
            byId('stDetailTitle').textContent = 'گزارش ER-' + t.id;
            byId('stFields').replaceChildren();
            clearImages();
            message('stDetailMessage', '');
            addField('آتلیه', (t.tenantName || t.tenantId) + (t.tenantDomain ? ' — ' + t.tenantDomain : ''));
            addField('گزارش‌دهنده', (t.reporterName || '-') + ' (' + (t.reporterRole || '-') + '، شناسه ' + t.userId + ')');
            addField('زمان', when(t.createdUtc));
            addField('زمان UTC', t.createdUtc, true);
            addField('شدت', SEVERITY[t.severity]);
            addField('شرح', t.description);
            addField('انتظار', t.expected);
            addField('صفحه', t.pageUrl, true);
            addField('نسخه', t.appVersion, true);
            addField('مرورگر', t.userAgent, true);
            addField('اندازه‌ی صفحه', t.viewport, true);
            var context = contextLines(t.contextJson);
            addField('خطاهای API', context.api, true);
            addField('خطاهای JavaScript', context.js, true);
            addField('آخرین تغییر', t.statusChangedUtc ? when(t.statusChangedUtc) + ' توسط ' + (t.statusChangedBy || '-') : '');
            addField('خطای اطلاع‌رسانی', t.notificationError);
            byId('stStatus').value = String(t.status);
            byId('stNote').value = t.statusNote || '';
            t.attachments.forEach(function (a) { loadImage(a.id, seq); });
            if (!byId('stDetail').open) byId('stDetail').showModal();
        }).catch(fail);
    }

    byId('stSaveStatus').addEventListener('click', function () {
        var button = this;
        button.disabled = true;
        C.api('POST', '/SupportTicket/SetStatus', { id: state.current, status: Number(byId('stStatus').value), note: byId('stNote').value })
            .then(function (res) { message('stDetailMessage', res.message, 'ok'); load(); })
            .catch(function (error) { message('stDetailMessage', error.message, 'bad'); })
            .finally(function () { button.disabled = false; });
    });
    byId('stSendReply').addEventListener('click', function () {
        var button = this;
        var id = state.current;
        var text = byId('stReply').value.trim();
        if (!text) { message('stDetailMessage', 'متن پیام را بنویسید.', 'bad'); return; }
        if (!state.requestId) state.requestId = newId();
        button.disabled = true;
        C.api('POST', '/SupportTicket/ManageReply', { id: id, text: text, isInternal: byId('stInternal').checked, clientRequestId: state.requestId })
            .then(function (res) {
                load();
                if (id !== state.current) return;
                resetReply();
                return C.api('GET', '/SupportTicket/ManageGet?id=' + encodeURIComponent(id)).then(function (detail) {
                    if (id !== state.current) return;
                    renderThread(detail.data.messages);
                    message('stDetailMessage', res.message, 'ok');
                });
            })
            .catch(function (error) { message('stDetailMessage', error.message, 'bad'); })
            .finally(function () { button.disabled = false; });
    });
    // A changed text or kind is a new message, not a retry of the last one.
    byId('stReply').addEventListener('input', function () { state.requestId = null; });
    byId('stInternal').addEventListener('change', function () { state.requestId = null; });
    byId('stClose').addEventListener('click', function () { byId('stDetail').close(); });
    byId('stDetail').addEventListener('close', function () { state.detailSeq++; clearImages(); });

    function chatId(channel) { return byId(channel === 1 ? 'stTelegramChat' : 'stEitaaChat').value.trim(); }

    function loadNotify() {
        C.api('GET', '/SupportTicket/NotificationSetting').then(function (res) {
            var s = res.data;
            byId('stChannel').value = String(s.channel);
            byId('stTelegramChat').value = s.telegramChatId || '';
            byId('stEitaaChat').value = s.eitaaChatId || '';
            byId('stNotifyState').textContent =
                'توکن تلگرام: ' + (s.telegramConfigured ? 'ثبت شده' : 'ثبت نشده') +
                ' · توکن ایتا: ' + (s.eitaaConfigured ? 'ثبت شده' : 'ثبت نشده') +
                (s.reportingEnabled ? '' : ' · ثبت گزارش در تنظیمات سرور خاموش است (SupportTickets:Enabled)');
        }).catch(fail);
    }

    byId('stSaveNotify').addEventListener('click', function () {
        var button = this;
        button.disabled = true;
        C.api('PUT', '/SupportTicket/SaveNotificationSetting', {
            channel: Number(byId('stChannel').value), telegramChatId: chatId(1), eitaaChatId: chatId(2)
        }).then(function (res) { message('stNotifyMessage', res.message, 'ok'); })
            .catch(function (error) { message('stNotifyMessage', error.message, 'bad'); })
            .finally(function () { button.disabled = false; });
    });

    root.querySelectorAll('[data-test]').forEach(function (button) {
        button.addEventListener('click', function () {
            var channel = Number(button.getAttribute('data-test'));
            button.disabled = true;
            message('stNotifyMessage', 'در حال ارسال…');
            C.api('POST', '/SupportTicket/TestNotification', { channel: channel, chatId: chatId(channel) })
                .then(function (res) { message('stNotifyMessage', res.message, 'ok'); })
                .catch(function (error) { message('stNotifyMessage', error.message, 'bad'); })
                .finally(function () { button.disabled = false; });
        });
    });

    function refilter() { state.pageIndex = 0; load(); }
    byId('stFilterStatus').addEventListener('change', refilter);
    byId('stFilterSeverity').addEventListener('change', refilter);
    byId('stRefresh').addEventListener('click', load);
    byId('stTenantChip').addEventListener('click', function () { setTenant(null); });
    byId('stPrev').addEventListener('click', function () { if (state.pageIndex > 0) { state.pageIndex--; load(); } });
    byId('stNext').addEventListener('click', function () { state.pageIndex++; load(); });

    loadNotify();
    load();
})();
