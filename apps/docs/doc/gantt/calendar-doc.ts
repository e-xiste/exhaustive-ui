import { Component } from '@angular/core';
import { GanttCalendar, GanttLabels, GanttModule, GanttTask } from '@exhaustive-ui/core/gantt';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'calendar-doc',
    standalone: true,
    imports: [GanttModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                Durations count working days. <i>calendar</i> sets the <i>workingDays</i> of the week, 0 for Sunday to 6 for Saturday, and the <i>holidays</i>; the working days default to the days outside the weekend of the locale, so Friday and
                Saturday are off in Arabic. <i>calendarDays: true</i> counts every day instead. The dates, the week numbers and the first day of the week follow the locale.
            </p>
            <p>
                The first chart is in French, with the bank holidays of the end of the year; the second is in Arabic, from right to left, with a Friday and Saturday weekend. A few texts are given here with <i>labels</i>; the locale files of
                <i>@exhaustive-ui/locale</i> translate all of them in 62 languages.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-6">
            <p-gantt [tasks]="tasks" [calendar]="frenchCalendar" locale="fr-FR" viewMode="day" [showToolbar]="false" [listWidth]="260" scrollHeight="14rem" ariaLabel="Planning" [labels]="frenchLabels" />
            <div dir="rtl">
                <p-gantt [tasks]="arabicTasks" locale="ar-EG" viewMode="day" [showToolbar]="false" [listWidth]="260" scrollHeight="14rem" ariaLabel="الخطة" [labels]="arabicLabels" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class CalendarDoc {
    frenchLabels: Partial<GanttLabels> = {
        task: 'Tâche',
        start: 'Début',
        duration: 'Durée',
        durationShort: '{count, plural, one {# j} other {# j}}',
        hint: 'Faites glisser une barre pour la déplacer, son extrémité pour changer sa durée. Clavier : Alt avec les flèches.'
    };

    arabicLabels: Partial<GanttLabels> = {
        task: 'المهمة',
        start: 'البداية',
        duration: 'المدة',
        durationShort: '{count, plural, zero {# ي} one {# ي} two {# ي} few {# ي} many {# ي} other {# ي}}',
        hint: 'اسحب شريطًا لنقله، أو طرفه لتغيير مدته. لوحة المفاتيح: Alt مع الأسهم.'
    };

    frenchCalendar: GanttCalendar = {
        holidays: [new Date(new Date().getFullYear(), 11, 25), new Date(new Date().getFullYear() + 1, 0, 1)]
    };

    tasks: GanttTask[] = [
        { id: 1, name: 'Rédaction', start: this.day(0), duration: 6 },
        { id: 2, name: 'Relecture', start: this.day(6), duration: 4 }
    ];

    arabicTasks: GanttTask[] = [
        { id: 1, name: 'التصميم', start: this.day(0), duration: 6 },
        { id: 2, name: 'التطوير', start: this.day(6), duration: 4 }
    ];

    /** A day counted from the Monday of last week, so that the plan is always around today. */
    private day(offset: number): Date {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 + offset);
    }
}
