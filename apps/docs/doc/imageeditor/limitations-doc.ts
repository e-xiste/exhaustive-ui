import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'limitations-doc',
    standalone: true,
    imports: [AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>ImageEditor works on the canvas of the browser, without a server and without a dependency, which sets a few limits:</p>
            <ul>
                <li>
                    the image shown while editing is at most <i>previewMaxSize</i> pixels on its longest side, 2048 by default, so that the sliders stay fluid; the export always uses the full resolution, which can take a moment for very large photos;
                </li>
                <li>the largest image is the largest canvas of the browser, about 16384 pixels on a side or 268 million pixels in Chromium and Firefox, and less on iOS Safari;</li>
                <li>a remote image needs CORS headers, and the exported file has no EXIF data: the orientation is applied, the camera details and the location are dropped;</li>
                <li>the blur uses the canvas filter of the browser where it exists and a rougher downscale elsewhere, so it can look slightly different between browsers;</li>
                <li>annotations can be moved, resized, restyled and deleted, but not rotated by the user, they follow the rotations of the image; text has a single font, size and color per annotation;</li>
                <li>the pen draws with a pointer only, every other annotation can also be added with the keyboard;</li>
                <li>there is no layer of images, no perspective correction, no curves or levels, and no healing or clone tool;</li>
                <li>during the server rendering, the editor shows its message and no image, which loads once the page runs in the browser.</li>
            </ul>
        </app-docsectiontext>
    `
})
export class LimitationsDoc {}
