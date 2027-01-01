import type { Preset } from '@exhaustive-ui/themes/types';
import type { MaterialBaseDesignTokens } from './base/index.d';

import accordion from '@exhaustive-ui/themes/material/accordion';
import animatednumber from '@exhaustive-ui/themes/material/animatednumber';
import autocomplete from '@exhaustive-ui/themes/material/autocomplete';
import avatar from '@exhaustive-ui/themes/material/avatar';
import badge from '@exhaustive-ui/themes/material/badge';
import barcode from '@exhaustive-ui/themes/material/barcode';
import base from '@exhaustive-ui/themes/material/base';
import blockui from '@exhaustive-ui/themes/material/blockui';
import breadcrumb from '@exhaustive-ui/themes/material/breadcrumb';
import button from '@exhaustive-ui/themes/material/button';
import calendarheatmap from '@exhaustive-ui/themes/material/calendarheatmap';
import card from '@exhaustive-ui/themes/material/card';
import carousel from '@exhaustive-ui/themes/material/carousel';
import cascadeselect from '@exhaustive-ui/themes/material/cascadeselect';
import chat from '@exhaustive-ui/themes/material/chat';
import checkbox from '@exhaustive-ui/themes/material/checkbox';
import chip from '@exhaustive-ui/themes/material/chip';
import codeeditor from '@exhaustive-ui/themes/material/codeeditor';
import colorpicker from '@exhaustive-ui/themes/material/colorpicker';
import commandpalette from '@exhaustive-ui/themes/material/commandpalette';
import confirmdialog from '@exhaustive-ui/themes/material/confirmdialog';
import confirmpopup from '@exhaustive-ui/themes/material/confirmpopup';
import contextmenu from '@exhaustive-ui/themes/material/contextmenu';
import cookieconsent from '@exhaustive-ui/themes/material/cookieconsent';
import copybutton from '@exhaustive-ui/themes/material/copybutton';
import dashboardgrid from '@exhaustive-ui/themes/material/dashboardgrid';
import datatable from '@exhaustive-ui/themes/material/datatable';
import dataview from '@exhaustive-ui/themes/material/dataview';
import datepicker from '@exhaustive-ui/themes/material/datepicker';
import diagram from '@exhaustive-ui/themes/material/diagram';
import daterangepicker from '@exhaustive-ui/themes/material/daterangepicker';
import dialog from '@exhaustive-ui/themes/material/dialog';
import diffviewer from '@exhaustive-ui/themes/material/diffviewer';
import divider from '@exhaustive-ui/themes/material/divider';
import dock from '@exhaustive-ui/themes/material/dock';
import docklayout from '@exhaustive-ui/themes/material/docklayout';
import drawer from '@exhaustive-ui/themes/material/drawer';
import editor from '@exhaustive-ui/themes/material/editor';
import emojipicker from '@exhaustive-ui/themes/material/emojipicker';
import fieldset from '@exhaustive-ui/themes/material/fieldset';
import fileinput from '@exhaustive-ui/themes/material/fileinput';
import filemanager from '@exhaustive-ui/themes/material/filemanager';
import fileupload from '@exhaustive-ui/themes/material/fileupload';
import filterbuilder from '@exhaustive-ui/themes/material/filterbuilder';
import floatlabel from '@exhaustive-ui/themes/material/floatlabel';
import formbuilder from '@exhaustive-ui/themes/material/formbuilder';
import formfield from '@exhaustive-ui/themes/material/formfield';
import formrenderer from '@exhaustive-ui/themes/material/formrenderer';
import galleria from '@exhaustive-ui/themes/material/galleria';
import gantt from '@exhaustive-ui/themes/material/gantt';
import gauge from '@exhaustive-ui/themes/material/gauge';
import heatmap from '@exhaustive-ui/themes/material/heatmap';
import iconfield from '@exhaustive-ui/themes/material/iconfield';
import iftalabel from '@exhaustive-ui/themes/material/iftalabel';
import image from '@exhaustive-ui/themes/material/image';
import imagecompare from '@exhaustive-ui/themes/material/imagecompare';
import imagecropper from '@exhaustive-ui/themes/material/imagecropper';
import imageeditor from '@exhaustive-ui/themes/material/imageeditor';
import inlineaiassist from '@exhaustive-ui/themes/material/inlineaiassist';
import inlinemessage from '@exhaustive-ui/themes/material/inlinemessage';
import inplace from '@exhaustive-ui/themes/material/inplace';
import inputchips from '@exhaustive-ui/themes/material/inputchips';
import inputgroup from '@exhaustive-ui/themes/material/inputgroup';
import inputnumber from '@exhaustive-ui/themes/material/inputnumber';
import inputotp from '@exhaustive-ui/themes/material/inputotp';
import inputtext from '@exhaustive-ui/themes/material/inputtext';
import jsonviewer from '@exhaustive-ui/themes/material/jsonviewer';
import kanban from '@exhaustive-ui/themes/material/kanban';
import knob from '@exhaustive-ui/themes/material/knob';
import listbox from '@exhaustive-ui/themes/material/listbox';
import map from '@exhaustive-ui/themes/material/map';
import markdown from '@exhaustive-ui/themes/material/markdown';
import mediaplayer from '@exhaustive-ui/themes/material/mediaplayer';
import megamenu from '@exhaustive-ui/themes/material/megamenu';
import mention from '@exhaustive-ui/themes/material/mention';
import menu from '@exhaustive-ui/themes/material/menu';
import menubar from '@exhaustive-ui/themes/material/menubar';
import message from '@exhaustive-ui/themes/material/message';
import metergroup from '@exhaustive-ui/themes/material/metergroup';
import multiselect from '@exhaustive-ui/themes/material/multiselect';
import orderlist from '@exhaustive-ui/themes/material/orderlist';
import organizationchart from '@exhaustive-ui/themes/material/organizationchart';
import overlaybadge from '@exhaustive-ui/themes/material/overlaybadge';
import paginator from '@exhaustive-ui/themes/material/paginator';
import pdfviewer from '@exhaustive-ui/themes/material/pdfviewer';
import panel from '@exhaustive-ui/themes/material/panel';
import panelmenu from '@exhaustive-ui/themes/material/panelmenu';
import password from '@exhaustive-ui/themes/material/password';
import phoneinput from '@exhaustive-ui/themes/material/phoneinput';
import picklist from '@exhaustive-ui/themes/material/picklist';
import pivotgrid from '@exhaustive-ui/themes/material/pivotgrid';
import popover from '@exhaustive-ui/themes/material/popover';
import progressbar from '@exhaustive-ui/themes/material/progressbar';
import progresscircle from '@exhaustive-ui/themes/material/progresscircle';
import progressspinner from '@exhaustive-ui/themes/material/progressspinner';
import qrcode from '@exhaustive-ui/themes/material/qrcode';
import radiobutton from '@exhaustive-ui/themes/material/radiobutton';
import rating from '@exhaustive-ui/themes/material/rating';
import richtexteditor from '@exhaustive-ui/themes/material/richtexteditor';
import ripple from '@exhaustive-ui/themes/material/ripple';
import scheduler from '@exhaustive-ui/themes/material/scheduler';
import scrollpanel from '@exhaustive-ui/themes/material/scrollpanel';
import select from '@exhaustive-ui/themes/material/select';
import selectbutton from '@exhaustive-ui/themes/material/selectbutton';
import signaturepad from '@exhaustive-ui/themes/material/signaturepad';
import skeleton from '@exhaustive-ui/themes/material/skeleton';
import slider from '@exhaustive-ui/themes/material/slider';
import smartpastebutton from '@exhaustive-ui/themes/material/smartpastebutton';
import smarttextarea from '@exhaustive-ui/themes/material/smarttextarea';
import sparkline from '@exhaustive-ui/themes/material/sparkline';
import spreadsheet from '@exhaustive-ui/themes/material/spreadsheet';
import speeddial from '@exhaustive-ui/themes/material/speeddial';
import speechtotextbutton from '@exhaustive-ui/themes/material/speechtotextbutton';
import splitbutton from '@exhaustive-ui/themes/material/splitbutton';
import splitter from '@exhaustive-ui/themes/material/splitter';
import stampdesigner from '@exhaustive-ui/themes/material/stampdesigner';
import stepper from '@exhaustive-ui/themes/material/stepper';
import steps from '@exhaustive-ui/themes/material/steps';
import tabmenu from '@exhaustive-ui/themes/material/tabmenu';
import tabs from '@exhaustive-ui/themes/material/tabs';
import tabview from '@exhaustive-ui/themes/material/tabview';
import tag from '@exhaustive-ui/themes/material/tag';
import terminal from '@exhaustive-ui/themes/material/terminal';
import textarea from '@exhaustive-ui/themes/material/textarea';
import tieredmenu from '@exhaustive-ui/themes/material/tieredmenu';
import timeline from '@exhaustive-ui/themes/material/timeline';
import toast from '@exhaustive-ui/themes/material/toast';
import togglebutton from '@exhaustive-ui/themes/material/togglebutton';
import toggleswitch from '@exhaustive-ui/themes/material/toggleswitch';
import toolbar from '@exhaustive-ui/themes/material/toolbar';
import tooltip from '@exhaustive-ui/themes/material/tooltip';
import tour from '@exhaustive-ui/themes/material/tour';
import tree from '@exhaustive-ui/themes/material/tree';
import treemap from '@exhaustive-ui/themes/material/treemap';
import treeselect from '@exhaustive-ui/themes/material/treeselect';
import treetable from '@exhaustive-ui/themes/material/treetable';
import virtualscroller from '@exhaustive-ui/themes/material/virtualscroller';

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
} satisfies Preset<MaterialBaseDesignTokens>;
