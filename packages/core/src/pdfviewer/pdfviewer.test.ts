import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { PDFVIEWER_DEFAULT_LABELS, PdfViewer, PdfViewerModule, pdfViewerFindMatches, pdfViewerNormalize, providePdfViewer } from './pdfviewer';
import { PdfViewerError, PdfViewerLoadEvent, PdfViewerPasswordEvent, PdfViewerSearchEvent, PdfViewerSource, PdfViewerToolbarItem, PdfViewerZoom } from '@exhaustive-ui/core/types/pdfviewer';

// built by apps/docs/scripts/build-pdf-samples.mjs --base64: 3 pages, a link to page 3 and a link to a web page; the protected one opens with "exhaustive"
const SAMPLE =
    'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgL1BhZ2VNb2RlIC9Vc2VOb25lIC9MYW5nIChlbikgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFs2IDAgUiA3IDAgUiA4IDAgUl0gL0NvdW50IDMgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhIC9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYS1Cb2xkIC9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nID4+CmVuZG9iago1IDAgb2JqCjw8IC9UaXRsZSAoRmllbGQgTm90ZXMgb24gUGFwZXIgQm9hdHMpIC9BdXRob3IgKEV4aGF1c3RpdmVVSSkgL1N1YmplY3QgKFNhbXBsZSBkb2N1bWVudCBvZiB0aGUgUGRmVmlld2VyIGNvbXBvbmVudCkgL0NyZWF0b3IgKGJ1aWxkLXBkZi1zYW1wbGVzLm1qcykgPj4KZW5kb2JqCjYgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSAzIDAgUiAvRjIgNCAwIFIgPj4gPj4gL0NvbnRlbnRzIDkgMCBSIC9Bbm5vdHMgWzEwIDAgUiAxMSAwIFJdID4+CmVuZG9iago3IDAgb2JqCjw8IC9UeXBlIC9QYWdlIC9QYXJlbnQgMiAwIFIgL01lZGlhQm94IFswIDAgNTk1IDg0Ml0gL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgMyAwIFIgL0YyIDQgMCBSID4+ID4+IC9Db250ZW50cyAxMiAwIFIgPj4KZW5kb2JqCjggMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA4NDIgNTk1XSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSAzIDAgUiAvRjIgNCAwIFIgPj4gPj4gL0NvbnRlbnRzIDEzIDAgUiA+PgplbmRvYmoKOSAwIG9iago8PCAvTGVuZ3RoIDEzMzEgPj4Kc3RyZWFtCjAuOTMgMC45NSAwLjk4IHJnCjAgNzUyIDU5NSA5MCByZSBmCjAuMTMgMC4zMyAwLjYyIHJnCkJUIC9GMiAyNCBUZiA1NiA3ODIgVGQgKEZpZWxkIE5vdGVzIG9uIFBhcGVyIEJvYXRzKSBUaiBFVAowLjIgMC4yIDAuMiByZwpCVCAvRjEgMTEgVGYgNTYgNzEyIFRkIChUaGlzIHNhbXBsZSBkb2N1bWVudCBzaG93cyB0aGUgUGRmVmlld2VyIG9mIEV4aGF1c3RpdmVVSS4gRXZlcnkgd29yZCB5b3Ugc2VlKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjk0IFRkIChpcyByZWFsIHRleHQ6IHNlbGVjdCBpdCwgc2VhcmNoIGl0LCBvciBsZXQgYSBzY3JlZW4gcmVhZGVyIHJlYWQgaXQuIFRoZSBwYWdlcykgVGogRVQKQlQgL0YxIDExIFRmIDU2IDY3NiBUZCAoYXJlIGRyYXduIG9uIGEgY2FudmFzLCBhbmQgYSB0cmFuc3BhcmVudCB0ZXh0IGxheWVyIHNpdHMgb24gdG9wIG9mIHRoZW0uKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjQwIFRkIChBIHBhcGVyIGJvYXQgc3RhcnRzIGFzIGEgcGxhaW4gcmVjdGFuZ2xlLiBGb2xkIGl0IGluIGhhbGYsIGJyaW5nIHRoZSBjb3JuZXJzKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjIyIFRkICh0byB0aGUgbWlkZGxlLCBvcGVuIHRoZSBiYXNlIGFuZCBwcmVzcyBpdCBmbGF0LiBUaGUgaHVsbCBob2xkcyBpdHMgc2hhcGUgYXMpIFRqIEVUCkJUIC9GMSAxMSBUZiA1NiA2MDQgVGQgKGxvbmcgYXMgdGhlIHBhcGVyIHN0YXlzIGRyeSwgd2hpY2ggaXMgcmFyZWx5IHZlcnkgbG9uZy4pIFRqIEVUCkJUIC9GMSAxMSBUZiA1NiA1NjggVGQgKFNlYXJjaCBmb3IgdGhlIHdvcmQgYm9hdCB0byBzZWUgdGhlIG1hdGNoZXMgaGlnaGxpZ2h0ZWQgb24gZXZlcnkgcGFnZS4pIFRqIEVUCjAuMSAwLjM1IDAuNzUgcmcKQlQgL0YxIDEyIFRmIDU2IDU0MCBUZCAoR28gdG8gdGhlIGxhc3QgcGFnZSkgVGogRVQKMC4xIDAuMzUgMC43NSBSRyAwLjggdwo1NiA1MzcgbSAxNzMuOCA1MzcgbCBTCjAuMSAwLjM1IDAuNzUgcmcKQlQgL0YxIDEyIFRmIDU2IDUxNCBUZCAoVmlzaXQgZXhoYXVzdGl2ZS11aS5jb20pIFRqIEVUCjAuMSAwLjM1IDAuNzUgUkcgMC44IHcKNTYgNTExIG0gMTk4LjYgNTExIGwgUwowLjIgMC4yIDAuMiByZwowLjc1IDAuODcgMC45NiByZwo1NiAyNjggNDgzIDE0MCByZSBmCjAuOTggMC45OCAwLjk4IHJnIDAuMjUgMC4yNSAwLjMgUkcgMS41IHcKMTc3LjUgMzY4IG0gNDE3LjUgMzY4IGwgMzc3LjUgMzE4IGwgMjE3LjUgMzE4IGwgaCBCCjIzNy41IDM2OCBtIDI5Ny41IDQ3OCBsIDM1Ny41IDM2OCBsIGggQgowLjQ1IDAuNDUgMC40NSByZwpCVCAvRjEgOSBUZiAyNjcuNSAzMCBUZCAoUGFnZSAxIG9mIDMpIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKMTAgMCBvYmoKPDwgL1R5cGUgL0Fubm90IC9TdWJ0eXBlIC9MaW5rIC9SZWN0IFs1NCA1MzUgMTc1LjggNTUzXSAvQm9yZGVyIFswIDAgMF0gL0Rlc3QgWzggMCBSIC9GaXRdID4+CmVuZG9iagoxMSAwIG9iago8PCAvVHlwZSAvQW5ub3QgL1N1YnR5cGUgL0xpbmsgL1JlY3QgWzU0IDUwOSAyMDAuNiA1MjddIC9Cb3JkZXIgWzAgMCAwXSAvQSA8PCAvVHlwZSAvQWN0aW9uIC9TIC9VUkkgL1VSSSAoaHR0cHM6Ly9leGhhdXN0aXZlLXVpLmNvbS8pID4+ID4+CmVuZG9iagoxMiAwIG9iago8PCAvTGVuZ3RoIDE1MTQgPj4Kc3RyZWFtCjAuOTMgMC45NSAwLjk4IHJnCjAgNzUyIDU5NSA5MCByZSBmCjAuMTMgMC4zMyAwLjYyIHJnCkJUIC9GMiAyNCBUZiA1NiA3ODIgVGQgKEZvbGRpbmcgU3RlcHMpIFRqIEVUCjAuMiAwLjIgMC4yIHJnCkJUIC9GMSAxMSBUZiA1NiA3MTIgVGQgKDEuIEZvbGQgdGhlIHNoZWV0IGluIGhhbGYgZnJvbSB0b3AgdG8gYm90dG9tLCB0aGVuIG9wZW4gaXQgYWdhaW4uKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjk0IFRkICgyLiBGb2xkIHRoZSB0d28gdG9wIGNvcm5lcnMgZG93biB0byB0aGUgbWlkZGxlIGxpbmUgdG8gbWFrZSBhIHJvb2YuKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjc2IFRkICgzLiBGb2xkIHRoZSBib3R0b20gc3RyaXBzIHVwIG9uIGJvdGggc2lkZXMsIHNvIHRoZSBib2F0IGdldHMgaXRzIGJyaW0uKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNjU4IFRkICg0LiBPcGVuIHRoZSBoYXQgZnJvbSB0aGUgYm90dG9tIGFuZCBwcmVzcyBpdCBpbnRvIGEgc3F1YXJlLikgVGogRVQKQlQgL0YxIDExIFRmIDU2IDY0MCBUZCAoNS4gRm9sZCB0aGUgYm90dG9tIGNvcm5lcnMgb2YgdGhlIHNxdWFyZSB1cCB0byB0aGUgdG9wLCBvbiBib3RoIHNpZGVzLikgVGogRVQKQlQgL0YxIDExIFRmIDU2IDYyMiBUZCAoNi4gT3BlbiBhZ2FpbiBpbnRvIGEgc3F1YXJlLCB0aGVuIHB1bGwgdGhlIHRvcCBjb3JuZXJzIGFwYXJ0LikgVGogRVQKQlQgL0YxIDExIFRmIDU2IDU4NiBUZCAoQSBsYXJnZXIgc2hlZXQgbWFrZXMgYSBzdHVyZGllciBib2F0LiBBIHdheGVkIHNoZWV0IGZsb2F0cyBmb3IgbG9uZ2VyLikgVGogRVQKMC4yIDAuMiAwLjIgcmcKMC4xMyAwLjMzIDAuNjIgUkcgMSB3IDU2IDQ1OCA3MCA3MCByZSBTCjU2IDUyOCBtIDkxIDUxOCBsIDEyNiA1MjggbCBTCkJUIC9GMSAxMCBUZiA4NyA0MzggVGQgKDEpIFRqIEVUCjAuMTMgMC4zMyAwLjYyIFJHIDEgdyAxMzggNDU4IDcwIDcwIHJlIFMKMTM4IDUyOCBtIDE3MyA1MDggbCAyMDggNTI4IGwgUwpCVCAvRjEgMTAgVGYgMTY5IDQzOCBUZCAoMikgVGogRVQKMC4xMyAwLjMzIDAuNjIgUkcgMSB3IDIyMCA0NTggNzAgNzAgcmUgUwoyMjAgNTI4IG0gMjU1IDQ5OCBsIDI5MCA1MjggbCBTCkJUIC9GMSAxMCBUZiAyNTEgNDM4IFRkICgzKSBUaiBFVAowLjEzIDAuMzMgMC42MiBSRyAxIHcgMzAyIDQ1OCA3MCA3MCByZSBTCjMwMiA1MjggbSAzMzcgNDg4IGwgMzcyIDUyOCBsIFMKQlQgL0YxIDEwIFRmIDMzMyA0MzggVGQgKDQpIFRqIEVUCjAuMTMgMC4zMyAwLjYyIFJHIDEgdyAzODQgNDU4IDcwIDcwIHJlIFMKMzg0IDUyOCBtIDQxOSA0NzggbCA0NTQgNTI4IGwgUwpCVCAvRjEgMTAgVGYgNDE1IDQzOCBUZCAoNSkgVGogRVQKMC4xMyAwLjMzIDAuNjIgUkcgMSB3IDQ2NiA0NTggNzAgNzAgcmUgUwo0NjYgNTI4IG0gNTAxIDQ2OCBsIDUzNiA1MjggbCBTCkJUIC9GMSAxMCBUZiA0OTcgNDM4IFRkICg2KSBUaiBFVAowLjQ1IDAuNDUgMC40NSByZwpCVCAvRjEgOSBUZiAyNjcuNSAzMCBUZCAoUGFnZSAyIG9mIDMpIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKMTMgMCBvYmoKPDwgL0xlbmd0aCA4OTIgPj4Kc3RyZWFtCjAuOTMgMC45NSAwLjk4IHJnCjAgNTA1IDg0MiA5MCByZSBmCjAuMTMgMC4zMyAwLjYyIHJnCkJUIC9GMiAyNCBUZiA1NiA1MzUgVGQgKExvZyBCb29rKSBUaiBFVAowLjIgMC4yIDAuMiByZwpCVCAvRjEgMTEgVGYgNTYgNDY1IFRkIChUaGlzIGxhc3QgcGFnZSBpcyBpbiBsYW5kc2NhcGUsIHRvIHNob3cgdGhhdCBlYWNoIHBhZ2Uga2VlcHMgaXRzIG93biBzaXplLikgVGogRVQKQlQgL0YxIDExIFRmIDU2IDQ0NyBUZCAoTW9uZGF5OiB0aGUgZmlyc3QgYm9hdCBzYWlsZWQgZm9yIHR3ZWx2ZSBzZWNvbmRzIGFjcm9zcyB0aGUgcG9uZC4pIFRqIEVUCkJUIC9GMSAxMSBUZiA1NiA0MjkgVGQgKFR1ZXNkYXk6IGEgc2Vjb25kIGJvYXQsIGZvbGRlZCBmcm9tIGEgcG9zdGNhcmQsIGNyb3NzZWQgdGhlIHBvbmQgdHdpY2UuKSBUaiBFVApCVCAvRjEgMTEgVGYgNTYgNDExIFRkIChXZWRuZXNkYXk6IHJhaW4uIEV2ZXJ5IGJvYXQgc3RheWVkIGluIHRoZSBoYXJib3VyLCB3aGljaCB3YXMgdGhlIGtpdGNoZW4gdGFibGUuKSBUaiBFVAowLjIgMC4yIDAuMiByZwowLjIgMC41NSAwLjQ1IHJnCjgwIDEyMCAxMDAgNzIgcmUgZgowLjIgMC4yIDAuMiByZwpCVCAvRjEgMTEgVGYgODAgMTAwIFRkIChNb25kYXk6IDEyIHMpIFRqIEVUCjAuMiAwLjU1IDAuNDUgcmcKMjQwIDEyMCAxMDAgMTg2IHJlIGYKMC4yIDAuMiAwLjIgcmcKQlQgL0YxIDExIFRmIDI0MCAxMDAgVGQgKFR1ZXNkYXk6IDMxIHMpIFRqIEVUCjAuMiAwLjU1IDAuNDUgcmcKNDAwIDEyMCAxMDAgMiByZSBmCjAuMiAwLjIgMC4yIHJnCkJUIC9GMSAxMSBUZiA0MDAgMTAwIFRkIChXZWRuZXNkYXk6IDAgcykgVGogRVQKMC40NSAwLjQ1IDAuNDUgcmcKQlQgL0YxIDkgVGYgMzkxIDMwIFRkIChQYWdlIDMgb2YgMykgVGogRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgMTQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDAwOTQgMDAwMDAgbiAKMDAwMDAwMDE2MyAwMDAwMCBuIAowMDAwMDAwMjYwIDAwMDAwIG4gCjAwMDAwMDAzNjIgMDAwMDAgbiAKMDAwMDAwMDUyOSAwMDAwMCBuIAowMDAwMDAwNjg5IDAwMDAwIG4gCjAwMDAwMDA4MjYgMDAwMDAgbiAKMDAwMDAwMDk2MyAwMDAwMCBuIAowMDAwMDAyMzQ2IDAwMDAwIG4gCjAwMDAwMDI0NTYgMDAwMDAgbiAKMDAwMDAwMjYxMiAwMDAwMCBuIAowMDAwMDA0MTc5IDAwMDAwIG4gCnRyYWlsZXIKPDwgL1NpemUgMTQgL1Jvb3QgMSAwIFIgL0luZm8gNSAwIFIgL0lEIFs8NGJkMTg0Njg5NGE2OWUxNjA5OTI3MjNmM2IxMDg4ZTk+IDw0YmQxODQ2ODk0YTY5ZTE2MDk5MjcyM2YzYjEwODhlOT5dID4+CnN0YXJ0eHJlZgo1MTIzCiUlRU9GCg==';
const PROTECTED =
    'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgL1BhZ2VNb2RlIC9Vc2VOb25lIC9MYW5nIDxiMDZjPiA+PgplbmRvYmoKMiAwIG9iago8PCAvVHlwZSAvUGFnZXMgL0tpZHMgWzYgMCBSIDcgMCBSIDggMCBSXSAvQ291bnQgMyA+PgplbmRvYmoKMyAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgPj4KZW5kb2JqCjUgMCBvYmoKPDwgL1RpdGxlIDxjMWVkZTQwOTkyNzE2ZjJkY2U5OTUyZjlkZmMwNTA0ZTI5Y2MyNWIzNDQ0ODUwMjlhMjNkPiAvQXV0aG9yIDxjMmZjZTkwNDgzMjI1NTJiY2M5OTc0OTA+IC9TdWJqZWN0IDxkNGU1ZWMxNTlhMzQwMTI2ZDU5ZjU0YjRkNWMwMDQzZTI3ZGE2MGI1MGM2ZjFmMThiMjI4Y2FjNzhkNTJmY2ZmM2RlNGQ2M2NkODM2ZmUwOTZjNWY+IC9DcmVhdG9yIDxlNWYxZTgwOTkyN2M1MTI2ZGNkMTUyYjhkZGRlMWM3YjNiOTIyZGFiMTc+ID4+CmVuZG9iago2IDAgb2JqCjw8IC9UeXBlIC9QYWdlIC9QYXJlbnQgMiAwIFIgL01lZGlhQm94IFswIDAgNTk1IDg0Ml0gL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgMyAwIFIgL0YyIDQgMCBSID4+ID4+IC9Db250ZW50cyA5IDAgUiAvQW5ub3RzIFsxMCAwIFIgMTEgMCBSXSA+PgplbmRvYmoKNyAwIG9iago8PCAvVHlwZSAvUGFnZSAvUGFyZW50IDIgMCBSIC9NZWRpYUJveCBbMCAwIDU5NSA4NDJdIC9SZXNvdXJjZXMgPDwgL0ZvbnQgPDwgL0YxIDMgMCBSIC9GMiA0IDAgUiA+PiA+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YzA2YThhNGZhNTc3ZDM0NTAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwPiA+PgplbmRvYmoKeHJlZgowIDE1CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAwMDk2IDAwMDAwIG4gCjAwMDAwMDAxNjUgMDAwMDAgbiAKMDAwMDAwMDI2MiAwMDAwMCBuIAowMDAwMDAwMzY0IDAwMDAwIG4gCjAwMDAwMDA2MzIgMDAwMDAgbiAKMDAwMDAwMDc5MiAwMDAwMCBuIAowMDAwMDAwOTI5IDAwMDAwIG4gCjAwMDAwMDEwNjYgMDAwMDAgbiAKMDAwMDAwMjQ0OSAwMDAwMCBuIAowMDAwMDAyNTU5IDAwMDAwIG4gCjAwMDAwMDI3NDEgMDAwMDAgbiAKMDAwMDAwNDMwOCAwMDAwMCBuIAowMDAwMDA1MjUyIDAwMDAwIG4gCnRyYWlsZXIKPDwgL1NpemUgMTUgL1Jvb3QgMSAwIFIgL0luZm8gNSAwIFIgL0lEIFs8OTVmMjhiNTAzYWFhZDMwODU0YzA5ZTg5Mzk0ZmJhOGQ+IDw5NWYyOGI1MDNhYWFkMzA4NTRjMDllODkzOTRmYmE4ZD5dIC9FbmNyeXB0IDE0IDAgUiA+PgpzdGFydHhyZWYKNTQ2MAolJUVPRgo=';

const bytes = (base64: string) => Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const key = (target: EventTarget, init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
};

describe('pdfViewerNormalize', () => {
    it('folds the case and the accents without changing the length', () => {
        expect(pdfViewerNormalize('Évité Œuf')).toBe('evite œuf');
        expect(pdfViewerNormalize('Évité', true)).toBe('évité');
        expect(pdfViewerNormalize('ÀÉÎõü').length).toBe(5);
    });
});

describe('pdfViewerFindMatches', () => {
    it('finds the matches inside and across the items', () => {
        expect(pdfViewerFindMatches(['A paper boat', ' and a Boat'], 'boat')).toEqual([
            { startItem: 0, startOffset: 8, endItem: 0, endOffset: 12 },
            { startItem: 1, startOffset: 7, endItem: 1, endOffset: 11 }
        ]);
        expect(pdfViewerFindMatches(['pa', 'per'], 'paper')).toEqual([{ startItem: 0, startOffset: 0, endItem: 1, endOffset: 3 }]);
    });

    it('joins the lines with a space', () => {
        expect(pdfViewerFindMatches(['paper', 'boat'], 'paper boat', false, false, [true, false])).toHaveLength(1);
        expect(pdfViewerFindMatches(['paper', 'boat'], 'paper boat')).toHaveLength(0);
    });

    it('respects the case and the accents when asked', () => {
        expect(pdfViewerFindMatches(['Boat boat'], 'Boat', true)).toHaveLength(1);
        expect(pdfViewerFindMatches(['café cafe'], 'cafe')).toHaveLength(2);
        expect(pdfViewerFindMatches(['café cafe'], 'cafe', false, true)).toHaveLength(1);
        expect(pdfViewerFindMatches(['boat'], '')).toEqual([]);
    });
});

describe('PdfViewer', () => {
    let fixture: ComponentFixture<PdfViewer>;
    let viewer: PdfViewer;
    let host: HTMLElement;

    const until = async (check: () => boolean, timeout = 10000) => {
        const start = Date.now();
        while (!check()) {
            if (Date.now() - start > timeout) throw new Error('timeout');
            fixture.detectChanges();
            await wait(20);
        }
        fixture.detectChanges();
        await fixture.whenStable();
    };

    const settle = async () => {
        for (let i = 0; i < 5; i++) {
            fixture.detectChanges();
            await wait(20);
        }
        await fixture.whenStable();
    };

    const open = async (src: PdfViewerSource = bytes(SAMPLE)) => {
        fixture.componentRef.setInput('src', src);
        fixture.detectChanges();
        await until(() => viewer.status() === 'ready');
    };

    const drawn = async (page = 1) => until(() => !!host.querySelector(`[data-p-page="${page}"] .p-pdfviewer-text-layer span`));

    const toolbarButton = (label: string) => host.querySelector(`.p-pdfviewer-toolbar button[aria-label="${label}"]`) as HTMLButtonElement;

    const create = async (providers: any[] = []) => {
        await TestBed.configureTestingModule({ imports: [PdfViewer], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        fixture = TestBed.createComponent(PdfViewer);
        viewer = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.height = '600px';
        host.style.width = '800px';
        document.body.appendChild(host);
        fixture.detectChanges();
    };

    afterEach(() => {
        fixture?.destroy();
        host?.remove();
    });

    describe('states', () => {
        beforeEach(() => create());

        it('shows the empty state without a source', () => {
            expect(viewer.status()).toBe('empty');
            expect(host.querySelector('.p-pdfviewer-message-empty')?.textContent).toContain('No document');
            expect(host.classList).toContain('p-pdfviewer');
            expect(toolbarButton('Next page').getAttribute('aria-disabled')).toBe('true');
        });

        it('shows a skeleton and a busy region while loading', async () => {
            fixture.componentRef.setInput('src', bytes(SAMPLE));
            fixture.detectChanges();
            expect(viewer.status()).toBe('loading');
            const region = host.querySelector('.p-pdfviewer-document')!;
            expect(region.getAttribute('role')).toBe('document');
            expect(region.getAttribute('aria-label')).toBe('PDF document');
            expect(region.getAttribute('aria-busy')).toBe('true');
            expect(host.querySelector('[role="progressbar"]')).toBeTruthy();
            expect(host.querySelector('.p-pdfviewer-page-skeleton')).toBeTruthy();
            await until(() => viewer.status() === 'ready');
            expect(region.getAttribute('aria-busy')).toBeNull();
            expect(host.querySelector('[role="progressbar"]')).toBeNull();
        });

        it('reports an invalid file', async () => {
            const errors: PdfViewerError[] = [];
            viewer.onError.subscribe((error) => errors.push(error));
            fixture.componentRef.setInput('src', new TextEncoder().encode('not a pdf'));
            await until(() => viewer.status() === 'error');
            expect(errors[0].type).toBe('invalid');
            const alert = host.querySelector('[role="alert"]')!;
            expect(alert.textContent).toContain('The document could not be opened');
            expect(alert.textContent).toContain('The file is not a valid PDF document.');
        });

        it('goes back to the empty state when the source is removed', async () => {
            await open();
            fixture.componentRef.setInput('src', null);
            await settle();
            expect(viewer.status()).toBe('empty');
            expect(viewer.numPages()).toBe(0);
            expect(host.querySelector('.p-pdfviewer-page')).toBeNull();
        });
    });

    describe('loading', () => {
        beforeEach(() => create());

        it('opens bytes, draws the first page and emits onLoad', async () => {
            const loads: PdfViewerLoadEvent[] = [];
            viewer.onLoad.subscribe((event) => loads.push(event));
            await open();
            await until(() => loads.length > 0);
            expect(viewer.numPages()).toBe(3);
            expect(loads[0].numPages).toBe(3);
            expect(loads[0].info.title).toBe('Field Notes on Paper Boats');
            expect(loads[0].info.author).toBe('ExhaustiveUI');
            expect(loads[0].fingerprint).toBeTruthy();
            expect(host.querySelectorAll('.p-pdfviewer-page')).toHaveLength(3);
            await drawn();
            const page = host.querySelector('[data-p-page="1"]')!;
            expect(page.getAttribute('role')).toBe('group');
            expect(page.getAttribute('aria-label')).toBe('Page 1 of 3');
            const canvas = page.querySelector('canvas')!;
            expect(canvas.getAttribute('aria-hidden')).toBe('true');
            expect(canvas.width).toBeGreaterThan(0);
            expect(page.querySelector('.p-pdfviewer-text-layer')!.textContent).toContain('Field Notes on Paper Boats');
            expect(page.querySelector('.p-pdfviewer-placeholder')).toBeNull();
            expect(host.querySelector('.p-pdfviewer-page-count')!.textContent).toBe('of 3');
        });

        it('opens an ArrayBuffer, a Blob and a URL', async () => {
            const data = bytes(SAMPLE);
            await open(data.buffer.slice(0) as ArrayBuffer);
            expect(viewer.numPages()).toBe(3);
            await open(new Blob([data], { type: 'application/pdf' }));
            expect(viewer.numPages()).toBe(3);
            const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
            try {
                await open(url);
                expect(viewer.numPages()).toBe(3);
            } finally {
                URL.revokeObjectURL(url);
            }
        });

        it('keeps the given bytes usable', async () => {
            const data = bytes(SAMPLE);
            await open(data);
            expect(data.byteLength).toBeGreaterThan(0);
        });

        it('announces the loaded document politely', async () => {
            await open();
            const live = host.querySelector('[aria-live="polite"]')!;
            expect(live.textContent!.trim()).toBe('Document loaded, 3 pages');
        });

        it('opens on the bound page', async () => {
            fixture.componentRef.setInput('page', 3);
            await open();
            await until(() => viewer.page() === 3 && !!host.querySelector('[data-p-page="3"] canvas'));
            expect(host.querySelector<HTMLInputElement>('.p-pdfviewer-page-input')!.value).toBe('3');
        });

        it('builds the links of the pages', async () => {
            await open();
            await until(() => host.querySelectorAll('[data-p-page="1"] .p-pdfviewer-link').length === 2);
            const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('[data-p-page="1"] .p-pdfviewer-link'));
            const internal = links.find((link) => link.getAttribute('href')?.startsWith('#'))!;
            const external = links.find((link) => link.getAttribute('href')?.startsWith('http'))!;
            expect(internal.getAttribute('aria-label')).toBe('Go to the last page');
            expect(external.getAttribute('href')).toBe('https://exhaustive-ui.com/');
            expect(external.getAttribute('target')).toBe('_blank');
            expect(external.getAttribute('rel')).toContain('noopener');
            internal.click();
            await until(() => viewer.page() === 3);
        });

        it('leaves the text layer and the links out when asked', async () => {
            fixture.componentRef.setInput('textLayer', false);
            fixture.componentRef.setInput('links', false);
            await open();
            await until(() => viewer.drawn().has(1));
            await settle();
            expect(host.querySelector('.p-pdfviewer-text-layer')).toBeNull();
            expect(host.querySelector('.p-pdfviewer-link')).toBeNull();
        });
    });

    describe('navigation and zoom', () => {
        beforeEach(async () => {
            await create();
            await open();
            await drawn();
        });

        it('moves between pages with the toolbar and emits onPageChange', async () => {
            const changes: number[] = [];
            viewer.onPageChange.subscribe((event) => changes.push(event.page));
            expect(toolbarButton('Previous page').getAttribute('aria-disabled')).toBe('true');
            toolbarButton('Next page').click();
            await until(() => viewer.page() === 2);
            expect(changes).toContain(2);
            const input = host.querySelector<HTMLInputElement>('.p-pdfviewer-page-input')!;
            expect(input.value).toBe('2');
            expect(input.getAttribute('aria-describedby')).toBe(host.querySelector('.p-pdfviewer-page-count')!.id);
            input.value = '3';
            input.dispatchEvent(new Event('change'));
            await until(() => viewer.page() === 3);
            expect(toolbarButton('Next page').getAttribute('aria-disabled')).toBe('true');
            input.value = '42';
            input.dispatchEvent(new Event('change'));
            await settle();
            expect(viewer.page()).toBe(3);
            expect(input.value).toBe('3');
        });

        it('scrolls to a page set from outside', async () => {
            fixture.componentRef.setInput('page', 3);
            await until(() => !!host.querySelector('[data-p-page="3"] .p-pdfviewer-text-layer span'));
            const region = host.querySelector<HTMLElement>('.p-pdfviewer-document')!;
            const page = host.querySelector<HTMLElement>('[data-p-page="3"]')!;
            expect(Math.abs(page.getBoundingClientRect().top - region.getBoundingClientRect().top)).toBeLessThan(40);
        });

        it('follows the scroll', async () => {
            const region = host.querySelector<HTMLElement>('.p-pdfviewer-document')!;
            region.scrollTop = region.scrollHeight;
            region.dispatchEvent(new Event('scroll'));
            await until(() => viewer.page() === 3);
        });

        it('zooms in and out by steps and binds the zoom', async () => {
            const zooms: PdfViewerZoom[] = [];
            viewer.zoom.subscribe((zoom) => zooms.push(zoom));
            const before = viewer.scale();
            toolbarButton('Zoom in').click();
            await settle();
            expect(viewer.scale()).toBeGreaterThan(before);
            expect(typeof viewer.zoom()).toBe('number');
            expect(zooms.length).toBe(1);
            toolbarButton('Zoom out').click();
            toolbarButton('Zoom out').click();
            await settle();
            expect(viewer.scale()).toBeLessThan(before);
            fixture.componentRef.setInput('zoom', 2);
            await settle();
            expect(viewer.scale()).toBe(2);
            const page = host.querySelector<HTMLElement>('[data-p-page="1"]')!;
            expect(Math.abs(parseFloat(page.style.width) - 595 * (96 / 72) * 2)).toBeLessThan(1);
            fixture.componentRef.setInput('zoom', 50);
            await settle();
            expect(viewer.scale()).toBe(5);
            expect(toolbarButton('Zoom in').getAttribute('aria-disabled')).toBe('true');
        });

        it('fits the width and the page', async () => {
            const fit = toolbarButton('Fit to width');
            expect(fit.getAttribute('aria-pressed')).toBe('false');
            fit.click();
            await settle();
            expect(viewer.zoom()).toBe('page-width');
            expect(fit.getAttribute('aria-pressed')).toBe('true');
            const widthScale = viewer.scale();
            const select = host.querySelector<HTMLSelectElement>('.p-pdfviewer-zoom-select')!;
            select.value = 'page-fit';
            select.dispatchEvent(new Event('change'));
            await settle();
            expect(viewer.zoom()).toBe('page-fit');
            expect(viewer.scale()).toBeLessThan(widthScale);
            const region = host.querySelector<HTMLElement>('.p-pdfviewer-document')!;
            const page = host.querySelector<HTMLElement>('[data-p-page="1"]')!;
            expect(page.getBoundingClientRect().height).toBeLessThanOrEqual(region.clientHeight);
        });

        it('rotates the pages and binds the rotation', async () => {
            const page = host.querySelector<HTMLElement>('[data-p-page="1"]')!;
            fixture.componentRef.setInput('zoom', 1);
            await settle();
            const { width, height } = page.getBoundingClientRect();
            toolbarButton('Rotate clockwise').click();
            await settle();
            expect(viewer.rotation()).toBe(90);
            expect(Math.round(page.getBoundingClientRect().width)).toBe(Math.round(height));
            expect(Math.round(page.getBoundingClientRect().height)).toBe(Math.round(width));
            viewer.rotate();
            viewer.rotate();
            viewer.rotate();
            expect(viewer.rotation()).toBe(0);
        });

        it('handles the page keys only inside the viewer', async () => {
            const region = host.querySelector<HTMLElement>('.p-pdfviewer-document')!;
            region.focus();
            expect(key(region, { key: 'PageDown' }).defaultPrevented).toBe(true);
            await until(() => viewer.page() === 2);
            key(region, { key: 'End' });
            await until(() => viewer.page() === 3);
            key(region, { key: 'PageUp' });
            await until(() => viewer.page() === 2);
            key(region, { key: 'Home' });
            await until(() => viewer.page() === 1);
            const outside = key(document.body, { key: 'PageDown' });
            expect(outside.defaultPrevented).toBe(false);
            const before = viewer.scale();
            key(region, { key: '+', ctrlKey: true });
            await settle();
            expect(viewer.scale()).toBeGreaterThan(before);
            key(region, { key: '0', ctrlKey: true });
            await settle();
            expect(viewer.zoom()).toBe('auto');
        });

        it('steps the page with the arrow keys of the page input', async () => {
            const input = host.querySelector<HTMLInputElement>('.p-pdfviewer-page-input')!;
            key(input, { key: 'ArrowDown' });
            await until(() => viewer.page() === 2);
            expect(input.value).toBe('2');
            key(input, { key: 'Home' });
            await settle();
            expect(viewer.page()).toBe(2);
        });
    });

    describe('toolbar', () => {
        beforeEach(async () => {
            await create();
            await open();
        });

        it('is a labelled toolbar with one tab stop and arrow keys', async () => {
            const toolbar = host.querySelector<HTMLElement>('.p-pdfviewer-toolbar')!;
            expect(toolbar.getAttribute('role')).toBe('toolbar');
            expect(toolbar.getAttribute('aria-label')).toBe('Document tools');
            expect(toolbar.getAttribute('aria-controls')).toBe(host.querySelector('.p-pdfviewer-document')!.id);
            await settle();
            const items = Array.from(toolbar.querySelectorAll<HTMLElement>('button, input, select'));
            expect(items.filter((item) => item.tabIndex === 0)).toHaveLength(1);
            const first = items.find((item) => item.tabIndex === 0)!;
            first.focus();
            key(first, { key: 'ArrowRight' });
            expect(document.activeElement).toBe(items[1]);
            expect(items[1].tabIndex).toBe(0);
            expect(first.tabIndex).toBe(-1);
            key(items[1], { key: 'End' });
            expect(document.activeElement).toBe(items[items.length - 1]);
            key(document.activeElement!, { key: 'ArrowRight' });
            expect(document.activeElement).toBe(items[0]);
            key(items[0], { key: 'ArrowLeft' });
            expect(document.activeElement).toBe(items[items.length - 1]);
        });

        it('names every control', () => {
            for (const control of Array.from(host.querySelectorAll('.p-pdfviewer-toolbar button, .p-pdfviewer-toolbar input, .p-pdfviewer-toolbar select'))) {
                expect(control.getAttribute('aria-label')).toBeTruthy();
            }
            expect(host.querySelectorAll('.p-pdfviewer-toolbar svg[aria-hidden="true"]').length).toBeGreaterThan(5);
        });

        it('shows the chosen items only, or no toolbar', async () => {
            fixture.componentRef.setInput('toolbarItems', ['pages'] as PdfViewerToolbarItem[]);
            await settle();
            expect(toolbarButton('Next page')).toBeTruthy();
            expect(toolbarButton('Zoom in')).toBeNull();
            expect(toolbarButton('Search')).toBeNull();
            fixture.componentRef.setInput('toolbar', false);
            await settle();
            expect(host.querySelector('.p-pdfviewer-toolbar')).toBeNull();
        });

        it('takes its texts from the labels', async () => {
            fixture.componentRef.setInput('labels', { nextPage: 'Page suivante', page: 'Page {0} sur {1}', toolbar: 'Outils' });
            await settle();
            expect(toolbarButton('Page suivante')).toBeTruthy();
            expect(host.querySelector('.p-pdfviewer-toolbar')!.getAttribute('aria-label')).toBe('Outils');
            expect(host.querySelector('[data-p-page="2"]')!.getAttribute('aria-label')).toBe('Page 2 sur 3');
        });

        it('downloads the document with its name', async () => {
            const clicks: HTMLAnchorElement[] = [];
            const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
                clicks.push(this);
            });
            try {
                fixture.componentRef.setInput('fileName', 'boats.pdf');
                await settle();
                toolbarButton('Download').click();
                await until(() => clicks.length === 1);
                expect(clicks[0].download).toBe('boats.pdf');
                expect(clicks[0].href).toMatch(/^blob:/);
                expect(clicks[0].isConnected).toBe(false);
            } finally {
                click.mockRestore();
            }
        });
    });

    describe('search', () => {
        beforeEach(async () => {
            await create();
            await open();
            await drawn();
        });

        it('opens with Ctrl+F inside the viewer and closes with Escape', async () => {
            const region = host.querySelector<HTMLElement>('.p-pdfviewer-document')!;
            const outside = key(document.body, { key: 'f', ctrlKey: true });
            expect(outside.defaultPrevented).toBe(false);
            expect(viewer.searchOpen()).toBe(false);
            region.focus();
            expect(key(region, { key: 'f', ctrlKey: true }).defaultPrevented).toBe(true);
            await until(() => document.activeElement === host.querySelector('.p-pdfviewer-search-input'));
            const toggle = toolbarButton('Search');
            expect(toggle.getAttribute('aria-expanded')).toBe('true');
            expect(toggle.getAttribute('aria-controls')).toBe(host.querySelector('[role="search"]')!.id);
            key(document.activeElement!, { key: 'Escape' });
            await until(() => document.activeElement === toggle);
            expect(viewer.searchOpen()).toBe(false);
        });

        it('counts, highlights and moves between the matches', async () => {
            const events: PdfViewerSearchEvent[] = [];
            viewer.onSearch.subscribe((event) => events.push(event));
            viewer.openSearch();
            await settle();
            const input = host.querySelector<HTMLInputElement>('.p-pdfviewer-search-input')!;
            input.value = 'BOAT';
            input.dispatchEvent(new Event('input'));
            key(input, { key: 'Enter' });
            await until(() => events.length === 1);
            const total = events[0].total;
            expect(total).toBeGreaterThan(3);
            expect(events[0].current).toBe(0);
            await until(() => host.querySelectorAll('[data-p-page="1"] .p-pdfviewer-highlight').length > 0);
            expect(host.querySelectorAll('.p-pdfviewer-highlight-current')).toHaveLength(1);
            expect(host.querySelector('.p-pdfviewer-highlight')!.textContent!.toLowerCase()).toBe('boat');
            expect(host.querySelector('.p-pdfviewer-match-count')!.textContent).toBe(`1 of ${total}`);
            expect(host.querySelector('[aria-live="polite"]')!.textContent!.trim()).toBe(`${total} matches`);
            key(input, { key: 'Enter' });
            await settle();
            expect(viewer.currentMatch()).toBe(1);
            key(input, { key: 'Enter', shiftKey: true });
            key(input, { key: 'Enter', shiftKey: true });
            await settle();
            expect(viewer.currentMatch()).toBe(total - 1);
            await until(() => viewer.page() === 3);
        });

        it('finds a phrase across lines and reports no match', async () => {
            await viewer.search('every word you see is real');
            expect(viewer.matchTotal()).toBe(1);
            await viewer.search('submarine');
            await settle();
            expect(viewer.matchTotal()).toBe(0);
            viewer.openSearch();
            viewer.searchText.set('submarine');
            await settle();
            expect(host.querySelector('.p-pdfviewer-match-count')!.textContent).toBe('No results found');
            expect(host.querySelector('.p-pdfviewer-highlight')).toBeNull();
        });

        it('respects caseSensitive', async () => {
            fixture.componentRef.setInput('caseSensitive', true);
            await viewer.search('BOAT');
            expect(viewer.matchTotal()).toBe(0);
            await viewer.search('Paper Boats');
            expect(viewer.matchTotal()).toBe(1);
        });

        it('removes the highlights when closed', async () => {
            viewer.openSearch();
            await viewer.search('boat');
            await until(() => !!host.querySelector('.p-pdfviewer-highlight'));
            viewer.closeSearch();
            await settle();
            expect(host.querySelector('.p-pdfviewer-highlight')).toBeNull();
            expect(viewer.matchCounts()).toBeNull();
            expect(host.querySelector('[data-p-page="1"] .p-pdfviewer-text-layer')!.textContent).toContain('A paper boat starts');
        });
    });

    describe('password', () => {
        beforeEach(() => create());

        it('asks for the password, announces a wrong one, then opens', async () => {
            const events: PdfViewerPasswordEvent[] = [];
            viewer.onPassword.subscribe((event) => events.push(event));
            fixture.componentRef.setInput('src', bytes(PROTECTED));
            await until(() => viewer.status() === 'password');
            expect(events).toEqual([{ reason: 'required' }]);
            const input = host.querySelector<HTMLInputElement>('.p-pdfviewer-password-input')!;
            const label = host.querySelector<HTMLLabelElement>(`label[for="${input.id}"]`)!;
            expect(label.textContent).toBe('Password');
            input.value = 'wrong';
            host.querySelector<HTMLButtonElement>('.p-pdfviewer-password-button')!.click();
            await until(() => viewer.passwordReason() === 'incorrect');
            expect(events[1]).toEqual({ reason: 'incorrect' });
            const alert = host.querySelector('[role="alert"]')!;
            expect(alert.textContent).toContain('Incorrect password');
            const again = host.querySelector<HTMLInputElement>('.p-pdfviewer-password-input')!;
            expect(again.getAttribute('aria-invalid')).toBe('true');
            await until(() => document.activeElement === again);
            again.value = 'exhaustive';
            host.querySelector<HTMLButtonElement>('.p-pdfviewer-password-button')!.click();
            await until(() => viewer.status() === 'ready');
            expect(viewer.numPages()).toBe(3);
            await drawn();
        });

        it('opens with the password input', async () => {
            fixture.componentRef.setInput('password', 'exhaustive');
            await open(bytes(PROTECTED));
            expect(viewer.numPages()).toBe(3);
        });
    });

    describe('translation', () => {
        const live = () => host.querySelector('[aria-live="polite"]')!.textContent!.trim();
        const searchFor = async (query: string) => {
            const events: PdfViewerSearchEvent[] = [];
            viewer.onSearch.subscribe((event) => events.push(event));
            viewer.openSearch();
            await settle();
            const input = host.querySelector<HTMLInputElement>('.p-pdfviewer-search-input')!;
            input.value = query;
            input.dispatchEvent(new Event('input'));
            key(input, { key: 'Enter' });
            await until(() => events.length === 1);
            await settle();
            return events[0].total;
        };

        beforeEach(async () => {
            await create();
            await open();
        });

        it('reads the pdfViewer section of the translation and follows setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ pdfViewer: { nextPage: 'Page suivante', toolbar: 'Outils du document' } });
            await settle();
            expect(toolbarButton('Page suivante')).toBeTruthy();
            expect(host.querySelector('.p-pdfviewer-toolbar')!.getAttribute('aria-label')).toBe('Outils du document');

            config.setTranslation({ pdfViewer: { nextPage: 'Nächste Seite' } });
            await settle();
            expect(toolbarButton('Nächste Seite')).toBeTruthy();
            expect(host.querySelector('.p-pdfviewer-toolbar')!.getAttribute('aria-label')).toBe('Outils du document');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ pdfViewer: { nextPage: 'Page suivante', previousPage: 'Page précédente' } });
            fixture.componentRef.setInput('labels', { nextPage: 'Seite vor' });
            await settle();
            expect(toolbarButton('Seite vor')).toBeTruthy();
            expect(toolbarButton('Page précédente')).toBeTruthy();
        });

        it('announces the number of matches with the plural rules', async () => {
            await drawn();
            expect(await searchFor('kitchen')).toBe(1);
            expect(live()).toBe('1 match');
        });

        it('chooses the plural form of the locale and keeps the {0} placeholder working', async () => {
            await drawn();
            TestBed.inject(Exhaustive).locale.set('pl');
            fixture.componentRef.setInput('labels', {
                loaded: '{count, plural, one {# strona} few {# strony} many {# stron} other {# strony}}',
                matchesAnnouncement: 'Treffer: {0}'
            });
            fixture.componentRef.setInput('src', new Uint8Array(bytes(SAMPLE)));
            await until(() => live() === '3 strony');

            const total = await searchFor('boat');
            expect(live()).toBe(`Treffer: ${total}`);
        });

        it('lets every text be overridden', () => {
            const keys = Object.keys(PDFVIEWER_DEFAULT_LABELS);
            const labels = Object.fromEntries(keys.map((name) => [name, `x-${name}`]));
            fixture.componentRef.setInput('labels', labels);
            fixture.detectChanges();
            for (const name of keys) {
                expect(viewer.labelOf(name as keyof typeof PDFVIEWER_DEFAULT_LABELS)).toBe(`x-${name}`);
            }
            for (const control of Array.from(host.querySelectorAll('.p-pdfviewer-toolbar [aria-label]'))) {
                expect(control.getAttribute('aria-label')!.startsWith('x-')).toBe(true);
            }
        });
    });

    describe('pass through and unstyled', () => {
        it('applies the pass through options', async () => {
            await create();
            fixture.componentRef.setInput('pt', { root: { 'data-test': 'root' }, toolbar: { class: 'my-toolbar' }, page: { 'data-test': 'page' }, document: { class: 'my-document' } });
            await open();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('.p-pdfviewer-toolbar')!.classList).toContain('my-toolbar');
            expect(host.querySelector('.p-pdfviewer-document')!.classList).toContain('my-document');
            expect(host.querySelectorAll('[data-test="page"]')).toHaveLength(3);
        });

        it('drops the theme classes when unstyled', async () => {
            await create();
            fixture.componentRef.setInput('unstyled', true);
            await open();
            expect(host.classList).not.toContain('p-pdfviewer');
            expect(host.querySelector('.p-pdfviewer-toolbar')).toBeNull();
            expect(host.querySelector('[role="toolbar"]')).toBeTruthy();
            await until(() => !!host.querySelector('[data-p-page="1"] canvas'));
        });
    });

    describe('library', () => {
        it('reports a missing pdfjs-dist with the command to install it', async () => {
            const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
            try {
                await create([providePdfViewer({ loader: () => Promise.reject(new Error('Cannot find module pdfjs-dist')) })]);
                const errors: PdfViewerError[] = [];
                viewer.onError.subscribe((error) => errors.push(error));
                fixture.componentRef.setInput('src', bytes(SAMPLE));
                await until(() => viewer.status() === 'error');
                expect(errors[0].type).toBe('library');
                expect(host.querySelector('[role="alert"]')!.textContent).toContain('The PDF reader could not be loaded.');
                expect(consoleError.mock.calls.some(([message]) => String(message).includes('npm install pdfjs-dist'))).toBe(true);
            } finally {
                consoleError.mockRestore();
            }
        });

        it('reads the documents in the main thread when the worker file can not start', async () => {
            const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            const workerSrc = URL.createObjectURL(new Blob(['throw new Error("broken worker");'], { type: 'text/javascript' }));
            try {
                await create([providePdfViewer({ workerSrc })]);
                await open();
                expect(viewer.numPages()).toBe(3);
                expect((viewer as any).pdfWorker).toBeNull();
                expect(consoleWarn.mock.calls.some(([message]) => String(message).includes('could not start the pdf.js worker'))).toBe(true);
            } finally {
                consoleWarn.mockRestore();
                URL.revokeObjectURL(workerSrc);
            }
        });

        it('destroys the document with the viewer', async () => {
            await create();
            await open();
            const doc = (viewer as any).pdfDocument;
            const task = (viewer as any).loadingTask;
            expect(doc).toBeTruthy();
            fixture.destroy();
            await wait(50);
            expect(task.destroyed).toBe(true);
            expect((viewer as any).pdfDocument).toBeNull();
        });
    });
});

@Component({
    standalone: true,
    imports: [PdfViewerModule],
    template: `
        <p-pdf-viewer [src]="src()" [toolbarItems]="items" style="display: block; height: 500px; width: 700px">
            <ng-template #toolbarstart><span class="custom-start">Report</span></ng-template>
            <ng-template #toolbarend let-viewer let-page="page" let-numPages="numPages">
                <button type="button" class="custom-end" aria-label="Last" (click)="viewer.goToPage(numPages)">{{ page }}/{{ numPages }}</button>
            </ng-template>
            <ng-template #error let-error
                ><p class="custom-error">{{ error.type }}</p></ng-template
            >
        </p-pdf-viewer>
    `
})
class TemplateHost {
    src = signal<PdfViewerSource | null>(bytes(SAMPLE));

    items: PdfViewerToolbarItem[] = ['pages'];
}

describe('PdfViewer templates', () => {
    let fixture: ComponentFixture<TemplateHost>;

    const until = async (check: () => boolean, timeout = 10000) => {
        const start = Date.now();
        while (!check()) {
            if (Date.now() - start > timeout) throw new Error('timeout');
            fixture.detectChanges();
            await wait(20);
        }
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [TemplateHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
        fixture = TestBed.createComponent(TemplateHost);
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
        fixture.nativeElement.remove();
    });

    it('renders the toolbar templates with the viewer context and joins them to the toolbar', async () => {
        const element: HTMLElement = fixture.nativeElement;
        await until(() => element.querySelector('.custom-end')?.textContent === '1/3');
        expect(element.querySelector('.custom-start')!.textContent).toBe('Report');
        const end = element.querySelector<HTMLButtonElement>('.custom-end')!;
        await until(() => end.tabIndex === -1);
        end.click();
        await until(() => end.textContent === '3/3');
    });

    it('renders the error template', async () => {
        const element: HTMLElement = fixture.nativeElement;
        // replacing a document while pdf.js reads it in the main thread makes pdf.js log an unhandled "Worker was terminated"
        await until(() => element.querySelector('.custom-end')?.textContent === '1/3');
        fixture.componentInstance.src.set(new TextEncoder().encode('broken'));
        await until(() => !!element.querySelector('.custom-error'));
        expect(element.querySelector('.custom-error')!.textContent).toBe('invalid');
        expect(element.querySelector('.p-pdfviewer-message-error')).toBeNull();
    });
});
