import { providePdfViewer } from '@exhaustive-ui/core/pdfviewer';
import { PdfViewerDemo } from './';

export default [
    {
        path: '',
        component: PdfViewerDemo,
        // the worker file of pdf.js is copied by the assets of angular.json
        providers: [providePdfViewer({ workerSrc: '/assets/pdfjs/pdf.worker.min.mjs' })]
    }
];
