import type { Preset } from '@exhaustive-ui/themes/types';
import type { LaraBaseDesignTokens } from './base/index.d';

import accordion from '@exhaustive-ui/themes/lara/accordion';
import animatednumber from '@exhaustive-ui/themes/lara/animatednumber';
import autocomplete from '@exhaustive-ui/themes/lara/autocomplete';
import avatar from '@exhaustive-ui/themes/lara/avatar';
import badge from '@exhaustive-ui/themes/lara/badge';
import barcode from '@exhaustive-ui/themes/lara/barcode';
import base from '@exhaustive-ui/themes/lara/base';
import blockui from '@exhaustive-ui/themes/lara/blockui';
import breadcrumb from '@exhaustive-ui/themes/lara/breadcrumb';
import button from '@exhaustive-ui/themes/lara/button';
import calendarheatmap from '@exhaustive-ui/themes/lara/calendarheatmap';
import card from '@exhaustive-ui/themes/lara/card';
import carousel from '@exhaustive-ui/themes/lara/carousel';
import cascadeselect from '@exhaustive-ui/themes/lara/cascadeselect';
import chat from '@exhaustive-ui/themes/lara/chat';
import checkbox from '@exhaustive-ui/themes/lara/checkbox';
import chip from '@exhaustive-ui/themes/lara/chip';
import codeeditor from '@exhaustive-ui/themes/lara/codeeditor';
import colorpicker from '@exhaustive-ui/themes/lara/colorpicker';
import commandpalette from '@exhaustive-ui/themes/lara/commandpalette';
import confirmdialog from '@exhaustive-ui/themes/lara/confirmdialog';
import confirmpopup from '@exhaustive-ui/themes/lara/confirmpopup';
import contextmenu from '@exhaustive-ui/themes/lara/contextmenu';
import cookieconsent from '@exhaustive-ui/themes/lara/cookieconsent';
import copybutton from '@exhaustive-ui/themes/lara/copybutton';
import dashboardgrid from '@exhaustive-ui/themes/lara/dashboardgrid';
import datatable from '@exhaustive-ui/themes/lara/datatable';
import dataview from '@exhaustive-ui/themes/lara/dataview';
import datepicker from '@exhaustive-ui/themes/lara/datepicker';
import diagram from '@exhaustive-ui/themes/lara/diagram';
import daterangepicker from '@exhaustive-ui/themes/lara/daterangepicker';
import dialog from '@exhaustive-ui/themes/lara/dialog';
import diffviewer from '@exhaustive-ui/themes/lara/diffviewer';
import divider from '@exhaustive-ui/themes/lara/divider';
import dock from '@exhaustive-ui/themes/lara/dock';
import docklayout from '@exhaustive-ui/themes/lara/docklayout';
import drawer from '@exhaustive-ui/themes/lara/drawer';
import editor from '@exhaustive-ui/themes/lara/editor';
import emojipicker from '@exhaustive-ui/themes/lara/emojipicker';
import fieldset from '@exhaustive-ui/themes/lara/fieldset';
import fileinput from '@exhaustive-ui/themes/lara/fileinput';
import filemanager from '@exhaustive-ui/themes/lara/filemanager';
import fileupload from '@exhaustive-ui/themes/lara/fileupload';
import filterbuilder from '@exhaustive-ui/themes/lara/filterbuilder';
import floatlabel from '@exhaustive-ui/themes/lara/floatlabel';
import formbuilder from '@exhaustive-ui/themes/lara/formbuilder';
import formfield from '@exhaustive-ui/themes/lara/formfield';
import formrenderer from '@exhaustive-ui/themes/lara/formrenderer';
import galleria from '@exhaustive-ui/themes/lara/galleria';
import gantt from '@exhaustive-ui/themes/lara/gantt';
import gauge from '@exhaustive-ui/themes/lara/gauge';
import heatmap from '@exhaustive-ui/themes/lara/heatmap';
import iconfield from '@exhaustive-ui/themes/lara/iconfield';
import iftalabel from '@exhaustive-ui/themes/lara/iftalabel';
import image from '@exhaustive-ui/themes/lara/image';
import imagecompare from '@exhaustive-ui/themes/lara/imagecompare';
import imagecropper from '@exhaustive-ui/themes/lara/imagecropper';
import imageeditor from '@exhaustive-ui/themes/lara/imageeditor';
import inlineaiassist from '@exhaustive-ui/themes/lara/inlineaiassist';
import inlinemessage from '@exhaustive-ui/themes/lara/inlinemessage';
import inplace from '@exhaustive-ui/themes/lara/inplace';
import inputchips from '@exhaustive-ui/themes/lara/inputchips';
import inputgroup from '@exhaustive-ui/themes/lara/inputgroup';
import inputnumber from '@exhaustive-ui/themes/lara/inputnumber';
import inputotp from '@exhaustive-ui/themes/lara/inputotp';
import inputtext from '@exhaustive-ui/themes/lara/inputtext';
import jsonviewer from '@exhaustive-ui/themes/lara/jsonviewer';
import kanban from '@exhaustive-ui/themes/lara/kanban';
import knob from '@exhaustive-ui/themes/lara/knob';
import listbox from '@exhaustive-ui/themes/lara/listbox';
import map from '@exhaustive-ui/themes/lara/map';
import markdown from '@exhaustive-ui/themes/lara/markdown';
import mediaplayer from '@exhaustive-ui/themes/lara/mediaplayer';
import megamenu from '@exhaustive-ui/themes/lara/megamenu';
import mention from '@exhaustive-ui/themes/lara/mention';
import menu from '@exhaustive-ui/themes/lara/menu';
import menubar from '@exhaustive-ui/themes/lara/menubar';
import message from '@exhaustive-ui/themes/lara/message';
import metergroup from '@exhaustive-ui/themes/lara/metergroup';
import multiselect from '@exhaustive-ui/themes/lara/multiselect';
import orderlist from '@exhaustive-ui/themes/lara/orderlist';
import organizationchart from '@exhaustive-ui/themes/lara/organizationchart';
import overlaybadge from '@exhaustive-ui/themes/lara/overlaybadge';
import paginator from '@exhaustive-ui/themes/lara/paginator';
import pdfviewer from '@exhaustive-ui/themes/lara/pdfviewer';
import panel from '@exhaustive-ui/themes/lara/panel';
import panelmenu from '@exhaustive-ui/themes/lara/panelmenu';
import password from '@exhaustive-ui/themes/lara/password';
import phoneinput from '@exhaustive-ui/themes/lara/phoneinput';
import picklist from '@exhaustive-ui/themes/lara/picklist';
import pivotgrid from '@exhaustive-ui/themes/lara/pivotgrid';
import popover from '@exhaustive-ui/themes/lara/popover';
import progressbar from '@exhaustive-ui/themes/lara/progressbar';
import progresscircle from '@exhaustive-ui/themes/lara/progresscircle';
import progressspinner from '@exhaustive-ui/themes/lara/progressspinner';
import qrcode from '@exhaustive-ui/themes/lara/qrcode';
import radiobutton from '@exhaustive-ui/themes/lara/radiobutton';
import rating from '@exhaustive-ui/themes/lara/rating';
import richtexteditor from '@exhaustive-ui/themes/lara/richtexteditor';
import ripple from '@exhaustive-ui/themes/lara/ripple';
import scheduler from '@exhaustive-ui/themes/lara/scheduler';
import scrollpanel from '@exhaustive-ui/themes/lara/scrollpanel';
import select from '@exhaustive-ui/themes/lara/select';
import selectbutton from '@exhaustive-ui/themes/lara/selectbutton';
import signaturepad from '@exhaustive-ui/themes/lara/signaturepad';
import skeleton from '@exhaustive-ui/themes/lara/skeleton';
import slider from '@exhaustive-ui/themes/lara/slider';
import smartpastebutton from '@exhaustive-ui/themes/lara/smartpastebutton';
import smarttextarea from '@exhaustive-ui/themes/lara/smarttextarea';
import sparkline from '@exhaustive-ui/themes/lara/sparkline';
import spreadsheet from '@exhaustive-ui/themes/lara/spreadsheet';
import speeddial from '@exhaustive-ui/themes/lara/speeddial';
import speechtotextbutton from '@exhaustive-ui/themes/lara/speechtotextbutton';
import splitbutton from '@exhaustive-ui/themes/lara/splitbutton';
import splitter from '@exhaustive-ui/themes/lara/splitter';
import stampdesigner from '@exhaustive-ui/themes/lara/stampdesigner';
import stepper from '@exhaustive-ui/themes/lara/stepper';
import steps from '@exhaustive-ui/themes/lara/steps';
import tabmenu from '@exhaustive-ui/themes/lara/tabmenu';
import tabs from '@exhaustive-ui/themes/lara/tabs';
import tabview from '@exhaustive-ui/themes/lara/tabview';
import tag from '@exhaustive-ui/themes/lara/tag';
import terminal from '@exhaustive-ui/themes/lara/terminal';
import textarea from '@exhaustive-ui/themes/lara/textarea';
import tieredmenu from '@exhaustive-ui/themes/lara/tieredmenu';
import timeline from '@exhaustive-ui/themes/lara/timeline';
import toast from '@exhaustive-ui/themes/lara/toast';
import togglebutton from '@exhaustive-ui/themes/lara/togglebutton';
import toggleswitch from '@exhaustive-ui/themes/lara/toggleswitch';
import toolbar from '@exhaustive-ui/themes/lara/toolbar';
import tooltip from '@exhaustive-ui/themes/lara/tooltip';
import tour from '@exhaustive-ui/themes/lara/tour';
import tree from '@exhaustive-ui/themes/lara/tree';
import treemap from '@exhaustive-ui/themes/lara/treemap';
import treeselect from '@exhaustive-ui/themes/lara/treeselect';
import treetable from '@exhaustive-ui/themes/lara/treetable';
import virtualscroller from '@exhaustive-ui/themes/lara/virtualscroller';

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
} satisfies Preset<LaraBaseDesignTokens>;
