import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Code } from '@/domain/code';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'accessibility-doc',
    standalone: true,
    imports: [AppCode, AppDocSectionText, RouterLink],
    template: ` <div>
        <app-docsectiontext>
            <h3>Screen Reader</h3>
            <p>
                The player is a <i>region</i> named "Video player" or "Audio player"; <i>ariaLabel</i> and <i>ariaLabelledBy</i> give it the name of the media. Every button has a name that follows its state, "Play" or "Pause", "Mute" or "Unmute",
                "Fullscreen" or "Exit fullscreen", and the speed button includes the current speed, which it also displays.
            </p>
            <p>
                The seek and volume controls follow the slider pattern: the <i>slider</i> role with <i>aria-valuemin</i>, <i>aria-valuemax</i> and <i>aria-valuenow</i>, and an <i>aria-valuetext</i> that reads the position as a duration, "1 minute 5
                seconds of 3 minutes", followed by the current chapter, and the volume as a percentage or "Muted". The speed, captions and chapters menus follow the menu button pattern, with <i>menuitemradio</i> items whose <i>aria-checked</i> marks
                the current choice.
            </p>
            <p>
                A polite live region announces the changes that have no other feedback: playing, paused and ended, a jump made with a shortcut, the volume changed with the arrow keys, muted and unmuted, a new speed, captions on and off, a chapter,
                and errors. Every text comes from <i>labels</i> or from the <i>mediaPlayer</i> section of the <a [routerLink]="'/guides/i18n'" fragment="component-texts">translation</a>, such as
                <i>provideExhaustive({{ '{' }} translation: {{ '{' }} mediaPlayer: {{ '{' }} play: 'Lire' {{ '}' }} {{ '}' }} {{ '}' }})</i>; the times read aloud use the ICU plural messages <i>hours</i>, <i>minutes</i> and <i>seconds</i>. Captions
                are displayed by the component, in the language of their track, and the play indicator over the video is hidden from assistive technologies, as are the time tooltip and the loading spinner.
            </p>
            <p>
                The controls of a playing video fade out without activity but stay in the page: they come back on any pointer move or key press, and stay visible while the keyboard focus is in them, while a menu is open and while a slider is dragged.
            </p>
        </app-docsectiontext>

        <app-code [code]="code" [hideToggleCode]="true" [hideCodeSandbox]="true" [hideStackBlitz]="true"></app-code>

        <h3>Keyboard Support</h3>
        <p>The shortcuts work when the focus is anywhere in the player, including after a click on the video, except in a menu and in a text field of a custom template. Space and Enter keep activating the focused button.</p>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Moves the focus through the buttons, the sliders and the menu buttons of the controls.</td>
                    </tr>
                    <tr>
                        <td><i>space</i> / <i>k</i></td>
                        <td>Plays or pauses.</td>
                    </tr>
                    <tr>
                        <td><i>left arrow</i> / <i>right arrow</i></td>
                        <td>Moves back or forward by <i>seekStep</i>, 5 seconds by default; on the volume slider, lowers or raises the volume by 5%. Reversed in a right-to-left page.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i> / <i>down arrow</i></td>
                        <td>Raises or lowers the volume by 5%; on the seek slider, moves forward or back by <i>seekStep</i>.</td>
                    </tr>
                    <tr>
                        <td><i>j</i> / <i>l</i></td>
                        <td>Moves back or forward by <i>jumpStep</i>, 10 seconds by default.</td>
                    </tr>
                    <tr>
                        <td><i>page up</i> / <i>page down</i></td>
                        <td>On the seek slider, moves forward or back by <i>jumpStep</i>; on the volume slider, by 10%.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>Moves to the start or to the end; on the volume slider, sets the volume to 0 or 100%.</td>
                    </tr>
                    <tr>
                        <td><i>0</i> to <i>9</i></td>
                        <td>Moves to 0% to 90% of the media.</td>
                    </tr>
                    <tr>
                        <td><i>m</i></td>
                        <td>Mutes or unmutes.</td>
                    </tr>
                    <tr>
                        <td><i>c</i></td>
                        <td>Turns the captions off, or back on with the last track, else the track in the language of the application, else the first one.</td>
                    </tr>
                    <tr>
                        <td><i>f</i></td>
                        <td>Enters or leaves fullscreen, for a video in a browser that supports it.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <h3>Menu Button Keyboard Support</h3>
        <div class="doc-tablewrapper" tabindex="0">
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>Function</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><i>enter</i> / <i>space</i> / <i>down arrow</i></td>
                        <td>On a menu button, opens the menu and focuses the checked item.</td>
                    </tr>
                    <tr>
                        <td><i>up arrow</i></td>
                        <td>On a menu button, opens the menu and focuses the last item.</td>
                    </tr>
                    <tr>
                        <td><i>down arrow</i> / <i>up arrow</i></td>
                        <td>In a menu, focuses the next or the previous item, wrapping around.</td>
                    </tr>
                    <tr>
                        <td><i>home</i> / <i>end</i></td>
                        <td>In a menu, focuses the first or the last item.</td>
                    </tr>
                    <tr>
                        <td><i>any character</i></td>
                        <td>In a menu, focuses the next item that starts with it.</td>
                    </tr>
                    <tr>
                        <td><i>enter</i> / <i>space</i></td>
                        <td>Chooses the focused item, closes the menu and returns the focus to its button.</td>
                    </tr>
                    <tr>
                        <td><i>escape</i></td>
                        <td>Closes the menu and returns the focus to its button.</td>
                    </tr>
                    <tr>
                        <td><i>tab</i></td>
                        <td>Closes the menu and moves the focus to the next control.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>`
})
export class AccessibilityDoc {
    code: Code = {
        html: `<h2 id="lesson-title">Lesson 3: shapes</h2>
<p-media-player [sources]="sources" [tracks]="tracks" ariaLabelledBy="lesson-title" />

<p-media-player type="audio" src="/podcast.mp3" ariaLabel="Episode 12" [labels]="{ play: 'Lire', pause: 'Pause', seek: 'Position' }" />`
    };
}
