import { AgentTranscript, AiCards, AiToolChips } from '@/pages/ai/ai-blocks';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'ai-section',
    standalone: true,
    imports: [RouterModule, AgentTranscript, AiCards, AiToolChips],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <section class="home-section" aria-labelledby="ai-title">
            <div class="home-container home-ai">
                <div class="home-split home-ai-split">
                    <div class="home-ai-text">
                        <h2 id="ai-title" class="home-h2">Built to be written <span class="site-grad-text">with AI</span></h2>
                        <p class="home-lead">Give your coding agent the real API of the version you installed: an MCP server, a guide shipped in the package and the whole documentation as Markdown.</p>
                        <div class="home-ai-commands">
                            <div class="home-code">
                                <div class="home-code-head">One command sets up the library and your agent</div>
                                <pre tabindex="0" aria-label="Install command"><code><span class="home-prompt" aria-hidden="true">$</span> ng add &#64;exhaustive-ui/core</code></pre>
                            </div>
                            <div class="home-code">
                                <div class="home-code-head">Or add the MCP server to Claude Code</div>
                                <pre tabindex="0" aria-label="Claude Code command"><code><span class="home-prompt" aria-hidden="true">$</span> claude mcp add exhaustive-ui -- npx -y &#64;exhaustive-ui/mcp</code></pre>
                            </div>
                        </div>
                        <app-ai-tool-chips />
                        <div class="home-actions home-actions-start">
                            <a routerLink="/ai" class="home-btn home-btn-grad">Build with AI</a>
                            <a routerLink="/mcp" class="home-btn">MCP server reference</a>
                        </div>
                    </div>
                    <app-agent-transcript />
                </div>
                <app-ai-cards />
            </div>
        </section>
    `
})
export class AiSectionComponent {}
