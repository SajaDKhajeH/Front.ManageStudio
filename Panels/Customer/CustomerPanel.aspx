<%@ Page Language="C#" AutoEventWireup="true" CodeFile="CustomerPanel.aspx.cs" Inherits="AdakStudio.Panels.Customer.CustomerPanel" %>

<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>پنل مشتری - آتلیه</title>

    <link href="../../assets/css/bootstrap.rtl.min.css" rel="stylesheet">
    <link href="../../assets/plugins/global/plugins.bundle.rtl.css" rel="stylesheet" type="text/css" />
    <link href="../../assets/css/style.bundle.rtl.css" rel="stylesheet" type="text/css" />

    <!-- Icons -->
    <link rel="stylesheet" href="../../assets/css/bootstrap-iconpicker.min.css">
    <link href="styles/CustomerPanel.css" rel="stylesheet" />

</head>
<body>

    <!-- ════════════════════
     HEADER
════════════════════ -->
    <header class="client-header">
        <div class="header-inner">
            <div class="studio-logo">
                <img src="<%Response.Write(SpecialStudio.Logo); %>" alt="لوگوی آتلیه">
            </div>
            <div>
                <button onclick="logout();">خروج</button>
                <h1 id="customerName" class="client-name">در حال دریافت...</h1>
                <p class="studio-tagline"><%Response.Write(SpecialStudio.StudioName); %></p>
            </div>
        </div>
    </header>

    <!-- ════════════════════
     BODY
════════════════════ -->
    <main class="page-body">

        <!-- بدهی -->
        <div class="debt-alert" id="debtAlert" style="display: none">
            <div class="debt-info">
                <div class="debt-icon">
                    <i class="bi bi-exclamation-triangle-fill"></i>
                </div>
                <div class="debt-text">
                    <h4 id="lblDebit"></h4>
                    <p>لطفاً جهت ادامه فرآیند، بدهی خود را تسویه نمایید.</p>
                </div>
            </div>
            <button class="btn-pay" onclick="redirectToPayment(this);">
                <i class="bi bi-credit-card-2-front"></i>
                پرداخت آنلاین
            </button>
        </div>

        <!-- عنوان بخش -->
        <p class="section-title">
            <i class="bi bi-folder2-open"></i>
            پروژه‌های من
        </p>

        <!-- ══ PROJECT 1 ══ در انتظار تایید -->



        <div id="my-projects">
            <span>برای مشاهده پروژه ها، لطفاً ابتدا بدهی خود را تسویه کنید</span>

            <%--        <div class="project-card is-open" data-project="1">
            <button class="project-header" onclick="toggleProject(this)">
                <div class="project-info">
                    <div class="project-icon pending">
                        <i class="bi bi-camera-fill"></i>
                    </div>
                    <div class="project-details">
                        <h5>عکاسی صنعتی – شرکت پارس</h5>
                        <span><i class="bi bi-calendar3"></i>تحویل: ۱۴۰۵/۰۲/۱۵</span>
                    </div>
                </div>
                <div class="project-meta">
                    <span class="status-badge pending">در انتظار تایید</span>
                    <i class="bi bi-chevron-down toggle-icon"></i>
                </div>
            </button>

            <div class="project-body">

                <!-- پیام طراح -->
                <div class="designer-response">
                    <i class="bi bi-chat-left-dots-fill"></i>
                    <div>
                        <h6>پیام طراح – ویرایش دوم</h6>
                        <p>با توجه به نظرات شما، کنتراست تصاویر افزایش یافت و برخی فریم‌بندی‌ها اصلاح شدند. لطفاً مجدداً بررسی بفرمایید.</p>
                    </div>
                </div>

                <!-- گالری -->
                <div class="images-grid" id="grid-1">

                    <div class="image-card" data-image="img-1-1">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=11" alt="عکس ۱">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="image-card" data-image="img-1-2">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=12" alt="عکس ۲">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="image-card" data-image="img-1-3">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=13" alt="عکس ۳">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="image-card" data-image="img-1-4">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=14" alt="عکس ۴">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="image-card" data-image="img-1-5">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=15" alt="عکس ۵">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                    <div class="image-card" data-image="img-1-6">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=16" alt="عکس ۶">
                            <span class="image-status-badge pending">در انتظار</span>
                        </div>
                        <div class="image-actions">
                            <div class="action-row">
                                <button class="btn-action btn-approve" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                <button class="btn-action btn-reject" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                            </div>
                            <div class="reject-reason-box">
                                <textarea placeholder="دلیل رد (اختیاری)…"></textarea>
                            </div>
                        </div>
                    </div>

                </div>
                <!-- /grid-1 -->

                <!-- نوتیس -->
                <div class="global-notice info" id="notice-1">
                    <i class="bi bi-info-circle-fill"></i>
                    <p>لطفاً تمام عکس‌ها را بررسی و تایید یا رد نمایید.</p>
                </div>

                <!-- کامنت کلی -->
                <div id="overall-wrap-1" style="display: none; margin-top: 1rem;">
                    <label class="overall-comment-label" for="overall-1">
                        <i class="bi bi-pencil-square"></i>توضیح کلی برای طراح (اختیاری):
                    </label>
                    <textarea class="overall-comment-box" id="overall-1" placeholder="اگر نکته‌ای دارید اینجا بنویسید…"></textarea>
                </div>

                <!-- ثبت -->
                <div class="submit-row">
                    <button class="btn-submit" onclick="submitReview(1)">
                        <i class="bi bi-send-fill"></i>
                        ثبت نظرات
                    </button>
                </div>

            </div>
        </div>--%>

            <%--        <!-- ══ PROJECT 2 ══ تکمیل شده -->
        <div class="project-card" data-project="2">
            <button class="project-header" onclick="toggleProject(this)">
                <div class="project-info">
                    <div class="project-icon completed">
                        <i class="bi bi-check2-circle"></i>
                    </div>
                    <div class="project-details">
                        <h5>عکاسی محصولات – کاتالوگ بهاره</h5>
                        <span><i class="bi bi-calendar3"></i>تحویل: ۱۴۰۵/۰۱/۲۰</span>
                    </div>
                </div>
                <div class="project-meta">
                    <span class="status-badge completed">تکمیل شده</span>
                    <i class="bi bi-chevron-down toggle-icon"></i>
                </div>
            </button>

            <div class="project-body">
                <div class="designer-response">
                    <i class="bi bi-check-circle-fill" style="color: #48bb78"></i>
                    <div>
                        <h6>پروژه با موفقیت تحویل داده شد</h6>
                        <p>از اعتماد شما سپاسگزاریم. امیدواریم از نتیجه راضی باشید.</p>
                    </div>
                </div>
                <div class="images-grid">
                    <div class="image-card approved">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=21" alt="">
                            <span class="image-status-badge approved">تایید شده</span>
                        </div>
                    </div>
                    <div class="image-card approved">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=22" alt="">
                            <span class="image-status-badge approved">تایید شده</span>
                        </div>
                    </div>
                    <div class="image-card approved">
                        <div class="image-preview" onclick="openLightbox(this)">
                            <img src="https://picsum.photos/600/450?random=23" alt="">
                            <span class="image-status-badge approved">تایید شده</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>


        <!-- ══ PROJECT 3 ══ در حال انجام -->
        <div class="project-card" data-project="3">
            <button class="project-header" onclick="toggleProject(this)">
                <div class="project-info">
                    <div class="project-icon processing">
                        <i class="bi bi-gear-wide-connected"></i>
                    </div>
                    <div class="project-details">
                        <h5>فیلمبرداری مراسم عروسی</h5>
                        <span><i class="bi bi-calendar3"></i>تحویل: ۱۴۰۵/۰۳/۰۱</span>
                    </div>
                </div>
                <div class="project-meta">
                    <span class="status-badge processing">در حال انجام</span>
                    <i class="bi bi-chevron-down toggle-icon"></i>
                </div>
            </button>

            <div class="project-body">
                <div class="empty-state">
                    <i class="bi bi-hourglass-split"></i>
                    <h5>در حال آماده‌سازی</h5>
                    <p>فایل‌ها پس از اتمام پست‌پروداکشن بارگذاری می‌شوند.</p>
                </div>
            </div>
        </div>--%>
        </div>

    </main>

    <!-- LIGHTBOX -->
    <div class="lightbox-overlay" id="lightbox" onclick="closeLightbox(event)">
        <button class="lightbox-close" onclick="closeLightbox()"><i class="bi bi-x-lg"></i></button>
        <img class="lightbox-img" id="lightboxImg" src="" alt="">
    </div>

    <script>
        let baseUrl = '<%=Constants.BaseApiUrl%>';
    </script>
    <script src="../../assets/js/main.js?v=<%=Constants.Version%>"></script>

    <script>
        /* ─── Accordion ─── */
        function toggleProject(btn) {
            const card = btn.closest('.project-card');
            const isOpen = card.classList.contains('is-open');
            document.querySelectorAll('.project-card').forEach(c => c.classList.remove('is-open'));
            if (!isOpen) card.classList.add('is-open');
        }

        /* ─── تایید ─── */
        function approveImg(btn) {
            const card = btn.closest('.image-card');
            const badge = card.querySelector('.image-status-badge');
            const rejectBtn = card.querySelector('.btn-reject');
            const reasonBox = card.querySelector('.reject-reason-box');

            card.classList.add('approved');
            card.classList.remove('rejected');
            badge.className = 'image-status-badge approved';
            badge.textContent = 'تایید شده';

            btn.classList.add('is-active');
            rejectBtn.classList.remove('is-active');
            reasonBox.classList.remove('show');

            const projectId = btn.dataset.projectId;
            const el = document.getElementById(`div-submit-review-${projectId}`);
            if (el) el.classList.remove('d-none');

            updateNotice(card);
        }

        function rejectImgReasonChange(projectId) {
            const el = document.getElementById(`div-submit-review-${projectId}`);
            if (el) el.classList.remove('d-none');
        }

        /* ─── رد ─── */
        function rejectImg(btn) {
            const card = btn.closest('.image-card');
            const badge = card.querySelector('.image-status-badge');
            const approveBtn = card.querySelector('.btn-approve');
            const reasonBox = card.querySelector('.reject-reason-box');

            card.classList.add('rejected');
            card.classList.remove('approved');
            badge.className = 'image-status-badge rejected';
            badge.textContent = 'رد شده';

            btn.classList.add('is-active');
            approveBtn.classList.remove('is-active');
            reasonBox.classList.add('show');
            reasonBox.querySelector('textarea').focus();

            const projectId = btn.dataset.projectId;
            const el = document.getElementById(`div-submit-review-${projectId}`);
            if (el) el.classList.remove('d-none');

            updateNotice(card);
        }

        /* ─── به‌روزرسانی نوتیس ─── */
        function updateNotice(anyCard) {
            const grid = anyCard.closest('.images-grid');
            const projectCard = anyCard.closest('.project-card');
            const pid = projectCard.dataset.project;
            const noticeEl = document.getElementById('notice-' + pid);
            const overallWrap = document.getElementById('overall-wrap-' + pid);
            if (!noticeEl) return;

            const all = grid.querySelectorAll('.image-card');
            const approved = grid.querySelectorAll('.image-card.approved');
            const rejected = grid.querySelectorAll('.image-card.rejected');
            const pending = all.length - approved.length - rejected.length;

            if (approved.length === all.length && all.length > 0) {
                noticeEl.className = 'global-notice all-ok';
                noticeEl.innerHTML = `<i class="bi bi-check-circle-fill"></i><p>عالی! تمام ${all.length} عکس تایید شدند.</p>`;
                if (overallWrap) overallWrap.style.display = 'none';
            } else if (rejected.length > 0 && pending === 0) {
                noticeEl.className = 'global-notice warning';
                noticeEl.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i><p>${rejected.length} عکس رد شده — می‌توانید توضیح کلی اضافه کنید.</p>`;
                if (overallWrap) overallWrap.style.display = 'block';
            } else if (rejected.length > 0) {
                noticeEl.className = 'global-notice warning';
                noticeEl.innerHTML = `<i class="bi bi-exclamation-circle-fill"></i><p>${rejected.length} عکس رد شده — هنوز ${pending} عکس بررسی‌نشده باقی است.</p>`;
                if (overallWrap) overallWrap.style.display = 'block';
            } else {
                noticeEl.className = 'global-notice info';
                noticeEl.innerHTML = `<i class="bi bi-info-circle-fill"></i><p>لطفاً تمام عکس‌ها را بررسی نمایید (${pending} عکس باقی‌مانده).</p>`;
                if (overallWrap) overallWrap.style.display = 'none';
            }
        }

        /* ─── ثبت نهایی ─── */
        async function submitReview(button, pid) {
            const grid = document.getElementById('grid-' + pid);
            if (!grid) return;

            const all = grid.querySelectorAll('.image-card');
            const approved = grid.querySelectorAll('.image-card.approved');
            const rejected = grid.querySelectorAll('.image-card.rejected');

            if (approved.length + rejected.length < all.length) {
                alert('⚠️ لطفاً ابتدا تمام عکس‌ها را بررسی کنید!');
                return;
            }

            const payload = {
                projectId: pid,
                approved: [],
                rejected: [],
                overallNote: (document.getElementById('overall-' + pid)?.value || '').trim()
            };

            all.forEach(card => {
                const id = card.dataset.image;
                if (card.classList.contains('approved')) {
                    payload.approved.push(id);
                } else {
                    payload.rejected.push({ id, reason: card.querySelector('textarea')?.value.trim() || '' });
                }
            });


            const btn = button;
            const defaultText = btn.innerHTML;

            function setDisable() {
                btn.setAttribute('disabled', 'disabled');
                btn.textContent = 'لطفاً منتظر بمانید ...';
            }

            function setEnable() {
                btn.removeAttribute('disabled');
                btn.innerHTML = defaultText;
            }

            setDisable();

            const apiUrl = `${baseUrl}/Project/SaveCustomerReactions`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${jwtToken}`
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok && !(await isApiEnvelope(response))) {
                    setEnable();
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                const res = await response.json();

                if (!res.success) {
                    setEnable();
                    alert(res.message);
                    return;
                }
                alert(payload.rejected.length === 0
                    ? '✅ تمام عکس‌ها با موفقیت تایید شدند!'
                    : `✅ نظرات ثبت شد (${payload.rejected.length} رد، ${payload.approved.length} تایید)`
                );
                setEnable();
            } catch (error) {
                setEnable();
                console.error("خطا در فراخوانی API:", error);
            }
        }

        /* ─── پرداخت ─── */
        async function redirectToPayment(button) {
            const btn = button;
            const defaultText = btn.innerHTML;

            function setDisable() {
                btn.setAttribute('disabled', 'disabled');
                btn.textContent = 'لطفاً منتظر بمانید ...';
            }

            function setEnable() {
                btn.removeAttribute('disabled');
                btn.innerHTML = defaultText;
            }

            setDisable();
            const apiUrl = `${baseUrl}/PaymentGateway/CreateCustomerPayment`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${jwtToken}`
                    }
                });

                if (!response.ok && !(await isApiEnvelope(response))) {
                    setEnable();
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                const res = await response.json();

                if (!res.success) {
                    setEnable();
                    alert(res.message);
                    return;
                }

                const gatewayUrl = res.data;
                setTimeout(function () {
                    window.location.href = gatewayUrl;
                }, 110);

                setTimeout(function () {
                    setEnable();
                }, 5000);
            } catch (error) {
                setEnable();
                console.error("خطا در فراخوانی API:", error);
            }
        }

        /* ─── Lightbox ─── */
        function openLightbox(previewDiv) {
            document.getElementById('lightboxImg').src = previewDiv.querySelector('img').src;
            document.getElementById('lightbox').classList.add('show');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox(e) {
            if (e && e.target !== document.getElementById('lightbox') && !e.target.closest('.lightbox-close')) return;
            document.getElementById('lightbox').classList.remove('show');
            document.body.style.overflow = '';
        }

        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
    </script>

    <script>
        // A non-2xx response may still carry the Result envelope (business failure) — let callers parse it
        // like a normal response. An expired/invalid token (401) ends the customer session.
        async function isApiEnvelope(response) {
            if (response.status === 401) {
                logout();
                return false;
            }
            try {
                const json = await response.clone().json();
                return !!json && json.success === false && 'message' in json;
            } catch (e) {
                return false;
            }
        }
        function isJwtExpired(token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
                return !payload.exp || payload.exp * 1000 <= Date.now();
            } catch (e) {
                return true;
            }
        }

        let jwtToken = '';
        document.addEventListener("DOMContentLoaded", async function () {
            let customerLoginJson = getLocalStorage('login-customer');
            let logout = true;
            if (customerLoginJson) {
                let customerLogin = JSON.parse(customerLoginJson);
                if (customerLogin.token && !isJwtExpired(customerLogin.token)) {
                    //ok
                    logout = false;
                    jwtToken = customerLogin.token;
                    let customerNameElement = document.getElementById('customerName');
                    if (customerNameElement) {
                        customerNameElement.textContent = customerLogin.customerName || '';

                        await getSettingAsync();

                        getPaymentInfo();
                        getProjects();
                    }
                }
            }

            if (logout) {
                window.location.href = "/Logout.aspx";
            }
        });

    </script>

    <script>
        function getLocalStorage(key) {
            let cache = localStorage.getItem(key);
            if (cache == null)
                return null;
            let data = JSON.parse(cache);
            return data.data;
        }
    </script>

    <script>
        async function getProjects() {
            const apiUrl = `${baseUrl}/Project/GetCustomerProjects`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'GET', // یا 'POST', 'PUT', 'DELETE' بسته به نیاز شما
                    headers: {
                        'Content-Type': 'application/json',
                        // اضافه کردن توکن به هدر Authorization با پیشوند Bearer
                        'Authorization': `Bearer ${jwtToken}`
                    }
                });

                // بررسی اینکه آیا پاسخ سرور موفقیت‌آمیز بوده است (کدهای سری 200)
                if (!response.ok && !(await isApiEnvelope(response))) {
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                // تبدیل پاسخ به فرمت JSON
                const res = await response.json();

                if (!res.success) {
                    alert(res.message);
                    return;
                }

                const data = res.data;


                const debtAlert = document.getElementById('debtAlert');
                const lblDebit = document.getElementById('lblDebit');

                if (data.debitPrice === 0) {
                    if (debtAlert) {
                        debtAlert.style.display = 'none';
                    }
                } else {
                    if (debtAlert) {
                        debtAlert.style.display = 'block';
                    }
                    if (lblDebit) {
                        lblDebit.textContent = `مبلغ قابل پرداخت: ${persianCurrencyFormatted(data.debitPrice)} تومان`;
                    }
                }



                const projects = data.projects;



                let html = '';
                for (var i = 0; i < projects.length; i++) {
                    const project = projects[i];
                    const projectId = Number(project.id) || 0;

                    const picturesHTML = generatePicturesHTML(project);

                    html +=
                        `
<div class="project-card is-open" data-project="1">
     <button class="project-header" onclick="toggleProject(this)">
         <div class="project-info">
             <div class="project-icon" style="background-color:${escapeHtml(safeColor(project.statusColor))}">
                 <i class="bi bi-camera-fill"></i>
             </div>
             <div class="project-details">
                 <h5>${escapeHtml(project.title)}</h5>
                 <span><i class="bi bi-calendar3"></i>تحویل: ${escapeHtml(project.deliverDate ? convertEnglishToPersianNumbers(project.deliverDate) : 'نامشخص')}</span>
             </div>
         </div>
         <div class="project-meta">
             <span class="status-badge" style="background-color:${escapeHtml(safeColor(project.statusColor))}">${escapeHtml(project.statusTitle)}</span>
             <i class="bi bi-chevron-down toggle-icon"></i>
         </div>
     </button>

     <div class="project-body">

         <!-- پیام طراح -->
         <!-- 
         <div class="designer-response">
             <i class="bi bi-chat-left-dots-fill"></i>
             <div>
                 <h6>پیام طراح – ویرایش دوم</h6>
                 <p>با توجه به نظرات شما، کنتراست تصاویر افزایش یافت و برخی فریم‌بندی‌ها اصلاح شدند. لطفاً مجدداً بررسی بفرمایید.</p>
             </div>
         </div>
         -->

            ${picturesHTML}

         <!-- کامنت کلی -->
         <div id="overall-wrap-1" style="display: none; margin-top: 1rem;">
             <label class="overall-comment-label" for="overall-${projectId}">
                 <i class="bi bi-pencil-square"></i>توضیح کلی برای طراح (اختیاری):
             </label>
             <textarea class="overall-comment-box" id="overall-${projectId}" placeholder="اگر نکته‌ای دارید اینجا بنویسید…"></textarea>
         </div>

         <!-- ثبت -->
         <div id="div-submit-review-${projectId}" class="submit-row d-none">
             <button class="btn-submit" onclick="submitReview(this, ${projectId})">
                 <i class="bi bi-send-fill"></i>
                 ثبت نظرات
             </button>
         </div>
     </div>
 </div>
                        `;
                }
                // در اینجا می‌توانید داده‌ها را در صفحه نمایش دهید
                document.getElementById('my-projects').innerHTML = html;

            } catch (error) {
                console.error("خطا در فراخوانی API:", error);
            }
        }


        function generatePicturesHTML(project) {
            const projectId = Number(project.id) || 0;
            let pictures = '';
            if (project.pictures && project.pictures.length > 0) {
                pictures = `<div class="images-grid" id="grid-${projectId}">`;
                for (var i = 0; i < project.pictures.length; i++) {
                    const pic = project.pictures[i];
                    let status = '';
                    let statusBadge = '';
                    let rejectionReason = '';
                    if (pic.hasFeedback) {
                        if (pic.isApproved) {
                            statusBadge = 'approved';
                            status = `<span class="image-status-badge approved">تایید شده</span>`;
                        } else {
                            rejectionReason = pic.rejectionReason;
                            status = `<span class="image-status-badge rejected">رد شده</span>`;
                            statusBadge = 'rejected';
                        }
                    } else {
                        status = `<span class="image-status-badge pending">در انتظار</span>`;
                    }
                    pictures +=
                        `
                         <div class="image-card ${statusBadge}" data-image="${escapeHtml(pic.id)}">
                             <div class="image-preview" onclick="openLightbox(this)">
                                 <img src="${escapeHtml(safeImageUrl(pic.url))}" alt="${escapeHtml(pic.title)}">
                                 ${status}
                             </div>
                             <div class="image-actions">
                                 <div class="action-row">
                                     <button class="btn-action btn-approve" data-project-id="${projectId}" onclick="approveImg(this)"><i class="bi bi-check-lg"></i>تایید</button>
                                     <button class="btn-action btn-reject" data-project-id="${projectId}" onclick="rejectImg(this)"><i class="bi bi-x-lg"></i>رد</button>
                                 </div>
                                 <div class="reject-reason-box ${(rejectionReason ? 'show' : '')}">
                                     <textarea oninput="rejectImgReasonChange(${projectId})" placeholder="دلیل رد (اختیاری)…">${escapeHtml(rejectionReason)}</textarea>
                                 </div>
                             </div>
                         </div>
                `;
                }
                pictures += `</div>`;

                pictures += `
                <!-- نوتیس -->
                <div class="global-notice info" id="notice-${projectId}">
                    <i class="bi bi-info-circle-fill"></i>
                    <p>لطفاً تمام عکس‌ها را بررسی و تایید یا رد نمایید.</p>
                </div>`;
            }
            return pictures;
        }

        function safeColor(value) {
            const color = String(value || '').trim();
            return /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,20}|rgba?\([0-9.,\s%]+\))$/.test(color) ? color : 'transparent';
        }

        function safeImageUrl(value) {
            try {
                const url = new URL(String(value || ''), window.location.href);
                return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
            } catch (e) {
                return '';
            }
        }

        async function getPaymentInfo() {
            return;
            const apiUrl = "https://api.example.com/v1/user/profile";

            try {
                const response = await fetch(apiUrl, {
                    method: 'GET', // یا 'POST', 'PUT', 'DELETE' بسته به نیاز شما
                    headers: {
                        'Content-Type': 'application/json',
                        // اضافه کردن توکن به هدر Authorization با پیشوند Bearer
                        'Authorization': `Bearer ${jwtToken}`
                    }
                });

                // بررسی اینکه آیا پاسخ سرور موفقیت‌آمیز بوده است (کدهای سری 200)
                if (!response.ok && !(await isApiEnvelope(response))) {
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                // تبدیل پاسخ به فرمت JSON
                const data = await response.json();

                // در اینجا می‌توانید داده‌ها را در صفحه نمایش دهید
                // document.getElementById('username').textContent = data.name;

            } catch (error) {
                console.error("خطا در فراخوانی API:", error);
            }
        }
    </script>

    <script>
        async function fetchData(route, successAction, failedAction) {

            const apiUrl = `${baseUrl}${route}`;

            try {
                const response = await fetch(apiUrl, {
                    method: 'GET', // یا 'POST', 'PUT', 'DELETE' بسته به نیاز شما
                    headers: {
                        'Content-Type': 'application/json',
                        // اضافه کردن توکن به هدر Authorization با پیشوند Bearer
                        'Authorization': `Bearer ${jwtToken}`
                    }
                });

                // بررسی اینکه آیا پاسخ سرور موفقیت‌آمیز بوده است (کدهای سری 200)
                if (!response.ok && !(await isApiEnvelope(response))) {
                    throw new Error(`خطای سرور: ${response.status} - ${response.statusText}`);
                }

                // تبدیل پاسخ به فرمت JSON
                const data = await response.json();
                successAction(data);

                // در اینجا می‌توانید داده‌ها را در صفحه نمایش دهید
                // document.getElementById('username').textContent = data.name;

            } catch (error) {
                if (failedAction)
                    failedAction(error);
                else
                    console.error(error);
            }
        }
    </script>


    <script>
        let isToman = true;
        let currency = 'تومان';
        async function getSettingAsync() {
            await fetchData('/Setting/IsToman', function (res) {
                settingJson = JSON.stringify({
                    isToman: res
                });

                let setting = JSON.parse(settingJson);
                isToman = setting.isToman;
                currency = isToman ? 'تومان' : 'ریال';
            });

        }
    </script>

    <script>
        function persianCurrencyFormatted(amount) {
            return convertEnglishToPersianNumbers((new Intl.NumberFormat().format(amount)).toString())
        };
    </script>

    <script>
        function logout() {
            try {
                localStorage.removeItem('login-customer');
            }
            catch {

            }
            window.location.reload();
        }
    </script>

</body>
</html>

