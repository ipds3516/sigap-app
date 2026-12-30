import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Heading2,
    Italic,
    Link as LinkIcon,
    List,
    ListOrdered,
    Quote,
    Underline as UnderlineIcon,
} from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface RichTextEditorProps {
    value: string;
    onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [2, 3],
                },
            }),
            Underline,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    rel: 'noopener noreferrer',
                    target: '_blank',
                },
            }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: 'min-h-[140px] w-full rounded-b-md bg-transparent px-3 py-2 text-sm focus:outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:text-sm [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5',
            },
        },
        onUpdate: ({ editor: instance }) => {
            onChange(instance.getHTML());
        },
    });

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || '');
        }
    }, [editor, value]);

    if (!editor) {
        return null;
    }

    const handleSetLink = () => {
        const previousUrl = editor.getAttributes('link').href as
            | string
            | undefined;
        const url = window.prompt(
            'Masukkan URL (https://...)',
            previousUrl ?? 'https://',
        );

        if (url === null) {
            return;
        }

        if (url.trim() === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }

        if (!/^https?:\/\//i.test(url.trim())) {
            window.alert('URL harus diawali dengan http:// atau https://');
            return;
        }

        editor
            .chain()
            .focus()
            .extendMarkRange('link')
            .setLink({ href: url.trim() })
            .run();
    };

    return (
        <div className="min-w-0 rounded-md border border-input bg-background">
            <div className="flex flex-wrap items-center gap-1 border-b border-input p-1.5">
                <Button
                    type="button"
                    size="icon-xs"
                    variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    title="Tebal"
                >
                    <Bold className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    title="Miring"
                >
                    <Italic className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={
                        editor.isActive('underline') ? 'secondary' : 'ghost'
                    }
                    onClick={() =>
                        editor.chain().focus().toggleUnderline().run()
                    }
                    title="Garis Bawah"
                >
                    <UnderlineIcon className="size-3.5" />
                </Button>
                <Separator orientation="vertical" className="mx-1 h-4" />
                <Button
                    type="button"
                    size="icon-xs"
                    variant={
                        editor.isActive('heading', { level: 2 })
                            ? 'secondary'
                            : 'ghost'
                    }
                    onClick={() =>
                        editor.chain().focus().toggleHeading({ level: 2 }).run()
                    }
                    title="Subjudul"
                >
                    <Heading2 className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={
                        editor.isActive('bulletList') ? 'secondary' : 'ghost'
                    }
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                    title="Daftar Poin"
                >
                    <List className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={
                        editor.isActive('orderedList') ? 'secondary' : 'ghost'
                    }
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                    title="Daftar Bernomor"
                >
                    <ListOrdered className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={
                        editor.isActive('blockquote') ? 'secondary' : 'ghost'
                    }
                    onClick={() =>
                        editor.chain().focus().toggleBlockquote().run()
                    }
                    title="Kutipan"
                >
                    <Quote className="size-3.5" />
                </Button>
                <Button
                    type="button"
                    size="icon-xs"
                    variant={editor.isActive('link') ? 'secondary' : 'ghost'}
                    onClick={handleSetLink}
                    title="Tautan"
                >
                    <LinkIcon className="size-3.5" />
                </Button>
            </div>
            <EditorContent
                editor={editor}
                className="min-w-0 overflow-x-auto break-words"
            />
        </div>
    );
}
