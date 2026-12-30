import DOMPurify from 'dompurify';
import { useMemo } from 'react';

interface SafeHtmlContentProps {
    html: string | null | undefined;
    className?: string;
}

const ALLOWED_TAGS = [
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'h1',
    'h2',
    'h3',
    'ul',
    'ol',
    'li',
    'blockquote',
    'a',
];

const ALLOWED_ATTR = ['href', 'target', 'rel'];

export function SafeHtmlContent({
    html,
    className = '',
}: SafeHtmlContentProps) {
    const sanitizedHtml = useMemo(() => {
        if (!html || html.trim() === '') {
            return '';
        }

        return DOMPurify.sanitize(html, {
            ALLOWED_TAGS,
            ALLOWED_ATTR,
            ALLOW_DATA_ATTR: false,
            FORBID_TAGS: [
                'script',
                'style',
                'iframe',
                'object',
                'embed',
                'form',
            ],
            FORBID_ATTR: [
                'onerror',
                'onload',
                'onclick',
                'onmouseover',
                'style',
            ],
        });
    }, [html]);

    if (!sanitizedHtml) {
        return null;
    }

    return (
        <div
            className={`text-sm leading-relaxed [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:italic [&_h1]:text-base [&_h1]:font-semibold [&_h2]:text-sm [&_h2]:font-semibold [&_h3]:text-sm [&_h3]:font-medium [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 ${className}`}
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
    );
}
