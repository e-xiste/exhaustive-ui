import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MessageService } from '@exhaustive-ui/core/api';
import { AutoComplete } from '@exhaustive-ui/core/autocomplete';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { AvatarGroupModule } from '@exhaustive-ui/core/avatargroup';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Checkbox } from '@exhaustive-ui/core/checkbox';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { DividerModule } from '@exhaustive-ui/core/divider';
import { FileUpload } from '@exhaustive-ui/core/fileupload';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputOtp } from '@exhaustive-ui/core/inputotp';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { OverlayBadgeModule } from '@exhaustive-ui/core/overlaybadge';
import { RadioButton } from '@exhaustive-ui/core/radiobutton';
import { Select } from '@exhaustive-ui/core/select';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Slider } from '@exhaustive-ui/core/slider';
import { Tag } from '@exhaustive-ui/core/tag';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { TooltipModule } from '@exhaustive-ui/core/tooltip';
import { arrowRight, arrowUpRight, bell, bookmark, bookmarkSolid, cloudUpload, cog, envelope, globe, images, mapMarker, moneyBill, moon, shield, signIn, stopwatch, sun, sync, times, users, volumeDown, wifi } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'cards-app',
    standalone: true,
    imports: [
        SvgIcon,
        CommonModule,
        RouterModule,
        InputNumber,
        Select,
        RadioButton,
        SelectButton,
        Slider,
        BadgeModule,
        FormsModule,
        DividerModule,
        AvatarModule,
        TooltipModule,
        ButtonModule,
        InputTextModule,
        MenuModule,
        Tag,
        AvatarGroupModule,
        InputOtp,
        AutoComplete,
        FileUpload,
        OverlayBadgeModule,
        Checkbox,
        ToggleSwitchModule
    ],
    template: `
        <div class="text-color text-2xl font-medium leading-8">Cards</div>
        <div class="mt-1 text-muted-color leading-6">You can make cards using Aura like below 👇</div>
        <div class="mt-6 flex flex-wrap items-start gap-6">
            <div class="flex-1 flex flex-col gap-6">
                <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
                    <div class="flex items-center gap-3">
                        <p-overlay-badge severity="danger" styleClass="w-fit">
                            <p-avatar image="/demo/landing/apps/main-avatar.png" class="rounded-lg overflow-hidden flex" />
                        </p-overlay-badge>

                        <div>
                            <div class="font-medium text-color leading-6">Jacob Jones</div>
                            <div class="mt-1 text-muted-color leading-5">hi&#64;jacobjones.co</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-6">
                        <div class="text-sm leading-5 text-color">14.k <span class="text-muted-color">Followers</span></div>
                        <div class="text-sm leading-5 text-color">359 <span class="text-muted-color">Following</span></div>
                    </div>
                    <p class="text-sm text-muted-color leading-5 mb-0">Meet Jacob Jones, the whimsical adventurer on a quest for life's quirks. From sock mysteries to subway adventures, join him for a laughter-filled journey!</p>
                    <div class="flex items-center justify-between gap-2">
                        <div class="text-sm leading-5 text-color font-medium">Mutual Friends</div>
                        <p-avatar-group>
                            <p-avatar image="/demo/landing/apps/avatar1.png" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar9.jpg" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar11.jpg" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar13.jpg" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar5.png" class="rounded-lg overflow-hidden" />
                            <p-avatar label="+99" class="rounded-lg overflow-hidden text-xs" />
                        </p-avatar-group>
                    </div>
                    <p-select-button [(ngModel)]="selectedUserSelectButtonOption" [options]="userSelectButtonOptions" />
                    <div class="flex flex-col gap-4">
                        <div class="p-2 rounded-2xl flex items-center gap-3 bg-emphasis">
                            <p-overlay-badge severity="danger" class="w-fit">
                                <p-avatar image="/demo/landing/apps/main-avatar.png" class="rounded-lg overflow-hidden w-10 h-10 block" />
                            </p-overlay-badge>

                            <div class="flex-1">
                                <div class="text-color text-sm font-medium leading-5">Jacob Jones</div>
                                <div class="mt-1 text-muted-color text-xs leading-4">hi&#64;jacobjones.co</div>
                            </div>
                            <p-button label="Join" />
                        </div>
                        <div class="p-2 rounded-2xl flex items-center gap-3 bg-emphasis">
                            <p-overlay-badge severity="danger" class="w-fit">
                                <p-avatar image="/demo/landing/apps/avatar9.jpg" class="rounded-lg overflow-hidden w-10 h-10 flex" />
                            </p-overlay-badge>

                            <div class="flex-1">
                                <div class="text-color text-sm font-medium leading-5">Courtney Henry</div>
                                <div class="mt-1 text-muted-color text-xs leading-4">cou.henry41&#64;courtney.co</div>
                            </div>
                            <p-button label="Join" />
                        </div>
                    </div>
                </div>
                <div class="border border-surface rounded-3xl p-6">
                    <div class="flex items-center gap-3 p-3 border border-surface rounded-xl shadow-[0px_1px_2px_0px_rgba(18,18,23,0.05)]">
                        <p-avatar image="/demo/landing/apps/main-avatar.png" class="rounded-lg overflow-hidden w-14 h-14" />
                        <div class="flex-1">
                            <div class="text-color font-medium leading-7">Jacob Jones</div>
                            <div class="text-muted-color text-sm mt-1">hi&#64;jacobjones.co</div>
                        </div>
                        <p-button [icon]="bell" ariaLabel="Notifications" severity="contrast" text />
                    </div>
                    <div class="mt-4 flex flex-col gap-1">
                        <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
                            <svg pIcon [icon]="envelope" class="text-lg w-7 h-7 flex items-center justify-center"></svg>
                            <div class="font-medium leading-normal flex-1 text-left">Messages</div>
                        </button>
                        <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
                            <svg pIcon [icon]="cog" class="text-lg w-7 h-7 flex items-center justify-center"></svg>
                            <div class="font-medium leading-normal flex-1 text-left">Settings</div>
                        </button>
                        <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
                            <svg pIcon [icon]="sync" class="text-lg w-7 h-7 flex items-center justify-center"></svg>
                            <div class="font-medium leading-normal flex-1 text-left">Switch Accounts</div>
                        </button>
                        <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
                            <svg pIcon [icon]="signIn" class="text-lg w-7 h-7 flex items-center justify-center"></svg>
                            <div class="font-medium leading-normal flex-1 text-left">Log out</div>
                        </button>
                    </div>
                    <p-divider />
                    <div class="w-full flex items-center gap-2 text-color p-2 bg-transparent cursor-pointer rounded-lg transition-all select-none">
                        <span class="text-lg w-7 h-7 flex items-center justify-center"><svg pIcon [icon]="darkMode ? sun : moon"></svg></span>
                        <label for="cards-dark-mode" class="font-medium leading-normal flex-1 text-left cursor-pointer">Switch to {{ darkMode ? 'Light' : 'Dark' }}</label>
                        <p-toggle-switch [(ngModel)]="darkMode" inputId="cards-dark-mode" />
                    </div>
                </div>
                <div class="border border-surface rounded-3xl">
                    <div class="pt-6 px-6 flex flex-col gap-6">
                        <div class="flex items-start gap-2 justify-between">
                            <div>
                                <div class="text-2xl text-color font-medium">Data Analyst</div>
                                <div class="mt-2 text-color">Data Insights Ltd.</div>
                            </div>
                            <p-button (click)="jobApplication = !jobApplication" [icon]="jobApplication ? bookmarkSolid : bookmark" [ariaLabel]="jobApplication ? 'Remove job from bookmarks' : 'Bookmark job'" severity="secondary" outlined rounded />
                        </div>
                        <div class="flex flex-wrap gap-1 items-center justify-between">
                            <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                                <svg pIcon [icon]="users" class="text-xl"></svg>
                                <div class="font-medium leading-none">Senior</div>
                            </div>
                            <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                                <svg pIcon [icon]="stopwatch" class="text-xl"></svg>
                                <div class="font-medium leading-none">Full-Time</div>
                            </div>
                            <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                                <svg pIcon [icon]="moneyBill" class="text-xl"></svg>
                                <div class="font-medium leading-none">$80,000</div>
                            </div>
                        </div>
                        <p class="leading-6 text-muted-color mb-0">Expert in data analysis? Join Data Insights Ltd. as a senior data analyst. Lead in the world of data with us!</p>
                        <div class="flex flex-wrap gap-2 items-center">
                            <p-tag value="Data Analysis" rounded class="font-normal"></p-tag>
                            <p-tag value="Analytics" rounded class="font-normal"></p-tag>
                            <p-tag value="Big Data" rounded class="font-normal"></p-tag>
                        </div>
                    </div>
                    <div class="p-1 mt-4">
                        <button class="p-4 rounded-3xl w-full bg-emphasis transition-all text-color hover:text-color-emphasis flex items-center gap-2 justify-between cursor-pointer">
                            <div class="flex items-center *:-mr-2">
                                <p-avatar image="/demo/landing/apps/avatar11.jpg" shape="circle" />
                                <p-avatar image="/demo/landing/apps/avatar10.jpg" shape="circle" />
                                <p-avatar image="/demo/landing/apps/avatar12.jpg" shape="circle" />
                                <p-avatar image="/demo/landing/apps/avatar9.jpg" shape="circle" />
                                <p-avatar image="/demo/landing/apps/avatar5.png" shape="circle" />
                            </div>
                            <div class="flex items-center gap-2">
                                <div class="font-medium leading-6">12 Applicants</div>
                                <svg pIcon [icon]="arrowRight"></svg>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
            <div class="flex-1 flex flex-col gap-6">
                <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
                    <div class="flex items-center gap-2 text-color">
                        <svg pIcon [icon]="cloudUpload" class="text-xl"></svg>
                        <div class="flex-1 font-medium leading-6">Upload Files</div>
                        <p-button [icon]="times" ariaLabel="Close upload" text rounded />
                    </div>
                    <div>
                        <label for="document-name" class="text-color font-medium leading-6">Document Name </label>
                        <input type="text" pInputText id="document-name" [(ngModel)]="documentName" class="mt-2 w-full" />
                    </div>
                    <div>
                        <label class="text-color font-medium leading-6">Upload Files</label>
                        <p-file-upload name="demo[]" url="/api/upload" (onUpload)="onTemplatedUpload($event)" accept="image/*" [maxFileSize]="1000000" styleClass="mt-2" (onSelect)="onSelectedFiles($event)">
                            <ng-template #header let-chooseCallback="chooseCallback" let-clearCallback="clearCallback" let-uploadCallback="uploadCallback">
                                <div *ngIf="files.length > 0 || uploadedFiles.length > 0" class="flex w-full flex-wrap justify-between items-center flex-1 gap-4 border-b border-surface pb-4">
                                    <div class="flex gap-2">
                                        <p-button (click)="chooseCallback()" [icon]="images" ariaLabel="Choose files" rounded outlined severity="secondary"></p-button>
                                        <p-button (click)="uploadEvent(uploadCallback)" [icon]="cloudUpload" ariaLabel="Upload files" rounded outlined severity="success" [disabled]="!files || files.length === 0"></p-button>
                                        <p-button (click)="clearCallback()" [icon]="times" ariaLabel="Clear files" rounded outlined severity="danger" [disabled]="!files || files.length === 0"></p-button>
                                    </div>
                                </div>
                                <div *ngIf="files.length <= 0 && uploadedFiles.length <= 0" class="flex flex-col items-center justify-center p-6 cursor-pointer" (click)="chooseCallback()">
                                    <svg pIcon [icon]="cloudUpload" class="text-4xl text-color"></svg>
                                    <div class="text-sm text-color font-medium mt-2">Click to upload <span class="text-muted-color">or and drop</span></div>
                                    <p class="mt-2 mb-0 text-sm text-muted-color text-center">PDF, JPG, PNG, JPEG, DOC, CSV, XML, XMLX, XLS, XLSX (max 10MB)</p>
                                </div>
                            </ng-template>

                            <ng-template #content let-chooseCallback="chooseCallback" let-clearCallback="clearCallback" let-uploadCallback="uploadCallback" let-removeCallback="removeCallback">
                                <div *ngIf="files.length > 0" class="px-4 py-0">
                                    <h5 class="m-0 mb-2">Pending</h5>
                                    <div class="flex flex-wrap gap-2 grow overflow-auto max-h-[210px]">
                                        <div *ngFor="let file of files; let i = index" class="card max-w-[120px] p-2! m-0 flex flex-col border border-surface items-center gap-2 text-center">
                                            <div>
                                                <img role="presentation" [alt]="file.name" [src]="file.objectURL" width="100" height="50" />
                                            </div>
                                            <span class="font-semibold max-w-[100px] text-ellipsis whitespace-nowrap overflow-hidden">{{ file.name }}</span>
                                            <span class="text-sm text-muted-color">{{ formatSize(file.size) }}</span>
                                            <div class="grow flex flex-col gap-2 justify-end">
                                                <p-badge value="Pending" severity="warn" />
                                                <p-button [icon]="times" (click)="onRemoveTemplatingFile(file, removeCallback, i)" class="text-sm! leading-none!" label="Cancel" text severity="danger" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div *ngIf="uploadedFiles.length > 0" class="px-4 py-0">
                                    <h5 class="m-0 mb-2">Completed</h5>
                                    <div class="flex flex-wrap gap-2">
                                        <div *ngFor="let file of uploadedFiles" class="card max-w-[120px] p-2! m-0 flex flex-col border border-surface items-center gap-2 text-center">
                                            <div>
                                                <img role="presentation" [alt]="file.name" [src]="file.objectURL" width="100" height="50" />
                                            </div>
                                            <span class="font-semibold max-w-[100px] text-ellipsis whitespace-nowrap overflow-hidden">{{ file.name }}</span>
                                            <span class="text-sm text-muted-color">{{ formatSize(file.size) }}</span>
                                            <div class="grow flex flex-col gap-2 justify-end">
                                                <p-badge value="Completed" class="mt-3" severity="success" />
                                                <p-button [icon]="times" class="text-sm! leading-none!" label="Cancel" text severity="danger" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </ng-template>
                        </p-file-upload>
                    </div>
                    <div>
                        <label id="files-tag-label" for="files-tag" class="text-color font-medium leading-6">Tag (Optional)</label>
                        <p-auto-complete [(ngModel)]="filesTag" class="w-full mt-2" inputId="files-tag" ariaLabelledBy="files-tag-label" multiple (completeMethod)="search($event)" [typeahead]="false" />
                    </div>
                    <div class="flex items-center gap-2">
                        <label *ngFor="let permission of permissions" [for]="permission.key" class="cursor-pointer flex-1 flex items-center gap-1 p-2 rounded-border border border-surface hover:bg-emphasis transition-all select-none">
                            <svg pIcon [icon]="permission.icon" class="text-color"></svg>
                            <div class="flex-1 text-sm leading-5 text-color">{{ permission.name }}</div>
                            <p-radio-button [(ngModel)]="selectedPermission" [inputId]="permission.key" variant="filled" name="dynamic" [value]="permission.name" />
                        </label>
                    </div>
                    <div class="flex items-center gap-2">
                        <button pButton outlined class="flex-1">
                            <span pButtonLabel>Cancel</span>
                        </button>
                        <button pButton class="flex-1">
                            <span pButtonLabel>Upload</span>
                        </button>
                    </div>
                </div>
                <div class="border border-surface rounded-3xl p-6">
                    <div class="flex items-start justify-between gap-1">
                        <div class="flex items-center gap-x-2 gap-y-1 flex-wrap flex-1">
                            <p-avatar image="/demo/landing/apps/avatar1.png" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar2.png" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar9.jpg" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar11.jpg" shape="circle" class="rounded-lg overflow-hidden" />
                            <div class="w-full"></div>
                            <p-avatar image="/demo/landing/apps/avatar5.png" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar13.jpg" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar7.png" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar8.png" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar10.jpg" shape="circle" class="rounded-lg overflow-hidden" />
                            <p-avatar image="/demo/landing/apps/avatar12.jpg" shape="circle" class="rounded-lg overflow-hidden" />
                        </div>
                        <p-button [icon]="arrowUpRight" ariaLabel="Open avatars" rounded text />
                    </div>
                    <div class="text-2xl font-medium text-color mt-6 leading-8">That's your avatar</div>
                    <div class="leading-6 text-muted-color mt-2">Easy to use! place it, watch it.</div>
                </div>
                <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
                    <div class="flex items-center justify-between gap-2">
                        <div class="text-2xl font-medium leading-8 flex-1">Add Member</div>
                        <p-button [icon]="times" ariaLabel="Close add member" rounded text severity="secondary" />
                    </div>
                    <div>
                        <label id="member-email-label" for="member-email" class="block text-muted-color leading-6">Email</label>
                        <div class="flex items-start gap-3 mt-2">
                            <p-auto-complete [(ngModel)]="emailChips" inputId="member-email" ariaLabelledBy="member-email-label" class="flex-1 w-full" multiple (onSelect)="search($event)" [typeahead]="false" />
                            <p-button label="Invite" />
                        </div>
                    </div>
                    <div>
                        <div class="font-medium leading-6 text-muted-color">Members</div>
                        <div class="mt-4 flex flex-col gap-4">
                            <div class="flex items-center gap-2 justify-between">
                                <p-avatar image="/demo/landing/apps/avatar8.png" class="w-9 h-9" shape="circle" />
                                <div class="flex-1">
                                    <div class="text-sm font-medium text-color leading-5">Brook Simmons</div>
                                    <div class="text-sm text-muted-color leading-5 line-clamp-4">brook.sim42&#64;example.com</div>
                                </div>
                                <p-select [(ngModel)]="memberSelectedTypes[0]" ariaLabel="Role of Brook Simmons" [options]="memberTypes" optionLabel="name" placeholder="Select" class="border-0! shadow-none!" />
                            </div>
                            <div class="flex items-center gap-2 justify-between">
                                <p-avatar image="/demo/landing/apps/avatar13.jpg" class="w-9 h-9" shape="circle" />
                                <div class="flex-1">
                                    <div class="text-sm font-medium text-color leading-5">Dianne Russell</div>
                                    <div class="text-sm text-muted-color leading-5 line-clamp-4">di.russ23&#64;example.com</div>
                                </div>
                                <p-select [(ngModel)]="memberSelectedTypes[1]" ariaLabel="Role of Dianne Russell" [options]="memberTypes" optionLabel="name" placeholder="Select" class="border-0! shadow-none!" />
                            </div>
                            <div class="flex items-center gap-2 justify-between">
                                <p-avatar image="/demo/landing/apps/avatar12.jpg" class="w-9 h-9" shape="circle" />
                                <div class="flex-1">
                                    <div class="text-sm font-medium text-color leading-5">Jacob Jones</div>
                                    <div class="text-sm text-muted-color leading-5 line-clamp-4">jac.jon87&#64;example.com</div>
                                </div>
                                <p-select [(ngModel)]="memberSelectedTypes[2]" ariaLabel="Role of Jacob Jones" [options]="memberTypes" optionLabel="name" placeholder="Select" class="border-0! shadow-none!" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <label for="copy-link" class="block font-medium leading-6 text-muted-color">Copy Link</label>
                        <div class="flex items-center gap-3 mt-2">
                            <input type="text" pInputText [(ngModel)]="copiedText" id="copy-link" class="flex-1" readOnly />
                            <p-button label="Copy" severity="secondary" />
                        </div>
                    </div>
                </div>
            </div>
            <div class="flex-1 flex flex-wrap gap-6">
                <div class="flex-1 border border-surface rounded-3xl p-6">
                    <div class="text-color font-medium leading-6 mb-4">User Profiles</div>
                    <p-select-button [(ngModel)]="userProfiles" [options]="userProfilesOptions" class="w-full" styleClass="flex-1 w-full" />
                    <div class="flex flex-col gap-4 mt-6">
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="volumeDown" class="text-color text-xl"></svg>
                            <label for="profile-sound" class="leading-6 text-color flex-1">Sound</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[0]" inputId="profile-sound" />
                        </div>
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="wifi" class="text-color text-xl"></svg>
                            <label for="profile-wi-fi" class="leading-6 text-color flex-1">Wi-Fi</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[1]" inputId="profile-wi-fi" />
                        </div>
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="moon" class="text-color text-xl"></svg>
                            <label for="profile-dark-mode" class="leading-6 text-color flex-1">Dark Mode</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[2]" inputId="profile-dark-mode" />
                        </div>
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="mapMarker" class="text-color text-xl"></svg>
                            <label for="profile-location-services" class="leading-6 text-color flex-1">Location Services</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[3]" inputId="profile-location-services" />
                        </div>
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="shield" class="text-color text-xl"></svg>
                            <label for="profile-privacy-settings" class="leading-6 text-color flex-1">Privacy Settings</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[4]" inputId="profile-privacy-settings" />
                        </div>
                        <div class="flex items-center gap-3">
                            <svg pIcon [icon]="sync" class="text-color text-xl"></svg>
                            <label for="profile-auto-update" class="leading-6 text-color flex-1">Auto Update</label>
                            <p-toggle-switch [(ngModel)]="userProfilesValues[5]" inputId="profile-auto-update" />
                        </div>
                    </div>
                </div>
                <div class="flex-1 border border-surface rounded-3xl p-6 flex flex-col gap-6">
                    <div class="font-medium text-color text-2xl text-center">Forgot Password</div>
                    <div>
                        <div class="text-muted-color text-lg text-center leading-snug">
                            Verification code <br />
                            has been sent to email
                        </div>
                        <div class="rounded-full px-4 py-1 bg-surface-200 dark:bg-surface-800 w-fit mx-auto mt-4 text-color text-lg leading-relaxed">u*******m&#64;gmail.com</div>
                    </div>
                    <div class="flex items-center justify-center">
                        <p-button label="Resend" text />
                    </div>
                    <div class="flex items-center justify-center">
                        <p-input-otp [(ngModel)]="forgotPasswordOTP" [length]="6" [integerOnly]="true" class="w-full *:flex-1 *:min-h-14 *:text-2xl" />
                    </div>
                    <button pButton class="w-full">
                        <span pButtonLabel>Change password</span>
                    </button>
                </div>
                <div class="border border-surface rounded-3xl p-6">
                    <div id="price-range-label" class="text-color font-medium leading-6 mb-6">Price Range</div>
                    <div>
                        <p-slider [(ngModel)]="priceRange" [min]="0" range [max]="15000" ariaLabelledBy="price-range-label" />
                    </div>
                    <div class="mt-4 flex gap-2">
                        <div class="flex-1">
                            <label for="price-min-val" class="leading-6 text-color">Min Value</label>
                            <p-input-number [(ngModel)]="priceRange[0]" [min]="0" inputId="price-min-val" mode="currency" currency="USD" locale="en-US" class="w-full" />
                        </div>
                        <div class="flex-1">
                            <label for="price-max-val" class="leading-6 text-color">Max Value</label>
                            <p-input-number [(ngModel)]="priceRange[1]" inputId="price-max-val" mode="currency" currency="USD" locale="en-US" class="w-full" />
                        </div>
                    </div>
                    <div class="mt-4">
                        <div class="text-color font-medium leading-6 mb-6">Popular specs</div>
                        <div class="flex items-center gap-4 flex-wrap">
                            <div *ngFor="let data of priceRangePopularSpecs" class="flex items-center">
                                <p-checkbox [(ngModel)]="priceRangePopularSpecsChecked" [inputId]="data.value" [name]="data.value" [value]="data.value" />
                                <label [for]="data.value" class="ml-2">{{ data.value }}</label>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-3 flex-wrap *:flex-1 mt-6">
                        <button pButton outlined class="w-full">
                            <span pButtonLabel>Undo</span>
                        </button>
                        <button pButton class="w-full">
                            <span pButtonLabel>Random</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    host: {
        class: 'flex-1 h-full overflow-y-auto overflow-x-clip overflow-hidden border border-surface rounded-2xl p-6'
    },
    providers: [MessageService],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardsApp {
    bookmarkSolid = bookmarkSolid;
    bookmark = bookmark;
    sun = sun;
    bell = bell;
    envelope = envelope;
    cog = cog;
    sync = sync;
    signIn = signIn;
    users = users;
    stopwatch = stopwatch;
    moneyBill = moneyBill;
    arrowRight = arrowRight;
    cloudUpload = cloudUpload;
    times = times;
    images = images;
    arrowUpRight = arrowUpRight;
    volumeDown = volumeDown;
    wifi = wifi;
    moon = moon;
    mapMarker = mapMarker;
    shield = shield;

    files = [];

    uploadedFiles: any[] = [];

    totalSize: number = 0;

    totalSizePercent: number = 0;

    jobApplication: boolean = false;

    userProfiles: string = 'Chilling';

    userProfilesOptions: string[] = ['Chilling', 'Do Not Disturb'];

    userProfilesValues: boolean[] = [true, true, false, false, true, false];

    forgotPasswordOTP: string = '023';

    priceRange: number[] = [0, 10000];

    priceMinVal: number = 0;

    priceMaxVal: number = 100000;

    priceRangePopularSpecs: any;

    priceRangePopularSpecsChecked: string[] = ['Furnished', 'Detached', 'Balcony', 'Sea view'];

    userSelectButtonOptions: string[] = ['Joined', 'Hosted'];

    selectedUserSelectButtonOption: string = 'Joined';

    darkMode: boolean = false;

    emailChips: any;

    memberSelectedTypes: string[] = ['O', 'E', 'V'];

    memberTypes: any;

    copiedText: string = "https://www.example.com/shared-files/user123/document-collection/file12345';";

    documentName: string = 'Aura Theme';

    filesTag: string[] = ['ui', 'redesign', 'dashboard'];

    selectedPermission: string = 'Everyone';

    permissions: any;

    items: any;

    constructor(
        private config: Exhaustive,
        private messageService: MessageService
    ) {}

    ngOnInit() {
        this.priceRangePopularSpecs = [
            { value: 'Furnished', checked: true },
            { value: 'Unfurnished', checked: false },
            { value: 'Detached', checked: true },
            { value: 'Underfloor heating', checked: false },
            { value: 'Balcony', checked: true },
            { value: 'Duplex', checked: false },
            { value: 'Triplex', checked: false },
            { value: 'Garden', checked: false },
            { value: 'Central location', checked: false },
            { value: 'Sea view', checked: true }
        ];
        this.memberTypes = [
            { name: 'Owner', code: 'O' },
            { name: 'Editor', code: 'E' },
            { name: 'Viewer', code: 'V' }
        ];

        this.permissions = [
            { name: 'Everyone', icon: globe, key: 'E' },
            { name: 'Admins only', icon: users, key: 'A' }
        ];
    }

    onRemoveTemplatingFile(file, removeFileCallback, index) {
        removeFileCallback(index);
        this.totalSize -= parseInt(this.formatSize(file.size));
        this.totalSizePercent = this.totalSize / 10;
    }

    onClearTemplatingUpload(clear) {
        clear();
        this.totalSize = 0;
        this.totalSizePercent = 0;
    }

    onSelectedFiles(event) {
        this.files = event.files;
        this.files.forEach((file) => {
            this.totalSize += parseInt(this.formatSize(file.size));
        });
    }

    uploadEvent(callback) {
        this.totalSizePercent = this.totalSize / 10;
        callback();
    }

    onTemplatedUpload(event) {
        for (let file of event.files) {
            this.uploadedFiles.push(file);
        }
        this.messageService.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded', life: 3000 });
    }

    formatSize(bytes) {
        const k = 1024;
        const dm = 3;
        const sizes = this.config.translation.fileSizeTypes;

        if (bytes === 0) {
            return `0 ${sizes[0]}`;
        }

        const i = Math.floor(Math.log(bytes) / Math.log(k));
        const formattedSize = parseFloat((bytes / Math.pow(k, i)).toFixed(dm));

        return `${formattedSize} ${sizes[i]}`;
    }

    search(event) {
        this.items = [...Array(10).keys()].map((item) => event.query + '-' + item);
    }
}
