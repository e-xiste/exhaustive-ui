import type { Preset } from '@exhaustive-ui/themes/types';
import type { NoraBaseDesignTokens } from './base/index.d';

import accordion from '@exhaustive-ui/themes/nora/accordion';
import animatednumber from '@exhaustive-ui/themes/nora/animatednumber';
import autocomplete from '@exhaustive-ui/themes/nora/autocomplete';
import avatar from '@exhaustive-ui/themes/nora/avatar';
import badge from '@exhaustive-ui/themes/nora/badge';
import barcode from '@exhaustive-ui/themes/nora/barcode';
import base from '@exhaustive-ui/themes/nora/base';
import blockui from '@exhaustive-ui/themes/nora/blockui';
import breadcrumb from '@exhaustive-ui/themes/nora/breadcrumb';
import button from '@exhaustive-ui/themes/nora/button';
import calendarheatmap from '@exhaustive-ui/themes/nora/calendarheatmap';
import card from '@exhaustive-ui/themes/nora/card';
import carousel from '@exhaustive-ui/themes/nora/carousel';
import cascadeselect from '@exhaustive-ui/themes/nora/cascadeselect';
import chat from '@exhaustive-ui/themes/nora/chat';
import checkbox from '@exhaustive-ui/themes/nora/checkbox';
import chip from '@exhaustive-ui/themes/nora/chip';
import codeeditor from '@exhaustive-ui/themes/nora/codeeditor';
import colorpicker from '@exhaustive-ui/themes/nora/colorpicker';
import commandpalette from '@exhaustive-ui/themes/nora/commandpalette';
import confirmdialog from '@exhaustive-ui/themes/nora/confirmdialog';
import confirmpopup from '@exhaustive-ui/themes/nora/confirmpopup';
import contextmenu from '@exhaustive-ui/themes/nora/contextmenu';
import cookieconsent from '@exhaustive-ui/themes/nora/cookieconsent';
import copybutton from '@exhaustive-ui/themes/nora/copybutton';
import dashboardgrid from '@exhaustive-ui/themes/nora/dashboardgrid';
import datatable from '@exhaustive-ui/themes/nora/datatable';
import dataview from '@exhaustive-ui/themes/nora/dataview';
import datepicker from '@exhaustive-ui/themes/nora/datepicker';
import diagram from '@exhaustive-ui/themes/nora/diagram';
import daterangepicker from '@exhaustive-ui/themes/nora/daterangepicker';
import dialog from '@exhaustive-ui/themes/nora/dialog';
import diffviewer from '@exhaustive-ui/themes/nora/diffviewer';
import divider from '@exhaustive-ui/themes/nora/divider';
import dock from '@exhaustive-ui/themes/nora/dock';
import docklayout from '@exhaustive-ui/themes/nora/docklayout';
import drawer from '@exhaustive-ui/themes/nora/drawer';
import editor from '@exhaustive-ui/themes/nora/editor';
import emojipicker from '@exhaustive-ui/themes/nora/emojipicker';
import fieldset from '@exhaustive-ui/themes/nora/fieldset';
import fileinput from '@exhaustive-ui/themes/nora/fileinput';
import filemanager from '@exhaustive-ui/themes/nora/filemanager';
import fileupload from '@exhaustive-ui/themes/nora/fileupload';
import filterbuilder from '@exhaustive-ui/themes/nora/filterbuilder';
import floatlabel from '@exhaustive-ui/themes/nora/floatlabel';
import formbuilder from '@exhaustive-ui/themes/nora/formbuilder';
import formfield from '@exhaustive-ui/themes/nora/formfield';
import formrenderer from '@exhaustive-ui/themes/nora/formrenderer';
import galleria from '@exhaustive-ui/themes/nora/galleria';
import gantt from '@exhaustive-ui/themes/nora/gantt';
import gauge from '@exhaustive-ui/themes/nora/gauge';
import heatmap from '@exhaustive-ui/themes/nora/heatmap';
import iconfield from '@exhaustive-ui/themes/nora/iconfield';
import iftalabel from '@exhaustive-ui/themes/nora/iftalabel';
import image from '@exhaustive-ui/themes/nora/image';
import imagecompare from '@exhaustive-ui/themes/nora/imagecompare';
import imagecropper from '@exhaustive-ui/themes/nora/imagecropper';
import imageeditor from '@exhaustive-ui/themes/nora/imageeditor';
import inlineaiassist from '@exhaustive-ui/themes/nora/inlineaiassist';
import inlinemessage from '@exhaustive-ui/themes/nora/inlinemessage';
import inplace from '@exhaustive-ui/themes/nora/inplace';
import inputchips from '@exhaustive-ui/themes/nora/inputchips';
import inputgroup from '@exhaustive-ui/themes/nora/inputgroup';
import inputnumber from '@exhaustive-ui/themes/nora/inputnumber';
import inputotp from '@exhaustive-ui/themes/nora/inputotp';
import inputtext from '@exhaustive-ui/themes/nora/inputtext';
import jsonviewer from '@exhaustive-ui/themes/nora/jsonviewer';
import kanban from '@exhaustive-ui/themes/nora/kanban';
import knob from '@exhaustive-ui/themes/nora/knob';
import listbox from '@exhaustive-ui/themes/nora/listbox';
import map from '@exhaustive-ui/themes/nora/map';
import markdown from '@exhaustive-ui/themes/nora/markdown';
import mediaplayer from '@exhaustive-ui/themes/nora/mediaplayer';
import megamenu from '@exhaustive-ui/themes/nora/megamenu';
import mention from '@exhaustive-ui/themes/nora/mention';
import menu from '@exhaustive-ui/themes/nora/menu';
import menubar from '@exhaustive-ui/themes/nora/menubar';
import message from '@exhaustive-ui/themes/nora/message';
import metergroup from '@exhaustive-ui/themes/nora/metergroup';
import multiselect from '@exhaustive-ui/themes/nora/multiselect';
import orderlist from '@exhaustive-ui/themes/nora/orderlist';
import organizationchart from '@exhaustive-ui/themes/nora/organizationchart';
import overlaybadge from '@exhaustive-ui/themes/nora/overlaybadge';
import paginator from '@exhaustive-ui/themes/nora/paginator';
import pdfviewer from '@exhaustive-ui/themes/nora/pdfviewer';
import panel from '@exhaustive-ui/themes/nora/panel';
import panelmenu from '@exhaustive-ui/themes/nora/panelmenu';
import password from '@exhaustive-ui/themes/nora/password';
import phoneinput from '@exhaustive-ui/themes/nora/phoneinput';
import picklist from '@exhaustive-ui/themes/nora/picklist';
import pivotgrid from '@exhaustive-ui/themes/nora/pivotgrid';
import popover from '@exhaustive-ui/themes/nora/popover';
import progressbar from '@exhaustive-ui/themes/nora/progressbar';
import progresscircle from '@exhaustive-ui/themes/nora/progresscircle';
import progressspinner from '@exhaustive-ui/themes/nora/progressspinner';
import qrcode from '@exhaustive-ui/themes/nora/qrcode';
import radiobutton from '@exhaustive-ui/themes/nora/radiobutton';
import rating from '@exhaustive-ui/themes/nora/rating';
import richtexteditor from '@exhaustive-ui/themes/nora/richtexteditor';
import ripple from '@exhaustive-ui/themes/nora/ripple';
import scheduler from '@exhaustive-ui/themes/nora/scheduler';
import scrollpanel from '@exhaustive-ui/themes/nora/scrollpanel';
import select from '@exhaustive-ui/themes/nora/select';
import selectbutton from '@exhaustive-ui/themes/nora/selectbutton';
import signaturepad from '@exhaustive-ui/themes/nora/signaturepad';
import skeleton from '@exhaustive-ui/themes/nora/skeleton';
import slider from '@exhaustive-ui/themes/nora/slider';
import smartpastebutton from '@exhaustive-ui/themes/nora/smartpastebutton';
import smarttextarea from '@exhaustive-ui/themes/nora/smarttextarea';
import sparkline from '@exhaustive-ui/themes/nora/sparkline';
import spreadsheet from '@exhaustive-ui/themes/nora/spreadsheet';
import speeddial from '@exhaustive-ui/themes/nora/speeddial';
import speechtotextbutton from '@exhaustive-ui/themes/nora/speechtotextbutton';
import splitbutton from '@exhaustive-ui/themes/nora/splitbutton';
import splitter from '@exhaustive-ui/themes/nora/splitter';
import stampdesigner from '@exhaustive-ui/themes/nora/stampdesigner';
import stepper from '@exhaustive-ui/themes/nora/stepper';
import steps from '@exhaustive-ui/themes/nora/steps';
import tabmenu from '@exhaustive-ui/themes/nora/tabmenu';
import tabs from '@exhaustive-ui/themes/nora/tabs';
import tabview from '@exhaustive-ui/themes/nora/tabview';
import tag from '@exhaustive-ui/themes/nora/tag';
import terminal from '@exhaustive-ui/themes/nora/terminal';
import textarea from '@exhaustive-ui/themes/nora/textarea';
import tieredmenu from '@exhaustive-ui/themes/nora/tieredmenu';
import timeline from '@exhaustive-ui/themes/nora/timeline';
import toast from '@exhaustive-ui/themes/nora/toast';
import togglebutton from '@exhaustive-ui/themes/nora/togglebutton';
import toggleswitch from '@exhaustive-ui/themes/nora/toggleswitch';
import toolbar from '@exhaustive-ui/themes/nora/toolbar';
import tooltip from '@exhaustive-ui/themes/nora/tooltip';
import tour from '@exhaustive-ui/themes/nora/tour';
import tree from '@exhaustive-ui/themes/nora/tree';
import treemap from '@exhaustive-ui/themes/nora/treemap';
import treeselect from '@exhaustive-ui/themes/nora/treeselect';
import treetable from '@exhaustive-ui/themes/nora/treetable';
import virtualscroller from '@exhaustive-ui/themes/nora/virtualscroller';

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
        datepicker,
        diagram,
        daterangepicker,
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
        dataview,
        dashboardgrid,
        datatable,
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
        iftalabel,
        floatlabel,
        formbuilder,
        formfield,
        formrenderer,
        galleria,
        gantt,
        gauge,
        heatmap,
        iconfield,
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
        popover,
        paginator,
        pdfviewer,
        password,
        panel,
        panelmenu,
        phoneinput,
        picklist,
        pivotgrid,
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
        splitter,
        stampdesigner,
        splitbutton,
        stepper,
        steps,
        tabmenu,
        tabs,
        tabview,
        textarea,
        tieredmenu,
        tag,
        terminal,
        timeline,
        togglebutton,
        toggleswitch,
        tree,
        treemap,
        treeselect,
        treetable,
        toast,
        toolbar,
        tooltip,
        tour,
        virtualscroller
    }
} satisfies Preset<NoraBaseDesignTokens>;
