/* Which staff roles one studio has, and which of them are columns of its project team: two short lists of switches
   (ManageTenants.aspx). Roles themselves are made in Roles.aspx. */
(function () {
    'use strict';
    var C = window.CRM, $ = C.$, overlay = $('roleModal');
    if (!overlay) return;
    var tenant = null, seq = 0, saving = false, roles = [];

    function element(tag, className, text) { var el = document.createElement(tag); if (className) el.className = className; if (text != null) el.textContent = text; return el; }
    function status(message, type) { var el = $('roleStatus'); el.textContent = message || ''; el.className = 'crm-alert' + (type ? ' crm-alert--' + type : ''); el.hidden = !message; }

    function line(role, on, change) {
        var label = element('label', 'crm-switch-row'), name = element('span', '', role.title), box = element('input');
        if (role.people) name.append(element('small', '', C.number(role.people) + ' نفر'));
        box.type = 'checkbox'; box.setAttribute('role', 'switch'); box.checked = on;
        box.addEventListener('change', function () { change(role, box); });
        label.append(name, box);
        return label;
    }
    function renderTeam() {
        var list = element('div', 'crm-switch-list');
        // Only what the studio has; the API refuses the others.
        list.append.apply(list, roles.filter(function (x) { return x.enabled; }).map(function (x) { return line(x, x.inTeam, toggleTeam); }));
        $('teamRows').replaceChildren(list);
        $('teamSection').hidden = false;
    }
    function render() {
        var some = roles.filter(function (x) { return !x.forAll; }), all = roles.filter(function (x) { return x.forAll; });
        var list = element('div', 'crm-switch-list');
        list.append.apply(list, some.map(function (x) { return line(x, x.enabled, toggle); }));
        $('roleRows').replaceChildren(some.length ? list : element('div', 'crm-empty', 'نقش انتخابی تعریف نشده است.'),
            element('p', 'crm-muted crm-switch-note', 'همهٔ مشتری‌ها دارند: ' + all.map(function (x) { return x.title; }).join('، ')));
        renderTeam();
    }
    // One save at a time; the switch goes back when it is refused.
    async function save(box, path, body, done, text) {
        var current = seq;
        saving = true; box.disabled = true; status('در حال ذخیره…');
        try {
            await C.api('POST', path, body);
            done();
            if (current === seq) status(text, 'success');
        } catch (err) {
            box.checked = !box.checked;
            if (current === seq) status(err.message, 'error');
        } finally { saving = false; box.disabled = false; }
    }
    function toggle(role, box) {
        if (saving) { box.checked = role.enabled; return; }
        var enabled = box.checked;
        if (!enabled && role.people && !window.confirm('«' + role.title + '» برای این مشتری خاموش شود؟ ' + C.number(role.people) + ' نفر این نقش را دارند و سابقهٔ آن‌ها می‌ماند.')) { box.checked = true; return; }
        save(box, '/PlatformRole/SetForTenant', { tenantId: tenant.id, roleId: role.id, enabled: enabled },
            function () { role.enabled = enabled; renderTeam(); }, 'نقش «' + role.title + '» ' + (enabled ? 'روشن' : 'خاموش') + ' شد.');
    }
    function toggleTeam(role, box) {
        if (saving) { box.checked = role.inTeam; return; }
        var shown = box.checked;
        save(box, '/PlatformRole/SetTeamForTenant', { tenantId: tenant.id, roleId: role.id, shown: shown },
            function () { role.inTeam = shown; }, '«' + role.title + '» در تیم اجرایی ' + (shown ? 'نمایش داده می‌شود.' : 'دیگر نمایش داده نمی‌شود.'));
    }
    async function open(customer) {
        if (!customer || saving) return;
        var current = ++seq;
        tenant = customer; status('');
        C.text('roleTenantName', customer.businessName || customer.fullName || '—');
        $('roleRows').replaceChildren(element('div', 'crm-empty', 'در حال دریافت نقش‌ها…'));
        $('teamSection').hidden = true;
        overlay.hidden = false; document.body.style.overflow = 'hidden';
        $('closeRoleModal').focus();
        try {
            var res = await C.api('GET', '/PlatformRole/OfTenant?tenantId=' + encodeURIComponent(customer.id));
            if (current !== seq) return;
            roles = Array.isArray(res && res.data) ? res.data : [];
            render();
        } catch (err) {
            if (current !== seq) return;
            $('roleRows').replaceChildren(element('div', 'crm-empty', 'دریافت نقش‌ها ناموفق بود.'));
            status(err.message, 'error');
        }
    }
    function close() { if (saving || overlay.hidden) return; seq++; overlay.hidden = true; document.body.style.overflow = ''; }

    $('closeRoleModal').addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.TenantRoles = { open: open };
})();
