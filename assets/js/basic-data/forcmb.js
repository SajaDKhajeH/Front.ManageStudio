function getHospitalsForCMBAsync(required, callBack) {
    const defaultOption = '<option value="">انتخاب بیمارستان</option>';
    return ajaxGet('/BasicData/Hospitals', function (hospitals) {
        let hospitalOptions = hospitals.map(hospital =>
            `<option value='${escapeHtml(hospital.id)}'>${escapeHtml(hospital.title)}</option>`
        ).join('');
        if (!required)
            hospitalOptions = defaultOption + hospitalOptions;
        if (callBack)
            callBack(hospitalOptions);
    });
}
function fillHospitalsCMBAsync(cmbId, required) {
   getHospitalsForCMBAsync(required, function (html) {
       $('#' + cmbId).html(html);
    });
}
function getPhotoTopicsForCMBAsync(required, callBack) {
    const defaultOption = '<option value="">انتخاب موضوع</option>';
    ajaxGet('/BasicData/ProjectTypes', function (items) {
        let options = items.map(item =>
            `<option value='${escapeHtml(item.id)}'>${escapeHtml(item.title)}</option>`
        ).join('');
        if (!required)
            options = defaultOption + options;
        if (callBack)
            callBack(options);
    });
}
function fillPhotoTopicsCMBAsync(cmbId, required, callBack) {
    getPhotoTopicsForCMBAsync(required, function (html) {
        $('#' + cmbId).html(html);
        if (callBack) {
            callBack();
        }
    });
}