/* نقش‌ها: platform-admin page. Adds staff roles and decides which studios have each role. Names and titles are shown with textContent only. */
(function () {
    'use strict';
    var root = document.getElementById('rolesAdminApp');
    if (!root) return;
    var C = window.CRM;
    if (!C.requireAuth()) return;

    var state = { seq: 0, roles: [], tenants: [], role: null, dirty: false };

    function byId(id) { return document.getElementById(id); }
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }
    function fail(error) { var box = byId('raError'); box.textContent = error.message || 'خطا در ارتباط با سرور'; box.hidden = false; byId('raDone').textContent = ''; }
    function done(text) { byId('raError').hidden = true; byId('raDone').textContent = text || ''; }
    function message(text, tone) { byId('raMessage').textContent = text || ''; byId('raMessage').className = 'st-message ' + (tone || ''); }
    function call(control, method, path, body) {
        control.disabled = true;
        return C.api(method, path, body).finally(function () { control.disabled = false; });
    }
    function tenantTitle(id) { var t = state.tenants.find(function (x) { return x.id === id; }); return t ? t.title || 'مشتری ' + C.number(id) : ''; }

    // ---------- lists ----------

    function load() {
        var seq = ++state.seq;
        return C.api('GET', '/PlatformRole/List').then(function (res) {
            if (seq !== state.seq) return;
            state.roles = res.data.roles;
            state.tenants = res.data.tenants;
            render();
        });
    }
    function studiosText(role) {
        if (role.forAll) return 'همهٔ مشتری‌ها';
        if (!role.tenantIds.length) return 'هیچ مشتری';
        var names = role.tenantIds.slice(0, 3).map(tenantTitle).join('، ');
        return role.tenantIds.length > 3 ? names + ' و ' + C.number(role.tenantIds.length - 3) + ' مشتری دیگر' : names;
    }
    function row(role) {
        var tr = element('tr'), name = element('td'), open;
        if (role.isCustom || !role.forAll) {
            open = element('button', 'st-link', role.title);
            open.type = 'button';
            open.addEventListener('click', function () { openEditor(role); });
            name.appendChild(open);
        } else name.textContent = role.title;
        tr.append(name, element('td', role.isTeamColumn ? '' : 'ra-off', role.isTeamColumn ? 'دارد' : 'ندارد'),
            element('td', role.forAll || role.tenantIds.length ? '' : 'ra-off', studiosText(role)), element('td', '', role.people ? C.number(role.people) + ' نفر' : '-'));
        if (role.isCustom) tr.appendChild(element('td', role.active ? '' : 'ra-off', role.active ? 'فعال' : 'کنار گذاشته شده'));
        return tr;
    }
    function render() {
        var own = state.roles.filter(function (x) { return x.isCustom; });
        byId('raOwnRows').replaceChildren.apply(byId('raOwnRows'), own.map(row));
        byId('raOwnWrap').hidden = !own.length;
        byId('raOwnState').textContent = own.length ? '' : 'هنوز نقشی نساخته‌اید.';
        // The ones with a choice first.
        var built = state.roles.filter(function (x) { return !x.isCustom; }).sort(function (a, b) { return a.forAll - b.forAll; });
        byId('raBuiltRows').replaceChildren.apply(byId('raBuiltRows'), built.map(row));
    }

    // ---------- editor ----------

    function boxes() { return Array.prototype.slice.call(byId('raTenants').querySelectorAll('input')); }
    function chosen() { return boxes().filter(function (x) { return x.checked; }).map(function (x) { return Number(x.value); }); }
    function forAll() { return state.role && !state.role.isCustom ? false : byId('raScopeAll').checked; }
    function refresh() {
        byId('raTenantBox').hidden = forAll();
        byId('raCount').textContent = '(' + C.number(chosen().length) + ' از ' + C.number(state.tenants.length) + ')';
    }
    function filter() {
        var q = byId('raSearch').value.trim().replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase(), shown = 0;
        boxes().forEach(function (x) {
            var hit = !q || x.dataset.title.indexOf(q) >= 0;
            x.closest('label').hidden = !hit;
            if (hit) shown++;
        });
        byId('raTenantState').textContent = shown ? '' : 'مشتری پیدا نشد.';
    }
    function openEditor(role) {
        state.role = role;
        var custom = !role || role.isCustom, used = role ? role.usedByTenantIds : [], given = role ? role.tenantIds : [];
        byId('raEditorTitle').textContent = !role ? 'نقش جدید' : custom ? 'ویرایش نقش «' + role.title + '»' : 'مشتری‌های نقش «' + role.title + '»';
        byId('raCustomFields').hidden = !custom;
        byId('raTitle').value = role ? role.title : '';
        byId('raColumn').checked = role ? role.isTeamColumn : true;
        byId('raScopeAll').checked = !!(role && role.forAll);
        byId('raScopeSome').checked = !byId('raScopeAll').checked;
        byId('raTenants').replaceChildren.apply(byId('raTenants'), state.tenants.map(function (t) {
            var label = element('label'), box = element('input');
            box.type = 'checkbox'; box.value = t.id;
            // A role that was for all: whoever uses it is picked first, so that changing it takes it from nobody by accident.
            box.checked = role && role.forAll ? used.indexOf(t.id) >= 0 : given.indexOf(t.id) >= 0;
            box.dataset.title = tenantTitle(t.id).replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase();
            label.append(box, element('span', '', tenantTitle(t.id)));
            if (used.indexOf(t.id) >= 0) label.append(element('small', '', 'پرسنل با این نقش دارد'));
            else if (!t.active) label.append(element('small', '', 'مشتری غیرفعال'));
            return label;
        }));
        byId('raSearch').value = '';
        var remove = byId('raRemove');
        remove.hidden = !role || !custom;
        remove.textContent = !role ? '' : role.canDelete ? 'حذف نقش' : role.active ? 'کنار گذاشتن نقش' : 'فعال کردن دوباره';
        filter(); refresh(); message('');
        state.dirty = false;
        byId('raEditor').showModal();
        if (custom) byId('raTitle').focus(); else byId('raSearch').focus();
    }
    function save(control, active, text) {
        var role = state.role, all = forAll(), ids = all ? [] : chosen(), title = byId('raTitle').value.trim();
        if (!title) { message('عنوان نقش را وارد کنید', 'bad'); byId('raTitle').focus(); return; }
        var losing = role && !all && active ? role.usedByTenantIds.filter(function (id) { return ids.indexOf(id) < 0 && (role.forAll || role.tenantIds.indexOf(id) >= 0); }) : [];
        if (losing.length && !window.confirm('در «' + losing.map(tenantTitle).join('، ') + '» کسی این نقش را دارد. سابقه می‌ماند، ولی نقش به فرد تازه‌ای داده نمی‌شود. ادامه می‌دهید؟')) return;
        message('در حال ذخیره…');
        call(control, 'POST', '/PlatformRole/Save', {
            id: role ? role.id : null, title: title, isTeamColumn: byId('raColumn').checked, forAll: all, active: active, tenantIds: ids
        }).then(function () {
            state.dirty = false;
            byId('raEditor').close();
            return load().then(function () { done(text); });
        }).catch(function (error) { if (byId('raEditor').open) message(error.message, 'bad'); else fail(error); });
    }

    byId('raNew').addEventListener('click', function () { openEditor(null); });
    byId('raForm').addEventListener('submit', function (e) {
        e.preventDefault();
        save(byId('raSave'), state.role ? state.role.active : true, state.role ? 'نقش ذخیره شد.' : 'نقش ساخته شد.');
    });
    byId('raRemove').addEventListener('click', function () {
        var role = state.role, control = this;
        if (!role.canDelete) {
            if (role.active && !window.confirm('نقش «' + role.title + '» کنار گذاشته شود؟ سابقه می‌ماند، ولی دیگر به فرد تازه‌ای داده نمی‌شود.')) return;
            save(control, !role.active, role.active ? 'نقش کنار گذاشته شد.' : 'نقش دوباره فعال شد.');
            return;
        }
        if (!window.confirm('نقش «' + role.title + '» حذف شود؟')) return;
        call(control, 'DELETE', '/PlatformRole/Delete?id=' + encodeURIComponent(role.id)).then(function () {
            state.dirty = false;
            byId('raEditor').close();
            return load().then(function () { done('نقش حذف شد.'); });
        }).catch(function (error) { if (byId('raEditor').open) message(error.message, 'bad'); else fail(error); });
    });
    byId('raForm').addEventListener('input', function (e) { if (e.target.id === 'raSearch') filter(); else { state.dirty = true; refresh(); message(''); } });
    /* Enter in the search box looks for a studio; it does not save. */
    byId('raSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
    [['raAll', true], ['raNone', false]].forEach(function (x) {
        byId(x[0]).addEventListener('click', function () {
            boxes().forEach(function (b) { if (!b.closest('label').hidden) b.checked = x[1]; });
            state.dirty = true; refresh();
        });
    });
    /* Typed text is not thrown away by a stray Escape. */
    function leave(e) {
        if (state.dirty && !window.confirm('تغییرها ذخیره نشده است. پنجره بسته شود؟')) { e.preventDefault(); return; }
        byId('raEditor').close();
    }
    byId('raEditor').addEventListener('cancel', leave);
    byId('raEditor').querySelector('[data-close]').addEventListener('click', leave);

    byId('raNew').disabled = true;
    load().then(function () { byId('raNew').disabled = false; }).catch(function (e) { byId('raOwnState').textContent = ''; fail(e); });
})();
