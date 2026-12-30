<?php

namespace App\Services;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

class HtmlSanitizerService
{
    private HtmlSanitizer $sanitizer;

    public function __construct()
    {
        $config = (new HtmlSanitizerConfig)
            ->allowElement('p')
            ->allowElement('br')
            ->allowElement('strong')
            ->allowElement('b')
            ->allowElement('em')
            ->allowElement('i')
            ->allowElement('u')
            ->allowElement('s')
            ->allowElement('h1')
            ->allowElement('h2')
            ->allowElement('h3')
            ->allowElement('ul')
            ->allowElement('ol')
            ->allowElement('li')
            ->allowElement('blockquote')
            ->allowElement('a', ['href', 'target', 'rel'])
            ->allowLinkSchemes(['http', 'https'])
            ->forceAttribute('a', 'rel', 'noopener noreferrer')
            ->forceAttribute('a', 'target', '_blank')
            ->dropElement('script')
            ->dropElement('style')
            ->dropElement('iframe')
            ->dropElement('object')
            ->dropElement('embed');

        $this->sanitizer = new HtmlSanitizer($config);
    }

    /**
     * Sanitize rich text HTML content from Tiptap before persisting to database.
     */
    public function sanitize(?string $html): ?string
    {
        if ($html === null || trim($html) === '') {
            return null;
        }

        $cleaned = trim($this->sanitizer->sanitize($html));

        return $cleaned === '' ? null : $cleaned;
    }

    /**
     * Convert sanitized HTML into plain text suitable for WhatsApp messages.
     */
    public function toPlainText(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        $withBreaks = preg_replace('/<\/(p|li|h1|h2|h3|blockquote)>/i', "\n", $html) ?? $html;
        $withBullets = preg_replace('/<li[^>]*>/i', '- ', $withBreaks) ?? $withBreaks;
        $plain = html_entity_decode(strip_tags($withBullets), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim((string) preg_replace("/\n{3,}/", "\n\n", $plain));
    }
}
