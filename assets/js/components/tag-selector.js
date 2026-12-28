let familyTagData = [];
const familyTagsSelectedIds = new Set();
const initialfamilyTagsSelectedIds = new Set();

let familyTagsRenderSeq = 0;
async function renderTags_Family(familyId) {
    const seq = ++familyTagsRenderSeq; // tags of a customer opened earlier must not land in the current form
    const wrapper = document.getElementById('tagSelectorFamily');
    wrapper.innerHTML = '<div class="text-center py-3">در حال بارگذاری تگ‌ها...</div>';
    familyTagsSelectedIds.clear();
    initialfamilyTagsSelectedIds.clear();
    familyTagData = [];

    try {
        let allTags = await ajaxAuthCall('GET', '/Tag/GetAllForFamily', null);
        let assignedTags = [];
        if (familyId) {
            assignedTags = await ajaxAuthCall('GET', `/Tag/GetByFamily?familyId=${familyId}`, null);
        }
        if (seq !== familyTagsRenderSeq) return;

        assignedTags.forEach(t => familyTagsSelectedIds.add(t.tagId));
        assignedTags.forEach(t => initialfamilyTagsSelectedIds.add(t.tagId));

        let groupMap = {};
        allTags.forEach(tag => {
            if (!groupMap[tag.groupId]) {
                groupMap[tag.groupId] = {
                    id: tag.groupId,
                    name: tag.groupTitle,
                    color: tag.groupColor,
                    tags: []
                };
            }
            groupMap[tag.groupId].tags.push({ id: tag.id, label: tag.title });
        });
        familyTagData = Object.values(groupMap);

        familyRenderTagsUI();

        $('#count-tag').text(familyTagsSelectedIds.size);
    } catch (err) {
        if (seq !== familyTagsRenderSeq) return;
        wrapper.innerHTML = '<div class="text-center text-danger py-3">خطا در بارگذاری تگ‌ها</div>';
        console.error(err);
    }
}


// «ثبت سریع»: a new tag is added, selected, to the form as it is; what was already chosen stays.
document.addEventListener('studio:quick-add', function (e) {
    if (e.detail.type !== 'tag' || e.detail.tagGroupType !== 2) return;
    const group = familyTagData.find(g => g.id === e.detail.group.id);
    const tag = { id: e.detail.id, label: e.detail.title };
    if (group) group.tags.push(tag);
    else familyTagData.push({ id: e.detail.group.id, name: e.detail.group.title, color: e.detail.group.color, tags: [tag] });
    familyTagsSelectedIds.add(tag.id);
    familyRenderTagsUI();
    $('#count-tag').text(familyTagsSelectedIds.size);
});

function familyRenderTagsUI() {
    const wrapper = document.getElementById('tagSelectorFamily');
    if (familyTagData && familyTagData.length > 0) {
        wrapper.innerHTML = '';
    } else {
        wrapper.innerHTML = '<div class="text-center py-3">هنوز هیچ تگی در سیستم ثبت نشده، در صورت تمایل می توانید از طریق صفحه اطلاعات پایه، تگ های مورد نظر خود را ثبت نمایید.</div>';
    }

    familyTagData.forEach(group => {
        const groupEl = document.createElement('div');
        groupEl.className = 'tag-group';
        groupEl.dataset.groupId = group.id;

        // اعمال رنگ دینامیک
        groupEl.style.setProperty('--group-primary', group.color);
        groupEl.style.setProperty('--group-primary-light', adjustColor(group.color, 90));
        groupEl.style.setProperty('--group-primary-dark', adjustColor(group.color, -20));
        groupEl.style.setProperty('--group-primary-darker', adjustColor(group.color, -30));
        groupEl.style.setProperty('--group-primary-lightest', adjustColor(group.color, 95));

        const selCount = group.tags.filter(t => familyTagsSelectedIds.has(t.id)).length;

        groupEl.innerHTML = `
  <div class="group-header">
    <span class="group-name">${escapeHtml(group.name)}</span>
    <span class="group-count" id="count-${group.id}">
      ${selCount}/${group.tags.length}
    </span>
  </div>
  <div class="tags-wrap" id="tags-${group.id}">
    ${group.tags.map(tag => `
      <div class="tag ${familyTagsSelectedIds.has(tag.id) ? 'selected' : ''}"
           data-tag-id="${tag.id}"
           data-group-id="${group.id}"
           onclick="familyToggleTag(this)">
        <svg class="check-icon" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        ${escapeHtml(tag.label)}
      </div>
    `).join('')}
  </div>
`;
        wrapper.appendChild(groupEl);
    });
}

function familyToggleTag(el) {
    const tagId = Number(el.dataset.tagId);
    const groupId = Number(el.dataset.groupId);

    if (familyTagsSelectedIds.has(tagId)) {
        familyTagsSelectedIds.delete(tagId);
        el.classList.remove('selected');
    } else {
        familyTagsSelectedIds.add(tagId);
        el.classList.add('selected');
    }
    familyUpdateGroupCount(groupId);
    $('#count-tag').text(familyTagsSelectedIds.size);
}

function familyUpdateGroupCount(groupId) {
    const group = familyTagData.find(g => g.id === groupId);
    if (!group) return;
    const selCount = group.tags.filter(t => familyTagsSelectedIds.has(t.id)).length;
    document.getElementById(`count-${groupId}`).textContent =
        `${selCount}/${group.tags.length}`;
}




let projectTagData = [];
const projectTagSelectedIds = new Set();
const projectTagInitialSelectedIds = new Set();


async function renderTags_Project(projectId) {
    const wrapper = document.getElementById('tagSelector');
    wrapper.innerHTML = '<div class="text-center py-3">در حال بارگذاری تگ‌ها...</div>';
    projectTagSelectedIds.clear();
    projectTagInitialSelectedIds.clear();
    projectTagData = [];

    try {
        let allTags = await ajaxAuthCall('GET', '/Tag/GetAllForProject', null);
        let assignedTags = [];
        if (projectId) {
            assignedTags = await ajaxAuthCall('GET', `/Tag/GetByProject?projectId=${projectId}`, null);
        }

        assignedTags.forEach(t => projectTagSelectedIds.add(t.tagId));
        assignedTags.forEach(t => projectTagInitialSelectedIds.add(t.tagId));

        let groupMap = {};
        allTags.forEach(tag => {
            if (!groupMap[tag.groupId]) {
                groupMap[tag.groupId] = {
                    id: tag.groupId,
                    name: tag.groupTitle,
                    color: tag.groupColor,
                    tags: []
                };
            }
            groupMap[tag.groupId].tags.push({ id: tag.id, label: tag.title });
        });
        projectTagData = Object.values(groupMap);

        projectRenderTagsUI();

        $('#count-tag').text(projectTagSelectedIds.size);
    } catch (err) {
        wrapper.innerHTML = '<div class="text-center text-danger py-3">خطا در بارگذاری تگ‌ها</div>';
        console.error(err);
    }
}
function projectRenderTagsUI() {
    const wrapper = document.getElementById('tagSelector');
    wrapper.innerHTML = '';

    projectTagData.forEach(group => {
        const groupEl = document.createElement('div');
        groupEl.className = 'tag-group';
        groupEl.dataset.groupId = group.id;

        // اعمال رنگ دینامیک
        groupEl.style.setProperty('--group-primary', group.color);
        groupEl.style.setProperty('--group-primary-light', adjustColor(group.color, 90));
        groupEl.style.setProperty('--group-primary-dark', adjustColor(group.color, -20));
        groupEl.style.setProperty('--group-primary-darker', adjustColor(group.color, -30));
        groupEl.style.setProperty('--group-primary-lightest', adjustColor(group.color, 95));

        const selCount = group.tags.filter(t => projectTagSelectedIds.has(t.id)).length;

        groupEl.innerHTML = `
  <div class="group-header">
    <span class="group-name">${escapeHtml(group.name)}</span>
    <span class="group-count" id="count-${group.id}">
      ${selCount}/${group.tags.length}
    </span>
  </div>
  <div class="tags-wrap" id="tags-${group.id}">
    ${group.tags.map(tag => `
      <div class="tag ${projectTagSelectedIds.has(tag.id) ? 'selected' : ''}"
           data-tag-id="${tag.id}"
           data-group-id="${group.id}"
           onclick="projectToggleTag(this)">
        <svg class="check-icon" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        ${escapeHtml(tag.label)}
      </div>
    `).join('')}
  </div>
`;
        wrapper.appendChild(groupEl);
    });
}

function projectToggleTag(el) {
    const tagId = Number(el.dataset.tagId);
    const groupId = Number(el.dataset.groupId);

    if (projectTagSelectedIds.has(tagId)) {
        projectTagSelectedIds.delete(tagId);
        el.classList.remove('selected');
    } else {
        projectTagSelectedIds.add(tagId);
        el.classList.add('selected');
    }
    projectUpdateGroupCount(groupId);
    $('#count-tag').text(projectTagSelectedIds.size);
}
function projectUpdateGroupCount(groupId) {
    const group = projectTagData.find(g => g.id === groupId);
    if (!group) return;
    const selCount = group.tags.filter(t => projectTagSelectedIds.has(t.id)).length;
    document.getElementById(`count-${groupId}`).textContent =
        `${selCount}/${group.tags.length}`;
}

















// ─── Helper برای تولید رنگ‌های مشتق شده ─────────────────────────────────
function adjustColor(hex, percent) {
    // حذف # اگر وجود داشت
    hex = hex.replace('#', '');

    const num = parseInt(hex, 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, Math.max(0, (num >> 16) + amt));
    const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amt));
    const B = Math.min(255, Math.max(0, (num & 0x0000FF) + amt));

    return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}