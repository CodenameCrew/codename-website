import markdownit from 'markdown-it';

const md = markdownit({ breaks: true });

function dedent(text: string): string {
    const [first, ...rest] = text.split('\n');
    const indents = rest.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length);
    const indent = indents.length > 0 ? Math.min(...indents) : 0;
    return [first, ...rest.map((line) => line.slice(indent))].join('\n');
}

export function renderDoc(text: string): string {
    return md.render(dedent(text));
}

export function renderDocInline(text: string): string {
    return md.renderInline(text);
}
