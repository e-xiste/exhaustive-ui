import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { bolt, code, file, server } from '@exhaustive-ui/icons/round';

/** The coding tools the ai-config schematic and the MCP server page cover. */
export const AI_TOOLS = ['Claude Code', 'Cursor', 'Codex', 'VS Code Copilot', 'Gemini CLI', 'Claude Desktop', 'OpenCode'];

/** The AI tools as a row of chips, on the home page and the Build with AI page. */
@Component({
    selector: 'app-ai-tool-chips',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ul class="ai-chips" aria-label="Supported tools">
            @for (tool of tools; track tool) {
                <li>{{ tool }}</li>
            }
        </ul>
    `,
    styles: `
        .ai-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin: 0;
            padding: 0;
            list-style: none;

            li {
                display: inline-flex;
                align-items: center;
                height: 32px;
                padding: 0 12px;
                border: 1px solid var(--site-line);
                border-radius: 999px;
                font-size: 13px;
                color: var(--site-muted);
                background: var(--site-card);
            }
        }
    `
})
export class AiToolChips {
    readonly tools = AI_TOOLS;
}

/** The four ways an agent gets the docs, as cards linking to their page. */
@Component({
    selector: 'app-ai-cards',
    standalone: true,
    imports: [RouterModule, SvgIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[style.--ai-cards-columns]': 'columns()' },
    template: `
        <ul class="ai-cards">
            @for (card of cards; track card.title) {
                <li>
                    <a [routerLink]="card.route" [fragment]="card.fragment">
                        <span class="ai-cards-icon"><svg pIcon [icon]="card.icon" aria-hidden="true"></svg></span>
                        <strong>{{ card.title }}</strong>
                        <span class="ai-cards-text">{{ card.text }}</span>
                    </a>
                </li>
            }
        </ul>
    `,
    styles: `
        :host {
            display: block;
        }

        .ai-cards {
            display: grid;
            grid-template-columns: repeat(var(--ai-cards-columns, 4), minmax(0, 1fr));
            gap: 16px;
            margin: 0;
            padding: 0;
            list-style: none;

            @media (max-width: 900px) {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            @media (max-width: 560px) {
                grid-template-columns: 1fr;
            }
        }

        li {
            display: flex;
        }

        a {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 22px;
            border: 1px solid var(--site-line);
            border-radius: 16px;
            background: var(--site-card);
            color: var(--site-text);
            text-decoration: none;
            transition: border-color 0.2s;

            &:hover {
                border-color: var(--site-line-strong);
            }

            &:focus-visible {
                outline: 2px solid var(--site-accent);
                outline-offset: 2px;
            }
        }

        strong {
            font-size: 15px;
            font-weight: 600;
        }

        .ai-cards-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            border: 1.5px solid transparent;
            background:
                linear-gradient(var(--site-card), var(--site-card)) padding-box,
                var(--site-grad) border-box;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--site-accent);
            font-size: 20px;
        }

        .ai-cards-text {
            font-size: 14px;
            line-height: 1.55;
            color: var(--site-muted);
        }
    `
})
export class AiCards {
    /** Number of columns on wide screens. */
    readonly columns = input(4);

    readonly cards = [
        {
            icon: server,
            title: 'MCP server',
            text: 'Eight tools to search the docs, read a component’s API and examples, and validate a template against the real inputs and outputs.',
            route: '/mcp',
            fragment: undefined
        },
        {
            icon: file,
            title: 'AGENTS.md in the package',
            text: '@exhaustive-ui/core ships the rules agents need: imports, tags, signals and OnPush.',
            route: '/ai',
            fragment: 'agents'
        },
        {
            icon: bolt,
            title: 'Agent Skill',
            text: 'npx skills add puts the whole documentation on disk, in the SKILL.md format Claude Code, Codex, Cursor and OpenCode read.',
            route: '/ai',
            fragment: 'skill'
        },
        {
            icon: code,
            title: 'llms.txt and Markdown pages',
            text: 'Every page exists as Markdown: add .md to its address, or ask with Accept: text/markdown. Plus a JSON manifest of the whole API.',
            route: '/llms',
            fragment: undefined
        }
    ];
}

/** A static illustration of a coding agent using the MCP server: it shows the tools in order, it is not a recording. */
@Component({
    selector: 'app-agent-transcript',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <figure class="agent">
            <figcaption><span class="agent-dot" aria-hidden="true"></span>Illustration: a coding agent with the exhaustive-ui MCP server</figcaption>
            <div class="agent-body">
                <p class="agent-prompt"><span class="sr-only">The developer asks: </span>Add a board to track the release tasks, with a limit of 3 in progress.</p>
                <ol class="agent-calls" aria-label="Tool calls of the agent">
                    <li>
                        <span class="agent-bullet" aria-hidden="true">●</span> exhaustive-ui · <strong>search</strong>(<span class="agent-string">"task board"</span>)
                        <span class="agent-result"><span aria-hidden="true">→</span><span class="sr-only">returns</span> Kanban</span>
                    </li>
                    <li>
                        <span class="agent-bullet" aria-hidden="true">●</span> exhaustive-ui · <strong>get_component</strong>(<span class="agent-string">"kanban"</span>)
                        <span class="agent-result"><span aria-hidden="true">→</span><span class="sr-only">returns</span> API, columns, limits</span>
                    </li>
                    <li><span class="agent-bullet" aria-hidden="true">●</span> exhaustive-ui · <strong>get_example</strong>(<span class="agent-string">"kanban"</span>, <span class="agent-string">"limits"</span>)</li>
                    <li>
                        <span class="agent-bullet" aria-hidden="true">●</span> exhaustive-ui · <strong>validate_usage</strong>(template)
                        <span class="site-badge-new">valid</span>
                    </li>
                </ol>
                <p class="agent-answer">
                    <span class="sr-only">The agent answers: </span>I added <code>&lt;p-kanban&gt;</code> to <code>release-board.component.ts</code> with a limit of 3 on In progress, and checked the template against the API of the installed version.
                </p>
            </div>
        </figure>
    `,
    styles: `
        :host {
            display: block;
            min-width: 0;
        }

        .agent {
            margin: 0;
            border: 1px solid var(--site-line);
            border-radius: 16px;
            overflow: hidden;
            background: var(--site-code-bg);
            font-size: 13.5px;
            line-height: 1.6;
            color: var(--site-text);
        }

        figcaption {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px 14px;
            border-bottom: 1px solid var(--site-line);
            font-family: var(--font-code);
            font-size: 12px;
            color: var(--site-muted);
        }

        .agent-dot {
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--site-grad);
        }

        .agent-body {
            padding: 16px 18px;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        p {
            margin: 0;
        }

        .agent-prompt {
            align-self: flex-end;
            max-width: 85%;
            background: var(--site-card);
            border: 1px solid var(--site-line);
            border-radius: 12px 12px 4px 12px;
            padding: 8px 12px;
        }

        .agent-calls {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin: 0;
            padding: 0;
            list-style: none;
            font-family: var(--font-code);
            font-size: 12.5px;
            overflow-wrap: anywhere;
        }

        .agent-bullet {
            color: var(--site-accent);
        }

        .agent-string {
            color: var(--site-muted);
        }

        .agent-result {
            color: var(--site-faint);
        }

        code {
            font-family: var(--font-code);
            font-size: 12.5px;
        }
    `
})
export class AgentTranscript {}
