import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { Component } from '@angular/core';

@Component({
    selector: 'performance-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Measured on a production build (Angular 22, esbuild) of an app that already uses ExhaustiveUI components, before and after adding <i>p-icon</i> with 20 common icons, compared with the icon font.</p>
            <table class="doc-table">
                <thead>
                    <tr>
                        <th>Measure</th>
                        <th>Exhaustive Icons, 20 icons</th>
                        <th>OpenNG Icons font</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Bytes downloaded</td>
                        <td>+2.1 KB gzip in the app bundle (component and CSS 1.2 KB, icons 0.9 KB)</td>
                        <td>35.1 KB woff2 font + 17 KB CSS (2.9 KB gzip), whatever the number of icons used</td>
                    </tr>
                    <tr>
                        <td>Requests</td>
                        <td>none</td>
                        <td>1 font, plus the CSS when it is not bundled</td>
                    </tr>
                    <tr>
                        <td>Render-blocking CSS</td>
                        <td>none, about 500 bytes of CSS added with the component, inlined with SSR</td>
                        <td>the icon CSS in the global stylesheet</td>
                    </tr>
                    <tr>
                        <td>Layout shift and flash</td>
                        <td>none: the svg has its size as attributes</td>
                        <td>icons are invisible until the font loads</td>
                    </tr>
                    <tr>
                        <td>One more icon</td>
                        <td>about 45 bytes gzip on average, 0 when not imported</td>
                        <td>0, every icon is always downloaded</td>
                    </tr>
                </tbody>
            </table>
            <p>
                A stroke icon is one path of about 100 bytes on average, shared by the three weights, so changing the weight costs nothing. A CI check keeps every stroke path under 700 bytes and the component under a fixed size budget, and a test
                bundles three icons to verify that the others are dropped.
            </p>
        </app-docsectiontext>
    `
})
export class PerformanceDoc {}
