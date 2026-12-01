import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MenuItem } from '@exhaustive-ui/core/api';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { ChartModule } from '@exhaustive-ui/core/chart';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { AvatarModule } from '@exhaustive-ui/core/avatar';
import { IconField } from '@exhaustive-ui/core/iconfield';
import { InputIcon } from '@exhaustive-ui/core/inputicon';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';
import { arrowRight, bell, chevronRight, download as downloadIcon, ellipsisH, ellipsisV, faceSmile, infoCircle, paperclip, phone, plus, search as searchIcon, send, signIn, signOut, video, volumeDown } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

@Component({
    selector: 'chat-app',
    standalone: true,
    imports: [SvgIcon, CommonModule, RouterModule, ChartModule, ToggleSwitchModule, SelectButton, BadgeModule, FormsModule, AvatarModule, IconField, InputIcon, ButtonModule, InputTextModule, MenuModule, Textarea],
    template: `
        <div class="w-4/12 xl:w-3/12 min-w-40 overflow-auto flex flex-col gap-6">
            <div class="flex flex-col gap-6 pt-3 pb-2 -mb-2 px-5 sticky top-0 bg-surface-0 dark:bg-surface-950 z-10">
                <div class="flex items-center justify-between gap-6 text-color">
                    <div class="text-2xl font-medium lead">Chats</div>
                    <p-button [icon]="plus" ariaLabel="New chat" text />
                </div>
            </div>
            <div class="px-5">
                <p-icon-field iconPosition="left">
                    <p-input-icon [icon]="searchIcon"> </p-input-icon>
                    <input type="text" pInputText [(ngModel)]="search" placeholder="Search" aria-label="Search chats" class="w-full" />
                </p-icon-field>
            </div>
            <div class="w-full px-5">
                <p-select-button [(ngModel)]="value" [options]="options" class="w-full" styleClass="w-full" />
            </div>
            <div class="flex-1 flex flex-col">
                <div
                    *ngFor="let chat of chats"
                    class="flex items-center gap-2 p-4 cursor-pointer hover:bg-emphasis transition-all"
                    [ngClass]="{
                        'bg-emphasis': chat.name === activeChat
                    }"
                >
                    <div class="relative">
                        <p-badge *ngIf="chat.active !== undefined" [severity]="chat.active ? 'success' : 'danger'" class="absolute top-0 right-0 p-px bg-surface-0 dark:bg-surface-950 rounded-full flex items-center justify-center" />

                        <p-avatar
                            [image]="chat.image"
                            [label]="!chat.image ? chat.capName : ''"
                            [ngClass]="{
                                'bg-primary-100! text-primary-950!': !chat.image
                            }"
                            class="text-base font-medium flex"
                            size="large"
                            shape="circle"
                        />
                    </div>
                    <div class="flex-1">
                        <div class="flex items-start gap-1 justify-between">
                            <div class="text-color font-medium leading-6">{{ chat.name }}</div>
                            <div class="text-sm text-muted-color leading-5">{{ chat.time }}</div>
                        </div>
                        <div class="flex items-center gap-5 justify-between mt-1">
                            <div class="text-muted-color text-sm leading-5 line-clamp-1">
                                {{ chat.lastMessage }}
                            </div>
                            <p-badge *ngIf="chat.unreadMessageCount > 0" [value]="chat.unreadMessageCount" severity="contrast" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="w-8/12 xl:w-6/12 border-x border-surface flex flex-col">
            <div class="flex items-center p-4 gap-7 border-b border-surface">
                <div class="flex items-center">
                    <p-avatar image="logo-icon.svg" class="mr-2 av" size="large" shape="circle" />
                    <div class="flex-1">
                        <div class="text-color leading-6 cursor-pointer hover:text-muted-color-emphasis transition-colors">ExhaustiveUI</div>
                        <div class="text-muted-color leading-5 line-clamp-1 mt-1">Cody Fisher, Esther Howard, Jerome Bell, Kristin Watson, Ronald Richards, Darrell Steward</div>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <p-button [icon]="phone" ariaLabel="Call ExhaustiveUI group" text />
                    <p-button [icon]="searchIcon" ariaLabel="Search in conversation" text />
                    <p-button type="button" [icon]="ellipsisH" text (click)="chatMenu.toggle($event)" ariaLabel="Conversation options" ariaControls="chat_menu" />
                    <p-menu #chatMenu id="chat_menu" [model]="menuItems" [popup]="true" />
                </div>
            </div>
            <div tabindex="0" role="region" aria-label="Messages" class="flex-1 overflow-y-auto flex flex-col gap-8 py-8 px-6">
                <div *ngFor="let message of chatMessages" class="flex items-start min-w-64 w-fit max-w-[60%]" [ngClass]="{ 'ml-auto mr-0 flex-row-reverse': message.type === 'sent' }">
                    <div
                        class="flex items-center gap-2 sticky top-0 transition-all"
                        [ngClass]="{
                            'flex-row-reverse': message.type === 'sent'
                        }"
                    >
                        <p-avatar
                            [image]="message.image"
                            [label]="!message.image ? message.capName : ''"
                            [ngClass]="{
                                'bg-primary-100 text-primary-950': !message.image
                            }"
                            class="w-10 h-10 text-sm font-medium"
                            shape="circle"
                        />
                        <div>
                            <svg
                                [ngClass]="{
                                    'fill-surface-100 dark:fill-surface-800': message.type === 'received',
                                    'fill-primary rotate-180': message.type !== 'received'
                                }"
                                class=""
                                xmlns="http://www.w3.org/2000/svg"
                                width="7"
                                height="11"
                                viewBox="0 0 7 11"
                                fill="none"
                            >
                                <path d="M1.79256 7.09551C0.516424 6.31565 0.516426 4.46224 1.79256 3.68238L7 0.500055L7 10.2778L1.79256 7.09551Z" />
                            </svg>
                        </div>
                    </div>
                    <div [ngClass]="message.type === 'received' ? 'flex-1 bg-surface-100 dark:bg-surface-800 px-2 py-1 rounded-lg' : 'flex-1 bg-primary px-2 py-1 rounded-lg'">
                        <p [ngClass]="message.type === 'received' ? 'text-color leading-6 mb-0' : 'text-primary-contrast leading-6 mb-0'">
                            {{ message.message }}
                        </p>
                        <div *ngIf="message.attachment" [ngClass]="message.type === 'received' ? 'bg-surface-200 dark:bg-surface-700' : 'bg-primary-emphasis'" class="mt-2 w-full rounded-lg mb-0.5 hover:opacity-75 transition-all">
                            <img class="w-full h-auto block cursor-pointer" [src]="message.attachment" alt="Message Image" />
                        </div>
                    </div>
                </div>
            </div>
            <div class="p-4 border-t border-surface flex items-end justify-between gap-2">
                <div class="flex items-end gap-1 flex-1">
                    <p-button [icon]="faceSmile" ariaLabel="Insert emoji" text />
                    <p-button [icon]="paperclip" ariaLabel="Attach file" text />
                    <textarea pTextarea aria-label="Message" class="ml-1 flex-1 border-0 shadow-none max-h-32 min-h-9 bg-emphasis overflow-auto" autoResize rows="1" placeholder="Write your message..."></textarea>
                </div>
                <p-button [icon]="send" ariaLabel="Send message" />
            </div>
        </div>
        <div class="w-3/12 xl:block hidden min-w-40 py-6 px-3 overflow-auto">
            <div class="flex flex-col items-center justify-center">
                <p-avatar image="logo-icon.svg" class="w-32 h-32" size="xlarge" shape="circle" />
                <div class="leading-6 font-medium text-color mt-4 w-full text-center">ExhaustiveUI</div>
                <div class="leading-5 text-sm text-muted-color mt-1 w-full text-center">&#64;exhaustive-ui</div>
                <div class="flex items-center justify-center flex-wrap gap-1 mt-4">
                    <p-button [icon]="phone" ariaLabel="Start voice call" severity="secondary" text />
                    <p-button [icon]="video" ariaLabel="Start video call" severity="secondary" text />
                    <p-button [icon]="signIn" ariaLabel="Join group" severity="secondary" text />
                    <p-button [icon]="infoCircle" ariaLabel="Group info" severity="secondary" text />
                    <p-button type="button" [icon]="ellipsisV" severity="secondary" text (click)="groupMenu.toggle($event)" ariaLabel="Group options" ariaControls="group_menu" />
                    <p-menu #groupMenu id="group_menu" [model]="menuItems" [popup]="true" />
                </div>
            </div>
            <div class="flex flex-col gap-4 mt-4">
                <div class="flex items-center gap-2">
                    <svg pIcon [icon]="bell" class="text-color"></svg>
                    <label for="chat-notification" class="leading-6 font-medium text-color flex-1">Notification</label>
                    <p-toggle-switch [(ngModel)]="notification" inputId="chat-notification" />
                </div>
                <div class="flex items-center gap-2">
                    <svg pIcon [icon]="volumeDown" class="text-color"></svg>
                    <label for="chat-sound" class="leading-6 font-medium text-color flex-1">Sound</label>
                    <p-toggle-switch [(ngModel)]="sound" inputId="chat-sound" />
                </div>
                <div class="flex items-center gap-2">
                    <svg pIcon [icon]="downloadIcon" class="text-color"></svg>
                    <label for="chat-download" class="leading-6 font-medium text-color flex-1">Save to downloads</label>
                    <p-toggle-switch [(ngModel)]="download" inputId="chat-download" />
                </div>
            </div>
            <div class="mt-6">
                <div class="flex items-center gap-2">
                    <div class="flex-1 text-color leading-6 font-medium">Members</div>
                    <p-button label="See All" styleClass="text-sm py-0.5 px-2 text-muted-color" text />
                </div>
                <div class="mt-4 flex flex-col gap-2">
                    <div *ngFor="let member of members" class="flex items-center gap-2 cursor-pointer">
                        <p-avatar
                            [image]="member.image"
                            [label]="!member.image ? member.capName : ''"
                            [ngClass]="{
                                'bg-orange-100 text-orange-950': !member.image
                            }"
                            class="font-medium text-xs"
                            shape="circle"
                        />

                        <div class="text-sm text-color hover:text-muted-color-emphasis transition-colors font-medium leading-5 flex-1">
                            {{ member.name }}
                        </div>
                        <svg pIcon [icon]="chevronRight" class="text-xs text-muted-color"></svg>
                    </div>
                </div>
            </div>
            <div class="mt-5">
                <p-select-button [(ngModel)]="media" [options]="mediaOptions" class="w-full" styleClass="flex-1 w-full" />

                <div class="mt-3 mb-5 grid grid-cols-3 gap-2">
                    <div *ngFor="let media of chatMedia" class="bg-emphasis hover:opacity-70 transition-all flex-1 aspect-square rounded-lg border border-surface cursor-pointer">
                        <img class="w-full h-full object-cover block" [src]="media" alt="Media Image" />
                    </div>
                    <div class="bg-emphasis hover:opacity-70 transition-all flex-1 aspect-square rounded-lg border border-surface cursor-pointer flex items-center justify-center">
                        <span class="text-muted-color font-medium">99+</span>
                    </div>
                </div>
                <p-button label="Show more" [icon]="arrowRight" iconPos="right" outlined styleClass="w-full text-left" />
            </div>
        </div>
    `,
    host: {
        class: 'flex-1 h-full overflow-y-auto overflow-x-clip overflow-hidden flex border border-surface rounded-2xl'
    },
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatApp {
    video = video;
    signIn = signIn;
    infoCircle = infoCircle;
    ellipsisV = ellipsisV;
    plus = plus;
    searchIcon = searchIcon;
    phone = phone;
    ellipsisH = ellipsisH;
    faceSmile = faceSmile;
    paperclip = paperclip;
    send = send;
    bell = bell;
    volumeDown = volumeDown;
    downloadIcon = downloadIcon;
    chevronRight = chevronRight;
    arrowRight = arrowRight;

    search: string = '';

    download: boolean = false;

    notification: boolean = true;

    sound: boolean = false;

    value: string = 'Chat';

    options: string[] = ['Chat', 'Call'];

    media: string = 'Media';

    mediaOptions: string[] = ['Media', 'Link', 'Docs'];

    activeChat: string = 'ExhaustiveUI Team';

    menuItems: MenuItem[] | undefined;

    chats: any;

    chatMessages: any;

    chatMedia: string[];

    members: any;

    ngOnInit() {
        this.menuItems = [
            {
                label: 'Group Info',
                icon: infoCircle
            },
            {
                label: 'Leave group',
                icon: signOut
            }
        ];
        this.chats = [
            {
                image: '/demo/landing/apps/avatar11.jpg',
                name: 'Cody Fisher',
                capName: 'CF',
                active: true,
                unreadMessageCount: 8,
                time: '12.30',
                lastMessage: "Hey there! I've heard about ExhaustiveUI. Any cool tips for getting started?"
            },
            {
                image: 'logo-icon.svg',
                name: 'ExhaustiveUI Team',
                capName: 'PT',
                active: undefined,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: "Let's implement ExhaustiveUI. Elevating our UI game! 🚀"
            },
            {
                image: '/demo/landing/apps/avatar2.png',
                name: 'Jerome Bell',
                capName: 'JB',
                active: true,
                unreadMessageCount: 4,
                time: '11.15',
                lastMessage: "Absolutely! ExhaustiveUI's documentation is gold—simplifies our UI work."
            },
            {
                image: '/demo/landing/apps/avatar12.jpg',
                name: 'Robert Fox',
                capName: 'RF',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: "Interesting! ExhaustiveUI sounds amazing. What's your favorite feature?"
            },
            {
                image: '/demo/landing/apps/avatar13.jpg',
                name: 'Esther Howard',
                capName: 'EH',
                active: true,
                unreadMessageCount: 9,
                time: '11.15',
                lastMessage: 'Quick one, team! Anyone using ExhaustiveUI for mobile app development?'
            },
            {
                image: '/demo/landing/apps/avatar9.jpg',
                name: 'Darlene Robertson',
                capName: 'DR',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: "Just explored ExhaustiveUI's themes. Can we talk about those stunning designs? 😍"
            },
            {
                image: '/demo/landing/apps/avatar6.png',
                name: 'Ralph Edwards',
                capName: 'RE',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: 'ExhaustiveUI is a game-changer, right? What are your thoughts, folks?'
            },
            {
                image: '',
                name: 'Ronald Richards',
                capName: 'RR',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: "Jumping in! ExhaustiveUI's community forum is buzzing. Any engaging discussions?"
            },
            {
                image: '',
                name: 'Kristin Watson',
                capName: 'KW',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: 'Sharing a quick win, ExhaustiveUI tutorials are leveling up my UI skills. 👩‍💻'
            },
            {
                image: '/demo/landing/apps/avatar7.png',
                name: 'Darrell Steward',
                capName: 'DS',
                active: false,
                unreadMessageCount: 0,
                time: '11.15',
                lastMessage: "Reflecting on ExhaustiveUI's impact on our workflow. What's your take?"
            }
        ];
        this.chatMessages = [
            {
                id: 1,
                attachment: '',
                name: '',
                image: '',
                capName: 'OS',
                type: 'received',
                message: "Awesome! What's the standout feature?"
            },
            {
                id: 2,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar8.png',
                capName: 'A',
                type: 'received',
                message: 'ExhaustiveUI rocks! Simplifies UI dev with versatile components.'
            },
            {
                id: 3,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar11.jpg',
                capName: 'A',
                type: 'received',
                message: 'Intriguing! Tell us more about its impact.'
            },
            {
                id: 4,
                attachment: '/demo/landing/apps/message-image.png',
                name: '',
                image: '/demo/landing/apps/avatar2.png',
                capName: 'A',
                type: 'received',
                message: "It's design-neutral and compatible with Tailwind. Features accessible, high-grade components!"
            },
            {
                id: 5,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar5.png',
                capName: 'A',
                type: 'sent',
                message: 'Customizable themes, responsive design – UI excellence!'
            },
            {
                id: 6,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar8.png',
                capName: 'A',
                type: 'received',
                message: 'Love it! Fast-tracking our development is key.'
            },
            {
                id: 7,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar6.png',
                capName: 'A',
                type: 'received',
                message: 'Documentation rocks too – smooth integration for all.'
            },
            {
                id: 8,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar5.png',
                capName: 'B',
                type: 'sent',
                message: 'The flexibility and ease of use are truly impressive. Have you explored the new components?'
            },
            {
                id: 9,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar12.jpg',
                capName: 'C',
                type: 'received',
                message: 'Absolutely, the new calendar component has saved us a ton of development time!'
            },
            {
                id: 10,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar13.jpg',
                capName: 'D',
                type: 'received',
                message: "And the accessibility features are top-notch. It's great to see a library focusing on inclusivity."
            },
            {
                id: 11,
                attachment: '/demo/landing/apps/message-image.png',
                name: '',
                image: '/demo/landing/apps/avatar5.png',
                capName: 'E',
                type: 'sent',
                message: "I couldn't agree more. Plus, the documentation is incredibly thorough, which makes onboarding new team members a breeze."
            },
            {
                id: 12,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar6.png',
                capName: 'F',
                type: 'received',
                message: 'Do you have any tips for optimizing performance when using multiple complex components?'
            },
            {
                id: 13,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar11.jpg',
                capName: 'G',
                type: 'received',
                message: 'Yes! Lazy loading and code splitting can make a huge difference, especially in larger applications.'
            },
            {
                id: 14,
                attachment: '',
                name: '',
                image: '',
                capName: 'HS',
                type: 'received',
                message: "I've also found that leveraging the component's internal state management capabilities can help streamline data flow and improve performance."
            },
            {
                id: 15,
                attachment: '',
                name: '',
                image: '/demo/landing/apps/avatar5.png',
                capName: 'H',
                type: 'sent',
                message: "That's great advice. It's amazing how much detail and thought has gone into making ExhaustiveUI such a powerful tool for developers."
            }
        ];
        this.chatMedia = ['/demo/landing/apps/chat-image1.png', '/demo/landing/apps/chat-image2.png', '/demo/landing/apps/chat-image3.png', '/demo/landing/apps/chat-image4.png', '/demo/landing/apps/chat-image5.png'];
        this.members = [
            {
                name: 'Robin Jonas',
                capName: 'RJ',
                image: '/demo/landing/apps/avatar2.png'
            },
            {
                name: 'Cameron Williamson',
                capName: 'CW',
                image: '/demo/landing/apps/avatar11.jpg'
            },
            {
                name: 'Eleanor Pena',
                capName: 'EP',
                image: '/demo/landing/apps/avatar5.png'
            },
            {
                name: 'Arlene McCoy',
                capName: 'AM',
                image: '/demo/landing/apps/avatar8.png'
            },
            { name: 'Dianne Russell', capName: 'DR', image: '' }
        ];
    }
}
