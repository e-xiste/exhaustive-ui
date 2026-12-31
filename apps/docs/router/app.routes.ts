import { AppMainComponent } from '@/components/layout/app.main.component';
import { LandingComponent } from '@/pages/landing/landing.component';
import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', component: LandingComponent, pathMatch: 'full' },
    { path: 'demos/dashboard', loadChildren: () => import('@/pages/demos/dashboard/routes') },
    {
        path: '',
        component: AppMainComponent,
        children: [
            { path: 'accessibility', redirectTo: 'guides/accessibility', pathMatch: 'full' },
            { path: 'theming', redirectTo: 'theming/styled', pathMatch: 'full' },
            { path: 'autocomplete', loadChildren: () => import('@/pages/autocomplete/routes') },
            {
                path: 'installation',
                loadChildren: () => import('@/pages/installation/routes')
            },
            {
                path: 'configuration',
                loadChildren: () => import('@/pages/configuration/routes')
            },
            { path: 'philosophy', loadChildren: () => import('@/pages/philosophy/routes') },
            { path: 'comparison', loadChildren: () => import('@/pages/comparison/routes') },
            { path: 'faq', loadChildren: () => import('@/pages/faq/routes') },
            { path: 'stability', loadChildren: () => import('@/pages/stability/routes') },
            { path: 'playground', loadChildren: () => import('@/pages/playground/routes') },
            { path: 'roadmap', loadChildren: () => import('@/pages/roadmap/routes') },
            {
                path: 'theming',
                loadChildren: () => import('@/pages/theming/routes')
            },
            { path: 'icons', redirectTo: 'exhaustive-icons', pathMatch: 'full' },
            { path: 'exhaustive-icons', loadChildren: () => import('@/pages/exhaustive-icons/routes') },
            {
                path: 'customicons',
                loadChildren: () => import('@/pages/customicons/routes')
            },
            { path: 'passthrough', loadChildren: () => import('@/pages/passthrough/routes') },
            { path: 'accordion', loadChildren: () => import('@/pages/accordion/routes') },
            { path: 'animatednumber', loadChildren: () => import('@/pages/animatednumber/routes') },
            { path: 'avatar', loadChildren: () => import('@/pages/avatar/routes') },
            { path: 'blockui', loadChildren: () => import('@/pages/blockui/routes') },
            { path: 'badge', loadChildren: () => import('@/pages/badge/routes') },
            { path: 'barcode', loadChildren: () => import('@/pages/barcode/routes') },
            { path: 'breadcrumb', loadChildren: () => import('@/pages/breadcrumb/routes') },
            { path: 'button', loadChildren: () => import('@/pages/button/routes') },
            {
                path: 'datepicker',
                loadChildren: () => import('@/pages/datepicker/routes')
            },
            { path: 'daterangepicker', loadChildren: () => import('@/pages/daterangepicker/routes') },
            { path: 'calendarheatmap', loadChildren: () => import('@/pages/calendarheatmap/routes') },
            { path: 'card', loadChildren: () => import('@/pages/card/routes') },
            {
                path: 'cascadeselect',
                loadChildren: () => import('@/pages/cascadeselect/routes')
            },
            { path: 'carousel', loadChildren: () => import('@/pages/carousel/routes') },
            { path: 'chart', loadChildren: () => import('@/pages/chart/routes') },
            { path: 'chat', loadChildren: () => import('@/pages/chat/routes') },
            { path: 'checkbox', loadChildren: () => import('@/pages/checkbox/routes') },
            { path: 'chip', loadChildren: () => import('@/pages/chip/routes') },
            {
                path: 'colorpicker',
                loadChildren: () => import('@/pages/colorpicker/routes')
            },
            { path: 'commandpalette', loadChildren: () => import('@/pages/commandpalette/routes') },
            {
                path: 'confirmdialog',
                loadChildren: () => import('@/pages/confirmdialog/routes')
            },
            {
                path: 'confirmpopup',
                loadChildren: () => import('@/pages/confirmpopup/routes')
            },
            {
                path: 'contextmenu',
                loadChildren: () => import('@/pages/contextmenu/routes')
            },
            { path: 'contribution', loadChildren: () => import('@/pages/contribution/routes') },
            { path: 'cookieconsent', loadChildren: () => import('@/pages/cookieconsent/routes') },
            { path: 'copybutton', loadChildren: () => import('@/pages/copybutton/routes') },
            { path: 'dashboardgrid', loadChildren: () => import('@/pages/dashboardgrid/routes') },
            { path: 'docklayout', loadChildren: () => import('@/pages/docklayout/routes') },
            { path: 'diagram', loadChildren: () => import('@/pages/diagram/routes') },
            {
                path: 'dataview',
                loadChildren: () => import('@/pages/dataview/routes')
            },
            { path: 'diffviewer', loadChildren: () => import('@/pages/diffviewer/routes') },
            { path: 'dialog', loadChildren: () => import('@/pages/dialog/routes') },
            { path: 'dock', loadChildren: () => import('@/pages/dock/routes') },
            { path: 'divider', loadChildren: () => import('@/pages/divider/routes') },
            {
                path: 'dynamicdialog',
                loadChildren: () => import('@/pages/dynamicdialog/routes')
            },
            {
                path: 'dragdrop',
                loadChildren: () => import('@/pages/dragdrop/routes')
            },
            { path: 'select', loadChildren: () => import('@/pages/select/routes') },
            {
                path: 'iconfield',
                loadChildren: () => import('@/pages/iconfield/routes')
            },
            {
                path: 'iftalabel',
                loadChildren: () => import('@/pages/iftalabel/routes')
            },
            { path: 'editor', loadChildren: () => import('@/pages/editor/routes') },
            { path: 'emojipicker', loadChildren: () => import('@/pages/emojipicker/routes') },
            {
                path: 'floatlabel',
                loadChildren: () => import('@/pages/floatlabel/routes')
            },
            {
                path: 'fieldset',
                loadChildren: () => import('@/pages/fieldset/routes')
            },
            { path: 'fileinput', loadChildren: () => import('@/pages/fileinput/routes') },
            { path: 'formfield', loadChildren: () => import('@/pages/formfield/routes') },
            { path: 'formrenderer', loadChildren: () => import('@/pages/formrenderer/routes') },
            { path: 'formbuilder', loadChildren: () => import('@/pages/formbuilder/routes') },
            { path: 'filterbuilder', loadChildren: () => import('@/pages/filterbuilder/routes') },
            { path: 'filemanager', loadChildren: () => import('@/pages/filemanager/routes') },
            {
                path: 'fileupload',
                loadChildren: () => import('@/pages/fileupload/routes')
            },
            {
                path: 'filterservice',
                loadChildren: () => import('@/pages/filterservice/routes')
            },
            {
                path: 'focustrap',
                loadChildren: () => import('@/pages/focustrap/routes')
            },
            { path: 'infinitescroll', loadChildren: () => import('@/pages/infinitescroll/routes') },
            {
                path: 'galleria',
                loadChildren: () => import('@/pages/galleria/routes')
            },
            { path: 'image', loadChildren: () => import('@/pages/image/routes') },
            { path: 'imagecompare', loadChildren: () => import('@/pages/imagecompare/routes') },
            { path: 'imagecropper', loadChildren: () => import('@/pages/imagecropper/routes') },
            { path: 'imageeditor', loadChildren: () => import('@/pages/imageeditor/routes') },
            { path: 'inlineaiassist', loadChildren: () => import('@/pages/inlineaiassist/routes') },
            { path: 'inplace', loadChildren: () => import('@/pages/inplace/routes') },
            { path: 'inputchips', loadChildren: () => import('@/pages/inputchips/routes') },
            { path: 'fluid', loadChildren: () => import('@/pages/fluid/routes') },
            { path: 'gauge', loadChildren: () => import('@/pages/gauge/routes') },
            { path: 'heatmap', loadChildren: () => import('@/pages/heatmap/routes') },
            {
                path: 'metergroup',
                loadChildren: () => import('@/pages/metergroup/routes')
            },
            {
                path: 'inputmask',
                loadChildren: () => import('@/pages/inputmask/routes')
            },
            {
                path: 'inputnumber',
                loadChildren: () => import('@/pages/inputnumber/routes')
            },
            {
                path: 'inputotp',
                loadChildren: () => import('@/pages/inputotp/routes')
            },
            {
                path: 'toggleswitch',
                loadChildren: () => import('@/pages/toggleswitch/routes')
            },
            {
                path: 'inputtext',
                loadChildren: () => import('@/pages/inputtext/routes')
            },
            {
                path: 'inputgroup',
                loadChildren: () => import('@/pages/inputgroup/routes')
            },
            {
                path: 'textarea',
                loadChildren: () => import('@/pages/textarea/routes')
            },
            { path: 'jsonviewer', loadChildren: () => import('@/pages/jsonviewer/routes') },
            { path: 'kanban', loadChildren: () => import('@/pages/kanban/routes') },
            { path: 'map', loadChildren: () => import('@/pages/map/routes') },
            { path: 'markdown', loadChildren: () => import('@/pages/markdown/routes') },
            { path: 'mediaplayer', loadChildren: () => import('@/pages/mediaplayer/routes') },
            { path: 'knob', loadChildren: () => import('@/pages/knob/routes') },
            {
                path: 'keyfilter',
                loadChildren: () => import('@/pages/keyfilter/routes')
            },
            { path: 'listbox', loadChildren: () => import('@/pages/listbox/routes') },
            {
                path: 'megamenu',
                loadChildren: () => import('@/pages/megamenu/routes')
            },
            { path: 'mention', loadChildren: () => import('@/pages/mention/routes') },
            { path: 'menu', loadChildren: () => import('@/pages/menu/routes') },
            { path: 'menubar', loadChildren: () => import('@/pages/menubar/routes') },
            { path: 'message', loadChildren: () => import('@/pages/message/routes') },
            {
                path: 'multiselect',
                loadChildren: () => import('@/pages/multiselect/routes')
            },
            {
                path: 'orderlist',
                loadChildren: () => import('@/pages/orderlist/routes')
            },
            {
                path: 'organizationchart',
                loadChildren: () => import('@/pages/organizationchart/routes')
            },
            { path: 'popover', loadChildren: () => import('@/pages/popover/routes') },
            {
                path: 'paginator',
                loadChildren: () => import('@/pages/paginator/routes')
            },
            { path: 'panel', loadChildren: () => import('@/pages/panel/routes') },
            {
                path: 'panelmenu',
                loadChildren: () => import('@/pages/panelmenu/routes')
            },
            {
                path: 'password',
                loadChildren: () => import('@/pages/password/routes')
            },
            { path: 'pdfviewer', loadChildren: () => import('@/pages/pdfviewer/routes') },
            { path: 'phoneinput', loadChildren: () => import('@/pages/phoneinput/routes') },
            {
                path: 'picklist',
                loadChildren: () => import('@/pages/picklist/routes')
            },
            {
                path: 'progressbar',
                loadChildren: () => import('@/pages/progressbar/routes')
            },
            { path: 'progresscircle', loadChildren: () => import('@/pages/progresscircle/routes') },
            {
                path: 'progressspinner',
                loadChildren: () => import('@/pages/progressspinner/routes')
            },
            { path: 'qrcode', loadChildren: () => import('@/pages/qrcode/routes') },
            {
                path: 'radiobutton',
                loadChildren: () => import('@/pages/radiobutton/routes')
            },
            { path: 'rating', loadChildren: () => import('@/pages/rating/routes') },
            { path: 'richtexteditor', loadChildren: () => import('@/pages/richtexteditor/routes') },
            { path: 'ripple', loadChildren: () => import('@/pages/ripple/routes') },
            { path: 'scheduler', loadChildren: () => import('@/pages/scheduler/routes') },
            {
                path: 'scrollpanel',
                loadChildren: () => import('@/pages/scrollpanel/routes')
            },
            {
                path: 'scrolltop',
                loadChildren: () => import('@/pages/scrolltop/routes')
            },
            {
                path: 'selectbutton',
                loadChildren: () => import('@/pages/selectbutton/routes')
            },
            { path: 'signaturepad', loadChildren: () => import('@/pages/signaturepad/routes') },
            { path: 'stampdesigner', loadChildren: () => import('@/pages/stampdesigner/routes') },
            { path: 'drawer', loadChildren: () => import('@/pages/drawer/routes') },
            {
                path: 'skeleton',
                loadChildren: () => import('@/pages/skeleton/routes')
            },
            { path: 'slider', loadChildren: () => import('@/pages/slider/routes') },
            { path: 'sparkline', loadChildren: () => import('@/pages/sparkline/routes') },
            { path: 'spreadsheet', loadChildren: () => import('@/pages/spreadsheet/routes') },
            { path: 'gantt', loadChildren: () => import('@/pages/gantt/routes') },
            { path: 'codeeditor', loadChildren: () => import('@/pages/codeeditor/routes') },
            { path: 'pivotgrid', loadChildren: () => import('@/pages/pivotgrid/routes') },
            {
                path: 'speeddial',
                loadChildren: () => import('@/pages/speeddial/routes')
            },
            { path: 'smartpastebutton', loadChildren: () => import('@/pages/smartpastebutton/routes') },
            { path: 'smarttextarea', loadChildren: () => import('@/pages/smarttextarea/routes') },
            { path: 'speechtotextbutton', loadChildren: () => import('@/pages/speechtotextbutton/routes') },
            {
                path: 'splitbutton',
                loadChildren: () => import('@/pages/splitbutton/routes')
            },
            {
                path: 'splitter',
                loadChildren: () => import('@/pages/splitter/routes')
            },
            { path: 'stepper', loadChildren: () => import('@/pages/stepper/routes') },
            {
                path: 'styleclass',
                loadChildren: () => import('@/pages/styleclass/routes')
            },
            { path: 'tag', loadChildren: () => import('@/pages/tag/routes') },
            { path: 'table', loadChildren: () => import('@/pages/table/routes') },
            { path: 'tabs', loadChildren: () => import('@/pages/tabs/routes') },
            {
                path: 'tailwind',
                loadChildren: () => import('@/pages/tailwind/routes')
            },
            {
                path: 'terminal',
                loadChildren: () => import('@/pages/terminal/routes')
            },
            {
                path: 'tieredmenu',
                loadChildren: () => import('@/pages/tieredmenu/routes')
            },
            {
                path: 'timeline',
                loadChildren: () => import('@/pages/timeline/routes')
            },
            { path: 'toast', loadChildren: () => import('@/pages/toast/routes') },
            {
                path: 'togglebutton',
                loadChildren: () => import('@/pages/togglebutton/routes')
            },
            { path: 'toolbar', loadChildren: () => import('@/pages/toolbar/routes') },
            { path: 'tooltip', loadChildren: () => import('@/pages/tooltip/routes') },
            { path: 'tour', loadChildren: () => import('@/pages/tour/routes') },
            { path: 'tree', loadChildren: () => import('@/pages/tree/routes') },
            { path: 'treemap', loadChildren: () => import('@/pages/treemap/routes') },
            {
                path: 'treeselect',
                loadChildren: () => import('@/pages/treeselect/routes')
            },
            {
                path: 'treetable',
                loadChildren: () => import('@/pages/treetable/routes')
            },
            { path: 'xlsx', loadChildren: () => import('@/pages/xlsx/routes') },
            {
                path: 'virtualscroller',
                loadChildren: () => import('@/pages/scroller/routes')
            },
            { path: 'autofocus', loadChildren: () => import('@/pages/autofocus/routes') },
            { path: 'overlay', loadChildren: () => import('@/pages/overlay/routes') },
            {
                path: 'animateonscroll',
                loadChildren: () => import('@/pages/animateonscroll/routes')
            },
            {
                path: 'classnames',
                loadChildren: () => import('@/pages/classnames/routes')
            },
            {
                path: 'bind',
                loadChildren: () => import('@/pages/bind/routes')
            },
            { path: 'guides', loadChildren: () => import('@/pages/guides/routes') },
            { path: 'llms', loadChildren: () => import('@/pages/llms/routes') },
            { path: 'ai', loadChildren: () => import('@/pages/ai/routes') },
            { path: 'mcp', loadChildren: () => import('@/pages/mcp/routes') },
            { path: 'components', loadChildren: () => import('@/pages/components-catalogue/routes') },
            {
                path: 'migration',
                loadChildren: () => import('@/pages/migration/routes')
            }
        ]
    },
    { path: 'notfound', loadChildren: () => import('@/pages/notfound/routes') },
    { path: '**', redirectTo: '/notfound' }
];
