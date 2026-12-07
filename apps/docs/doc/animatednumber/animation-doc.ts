import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnimatedNumberAnimation, AnimatedNumberModule, AnimatedNumberTrend } from '@exhaustive-ui/core/animatednumber';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'animation-doc',
    standalone: true,
    imports: [AnimatedNumberModule, ButtonModule, SelectButtonModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>animation</i> chooses how the number moves: <i>roll</i>, the default, slides each digit column to its new digit; <i>count</i> counts through the values in between, rounded to the precision of the final value, while the number keeps
                the width of its widest value; <i>none</i> shows the new value at once. <i>duration</i> is in milliseconds and <i>easing</i> takes any CSS easing function.
            </p>
            <p>
                <i>trend</i> sets the direction of the roll: <i>auto</i> rolls up when the value increases and down when it decreases, <i>up</i> always rolls up like an odometer, and <i>down</i> always rolls down like a countdown. The
                <i>onAnimationStart</i> and <i>onAnimationEnd</i> events tell when an animation runs.
            </p>
        </app-docsectiontext>
        <div class="card flex flex-col items-center gap-6">
            <div class="flex flex-wrap justify-center gap-6">
                <div class="flex flex-col items-center gap-2">
                    <span id="animatednumber-animation-label" class="text-sm text-muted-color">Animation</span>
                    <p-select-button [options]="animations" [ngModel]="animation()" (ngModelChange)="animation.set($event)" [allowEmpty]="false" ariaLabelledBy="animatednumber-animation-label" />
                </div>
                <div class="flex flex-col items-center gap-2">
                    <span id="animatednumber-trend-label" class="text-sm text-muted-color">Trend</span>
                    <p-select-button [options]="trends" [ngModel]="trend()" (ngModelChange)="trend.set($event)" [allowEmpty]="false" ariaLabelledBy="animatednumber-trend-label" />
                </div>
            </div>
            <p-animated-number
                [value]="value()"
                [animation]="animation()"
                [trend]="trend()"
                [duration]="1200"
                locale="en-US"
                [format]="{ maximumFractionDigits: 2 }"
                class="text-5xl font-semibold"
                (onAnimationStart)="running.set(true)"
                (onAnimationEnd)="running.set(false)"
            />
            <span class="text-sm text-muted-color">{{ running() ? 'Animating' : 'Idle' }}</span>
            <div class="flex flex-wrap justify-center gap-2">
                <p-button label="Increase" severity="secondary" [outlined]="true" (onClick)="value.set(round(value() + 13.37))" />
                <p-button label="Decrease" severity="secondary" [outlined]="true" (onClick)="value.set(round(value() - 13.37))" />
                <p-button label="Random" (onClick)="value.set(round(Math.random() * 10000))" />
            </div>
        </div>
        <app-code></app-code>
    `
})
export class AnimationDoc {
    Math = Math;

    value = signal(4096.5);

    animation = signal<AnimatedNumberAnimation>('roll');

    trend = signal<AnimatedNumberTrend>('auto');

    running = signal(false);

    animations: AnimatedNumberAnimation[] = ['roll', 'count', 'none'];

    trends: AnimatedNumberTrend[] = ['auto', 'up', 'down'];

    round(value: number) {
        return Math.round(value * 100) / 100;
    }
}
