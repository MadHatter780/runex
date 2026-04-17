import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { useEffect, useRef } from 'react';

interface QuillEditorProps {
    value?: string;
    onChange?: (value: string) => void;
}

export default function QuillEditor({ value, onChange }: QuillEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const quillRef = useRef<any>(null);

    useEffect(() => {
        if (!editorRef.current || quillRef.current) return;

        quillRef.current = new Quill(editorRef.current, {
            theme: 'snow',
            placeholder: 'Keterangan tambahan...',
            modules: {
                toolbar: [
                    ['bold', 'italic', 'underline'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['link'],
                    ['clean'],
                ],
            },
        });

        quillRef.current.on('text-change', () => {
            onChange?.(quillRef.current!.root.innerHTML);
        });

        if (value) {
            quillRef.current.root.innerHTML = value;
        }
    }, []);

    return <div ref={editorRef} />;
}
