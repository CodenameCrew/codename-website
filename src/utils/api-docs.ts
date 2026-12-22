export interface ApiDocComment {
    text: string;
    params: Record<string, string>;
    returns: string | null;
    throws: string | null;
    deprecated: string | null;
}

export interface ApiArgument {
    name: string;
    type: string;
    optional: boolean;
    def: string | null;
}

interface ApiFieldBase {
    name: string;
    isStatic: boolean;
    doc: ApiDocComment | null;
    meta: string[];
}

export interface ApiVariable extends ApiFieldBase {
    kind: 'var';
    type: string;
    access: string;
    optional?: boolean;
}

export interface ApiFinal extends ApiFieldBase {
    kind: 'final';
    type: string;
    optional?: boolean;
}

export interface ApiFunction extends ApiFieldBase {
    kind: 'function';
    typeParams?: string;
    args: ApiArgument[];
    ret: string;
    isInline: boolean;
}

export interface ApiEnumValue extends ApiFieldBase {
    kind: 'value';
    args: ApiArgument[];
}

export type ApiField = ApiVariable | ApiFinal | ApiFunction | ApiEnumValue;

export interface ApiType {
    kind: string;
    name: string;
    pkg: string;
    doc: ApiDocComment | null;
    meta: string[];
    alias?: string;
    extends?: string[];
    fields: ApiField[];
}

export interface ApiTreeNode {
    name: string;
    path: string;
    children: ApiTreeNode[];
}

export function buildApiTree(ids: string[]): ApiTreeNode[] {
    const root: ApiTreeNode = { name: '', path: '', children: [] };

    for (const id of ids) {
        let parent = root;
        for (const name of id.split('/')) {
            let node = parent.children.find((child) => child.name === name);
            if (!node) {
                node = { name, path: parent.path ? `${parent.path}/${name}` : name, children: [] };
                parent.children.push(node);
            }
            parent = node;
        }
    }

    return root.children;
}

export function argumentSignature({ name, type, optional, def }: ApiArgument): string {
    return `${optional ? '?' : ''}${name}:${type}${def === null ? '' : ` = ${def}`}`;
}

export function fieldSignature(field: ApiField): string {
    const prefix = field.isStatic ? 'static ' : '';

    switch (field.kind) {
        case 'function': {
            const args = field.args.map(argumentSignature).join(', ');
            const typeParams = field.typeParams ? `<${field.typeParams}>` : '';
            return `${prefix}${field.isInline ? 'inline ' : ''}function ${field.name}${typeParams}(${args}):${field.ret};`;
        }
        case 'var':
            return `${prefix}var ${field.optional ? '?' : ''}${field.name}${field.access ? `(${field.access})` : ''}:${field.type};`;
        case 'final':
            return `${prefix}final ${field.optional ? '?' : ''}${field.name}:${field.type};`;
        case 'value':
            return `${field.name}${field.args.length > 0 ? `(${field.args.map(argumentSignature).join(', ')})` : ''};`;
    }
}

export function isHidden(field: ApiField): boolean {
    return field.meta.includes('@:dox(hide)');
}

export function deprecationMessage(field: ApiField): string | null {
    if (field.doc?.deprecated) return field.doc.deprecated;
    const meta = field.meta.find((entry) => entry.startsWith('@:deprecated'));
    if (meta === undefined) return null;
    return meta.match(/\("(.*)"\)$/s)?.[1] ?? 'Deprecated.';
}
