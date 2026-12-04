interface ComponentType {
    id: string;
    title: string;
    component: any;
    level?: number;
    parentTitle?: string;
    parentId?: string;
}

export interface Doc {
    id?: string;
    description?: string;
    label?: string;
    /** An experimental or developer preview feature of a stable component: a badge next to the section title, see /stability */
    stability?: 'experimental' | 'developer-preview';
    component?: any;
    doc?: Doc[];
    children?: Doc[];
}
