import { useRef } from 'react';
import { Bold, Heading2, Italic, Link as LinkIcon, List } from 'lucide-react';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
}

export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = 'Mətni daxil edin...',
  required = false,
  rows = 6,
}: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function wrapSelection(prefix: string, suffix: string, fallbackText: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const updated = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`;
    onChange(updated);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + prefix.length + selected.length + suffix.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700">
          {label} {required && <span className="text-rose-600">*</span>}
        </label>
        <span className="text-[11px] text-slate-400">{value.length} simvol</span>
      </div>

      <div className="rounded-xl border border-slate-300 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 overflow-hidden bg-white">
        <div className="px-2.5 py-1.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => wrapSelection('## ', '', 'Alt başlıq')}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#0D2B58]"
            title="Başlıq əlavə et"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('**', '**', 'Qalın mətn')}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#0D2B58]"
            title="Qalın (Bold)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('_', '_', 'Kursiv mətn')}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#0D2B58]"
            title="Kursiv"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('\n- ', '', 'Siyahı bəndi')}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#0D2B58]"
            title="Siyahı"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('[', '](https://)', 'Keçid mətni')}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#0D2B58]"
            title="Keçid əlavə et"
          >
            <LinkIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <textarea
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="w-full px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none resize-y"
        />
      </div>
    </div>
  );
}
