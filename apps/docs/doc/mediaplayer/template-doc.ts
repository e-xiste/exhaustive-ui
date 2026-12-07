import { Component } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { MediaPlayerModule, MediaPlayerSource } from '@exhaustive-ui/core/mediaplayer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [MediaPlayerModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                The <i>start</i> and <i>end</i> templates add buttons to the bar, after the time and before the menus. The <i>controls</i> template replaces the whole bar. They receive the state of the player as implicit variable, with
                <i>playing</i>, <i>currentTime</i>, <i>duration</i>, <i>volume</i>, <i>muted</i>, <i>chapter</i>..., and the <i>player</i> to call its methods. Give your buttons a visible or accessible name; the keyboard shortcuts keep working with
                custom controls.
            </p>
        </app-docsectiontext>
        <div class="card grid gap-6 lg:grid-cols-2">
            <p-media-player [sources]="sources" [showSpeed]="false" ariaLabel="Clip with extra buttons">
                <ng-template #start let-player="player">
                    <button type="button" class="p-mediaplayer-button" (click)="player.skip(-10)">Back 10 s</button>
                    <button type="button" class="p-mediaplayer-button" (click)="player.skip(10)">Forward 10 s</button>
                </ng-template>
            </p-media-player>
            <p-media-player [sources]="sources" [autoHide]="false" ariaLabel="Clip with custom controls">
                <ng-template #controls let-state let-player="player">
                    <div class="flex items-center gap-3 px-1">
                        <p-button [label]="state.playing ? 'Pause' : 'Play'" [icon]="state.playing ? 'pi pi-pause' : 'pi pi-play'" size="small" (onClick)="player.togglePlay()" />
                        <span class="text-sm tabular-nums">{{ state.currentTime.toFixed(1) }} / {{ state.duration.toFixed(1) }} s</span>
                        <p-button [label]="state.muted ? 'Unmute' : 'Mute'" size="small" severity="secondary" (onClick)="player.toggleMute()" class="ms-auto" />
                    </div>
                </ng-template>
            </p-media-player>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    sources: MediaPlayerSource[] = [
        { src: '/demo/media/sample.webm', type: 'video/webm' },
        { src: '/demo/media/sample.mp4', type: 'video/mp4' }
    ];
}
