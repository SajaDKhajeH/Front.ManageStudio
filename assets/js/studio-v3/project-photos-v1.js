/*
 * «عکس‌های پروژه» on AddEditProject.aspx: upload light photos of a saved project, see what the customer said about each one.
 * API: /ProjectPhoto/List, Image, Upload, Delete. The browser makes the light version (and a thumbnail) before sending, so an
 * original never leaves the computer. Images need the staff token, so they are fetched and shown from memory.
 */
(function () {
    'use strict';
    const root = document.getElementById('pr-photos');
    const projectId = Number(new URLSearchParams(window.location.search).get('id')) || 0;
    if (!root || !projectId) return;

    const PHOTO_SIDE = 2048, THUMB_SIDE = 480, THUMB_BYTES = 150 * 1024, PARALLEL = 2;
    const DECISIONS = {
        approved: { text: 'تأیید شد', tone: 'is-success' },
        changes: { text: 'درخواست اصلاح', tone: 'is-warning' },
        none: { text: 'بدون نظر', tone: 'is-neutral' }
    };
    const byId = (id) => document.getElementById(id);
    const state = { data: null, filter: 'all', selected: new Set(), seq: 0, uploading: false, stop: false, deleting: false, open: null };
    const images = new Map(); // «id:version:size» → object URL

    // ---- helpers ----
    const number = (value) => Number(value || 0).toLocaleString('fa-IR');
    const digits = (value) => String(value == null ? '' : value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const size = (bytes) => bytes >= 1073741824 ? number(Math.round(bytes / 107374182.4) / 10) + ' گیگابایت'
        : bytes >= 1048576 ? number(Math.round(bytes / 104857.6) / 10) + ' مگابایت' : number(Math.ceil(bytes / 1024)) + ' کیلوبایت';
    const notify = (kind, message) => { if (window.toastr) window.toastr[kind](message); };
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }
    /** Resolves to a Result; quiet about 403, because some roles open the page without being allowed to see the photos. */
    function request(method, route, body) {
        const isForm = body instanceof FormData;
        return new Promise((resolve) => {
            window.StudioAuth.ajax({
                type: method, url: baseUrl + route, processData: false,
                data: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
                contentType: body === undefined || isForm ? false : 'application/json; charset=utf-8',
                success: (res) => resolve(res && typeof res.success === 'boolean' ? res : { success: false, message: 'پاسخ سرور قابل خواندن نیست.' }),
                error: (xhr) => {
                    if (xhr && xhr.status === 401 && typeof endSession === 'function') endSession();
                    resolve({ success: false, status: xhr && xhr.status, message: (typeof getApiErrorMessage === 'function' && getApiErrorMessage(xhr)) || 'ارتباط با سرور برقرار نشد.' });
                }
            });
        });
    }

    // ---- images ----
    let waiting = [], running = 0;
    function nextImage() {
        while (running < 6 && waiting.length) {
            const job = waiting.shift();
            running++;
            job().finally(() => { running--; nextImage(); });
        }
    }
    /** Fetches one image and gives its object URL ('' when it is not there). */
    function image(photo, full) {
        const key = photo.id + ':' + photo.version + (full ? ':full' : ':thumb');
        if (images.has(key)) return Promise.resolve(images.get(key));
        return new Promise((resolve) => {
            waiting[full ? 'unshift' : 'push'](() => new Promise((done) => {
                const finish = (blob) => {
                    const url = blob && /^image\//.test(blob.type) ? URL.createObjectURL(blob) : '';
                    if (url) images.set(key, url);
                    resolve(url); done();
                };
                window.StudioAuth.ajax({
                    type: 'GET', url: baseUrl + '/ProjectPhoto/Image?' + new URLSearchParams({ id: photo.id, full: !!full }), processData: false, contentType: false,
                    xhrFields: { responseType: 'blob' }, success: finish, error: () => finish(null)
                });
            }));
            nextImage();
        });
    }
    function show(host, photo, full) {
        host.dataset.state = 'loading';
        return image(photo, full).then((url) => {
            if (!url) { host.dataset.state = 'missing'; return; }
            const img = el('img'); img.src = url; img.alt = 'عکس ' + photo.code;
            host.dataset.state = 'ready';
            host.replaceChildren(img);
        });
    }
    const lazy = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        lazy.unobserve(entry.target);
        const photo = state.data.photos.find((x) => x.id === Number(entry.target.closest('[data-photo]').dataset.photo));
        if (photo) show(entry.target, photo, false);
    }), { rootMargin: '300px' });

    // ---- list ----
    function visiblePhotos() { return state.data.photos.filter((x) => state.filter === 'all' || x.decision === state.filter); }

    function card(photo) {
        const item = el('article', 'pp1-card'); item.dataset.photo = photo.id;
        const open = el('button', 'pp1-image'); open.type = 'button'; open.dataset.open = photo.id;
        open.setAttribute('aria-label', 'بزرگ‌نمایی عکس ' + photo.code);
        const pick = el('label', 'pp1-pick');
        const box = el('input'); box.type = 'checkbox'; box.checked = state.selected.has(photo.id); box.dataset.pick = photo.id;
        box.setAttribute('aria-label', 'انتخاب عکس ' + photo.code);
        pick.append(box, el('bdi', '', photo.code));
        const decision = DECISIONS[photo.decision] || DECISIONS.none;
        const body = el('div', 'pp1-body');
        body.append(pick, el('span', 'st-chip ' + decision.tone, decision.text));
        item.append(open, body);
        if (photo.note) item.append(el('p', 'pp1-note', photo.note));
        lazy.observe(open);
        return item;
    }
    function renderSelection() {
        const count = state.selected.size;
        byId('pp1Delete').hidden = !count;
        byId('pp1Delete').textContent = 'حذف ' + number(count) + ' عکس';
        const shown = visiblePhotos();
        const all = byId('pp1SelectAll');
        all.checked = shown.length > 0 && shown.every((x) => state.selected.has(x.id));
        all.indeterminate = !all.checked && shown.some((x) => state.selected.has(x.id));
    }
    function render() {
        const data = state.data, photos = data.photos;
        root.hidden = !data.visible;
        if (!data.visible) return;
        const count = (key) => photos.filter((x) => x.decision === key).length;

        byId('pp1Usage').textContent = data.quotaBytes ? 'فضای مصرف‌شدهٔ آتلیه: ' + size(data.usedBytes) + ' از ' + size(data.quotaBytes) : '';
        byId('pp1Blocked').textContent = data.blocked || '';
        byId('pp1Blocked').hidden = !data.blocked;
        byId('pp1Locked').hidden = !data.customerLocked;
        byId('pp1Drop').hidden = !data.canUpload;

        byId('pp1Tools').hidden = !photos.length;
        root.querySelectorAll('[data-filter]').forEach((button) => {
            const key = button.dataset.filter;
            button.setAttribute('aria-pressed', String(key === state.filter));
            button.querySelector('span').textContent = number(key === 'all' ? photos.length : count(key));
        });
        byId('pp1Copy').disabled = !count('approved');

        const shown = visiblePhotos();
        byId('pp1Grid').replaceChildren(...shown.map(card));
        byId('pp1Empty').hidden = shown.length > 0;
        byId('pp1Empty').textContent = photos.length ? 'عکسی در این دسته نیست.' : 'هنوز عکسی برای این پروژه آپلود نشده است.';
        renderSelection();
    }
    async function load() {
        const seq = ++state.seq;
        const res = await request('GET', '/ProjectPhoto/List?' + new URLSearchParams({ projectId: projectId }));
        if (seq !== state.seq) return;
        if (!res.success) {
            // Before the first answer the page does not know whether this studio has photos at all, so it says nothing.
            if (state.data) notify('error', res.message);
            return;
        }
        state.data = res.data;
        const ids = new Set(res.data.photos.map((x) => x.id));
        state.selected.forEach((id) => { if (!ids.has(id)) state.selected.delete(id); });
        render();
    }

    // ---- light version ----
    async function decode(file) {
        if (window.createImageBitmap) {
            try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (_) { /* try the other way */ }
        }
        const url = URL.createObjectURL(file);
        try {
            const img = new Image(); img.src = url;
            await img.decode();
            return img;
        } finally { URL.revokeObjectURL(url); }
    }
    function draw(source, side) {
        const width = source.naturalWidth || source.width, height = source.naturalHeight || source.height;
        const scale = Math.min(1, side / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.fillStyle = 'white'; context.fillRect(0, 0, canvas.width, canvas.height); // transparent PNG
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        return canvas;
    }
    /** A JPEG no larger than <paramref>limit</paramref>: lower quality first, then smaller. */
    async function jpeg(source, side, limit) {
        for (let current = side; current >= 320; current = Math.round(current * 0.8)) {
            const canvas = draw(source, current);
            for (const quality of [0.86, 0.76, 0.66]) {
                const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
                if (blob && blob.size <= limit) return blob;
            }
        }
        throw new Error('عکس تا سقف مجاز سبک نشد');
    }
    async function lighten(file) {
        let source;
        try { source = await decode(file); } catch (_) { throw new Error('فایل عکس نیست یا مرورگر آن را باز نمی‌کند (JPG بفرستید)'); }
        try {
            return {
                photo: await jpeg(source, Math.min(PHOTO_SIDE, state.data.maxSide || PHOTO_SIDE), state.data.maxPhotoBytes),
                thumb: await jpeg(source, THUMB_SIDE, THUMB_BYTES)
            };
        } finally { if (source.close) source.close(); }
    }

    // ---- upload ----
    /** The server makes the code from the file name the same way. */
    function codeOf(name) {
        const base = String(name || '').split(/[\\/]/).pop().trim();
        const dot = base.lastIndexOf('.');
        return (dot > 0 ? base.slice(0, dot) : base).trim().toLowerCase();
    }
    // MasPage.Master loads SweetAlert2 7: "type", not "icon"; it answers { value: true } or { dismiss: "cancel" | "close" | "esc" … }.
    async function askDuplicates(count) {
        const answer = await window.Swal.fire({
            type: 'question', title: number(count) + ' عکس تکراری', text: 'عکس‌هایی با همین کد در پروژه هست. اگر جایگزین شوند، نظر قبلی مشتری دربارهٔ آن‌ها پاک می‌شود.',
            showCloseButton: true, showCancelButton: true, confirmButtonText: 'جایگزین شوند', cancelButtonText: 'فقط عکس‌های تازه'
        });
        return answer.value ? 'replace' : answer.dismiss === 'cancel' ? 'skip' : 'cancel';
    }
    function progress(done, total) {
        byId('pp1Progress').hidden = false;
        byId('pp1Bar').max = total; byId('pp1Bar').value = done;
        byId('pp1ProgressText').textContent = number(done) + ' از ' + number(total) + ' عکس';
    }
    function report(done, failures) {
        const host = byId('pp1Report');
        host.replaceChildren();
        host.hidden = false;
        host.append(el('b', '', number(done) + ' عکس آپلود شد' + (failures.length ? ' و ' + number(failures.length) + ' عکس ناموفق بود:' : '.')));
        const groups = new Map();
        failures.forEach((x) => groups.set(x.message, (groups.get(x.message) || []).concat(x.name)));
        groups.forEach((names, message) => {
            const line = el('p', '', message + ': ');
            line.append(el('bdi', '', names.slice(0, 8).join('، ')), names.length > 8 ? ' و ' + number(names.length - 8) + ' مورد دیگر' : '');
            host.append(line);
        });
        host.dataset.kind = failures.length ? 'warning' : 'success';
    }
    async function upload(fileList) {
        let files = Array.from(fileList || []);
        if (!files.length || state.uploading || !state.data.canUpload) return;
        state.uploading = true; state.stop = false; // before the question, so a second drop cannot start another run
        const failures = [];
        let done = 0;
        try {
            const taken = new Set(state.data.photos.map((x) => x.code.toLowerCase()));
            const repeated = files.filter((file) => taken.has(codeOf(file.name)));
            if (repeated.length) {
                const answer = await askDuplicates(repeated.length);
                if (answer === 'cancel') return;
                if (answer === 'skip') files = files.filter((file) => !taken.has(codeOf(file.name)));
                if (!files.length) return;
            }
            byId('pp1Report').hidden = true;
            byId('pp1Drop').hidden = true;
            progress(0, files.length);

            const queue = files.slice(), sent = new Set();
            let finished = 0, lastError = '', sameErrors = 0;
            const fail = (file, message) => {
                failures.push({ name: file.name, message: message });
                sameErrors = message === lastError ? sameErrors + 1 : 1; lastError = message;
                if (sameErrors >= 5) state.stop = true; // full space or a host that is down: the rest would fail the same way
            };
            const worker = async () => {
                while (queue.length && !state.stop) {
                    const file = queue.shift(), code = codeOf(file.name);
                    if (sent.has(code)) fail(file, 'دو فایل با همین کد انتخاب شده بود');
                    else {
                        sent.add(code);
                        try {
                            const light = await lighten(file);
                            const form = new FormData();
                            form.append('ProjectId', projectId);
                            form.append('Replace', taken.has(code));
                            form.append('FileName', file.name);
                            form.append('Photo', light.photo, 'photo.jpg');
                            form.append('Thumb', light.thumb, 'thumb.jpg');
                            const res = await request('POST', '/ProjectPhoto/Upload', form);
                            if (res.success) { done++; sameErrors = 0; } else fail(file, res.message || 'آپلود انجام نشد');
                        } catch (error) { fail(file, error.message); }
                    }
                    progress(++finished, files.length);
                }
            };
            await Promise.all(Array.from({ length: PARALLEL }, worker));
            queue.forEach((file) => failures.push({ name: file.name, message: 'فرستاده نشد، چون آپلود متوقف شد' }));
            report(done, failures);
        } finally {
            state.uploading = false;
            byId('pp1Progress').hidden = true;
            byId('pp1File').value = '';
            await load();
            byId('pp1Drop').hidden = !state.data.canUpload;
        }
    }

    // ---- delete, copy ----
    async function removeSelected() {
        const ids = Array.from(state.selected);
        if (!ids.length || state.deleting) return;
        const answer = await window.Swal.fire({
            type: 'warning', title: 'حذف ' + number(ids.length) + ' عکس', text: 'عکس‌ها و نظر مشتری دربارهٔ آن‌ها برای همیشه حذف می‌شوند.',
            showCancelButton: true, confirmButtonText: 'حذف شوند', cancelButtonText: 'انصراف'
        });
        if (!answer.value) return;
        const button = byId('pp1Delete');
        state.deleting = button.disabled = true; button.textContent = 'در حال حذف…';
        const res = await request('POST', '/ProjectPhoto/Delete', { projectId: projectId, ids: ids });
        state.deleting = button.disabled = false;
        notify(res.success ? 'success' : 'error', res.success ? 'عکس‌ها حذف شدند.' : res.message);
        await load();
    }
    async function copyApproved() {
        const text = state.data.photos.filter((x) => x.decision === 'approved').map((x) => x.code).join('\n');
        try { await navigator.clipboard.writeText(text); }
        catch (_) {
            const area = el('textarea'); area.value = text; root.append(area); area.select();
            document.execCommand('copy'); area.remove();
        }
        notify('success', 'کد عکس‌های تأییدشده کپی شد.');
    }

    // ---- large view ----
    const viewer = byId('pp1Viewer');
    function openPhoto(id) {
        const shown = visiblePhotos(), index = shown.findIndex((x) => x.id === id), photo = shown[index];
        if (!photo) return;
        state.open = id;
        const decision = DECISIONS[photo.decision] || DECISIONS.none;
        byId('pp1ViewerCode').textContent = photo.code;
        byId('pp1ViewerInfo').textContent = [decision.text, photo.decidedAt && digits(photo.decidedAt), number(photo.width) + ' × ' + number(photo.height), size(photo.size)].filter(Boolean).join('، ');
        byId('pp1ViewerNote').textContent = photo.note || ''; byId('pp1ViewerNote').hidden = !photo.note;
        byId('pp1Prev').disabled = index === 0; byId('pp1Next').disabled = index === shown.length - 1;
        const stage = byId('pp1Stage'); stage.replaceChildren();
        const box = el('div', 'pp1-stage-box'); stage.append(box); // an answer for the previous photo lands in a box that is gone
        show(box, photo, true);
        if (!viewer.open) viewer.showModal();
    }
    function step(by) {
        const shown = visiblePhotos(), next = shown[shown.findIndex((x) => x.id === state.open) + by];
        if (next) openPhoto(next.id);
    }

    // ---- events ----
    root.addEventListener('click', (event) => {
        const filter = event.target.closest('[data-filter]'), open = event.target.closest('[data-open]');
        if (filter) { state.filter = filter.dataset.filter; state.selected.clear(); render(); }
        else if (open) openPhoto(Number(open.dataset.open));
    });
    root.addEventListener('change', (event) => {
        const pick = event.target.dataset.pick;
        if (!pick) return;
        state.selected[event.target.checked ? 'add' : 'delete'](Number(pick));
        renderSelection();
    });
    byId('pp1SelectAll').addEventListener('change', (event) => {
        visiblePhotos().forEach((x) => state.selected[event.target.checked ? 'add' : 'delete'](x.id));
        root.querySelectorAll('[data-pick]').forEach((box) => { box.checked = state.selected.has(Number(box.dataset.pick)); });
        renderSelection();
    });
    byId('pp1Delete').addEventListener('click', removeSelected);
    byId('pp1Copy').addEventListener('click', copyApproved);
    byId('pp1Stop').addEventListener('click', () => { state.stop = true; });
    byId('pp1File').addEventListener('change', (event) => upload(event.target.files));
    const drop = byId('pp1Drop');
    ['dragenter', 'dragover'].forEach((name) => drop.addEventListener(name, (event) => { event.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((name) => drop.addEventListener(name, (event) => { event.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (event) => upload(event.dataTransfer.files));
    byId('pp1Prev').addEventListener('click', () => step(-1));
    byId('pp1Next').addEventListener('click', () => step(1));
    byId('pp1Close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', (event) => { // the next photo is on the left in a right-to-left page
        if (event.key === 'ArrowLeft') step(1); else if (event.key === 'ArrowRight') step(-1);
    });
    window.addEventListener('beforeunload', (event) => { if (state.uploading) { event.preventDefault(); event.returnValue = ''; } });

    load();
})();
