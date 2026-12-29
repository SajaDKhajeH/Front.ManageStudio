/* Which staff roles one studio has: a short list of switches (ManageTenants.aspx). Roles themselves are made in Roles.aspx. */
(function () {
    'use strict';
    var C = window.CRM, $ = C.$, overlay = $('roleModal');
    if (!overlay) return;
    var tenant = null, seq = 0, saving = false;

    function element(tag, className, text) { var el = document.createElement(tag); if (className) el.className = className; if (text != null) el.textContent = text; return el; }
    function status(message, type) { var el = $('roleStatus'); el.textContent = message || ''; el.className = 'crm-alert' + (type ? ' crm-alert--' + type : ''); el.hidden = !message; }

    function line(role) {
        var label = element('label', 'crm-switch-row'), name = element('span', '', role.title), box = element('input');
        if (role.people) name.append(element('small', '', C.number(role.people) + ' نفر'));
        box.type = 'checkbox'; box.setAttribute('role', 'switch'); box.checked = role.enabled;
        box.addEventListener('change', function () { toggle(role, box); });
        label.append(name, box);
        return label;
    }
    function render(roles) {
        var some = roles.filter(function (x) { return !x.forAll; }), all = roles.filter(function (x) { return x.forAll; });
        var list = element('div', 'crm-switch-list');
        list.append.apply(list, some.map(line));
        $('roleRows').replaceChildren(some.length ? list : element('div', 'crm-empty', 'نقش انتخابی تعریف نشده است.'),
            element('p', 'crm-muted crm-switch-note', 'همهٔ مشتری‌ها دارند: ' + all.map(function (x) { return x.title; }).join('، ')));
    }
    async function toggle(role, box) {
        // One save at a time; the switch goes back when it is refused.
        if (saving) { box.checked = role.enabled; return; }
        var enabled = box.checked, current = seq;
        if (!enabled && role.people && !window.confirm('«' + role.title + '» برای این مشتری خاموش شود؟ ' + C.number(role.people) + ' نفر این نقش را دارند و سابقهٔ آن‌ها می‌ماند.')) { box.checked = true; return; }
        saving = true; box.disabled = true; status('در حال ذخیره…');
        try {
            await C.api('POST', '/PlatformRole/SetForTenant', { tenantId: tenant.id, roleId: role.id, enabled: enabled });
            role.enabled = enabled;
            if (current === seq) status('نقش «' + role.title + '» ' + (enabled ? 'روشن' : 'خاموش') + ' شد.', 'success');
        } catch (err) {
            box.checked = role.enabled;
            if (current === seq) status(err.message, 'error');
        } finally { saving = false; box.disabled = false; }
    }
    async function open(customer) {
        if (!customer || saving) return;
        var current = ++seq;
        tenant = customer; status('');
        C.text('roleTenantName', customer.businessName || customer.fullName || '—');
        $('roleRows').replaceChildren(element('div', 'crm-empty', 'در حال دریافت نقش‌ها…'));
        overlay.hidden = false; document.body.style.overflow = 'hidden';
        $('closeRoleModal').focus();
        try {
            var res = await C.api('GET', '/PlatformRole/OfTenant?tenantId=' + encodeURIComponent(customer.id));
            if (current === seq) render(Array.isArray(res && res.data) ? res.data : []);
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
