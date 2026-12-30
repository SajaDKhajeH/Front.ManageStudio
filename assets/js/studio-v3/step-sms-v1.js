/* The customer SMS of a preparation step (مراحل عکس، فیلم، آلبوم) on BasicData.aspx: the window that says when it is sent, its text with
 * a live preview, who gets it and what happens when a project comes back to the step. API: /NotificationTemplate/{GetStepSms|SaveStepSms}.
 * The first step of a board has no SMS (row.isFirstStep; the API refuses it too). */
(function (window, document) {
    'use strict';

    const STEP_TYPES = ['120', '130', '140']; // DesignerSteps, EditorSteps, AlbumSteps
    const TEXT_MAX = 1000;
    const SAMPLE_FAMILY = 'احمدی'; // {{عنوان خانواده}} is the family title as recorded

    let ids = 0;
    let opening = false;

    const fa = value => convertEnglishToPersianNumbers(value);
    const errorText = err => (typeof getApiErrorMessage === 'function' && getApiErrorMessage(err)) || 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.';

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function button(className, text) {
        const node = el('button', className, text);
        node.type = 'button';
        return node;
    }

    /* Resolves with the Result, rejects with a text for the person. */
    function call(method, url, body) {
        return new Promise((resolve, reject) => {
            ajaxAuthCall(method, url, body || null,
                res => { if (res && res.success) resolve(res); else reject((res && res.message) || 'انجام نشد. دوباره تلاش کنید.'); },
                err => reject(errorText(err)))?.catch?.(() => { /* reported through reject */ });
        });
    }

    function option(type, title, hint, checked) {
        const line = el('label', 'pr-option'), input = el('input'), text = el('span');
        input.type = type;
        input.checked = !!checked;
        text.append(el('b', '', title));
        if (hint) text.append(el('small', '', hint));
        line.append(input, text);
        return { line, input };
    }

    function group(title, ...lines) {
        const box = el('fieldset', 'pr-choice');
        box.append(el('legend', '', title), ...lines);
        return box;
    }

    function open(stepId) {
        if (opening) return;
        opening = true;
        const box = el('dialog', 'st-quick st-step-sms'), form = el('form'), head = el('h2', '', 'پیامک مرحله'), body = el('div', 'st-step-sms-body');
        head.id = 'stepSmsTitle' + (++ids);
        box.dir = 'rtl';
        box.setAttribute('aria-labelledby', head.id);
        form.noValidate = true;
        form.addEventListener('submit', event => event.preventDefault());
        form.append(head, body);
        box.append(form);
        box.addEventListener('close', () => { opening = false; box.remove(); });
        document.body.append(box);
        box.showModal();
        load(stepId, box, form, head, body);
    }

    function load(stepId, box, form, head, body) {
        const close = button('st-quick-btn', 'بستن'), foot = el('div', 'st-quick-foot');
        close.addEventListener('click', () => box.close());
        foot.append(close);
        const wait = el('p', 'st-step-sms-hint', 'در حال دریافت تنظیمات…');
        wait.setAttribute('role', 'status');
        body.replaceChildren(wait, foot);
        call('GET', '/NotificationTemplate/GetStepSms?stepId=' + encodeURIComponent(stepId)).then(res => {
            if (box.isConnected) fill(res.data, box, form, head, body);
        }, message => {
            const error = el('p', 'st-quick-error', message), retry = button('st-quick-btn is-primary', 'تلاش دوباره');
            error.setAttribute('role', 'alert');
            retry.addEventListener('click', () => load(stepId, box, form, head, body));
            foot.prepend(retry);
            body.replaceChildren(error, foot);
        });
    }

    function fill(data, box, form, head, body) {
        head.textContent = 'پیامک مرحله ' + data.work + ': ' + data.stepTitle;

        const intro = el('div', 'st-quick-note st-step-sms-intro'), rules = el('ul');
        [
            'ارسال حدود ' + fa(data.delayMinutes) + ' دقیقه بعد از ورود به مرحله و فقط بین ساعت ۹ صبح تا ۱۰ شب انجام می‌شود. اگر دیرتر باشد، صبح روز بعد می‌رود.',
            'اگر پروژه پیش از ارسال از این مرحله خارج شود، پیامک لغو می‌شود.',
            'اگر پروژه از مرحله‌های بعد به این مرحله برگردانده شود، پیامکی نمی‌رود.'
        ].forEach(text => rules.append(el('li', '', text)));
        intro.append(el('b', '', 'وقتی پروژه وارد مرحله «' + data.stepTitle + '» شود، این پیامک برای مشتری ارسال می‌شود.'), rules);

        const active = option('checkbox', 'ارسال این پیامک فعال باشد', 'اگر خاموش باشد، با رسیدن پروژه به این مرحله چیزی برای مشتری نمی‌رود.', data.active);

        const textField = el('div', 'st-quick-field'), label = el('label', '', 'متن پیامک'), text = el('textarea', 'form-control');
        text.id = label.htmlFor = 'stepSmsText' + ids;
        text.rows = 4; text.maxLength = TEXT_MAX; text.required = true;
        text.value = data.text || '';
        const keys = el('div', 'st-step-sms-keys');
        keys.append(el('span', '', 'افزودن به متن:'));
        [['عنوان خانواده', data.familyTitleKey], ['نام مرحله', data.stepTitleKey]].forEach(([title, key]) => {
            const add = button('st-quick-btn', title);
            add.addEventListener('click', () => {
                if (text.value.length + key.length > TEXT_MAX) return;
                text.setRangeText(key, text.selectionStart, text.selectionEnd, 'end');
                text.focus();
                showPreview();
            });
            keys.append(add);
        });
        textField.append(label, text, keys);

        const previewBox = el('div', 'st-step-sms-preview'), preview = el('p');
        previewBox.append(el('small', '', 'پیش‌نمایش برای یک مشتری نمونه'), preview);
        const showPreview = () => {
            const value = text.value.trim();
            preview.textContent = value
                ? value.split(data.stepTitleKey).join(data.stepTitle).split(data.familyTitleKey).join(SAMPLE_FAMILY)
                : 'هنوز متنی نوشته نشده است.';
        };
        showPreview();

        const father = option('checkbox', 'آقا', '', data.sendToFather), mother = option('checkbox', 'خانم', '', data.sendToMother);
        const people = group('برای چه کسی ارسال شود؟', father.line, mother.line);
        people.classList.add('is-row');
        const repeat = option('checkbox', 'اگر پروژه دوباره به این مرحله رسید، باز هم ارسال شود',
            'مثلاً وقتی کار برای اصلاح به عقب برگشته و دوباره جلو آمده است. بدون این تیک، برای هر پروژه فقط یک بار ارسال می‌شود.', data.repeatOnReentry);

        const error = el('p', 'st-quick-error');
        error.hidden = true;
        error.setAttribute('role', 'alert');
        const fail = (message, field) => { error.textContent = message; error.hidden = false; error.scrollIntoView({ block: 'nearest' }); field?.focus(); };

        const foot = el('div', 'st-quick-foot'), save = el('button', 'st-quick-btn is-primary', 'ذخیره'), cancel = button('st-quick-btn', 'انصراف');
        save.type = 'submit';
        foot.append(save, cancel);
        cancel.addEventListener('click', () => box.close());

        form.addEventListener('input', () => { error.hidden = true; showPreview(); });
        form.addEventListener('submit', () => {
            if (save.disabled) return;
            const value = text.value.trim();
            if (!value) { fail('متن پیامک را بنویسید.', text); return; }
            if (!father.input.checked && !mother.input.checked) { fail('مشخص کنید پیامک برای آقا، خانم یا هر دو ارسال شود.', father.input); return; }
            save.disabled = true;
            save.textContent = 'در حال ذخیره…';
            call('PUT', '/NotificationTemplate/SaveStepSms', {
                stepId: data.stepId, active: active.input.checked, repeatOnReentry: repeat.input.checked, text: value,
                sendToFather: father.input.checked, sendToMother: mother.input.checked
            }).then(() => {
                toastr.success(active.input.checked ? 'پیامک این مرحله فعال است و خودکار ارسال می‌شود.' : 'تنظیمات ذخیره شد. پیامک این مرحله خاموش است.');
                box.close();
                window.loadTableDataBasicData?.();
            }, message => {
                save.disabled = false;
                save.textContent = 'ذخیره';
                fail(message);
            });
        });

        body.replaceChildren(intro, active.line, textField, previewBox, people, repeat.line, error, foot);
        active.input.focus();
    }

    // Delegated: the phone cards are copies of the table buttons.
    document.addEventListener('click', event => {
        const target = event.target.closest?.('[data-step-sms]');
        if (target) open(target.dataset.stepSms);
    });

    window.StudioStepSms = {
        isStepType: type => STEP_TYPES.includes(String(type)),
        /* The button of a row of the list; empty for the first step, which has no SMS. */
        rowButton: row => row.isFirstStep ? '' :
            `<button type='button' class='btnDataTable btnDataTable-${row.notificationActive ? 'success' : '-'}' data-step-sms='${Number(row.id)}' title='ارسال پیامک به مشتری${row.notificationActive ? ' (فعال)' : ' (خاموش)'}'>✉️</button>`
    };
})(window, document);
