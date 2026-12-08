import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmationService, MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { InputOtp } from '@exhaustive-ui/core/inputotp';
import { Password } from '@exhaustive-ui/core/password';
import { QRCode } from '@exhaustive-ui/core/qrcode';
import { Tag } from '@exhaustive-ui/core/tag';
import { SESSIONS, Session } from './settings.data';

@Component({
    selector: 'dashboard-settings-security',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, Button, InputOtp, Password, QRCode, Tag],
    styles: `
        .st-security {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
            gap: 22px;
            margin-top: 14px;
        }
        .st-section-title {
            margin: 0 0 6px;
            font-size: 14px;
            font-weight: 700;
        }
        .st-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 12px;
        }
        .st-field label {
            font-weight: 600;
        }
        .st-error {
            min-height: 1.2em;
            color: var(--dash-danger);
            font-size: 12.5px;
        }
        .st-qr {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 16px;
            margin-top: 10px;
        }
        .st-qr-box {
            padding: 8px;
            border-radius: 12px;
            background: #fff;
            line-height: 0;
        }
        .st-key {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
            word-break: break-all;
        }
        .st-sessions {
            margin: 10px 0 0;
            padding: 0;
            list-style: none;
        }
        .st-session {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 10px 0;
            border-bottom: 1px solid var(--dash-line);
        }
        .st-session:last-child {
            border-bottom: 0;
        }
        .st-session-name {
            display: flex;
            flex-direction: column;
        }
        .st-actions {
            margin-top: 14px;
        }
    `,
    template: `
        <h2 class="dash-card-title">Security</h2>
        <p class="dash-card-subtitle">Your password, two-factor sign-in and the devices signed in to your account.</p>
        <div class="st-security">
            <form (ngSubmit)="changePassword()">
                <h3 class="st-section-title">Change your password</h3>
                <input type="text" name="username" autocomplete="username" value="maud@maisonsable.fr" hidden />
                <div class="st-field">
                    <label for="st-pw-current">Current password</label>
                    <p-password inputId="st-pw-current" name="current" [(ngModel)]="current" [feedback]="false" [toggleMask]="true" autocomplete="current-password" [fluid]="true" />
                </div>
                <div class="st-field">
                    <label for="st-pw-new">New password</label>
                    <p-password
                        inputId="st-pw-new"
                        name="next"
                        [(ngModel)]="next"
                        [toggleMask]="true"
                        autocomplete="new-password"
                        [fluid]="true"
                        promptLabel="At least 12 characters"
                        weakLabel="Too easy to guess"
                        mediumLabel="Could be stronger"
                        strongLabel="Strong password"
                        appendTo="body"
                    />
                </div>
                <div class="st-field">
                    <label for="st-pw-confirm">Repeat the new password</label>
                    <p-password inputId="st-pw-confirm" name="confirm" [(ngModel)]="confirm" [feedback]="false" [toggleMask]="true" autocomplete="new-password" [fluid]="true" />
                </div>
                <div class="st-error" role="status">{{ passwordError() }}</div>
                <p-button label="Change password" type="submit" [rounded]="true" />
            </form>

            <div>
                <h3 class="st-section-title">Two-factor sign-in</h3>
                @if (twoFactorOn()) {
                    <p><p-tag value="On" severity="success" [rounded]="true" /> <span class="dash-muted">Codes come from your authenticator app.</span></p>
                    <p-button label="Turn off" severity="secondary" [outlined]="true" size="small" [rounded]="true" (onClick)="turnOff()" />
                } @else {
                    <p class="dash-muted" style="margin:0">Scan the code with an authenticator app, then type the 6 digits it shows.</p>
                    <div class="st-qr">
                        <div class="st-qr-box">
                            <p-qr-code [value]="otpUri" [size]="148" foreground="#0f172a" background="#ffffff" ariaLabel="Code to scan with your authenticator app" />
                        </div>
                        <div>
                            <div class="dash-muted">Or enter this key</div>
                            <div class="st-key">{{ secret }}</div>
                        </div>
                    </div>
                    <div class="st-field">
                        <span id="st-otp-label" style="font-weight:600">Code from the app</span>
                        <div role="group" aria-labelledby="st-otp-label">
                            <p-input-otp [(ngModel)]="code" [length]="6" [integerOnly]="true" />
                        </div>
                        <span class="st-error" role="status">{{ codeError() }}</span>
                    </div>
                    <p-button label="Turn on two-factor" [rounded]="true" [disabled]="(code() ?? '').length < 6" (onClick)="verify()" />
                }
            </div>

            <div>
                <h3 class="st-section-title">Active sessions</h3>
                <ul class="st-sessions">
                    @for (session of sessions(); track session.id) {
                        <li class="st-session">
                            <div class="st-session-name">
                                <span class="dash-strong">{{ session.device }}</span>
                                <span class="dash-muted">{{ session.place }}, {{ session.lastActive }}</span>
                            </div>
                            @if (session.current) {
                                <p-tag value="This device" severity="info" [rounded]="true" />
                            } @else {
                                <p-button label="Revoke" size="small" severity="secondary" [outlined]="true" [rounded]="true" [ariaLabel]="'Revoke ' + session.device" (onClick)="revoke(session)" />
                            }
                        </li>
                    }
                </ul>
                @if (others() > 0) {
                    <div class="st-actions">
                        <p-button label="Sign out everywhere else" size="small" severity="secondary" [outlined]="true" [rounded]="true" (onClick)="revokeOthers()" />
                    </div>
                }
            </div>
        </div>
    `
})
export class SettingsSecurity {
    private readonly messages = inject(MessageService);
    private readonly confirmation = inject(ConfirmationService);

    readonly current = signal('');
    readonly next = signal('');
    readonly confirm = signal('');
    readonly passwordError = signal('');

    readonly secret = 'JBSW Y3DP EHPK 3PXP MSAB LE26';
    readonly otpUri = 'otpauth://totp/Maison%20Sable:maud%40maisonsable.fr?secret=JBSWY3DPEHPK3PXPMSABLE26&issuer=Maison%20Sable';
    readonly code = signal<string | null>(null);
    readonly codeError = signal('');
    readonly twoFactorOn = signal(false);

    readonly sessions = signal<Session[]>(SESSIONS.map((session) => ({ ...session })));
    readonly others = computed(() => this.sessions().filter((session) => !session.current).length);

    changePassword() {
        if (!this.current()) return this.passwordError.set('Enter your current password.');
        if (this.next().length < 12) return this.passwordError.set('The new password needs at least 12 characters.');
        if (this.next() !== this.confirm()) return this.passwordError.set('The two new passwords do not match.');
        this.passwordError.set('');
        this.current.set('');
        this.next.set('');
        this.confirm.set('');
        this.messages.add({ severity: 'success', summary: 'Password changed', detail: 'Use it the next time you sign in.', life: 3000 });
    }

    verify() {
        if (!/^\d{6}$/.test(this.code() ?? '')) {
            this.codeError.set('Type the 6 digits shown in the app.');
            return;
        }
        this.codeError.set('');
        this.code.set(null);
        this.twoFactorOn.set(true);
        this.messages.add({ severity: 'success', summary: 'Two-factor sign-in is on', detail: 'You will be asked for a code on new devices.', life: 3000 });
    }

    turnOff() {
        this.twoFactorOn.set(false);
        this.messages.add({ severity: 'warn', summary: 'Two-factor sign-in is off', detail: 'Your account is protected by your password only.', life: 3000 });
    }

    revoke(session: Session) {
        this.confirmation.confirm({
            header: 'Revoke this session?',
            message: `${session.device} in ${session.place} will be signed out right away.`,
            acceptButtonProps: { label: 'Revoke', severity: 'danger' },
            rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
            accept: () => {
                this.sessions.update((list) => list.filter((item) => item.id !== session.id));
                this.messages.add({ severity: 'success', summary: 'Session revoked', detail: `${session.device} is signed out.`, life: 3000 });
            }
        });
    }

    revokeOthers() {
        this.confirmation.confirm({
            header: 'Sign out everywhere else?',
            message: `${this.others()} other devices will be signed out. You stay signed in here.`,
            acceptButtonProps: { label: 'Sign them out', severity: 'danger' },
            rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
            accept: () => {
                this.sessions.update((list) => list.filter((item) => item.current));
                this.messages.add({ severity: 'success', summary: 'Signed out', detail: 'Only this device is signed in now.', life: 3000 });
            }
        });
    }
}
