import { Component } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { checkCircle, timesCircle } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'colors-doc',
    standalone: true,
    imports: [SvgIcon, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Colors on a web page should aim a contrast ratio of at least <strong>4.5:1</strong> and consider a selection of colors that do not cause vibration.</p>
            <h3>Good Contrast</h3>
            <p>Color contrast between the background and the foreground content should be sufficient enough to ensure readability. Example below displays two cases with good and bad samples.</p>

            <div class="flex">
                <div class="h-32 w-32 flex justify-center items-center mr-8 font-bold bg-blue-600" style="border-radius: 10px;">
                    <span class="text-white">GOOD</span>
                </div>
                <div
                    role="img"
                    aria-label="Bad sample: white text on a light blue background, contrast below 4.5:1"
                    data-label="BAD"
                    class="h-32 w-32 flex justify-center items-center mr-8 font-bold bg-blue-400 text-white before:content-[attr(data-label)]"
                    style="border-radius: 10px;"
                ></div>
            </div>

            <h3>Vibration</h3>
            <p>Color vibration is leads to an illusion of motion due to choosing colors that have low visibility against each other. Color combinations need to be picked with caution to avoid vibration.</p>

            <div class="flex">
                <div
                    role="img"
                    aria-label="Vibrating sample: blue text on a pink background"
                    data-label="VIBRATE"
                    class="h-32 w-32 flex justify-center items-center mr-8 font-bold bg-pink-500 text-blue-500 before:content-[attr(data-label)]"
                    style="border-radius: 10px;"
                ></div>
            </div>

            <h3>Dark Mode</h3>
            <p>Highly saturated colors should be avoided when used within a dark design scheme as they cause eye strain. Instead desaturated colors should be preferred.</p>

            <div class="flex">
                <div
                    role="img"
                    aria-label="Bad sample: saturated Indigo 500 text on a dark background"
                    data-label="Indigo 500"
                    class="h-32 w-32 flex flex-col justify-center items-center mr-8 font-bold bg-gray-900 text-indigo-500 before:content-[attr(data-label)]"
                    style="border-radius: 10px;"
                >
                    <svg pIcon [icon]="timesCircle" class="text-indigo-500 mt-4 text-xl" aria-hidden="true"></svg>
                </div>
                <div class="h-32 w-32 flex flex-col justify-center items-center mr-8 font-bold bg-gray-900" style="border-radius: 10px;">
                    <span class="text-indigo-200">Indigo 200</span>
                    <svg pIcon [icon]="checkCircle" class="text-indigo-200 mt-4 text-xl"></svg>
                </div>
            </div>
        </app-docsectiontext>
    `
})
export class ColorsDoc {
    timesCircle = timesCircle;
    checkCircle = checkCircle;
}
