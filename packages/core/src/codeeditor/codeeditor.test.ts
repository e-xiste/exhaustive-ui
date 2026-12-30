import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CodeEditor } from './codeeditor';

@Component({ standalone: true, imports: [CodeEditor], template: `<p-code-editor value='{"a": 1}' />` })
class Host {}

describe('CodeEditor', () => {
    it('should load', async () => {
        await TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] }).compileComponents();
        const f = TestBed.createComponent(Host);
        await f.whenStable();
        await new Promise((r) => setTimeout(r, 1000));
        expect(f.nativeElement.querySelector('.cm-content')?.textContent).toContain('"a"');
    });
});
