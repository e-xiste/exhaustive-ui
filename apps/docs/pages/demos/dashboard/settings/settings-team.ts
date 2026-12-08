import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { AvatarGroup } from '@exhaustive-ui/core/avatargroup';
import { Button } from '@exhaustive-ui/core/button';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Select } from '@exhaustive-ui/core/select';
import { TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { plus } from '@exhaustive-ui/icons/round';
import { ROLES, TEAM_MEMBERS, TeamMember } from './settings.data';

@Component({
    selector: 'dashboard-settings-team',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, Avatar, AvatarGroup, Button, Dialog, InputText, Select, TableModule, Tag],
    styles: `
        .st-team-head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }
        .st-team-people {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .st-member {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .st-member-name {
            display: flex;
            flex-direction: column;
        }
        .st-avatars {
            --p-avatar-group-offset: -0.4rem;
            --p-avatar-group-border-color: var(--p-content-background);
        }
        .st-group-avatar {
            background: color-mix(in srgb, var(--dash-primary) 16%, var(--p-content-background));
            color: var(--dash-ink);
            font-size: 11px;
            font-weight: 700;
        }
        .st-member-email {
            font-size: 12px;
        }
        .st-scroll {
            overflow-x: auto;
            margin-top: 14px;
        }
        .st-role {
            min-width: 11rem;
        }
        .st-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 14px;
        }
        .st-field label {
            font-weight: 600;
        }
        .st-dialog-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
        }
        .st-error {
            color: var(--dash-danger);
            font-size: 12.5px;
        }
    `,
    template: `
        <div class="st-team-head">
            <div>
                <h2 class="dash-card-title">Team</h2>
                <p class="dash-card-subtitle">Who can open the back office, and what they can change.</p>
            </div>
            <div class="st-team-people">
                <p-avatar-group class="st-avatars" role="group" aria-label="Team members">
                    @for (member of members().slice(0, 4); track member.id) {
                        <p-avatar [label]="member.initials" shape="circle" class="st-group-avatar" [ariaLabel]="member.name" />
                    }
                    @if (members().length > 4) {
                        <p-avatar [label]="'+' + (members().length - 4)" shape="circle" class="st-group-avatar" [ariaLabel]="members().length - 4 + ' more members'" />
                    }
                </p-avatar-group>
                <p-button label="Invite" [icon]="plus" size="small" [rounded]="true" (onClick)="openInvite()" />
            </div>
        </div>

        <div class="st-scroll">
            <p-table [value]="members()" [tableStyle]="{ 'min-width': '42rem' }" size="small" dataKey="id">
                <ng-template #header>
                    <tr>
                        <th scope="col">Member</th>
                        <th scope="col">Role</th>
                        <th scope="col">Last seen</th>
                        <th scope="col"><span class="sr-only">Actions</span></th>
                    </tr>
                </ng-template>
                <ng-template #body let-member>
                    <tr>
                        <td>
                            <div class="st-member">
                                <p-avatar [label]="member.initials" shape="circle" aria-hidden="true" />
                                <div class="st-member-name">
                                    <span class="dash-strong">{{ member.name }}</span>
                                    <span class="st-member-email">{{ member.email }}</span>
                                </div>
                            </div>
                        </td>
                        <td>
                            <p-select class="st-role" [options]="roles" [ngModel]="member.role" (ngModelChange)="changeRole(member, $event)" [disabled]="member.role === 'Owner'" [ariaLabel]="'Role of ' + member.name" size="small" appendTo="body" />
                        </td>
                        <td>
                            @if (member.pending) {
                                <p-tag value="Invited" severity="warn" [rounded]="true" />
                            } @else {
                                <span class="dash-muted">{{ member.lastSeen }}</span>
                            }
                        </td>
                        <td style="text-align:right">
                            @if (member.role !== 'Owner') {
                                <p-button label="Remove" size="small" severity="secondary" [text]="true" [ariaLabel]="'Remove ' + member.name" (onClick)="remove(member)" />
                            }
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>

        <p-dialog header="Invite a team member" [(visible)]="inviteOpen" [modal]="true" [style]="{ width: 'min(28rem, 94vw)' }">
            <form (ngSubmit)="invite()" #form="ngForm">
                <p class="dash-muted" style="margin-top:0">They get an email with a sign-in link. No password to share.</p>
                <div class="st-field">
                    <label for="st-invite-name">Name</label>
                    <input pInputText id="st-invite-name" name="name" [(ngModel)]="inviteName" required autocomplete="off" />
                </div>
                <div class="st-field">
                    <label for="st-invite-email">Email</label>
                    <input pInputText id="st-invite-email" name="email" type="email" [(ngModel)]="inviteEmail" required email autocomplete="off" [invalid]="!!inviteError()" aria-describedby="st-invite-error" />
                    <span id="st-invite-error" class="st-error" aria-live="polite">{{ inviteError() }}</span>
                </div>
                <div class="st-field">
                    <label for="st-invite-role">Role</label>
                    <p-select inputId="st-invite-role" name="role" [options]="invitableRoles" [(ngModel)]="inviteRole" appendTo="body" [fluid]="true" />
                </div>
                <div class="st-dialog-actions">
                    <p-button label="Cancel" severity="secondary" [outlined]="true" (onClick)="inviteOpen.set(false)" />
                    <p-button label="Send the invite" type="submit" />
                </div>
            </form>
        </p-dialog>
    `
})
export class SettingsTeam {
    private readonly messages = inject(MessageService);

    readonly plus = plus;
    readonly roles = ROLES;
    readonly invitableRoles = ROLES.filter((role) => role !== 'Owner');
    readonly members = signal<TeamMember[]>(TEAM_MEMBERS.map((member) => ({ ...member })));

    readonly inviteOpen = signal(false);
    readonly inviteName = signal('');
    readonly inviteEmail = signal('');
    readonly inviteRole = signal('Customer care');
    readonly inviteError = signal('');

    openInvite() {
        this.inviteName.set('');
        this.inviteEmail.set('');
        this.inviteRole.set('Customer care');
        this.inviteError.set('');
        this.inviteOpen.set(true);
    }

    changeRole(member: TeamMember, role: string) {
        this.members.update((list) => list.map((item) => (item.id === member.id ? { ...item, role } : item)));
        this.messages.add({ severity: 'success', summary: 'Role changed', detail: `${member.name} is now ${role}.`, life: 3000 });
    }

    remove(member: TeamMember) {
        this.members.update((list) => list.filter((item) => item.id !== member.id));
        this.messages.add({ severity: 'secondary', summary: 'Access removed', detail: `${member.name} can no longer sign in.`, life: 3000 });
    }

    invite() {
        const name = this.inviteName().trim();
        const email = this.inviteEmail().trim();
        if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            this.inviteError.set(!name ? 'Enter a name.' : 'Enter a valid email address.');
            return;
        }
        if (this.members().some((member) => member.email === email)) {
            this.inviteError.set('This person is already in the team.');
            return;
        }
        const initials = name
            .split(/\s+/)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('')
            .slice(0, 2);
        this.members.update((list) => [...list, { id: `inv-${list.length + 1}`, name, initials, email, role: this.inviteRole(), lastSeen: '', pending: true }]);
        this.inviteOpen.set(false);
        this.messages.add({ severity: 'success', summary: 'Invite sent', detail: `${name} will get a sign-in link at ${email}.`, life: 3000 });
    }
}
