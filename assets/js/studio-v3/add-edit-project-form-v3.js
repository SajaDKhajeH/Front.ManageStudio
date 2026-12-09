/* AddEditProject.aspx — inline field errors (with focus) and delete confirmations. */
(function () {
    'use strict';

    function wrapperOf(el) {
        return el.closest('.pr-field, [class*="col-"]') || el.parentElement;
    }

    function clearError(el) {
        var wrap = el && wrapperOf(el);
        if (!wrap || !wrap.classList.contains('pr-has-error')) return;
        wrap.classList.remove('pr-has-error');
        wrap.querySelectorAll('.pr-field-error').forEach(function (node) { node.remove(); });
        wrap.querySelectorAll('[aria-invalid]').forEach(function (node) {
            node.removeAttribute('aria-invalid'); node.classList.remove('is-invalid');
        });
    }

    function markError(el, message) {
        clearError(el);
        var wrap = wrapperOf(el);
        var note = document.createElement('div');
        note.className = 'pr-field-error';
        note.setAttribute('role', 'alert');
        note.textContent = message;
        wrap.classList.add('pr-has-error');
        wrap.appendChild(note);
        el.setAttribute('aria-invalid', 'true');
        el.classList.add('is-invalid');
    }

    // select2 hides the real <select>; the visible control is what can be focused.
    function focusTarget(el) {
        if (!el.classList.contains('select2-hidden-accessible')) return el;
        var box = el.nextElementSibling;
        return (box && box.querySelector('.select2-search__field, .select2-selection')) || el;
    }

    function focusField(el) {
        var target = focusTarget(el);
        // Centre it: the header covers the top of the viewport and the save bar the bottom.
        wrapperOf(el).scrollIntoView({ block: 'center', inline: 'nearest' });
        target.focus({ preventScroll: true });
    }

    // errors: [[element, message], ...] in page order. Marks all, focuses the first.
    function fail(errors) {
        errors.forEach(function (error) { markError(error[0], error[1]); });
        focusField(errors[0][0]);
        var rest = errors.length - 1;
        showNotification('warning', errors[0][1] + (rest ? ' (و ' + rest.toLocaleString('fa-IR') + ' مورد دیگر)' : ''));
    }

    function confirmRemove(text, onConfirm) {
        if (!window.Swal) { if (window.confirm(text)) onConfirm(); return; }
        // MasPage.Master loads SweetAlert2 7: "type", not "icon"; confirm resolves { value: true }, no isConfirmed.
        window.Swal.fire({
            text: text, type: 'warning', showCancelButton: true, focusCancel: true,
            confirmButtonText: 'بله، حذف شود', cancelButtonText: 'انصراف', confirmButtonColor: '#dc4760'
        }).then(function (result) { if (result.value) onConfirm(); });
    }

    // jQuery handlers also receive the changes that select2 and the date picker trigger from script.
    window.jQuery(document).on('input change', '#projectRegistrationApp, #videoModal, #equipmentModal', function (e) {
        clearError(e.target);
    });
    // The customer is chosen from a list, which only sets data-id. setupFamilySelector replaces the input
    // with a clone, so watch the container and look the input up each time.
    var family = document.getElementById('div_project_family');
    if (family && window.MutationObserver) {
        new MutationObserver(function () {
            var input = document.getElementById('project_familyDisplay');
            if (input && input.getAttribute('data-id')) clearError(input);
        }).observe(family, { subtree: true, attributes: true, attributeFilter: ['data-id'] });
    }

    window.ProjectForm = { fail: fail, clearError: clearError, confirmRemove: confirmRemove };
})();
