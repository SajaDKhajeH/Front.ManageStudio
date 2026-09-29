<%@ Page Title="" Language="C#" MasterPageFile="~/MasPage.Master" AutoEventWireup="true" CodeFile="Calendar_For_Videographer.aspx.cs" Inherits="Calendar_For_Photographer" %>

<asp:Content ID="Content1" ContentPlaceHolderID="Head" Runat="Server">
     <link href="assets/css/fullcalendar-custom.css" rel="stylesheet" type="text/css" />
</asp:Content>
<asp:Content ID="Content2" ContentPlaceHolderID="ContentPlaceHolder1" Runat="Server">
    <div id="calendar"></div>
</asp:Content>
<asp:Content ID="Content3" ContentPlaceHolderID="End" Runat="Server">
      <script src="assets/js/index.global.min.js"></script>
    <script>

document.addEventListener('DOMContentLoaded', function () {

    const calendarEl = document.getElementById('calendar');

    // =========================
    // SAMPLE DATA
    // =========================

    const projects = [

        {
            id: 1,
            familyTitle: "خانواده احمدی",
            projectType: "فرمالیته",
            location: "عمارت رز",
            locationDesc: "ورود از درب شمالی",
            date: "2026-05-18",
            time: "16:00"
        },

        {
            id: 2,
            familyTitle: "خانواده رضایی",
            projectType: "تولد کودک",
            location: "دریاچه چیتگر",
            locationDesc: "پارکینگ غربی",
            date: "2026-05-19",
            time: "18:30"
        },

        {
            id: 3,
            familyTitle: "خانواده کریمی",
            projectType: "عقد",
            location: "باغ ایرانی",
            locationDesc: "هماهنگی با نگهبانی",
            date: "2026-05-20",
            time: "15:00"
        }

    ];

    // =========================
    // CONVERT EVENTS
    // =========================

    const events = projects.map(project => ({

        id: project.id,

        title: project.familyTitle,

        start: `${project.date}T${project.time}`,

        extendedProps: {

            familyTitle: project.familyTitle,
            projectType: project.projectType,
            location: project.location,
            locationDesc: project.locationDesc,
            time: project.time

        }

    }));

    // =========================
    // CALENDAR
    // =========================

    const calendar = new FullCalendar.Calendar(calendarEl, {

        locale: 'fa',

        direction: 'rtl',

        initialView: 'dayGridMonth',

        height: 'auto',

        firstDay: 6,

        headerToolbar: {

            right: 'prev,next today',

            center: 'title',

            left: 'dayGridMonth,timeGridWeek,listWeek'

        },

        buttonText: {

            today: 'امروز',
            month: 'ماه',
            week: 'هفته',
            list: 'لیست'

        },

        events: events,

        // =========================
        // CUSTOM EVENT UI
        // =========================

        eventContent: function(info) {

            const p = info.event.extendedProps;

            return {

                html: `

                    <div class="custom-event">

                        <div class="event-time">
                            ${p.time}
                        </div>

                        <div class="event-family">
                            ${p.familyTitle}
                        </div>

                        <div class="event-type">
                            ${p.projectType}
                        </div>

                        <div class="event-location">
                            📍 ${p.location}
                        </div>

                        <div class="event-desc">
                            ${p.locationDesc}
                        </div>

                    </div>

                `
            };
        },

        // =========================
        // EVENT CLICK
        // =========================

        eventClick: function(info){

            const p = info.event.extendedProps;

            alert(
`
خانواده: ${p.familyTitle}

نوع پروژه: ${p.projectType}

لوکیشن: ${p.location}

توضیحات:
${p.locationDesc}

ساعت:
${p.time}
`
            );

        }

    });

    calendar.render();

});

</script>
</asp:Content>

