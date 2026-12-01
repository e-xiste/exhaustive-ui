import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AnimateOnScroll } from '@exhaustive-ui/core/animateonscroll';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import * as R from '@exhaustive-ui/icons/round';
import * as S from '@exhaustive-ui/icons/sharp';

type IconStyle = 'round' | 'sharp';
type IconWeight = 'light' | 'regular' | 'bold' | 'solid';

const ROUND = {
    stroke: [
        R.bell,
        R.calendar,
        R.camera,
        R.chartPie,
        R.cloudUpload,
        R.cog,
        R.comments,
        R.creditCard,
        R.envelope,
        R.fileCheck,
        R.globe,
        R.heart,
        R.home,
        R.lock,
        R.mapMarker,
        R.microphone,
        R.search,
        R.shoppingCart,
        R.sparkles,
        R.star,
        R.trash,
        R.user,
        R.video,
        R.wifi,
        R.bolt,
        R.bookmark,
        R.briefcase,
        R.chartLine,
        R.clock,
        R.cloud,
        R.code,
        R.database,
        R.desktop,
        R.download,
        R.eye,
        R.flag,
        R.folder,
        R.gift,
        R.headphones,
        R.image,
        R.key,
        R.lightbulb,
        R.link,
        R.moon,
        R.palette,
        R.pencil,
        R.phone,
        R.print,
        R.send,
        R.shield,
        R.sun,
        R.tag,
        R.thumbsUp,
        R.trophy,
        R.truck,
        R.wallet,
        R.wrench,
        R.users,
        R.qrcode,
        R.paperclip,
        R.addressBook,
        R.building,
        R.calculator,
        R.clipboard,
        R.filter,
        R.list,
        R.mobile,
        R.receipt,
        R.server,
        R.slidersH,
        R.upload,
        R.chartBar,
        R.compass,
        R.crown,
        R.hammer,
        R.hashtag,
        R.microchip,
        R.megaphone
    ],
    solid: [
        R.bellSolid,
        R.calendarSolid,
        R.cameraSolid,
        R.chartPieSolid,
        R.cloudUploadSolid,
        R.cogSolid,
        R.commentsSolid,
        R.creditCardSolid,
        R.envelopeSolid,
        R.fileCheckSolid,
        R.globeSolid,
        R.heartSolid,
        R.homeSolid,
        R.lockSolid,
        R.mapMarkerSolid,
        R.microphoneSolid,
        R.searchSolid,
        R.shoppingCartSolid,
        R.sparklesSolid,
        R.starSolid,
        R.trashSolid,
        R.userSolid,
        R.videoSolid,
        R.wifiSolid,
        R.boltSolid,
        R.bookmarkSolid,
        R.briefcaseSolid,
        R.chartLineSolid,
        R.clockSolid,
        R.cloudSolid,
        R.codeSolid,
        R.databaseSolid,
        R.desktopSolid,
        R.downloadSolid,
        R.eyeSolid,
        R.flagSolid,
        R.folderSolid,
        R.giftSolid,
        R.headphonesSolid,
        R.imageSolid,
        R.keySolid,
        R.lightbulbSolid,
        R.linkSolid,
        R.moonSolid,
        R.paletteSolid,
        R.pencilSolid,
        R.phoneSolid,
        R.printSolid,
        R.sendSolid,
        R.shieldSolid,
        R.sunSolid,
        R.tagSolid,
        R.thumbsUpSolid,
        R.trophySolid,
        R.truckSolid,
        R.walletSolid,
        R.wrenchSolid,
        R.usersSolid,
        R.qrcodeSolid,
        R.paperclipSolid,
        R.addressBookSolid,
        R.buildingSolid,
        R.calculatorSolid,
        R.clipboardSolid,
        R.filterSolid,
        R.listSolid,
        R.mobileSolid,
        R.receiptSolid,
        R.serverSolid,
        R.slidersHSolid,
        R.uploadSolid,
        R.chartBarSolid,
        R.compassSolid,
        R.crownSolid,
        R.hammerSolid,
        R.hashtagSolid,
        R.microchipSolid,
        R.megaphoneSolid
    ]
};

const SHARP = {
    stroke: [
        S.bell,
        S.calendar,
        S.camera,
        S.chartPie,
        S.cloudUpload,
        S.cog,
        S.comments,
        S.creditCard,
        S.envelope,
        S.fileCheck,
        S.globe,
        S.heart,
        S.home,
        S.lock,
        S.mapMarker,
        S.microphone,
        S.search,
        S.shoppingCart,
        S.sparkles,
        S.star,
        S.trash,
        S.user,
        S.video,
        S.wifi,
        S.bolt,
        S.bookmark,
        S.briefcase,
        S.chartLine,
        S.clock,
        S.cloud,
        S.code,
        S.database,
        S.desktop,
        S.download,
        S.eye,
        S.flag,
        S.folder,
        S.gift,
        S.headphones,
        S.image,
        S.key,
        S.lightbulb,
        S.link,
        S.moon,
        S.palette,
        S.pencil,
        S.phone,
        S.print,
        S.send,
        S.shield,
        S.sun,
        S.tag,
        S.thumbsUp,
        S.trophy,
        S.truck,
        S.wallet,
        S.wrench,
        S.users,
        S.qrcode,
        S.paperclip,
        S.addressBook,
        S.building,
        S.calculator,
        S.clipboard,
        S.filter,
        S.list,
        S.mobile,
        S.receipt,
        S.server,
        S.slidersH,
        S.upload,
        S.chartBar,
        S.compass,
        S.crown,
        S.hammer,
        S.hashtag,
        S.microchip,
        S.megaphone
    ],
    solid: [
        S.bellSolid,
        S.calendarSolid,
        S.cameraSolid,
        S.chartPieSolid,
        S.cloudUploadSolid,
        S.cogSolid,
        S.commentsSolid,
        S.creditCardSolid,
        S.envelopeSolid,
        S.fileCheckSolid,
        S.globeSolid,
        S.heartSolid,
        S.homeSolid,
        S.lockSolid,
        S.mapMarkerSolid,
        S.microphoneSolid,
        S.searchSolid,
        S.shoppingCartSolid,
        S.sparklesSolid,
        S.starSolid,
        S.trashSolid,
        S.userSolid,
        S.videoSolid,
        S.wifiSolid,
        S.boltSolid,
        S.bookmarkSolid,
        S.briefcaseSolid,
        S.chartLineSolid,
        S.clockSolid,
        S.cloudSolid,
        S.codeSolid,
        S.databaseSolid,
        S.desktopSolid,
        S.downloadSolid,
        S.eyeSolid,
        S.flagSolid,
        S.folderSolid,
        S.giftSolid,
        S.headphonesSolid,
        S.imageSolid,
        S.keySolid,
        S.lightbulbSolid,
        S.linkSolid,
        S.moonSolid,
        S.paletteSolid,
        S.pencilSolid,
        S.phoneSolid,
        S.printSolid,
        S.sendSolid,
        S.shieldSolid,
        S.sunSolid,
        S.tagSolid,
        S.thumbsUpSolid,
        S.trophySolid,
        S.truckSolid,
        S.walletSolid,
        S.wrenchSolid,
        S.usersSolid,
        S.qrcodeSolid,
        S.paperclipSolid,
        S.addressBookSolid,
        S.buildingSolid,
        S.calculatorSolid,
        S.clipboardSolid,
        S.filterSolid,
        S.listSolid,
        S.mobileSolid,
        S.receiptSolid,
        S.serverSolid,
        S.slidersHSolid,
        S.uploadSolid,
        S.chartBarSolid,
        S.compassSolid,
        S.crownSolid,
        S.hammerSolid,
        S.hashtagSolid,
        S.microchipSolid,
        S.megaphoneSolid
    ]
};

/** The Exhaustive Icons showcase of the home page, kept under the new components. */
@Component({
    selector: 'icons-section',
    standalone: true,
    imports: [FormsModule, RouterModule, AnimateOnScroll, SelectButton, SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="landing-icons py-20">
            <h2 class="section-header">Exhaustive Icons</h2>
            <p class="section-detail">278 original icons drawn for ExhaustiveUI, in two styles and four weights. No icon font: each icon is a few dozen bytes of inline SVG, and only the ones you import reach your users.</p>
            <div class="mt-16 px-8 lg:px-20">
                <div class="grid grid-cols-12 gap-6">
                    <div class="col-span-12 lg:col-span-7 box p-6 lg:p-8 flex flex-col animate-duration-500" pAnimateOnScroll enterClass="animate-fadein">
                        <div class="flex flex-wrap gap-4 mb-8">
                            <span id="landing-icons-style" class="sr-only">Icon style</span>
                            <span id="landing-icons-weight" class="sr-only">Icon weight</span>
                            <p-select-button [options]="styles" [(ngModel)]="style" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="landing-icons-style" />
                            <p-select-button [options]="weights" [(ngModel)]="weight" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="landing-icons-weight" />
                        </div>
                        <div class="landing-icons-grid flex-1 text-surface-700 dark:text-surface-200">
                            @for (icon of icons(); track icon.n) {
                                <svg pIcon [icon]="icon" [weight]="strokeWeight()"></svg>
                            }
                        </div>
                    </div>
                    <div class="col-span-12 lg:col-span-5 flex flex-col gap-6">
                        <div class="box p-6 lg:p-8 animate-duration-500" pAnimateOnScroll enterClass="animate-fadein">
                            <h3 class="mt-0 mb-4 text-lg font-semibold">Styled with your text classes</h3>
                            <p class="mt-0 mb-4 text-surface-600 dark:text-surface-300 font-medium">Icons are 1em and use the current colour, so Tailwind text utilities size, colour and weigh them.</p>
                            <ul class="list-none p-0 m-0 flex flex-col gap-3">
                                <li class="flex items-center gap-3 text-sm"><svg pIcon [icon]="bell"></svg> text-sm</li>
                                <li class="flex items-center gap-3 text-xl text-green-700 dark:text-green-400"><svg pIcon [icon]="checkCircle"></svg> text-xl text-green-700</li>
                                <li class="flex items-center gap-3 text-lg font-light"><svg pIcon [icon]="star"></svg> font-light</li>
                                <li class="flex items-center gap-3 text-lg font-bold"><svg pIcon [icon]="star"></svg> font-bold</li>
                            </ul>
                        </div>
                        <div class="box p-6 lg:p-8 animate-duration-500" pAnimateOnScroll enterClass="animate-fadein">
                            <h3 class="mt-0 mb-4 text-lg font-semibold">Built for Core Web Vitals</h3>
                            <ul class="list-none p-0 m-0 flex flex-col gap-3 font-medium">
                                <li class="flex items-center gap-2"><svg pIcon [icon]="check" class="text-primary"></svg> No font file, no extra request</li>
                                <li class="flex items-center gap-2"><svg pIcon [icon]="check" class="text-primary"></svg> Rendered on the server, no layout shift</li>
                                <li class="flex items-center gap-2"><svg pIcon [icon]="check" class="text-primary"></svg> About 45 bytes per icon in your bundle</li>
                            </ul>
                            <a routerLink="/exhaustive-icons" class="new-component-link font-semibold inline-flex items-center gap-2 mt-6">Browse the 278 icons <svg pIcon [icon]="arrowRight"></svg></a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `,
    styles: `
        .landing-icons-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(2.75rem, 1fr));
            gap: 1.5rem 0.75rem;
            justify-items: center;
            font-size: 1.75rem;
            align-content: space-evenly;
        }
    `
})
export class IconsSectionComponent {
    readonly bell = R.bell;

    readonly checkCircle = R.checkCircle;

    readonly star = R.star;

    readonly check = R.check;

    readonly arrowRight = R.arrowRight;

    readonly styles = [
        { label: 'Round', value: 'round' },
        { label: 'Sharp', value: 'sharp' }
    ];

    readonly weights = [
        { label: 'Light', value: 'light' },
        { label: 'Regular', value: 'regular' },
        { label: 'Bold', value: 'bold' },
        { label: 'Solid', value: 'solid' }
    ];

    readonly style = signal<IconStyle>('round');

    readonly weight = signal<IconWeight>('regular');

    readonly strokeWeight = computed(() => (this.weight() === 'solid' ? null : (this.weight() as Exclude<IconWeight, 'solid'>)));

    readonly icons = computed(() => {
        const set = this.style() === 'round' ? ROUND : SHARP;
        return this.weight() === 'solid' ? set.solid : set.stroke;
    });
}
