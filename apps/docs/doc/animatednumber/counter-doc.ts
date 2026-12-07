import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { AnimatedNumberModule } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'counter-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A live counter that ticks every second, such as downloads or visitors. <i>trend</i> set to <i>up</i> rolls every digit forward like an odometer, even when a 9 wraps to 0. Content that moves for more than five seconds needs a way to
                stop it: the button pauses the counter.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-col items-center gap-1">
                <span class="text-surface-600 dark:text-surface-300">Downloads this year</span>
                <p-animated-number [value]="downloads()" trend="up" locale="en-US" [duration]="700" class="text-5xl font-semibold text-primary-700 dark:text-primary-300" />
            </div>
            <p-button [label]="running() ? 'Pause' : 'Resume'" severity="secondary" [outlined]="true" (onClick)="toggle()" />
        </div>
        <app-code></app-code>
    `
})
export class CounterDoc {
    downloads = signal(1287934);

    running = signal(true);

    private timer: ReturnType<typeof setInterval> | undefined;

    constructor() {
        afterNextRender(() => this.start());
        inject(DestroyRef).onDestroy(() => this.stop());
    }

    toggle() {
        if (this.running()) {
            this.stop();
            this.running.set(false);
        } else {
            this.start();
        }
    }

    private start() {
        this.stop();
        this.running.set(true);
        this.timer = setInterval(() => this.downloads.update((value) => value + Math.ceil(Math.random() * 18)), 1000);
    }

    private stop() {
        clearInterval(this.timer);
        this.timer = undefined;
    }
}
