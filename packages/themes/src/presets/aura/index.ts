import type { Preset } from '@exhaustive-ui/themes/types';
import type { AuraBaseDesignTokens } from './base/index.d';

import accordion from '@exhaustive-ui/themes/aura/accordion';
import animatednumber from '@exhaustive-ui/themes/aura/animatednumber';
import autocomplete from '@exhaustive-ui/themes/aura/autocomplete';
import avatar from '@exhaustive-ui/themes/aura/avatar';
import badge from '@exhaustive-ui/themes/aura/badge';
import barcode from '@exhaustive-ui/themes/aura/barcode';
import base from '@exhaustive-ui/themes/aura/base';
import blockui from '@exhaustive-ui/themes/aura/blockui';
import breadcrumb from '@exhaustive-ui/themes/aura/breadcrumb';
import button from '@exhaustive-ui/themes/aura/button';
import calendarheatmap from '@exhaustive-ui/themes/aura/calendarheatmap';
import card from '@exhaustive-ui/themes/aura/card';
import carousel from '@exhaustive-ui/themes/aura/carousel';
import cascadeselect from '@exhaustive-ui/themes/aura/cascadeselect';
import chat from '@exhaustive-ui/themes/aura/chat';
import checkbox from '@exhaustive-ui/themes/aura/checkbox';
import chip from '@exhaustive-ui/themes/aura/chip';
import codeeditor from '@exhaustive-ui/themes/aura/codeeditor';
import colorpicker from '@exhaustive-ui/themes/aura/colorpicker';
import commandpalette from '@exhaustive-ui/themes/aura/commandpalette';
import confirmdialog from '@exhaustive-ui/themes/aura/confirmdialog';
import confirmpopup from '@exhaustive-ui/themes/aura/confirmpopup';
import contextmenu from '@exhaustive-ui/themes/aura/contextmenu';
import cookieconsent from '@exhaustive-ui/themes/aura/cookieconsent';
import copybutton from '@exhaustive-ui/themes/aura/copybutton';
import css from '@exhaustive-ui/themes/aura/css';
import dashboardgrid from '@exhaustive-ui/themes/aura/dashboardgrid';
import datatable from '@exhaustive-ui/themes/aura/datatable';
import dataview from '@exhaustive-ui/themes/aura/dataview';
import datepicker from '@exhaustive-ui/themes/aura/datepicker';
import diagram from '@exhaustive-ui/themes/aura/diagram';
import daterangepicker from '@exhaustive-ui/themes/aura/daterangepicker';
import dialog from '@exhaustive-ui/themes/aura/dialog';
import diffviewer from '@exhaustive-ui/themes/aura/diffviewer';
import divider from '@exhaustive-ui/themes/aura/divider';
import dock from '@exhaustive-ui/themes/aura/dock';
import docklayout from '@exhaustive-ui/themes/aura/docklayout';
import drawer from '@exhaustive-ui/themes/aura/drawer';
import editor from '@exhaustive-ui/themes/aura/editor';
import emojipicker from '@exhaustive-ui/themes/aura/emojipicker';
import fieldset from '@exhaustive-ui/themes/aura/fieldset';
import fileinput from '@exhaustive-ui/themes/aura/fileinput';
import filemanager from '@exhaustive-ui/themes/aura/filemanager';
import fileupload from '@exhaustive-ui/themes/aura/fileupload';
import filterbuilder from '@exhaustive-ui/themes/aura/filterbuilder';
import floatlabel from '@exhaustive-ui/themes/aura/floatlabel';
import formbuilder from '@exhaustive-ui/themes/aura/formbuilder';
import formfield from '@exhaustive-ui/themes/aura/formfield';
import formrenderer from '@exhaustive-ui/themes/aura/formrenderer';
import galleria from '@exhaustive-ui/themes/aura/galleria';
import gantt from '@exhaustive-ui/themes/aura/gantt';
import gauge from '@exhaustive-ui/themes/aura/gauge';
import heatmap from '@exhaustive-ui/themes/aura/heatmap';
import iconfield from '@exhaustive-ui/themes/aura/iconfield';
import iftalabel from '@exhaustive-ui/themes/aura/iftalabel';
import image from '@exhaustive-ui/themes/aura/image';
import imagecompare from '@exhaustive-ui/themes/aura/imagecompare';
import imagecropper from '@exhaustive-ui/themes/aura/imagecropper';
import imageeditor from '@exhaustive-ui/themes/aura/imageeditor';
import inlineaiassist from '@exhaustive-ui/themes/aura/inlineaiassist';
import inlinemessage from '@exhaustive-ui/themes/aura/inlinemessage';
import inplace from '@exhaustive-ui/themes/aura/inplace';
import inputchips from '@exhaustive-ui/themes/aura/inputchips';
import inputgroup from '@exhaustive-ui/themes/aura/inputgroup';
import inputnumber from '@exhaustive-ui/themes/aura/inputnumber';
import inputotp from '@exhaustive-ui/themes/aura/inputotp';
import inputtext from '@exhaustive-ui/themes/aura/inputtext';
import jsonviewer from '@exhaustive-ui/themes/aura/jsonviewer';
import kanban from '@exhaustive-ui/themes/aura/kanban';
import knob from '@exhaustive-ui/themes/aura/knob';
import listbox from '@exhaustive-ui/themes/aura/listbox';
import map from '@exhaustive-ui/themes/aura/map';
import markdown from '@exhaustive-ui/themes/aura/markdown';
import mediaplayer from '@exhaustive-ui/themes/aura/mediaplayer';
import megamenu from '@exhaustive-ui/themes/aura/megamenu';
import mention from '@exhaustive-ui/themes/aura/mention';
import menu from '@exhaustive-ui/themes/aura/menu';
import menubar from '@exhaustive-ui/themes/aura/menubar';
import message from '@exhaustive-ui/themes/aura/message';
import metergroup from '@exhaustive-ui/themes/aura/metergroup';
import multiselect from '@exhaustive-ui/themes/aura/multiselect';
import orderlist from '@exhaustive-ui/themes/aura/orderlist';
import organizationchart from '@exhaustive-ui/themes/aura/organizationchart';
import overlaybadge from '@exhaustive-ui/themes/aura/overlaybadge';
import paginator from '@exhaustive-ui/themes/aura/paginator';
import pdfviewer from '@exhaustive-ui/themes/aura/pdfviewer';
import panel from '@exhaustive-ui/themes/aura/panel';
import panelmenu from '@exhaustive-ui/themes/aura/panelmenu';
import password from '@exhaustive-ui/themes/aura/password';
import phoneinput from '@exhaustive-ui/themes/aura/phoneinput';
import picklist from '@exhaustive-ui/themes/aura/picklist';
import pivotgrid from '@exhaustive-ui/themes/aura/pivotgrid';
import popover from '@exhaustive-ui/themes/aura/popover';
import progressbar from '@exhaustive-ui/themes/aura/progressbar';
import progresscircle from '@exhaustive-ui/themes/aura/progresscircle';
import progressspinner from '@exhaustive-ui/themes/aura/progressspinner';
import qrcode from '@exhaustive-ui/themes/aura/qrcode';
import radiobutton from '@exhaustive-ui/themes/aura/radiobutton';
import rating from '@exhaustive-ui/themes/aura/rating';
import richtexteditor from '@exhaustive-ui/themes/aura/richtexteditor';
import ripple from '@exhaustive-ui/themes/aura/ripple';
import scheduler from '@exhaustive-ui/themes/aura/scheduler';
import scrollpanel from '@exhaustive-ui/themes/aura/scrollpanel';
import select from '@exhaustive-ui/themes/aura/select';
import selectbutton from '@exhaustive-ui/themes/aura/selectbutton';
import signaturepad from '@exhaustive-ui/themes/aura/signaturepad';
import skeleton from '@exhaustive-ui/themes/aura/skeleton';
import slider from '@exhaustive-ui/themes/aura/slider';
import smartpastebutton from '@exhaustive-ui/themes/aura/smartpastebutton';
import smarttextarea from '@exhaustive-ui/themes/aura/smarttextarea';
import sparkline from '@exhaustive-ui/themes/aura/sparkline';
import spreadsheet from '@exhaustive-ui/themes/aura/spreadsheet';
import speeddial from '@exhaustive-ui/themes/aura/speeddial';
import speechtotextbutton from '@exhaustive-ui/themes/aura/speechtotextbutton';
import splitbutton from '@exhaustive-ui/themes/aura/splitbutton';
import splitter from '@exhaustive-ui/themes/aura/splitter';
import stampdesigner from '@exhaustive-ui/themes/aura/stampdesigner';
import stepper from '@exhaustive-ui/themes/aura/stepper';
import steps from '@exhaustive-ui/themes/aura/steps';
import tabmenu from '@exhaustive-ui/themes/aura/tabmenu';
import tabs from '@exhaustive-ui/themes/aura/tabs';
import tabview from '@exhaustive-ui/themes/aura/tabview';
import tag from '@exhaustive-ui/themes/aura/tag';
import terminal from '@exhaustive-ui/themes/aura/terminal';
import textarea from '@exhaustive-ui/themes/aura/textarea';
import tieredmenu from '@exhaustive-ui/themes/aura/tieredmenu';
import timeline from '@exhaustive-ui/themes/aura/timeline';
import toast from '@exhaustive-ui/themes/aura/toast';
import togglebutton from '@exhaustive-ui/themes/aura/togglebutton';
import toggleswitch from '@exhaustive-ui/themes/aura/toggleswitch';
import toolbar from '@exhaustive-ui/themes/aura/toolbar';
import tooltip from '@exhaustive-ui/themes/aura/tooltip';
import tour from '@exhaustive-ui/themes/aura/tour';
import tree from '@exhaustive-ui/themes/aura/tree';
import treemap from '@exhaustive-ui/themes/aura/treemap';
import treeselect from '@exhaustive-ui/themes/aura/treeselect';
import treetable from '@exhaustive-ui/themes/aura/treetable';
import virtualscroller from '@exhaustive-ui/themes/aura/virtualscroller';

export default {
    ...base,
    components: {
        accordion,
        animatednumber,
        autocomplete,
        avatar,
        badge,
        barcode,
        blockui,
        breadcrumb,
        button,
        calendarheatmap,
        card,
        carousel,
        cascadeselect,
        chat,
        checkbox,
        chip,
        codeeditor,
        colorpicker,
        commandpalette,
        confirmdialog,
        confirmpopup,
        contextmenu,
        cookieconsent,
        copybutton,
        dashboardgrid,
        datatable,
        dataview,
        datepicker,
        diagram,
        daterangepicker,
        dialog,
        diffviewer,
        divider,
        dock,
        docklayout,
        drawer,
        editor,
        emojipicker,
        fieldset,
        fileinput,
        filemanager,
        fileupload,
        filterbuilder,
        floatlabel,
        formbuilder,
        formfield,
        formrenderer,
        galleria,
        gantt,
        gauge,
        heatmap,
        iconfield,
        iftalabel,
        image,
        imagecompare,
        imagecropper,
        imageeditor,
        inlineaiassist,
        inlinemessage,
        inplace,
        inputchips,
        inputgroup,
        inputnumber,
        inputotp,
        inputtext,
        jsonviewer,
        kanban,
        knob,
        listbox,
        map,
        markdown,
        mediaplayer,
        megamenu,
        mention,
        menu,
        menubar,
        message,
        metergroup,
        multiselect,
        orderlist,
        organizationchart,
        overlaybadge,
        paginator,
        pdfviewer,
        panel,
        panelmenu,
        password,
        phoneinput,
        picklist,
        pivotgrid,
        popover,
        progressbar,
        progresscircle,
        progressspinner,
        qrcode,
        radiobutton,
        rating,
        richtexteditor,
        ripple,
        scheduler,
        scrollpanel,
        select,
        selectbutton,
        signaturepad,
        skeleton,
        slider,
        smartpastebutton,
        smarttextarea,
        sparkline,
        spreadsheet,
        speeddial,
        speechtotextbutton,
        splitbutton,
        splitter,
        stampdesigner,
        stepper,
        steps,
        tabmenu,
        tabs,
        tabview,
        tag,
        terminal,
        textarea,
        tieredmenu,
        timeline,
        toast,
        togglebutton,
        toggleswitch,
        toolbar,
        tooltip,
        tour,
        tree,
        treemap,
        treeselect,
        treetable,
        virtualscroller
    },
    css
} satisfies Preset<AuraBaseDesignTokens>;
