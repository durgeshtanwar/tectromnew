import React, { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';

interface Props {
  mode: 'create' | 'edit';
  initialId?: string;
  initialTitle?: string;
  initialSlug?: string;
  initialDek?: string;
  initialContent?: string;
  initialStatus?: string;
  initialFeaturedImage?: string;
  viewUrl?: string;
}

interface SlashCommand {
  id: string;
  label: string;
  desc: string;
  icon: string;
  action: (editor: any) => void;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function portableTextToHtml(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (!s.startsWith('[')) return s;
  try {
    const blocks = JSON.parse(s);
    if (!Array.isArray(blocks)) return s;
    const out: string[] = [];
    for (const b of blocks) {
      if (b?._type === 'image' && (b.asset?.url || b.asset?.src || b.url)) {
        const u = b.asset?.url || b.asset?.src || b.url;
        out.push(`<img src="${u}" alt="${b.alt || ''}" />`);
        continue;
      }
      const text = (Array.isArray(b?.children) ? b.children : [])
        .map((c: any) => String(c?.text || ''))
        .join('');
      if (!text.trim()) continue;
      if (b.style === 'h2') out.push(`<h2>${text}</h2>`);
      else if (b.style === 'h3') out.push(`<h3>${text}</h3>`);
      else if (b.style === 'h4') out.push(`<h4>${text}</h4>`);
      else if (b.style === 'blockquote') out.push(`<blockquote><p>${text}</p></blockquote>`);
      else if (b.listItem === 'bullet') out.push(`<ul><li>${text}</li></ul>`);
      else if (b.listItem === 'number') out.push(`<ol><li>${text}</li></ol>`);
      else out.push(`<p>${text}</p>`);
    }
    return out.join('\n');
  } catch {
    return s;
  }
}

export default function TiptapEditor({
  mode,
  initialId = '',
  initialTitle = '',
  initialSlug = '',
  initialDek = '',
  initialContent = '',
  initialStatus = 'published',
  initialFeaturedImage = '',
  viewUrl = '',
}: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [slugTouched, setSlugTouched] = useState(mode === 'edit' || Boolean(initialSlug));
  const [dek, setDek] = useState(initialDek);
  const [status, setStatus] = useState(initialStatus || 'published');
  const [featuredImage, setFeaturedImage] = useState(initialFeaturedImage);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState('');
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashPos, setSlashPos] = useState<{ top: number; left: number; flipUp: boolean } | null>(null);
  const slashRangeRef = useRef<{ from: number; to: number } | null>(null);
  const slashOpenRef = useRef(false);
  const slashIndexRef = useRef(0);
  const filteredSlashRef = useRef<SlashCommand[]>([]);
  const executeSlashRef = useRef<(cmd: SlashCommand) => void>(() => {});
  const [wordCount, setWordCount] = useState(0);
  const [libraryOpen, setLibraryOpen] = useState<null | 'inline' | 'featured'>(null);
  const [libraryItems, setLibraryItems] = useState<Array<{ id: string; src: string; filename: string; alt: string }>>([]);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [libraryLoading, setLibraryLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchMediaLibrary = async (q = '') => {
    setLibraryLoading(true);
    try {
      const res = await fetch(`/api/newsroom/media?limit=60&q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setLibraryItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      setLibraryItems([]);
    } finally {
      setLibraryLoading(false);
    }
  };

  const openLibrary = (target: 'inline' | 'featured') => {
    setLibraryOpen(target);
    fetchMediaLibrary(libraryQuery);
  };

  const selectLibraryItem = (item: { src: string; alt: string }) => {
    if (libraryOpen === 'featured') {
      setFeaturedImage(item.src);
    } else if (libraryOpen === 'inline' && editor) {
      editor.chain().focus().setImage({ src: item.src, alt: item.alt || '' }).run();
    }
    setLibraryOpen(null);
  };

  const updateSlashState = (ed: any) => {
    const { selection } = ed.state;
    const { $from, empty } = selection;
    if (!empty || $from.parent.type.name === 'codeBlock') {
      slashRangeRef.current = null;
      slashOpenRef.current = false;
      setSlashOpen(false);
      setSlashFilter('');
      setSlashPos(null);
      return;
    }

    const textBefore = $from.parent.textBetween(0, $from.parentOffset, '\n', '\0');
    const match = textBefore.match(/(?:^|\s)\/([a-z0-9-]*)$/i);
    if (!match) {
      slashRangeRef.current = null;
      slashOpenRef.current = false;
      setSlashOpen(false);
      setSlashFilter('');
      setSlashPos(null);
      return;
    }

    const query = (match[1] || '').toLowerCase();
    const triggerLen = query.length + 1; // "/" + query
    const to = selection.from;
    const from = to - triggerLen;
    slashRangeRef.current = { from, to };

    try {
      const coords = ed.view.coordsAtPos(to);
      const menuW = 290;
      const menuH = 300;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const left = Math.max(12, Math.min(coords.left, vw - menuW - 12));
      const spaceBelow = vh - coords.bottom;
      const flipUp = spaceBelow < menuH && coords.top > menuH;
      const top = flipUp ? Math.max(12, coords.top - 8) : Math.min(vh - 20, coords.bottom + 8);
      setSlashPos({ top, left, flipUp });
    } catch {
      setSlashPos({ top: 160, left: 24, flipUp: false });
    }

    const wasOpen = slashOpenRef.current;
    slashOpenRef.current = true;
    setSlashOpen(true);
    setSlashFilter(query);
    if (!wasOpen) {
      slashIndexRef.current = 0;
      setSlashIndex(0);
    }
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }) as any,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }) as any,
      Image.configure({
        inline: false,
        allowBase64: false,
      }) as any,
      Placeholder.configure({
        placeholder: 'Write your article… type "/" for blocks (heading, list, table, image, quote).',
      }) as any,
      Table.configure({ resizable: false }) as any,
      TableRow as any,
      TableHeader as any,
      TableCell as any,
    ],
    content: portableTextToHtml(initialContent),
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (!slashOpenRef.current) return false;
        const items = filteredSlashRef.current;
        if (event.key === 'Escape') {
          event.preventDefault();
          slashOpenRef.current = false;
          slashRangeRef.current = null;
          setSlashOpen(false);
          setSlashPos(null);
          return true;
        }
        if (items.length === 0) return false;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const next = (slashIndexRef.current + 1) % items.length;
          slashIndexRef.current = next;
          setSlashIndex(next);
          return true;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          const next = (slashIndexRef.current - 1 + items.length) % items.length;
          slashIndexRef.current = next;
          setSlashIndex(next);
          return true;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault();
          const chosen = items[slashIndexRef.current] || items[0];
          if (chosen) executeSlashRef.current(chosen);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const txt = ed.getText().trim();
      setWordCount(txt ? txt.split(/\s+/).length : 0);
      updateSlashState(ed);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      updateSlashState(ed);
    },
    onBlur: () => {
      window.setTimeout(() => {
        slashOpenRef.current = false;
        slashRangeRef.current = null;
        setSlashOpen(false);
        setSlashPos(null);
      }, 150);
    },
  });

  useEffect(() => {
    if (editor) {
      const txt = editor.getText().trim();
      setWordCount(txt ? txt.split(/\s+/).length : 0);
    }
  }, [editor]);

  const removeSlashTrigger = () => {
    if (!editor) return;
    if (slashRangeRef.current) {
      const { from, to } = slashRangeRef.current;
      slashRangeRef.current = null;
      editor.chain().focus().deleteRange({ from, to }).run();
      return;
    }
    const { from } = editor.state.selection;
    const before = editor.state.doc.textBetween(Math.max(0, from - 20), from, '\n');
    const slashMatch = before.match(/\/([a-z0-9-]*)$/i);
    if (slashMatch) {
      editor
        .chain()
        .focus()
        .deleteRange({ from: from - slashMatch[0].length, to: from })
        .run();
    }
  };

  const insertImageByUrl = () => {
    if (!editor) return;
    const url = window.prompt('Enter image URL (or use Upload Image button):');
    if (!url) return;
    editor.chain().focus().setImage({ src: url.trim() }).run();
  };

  const handleImageUpload = async (file: File, target: 'inline' | 'featured') => {
    const fd = new FormData();
    fd.append('file', file);
    setNotice({ type: 'ok', text: 'Uploading image to R2…' });
    try {
      const res = await fetch('/api/newsroom/media', { method: 'POST', body: fd });
      const data = await res.json();
      const uploadedUrl = data?.url || data?.item?.src || '';
      if (!res.ok || !uploadedUrl) throw new Error(data?.error || 'Upload failed');
      if (target === 'featured') {
        setFeaturedImage(uploadedUrl);
      } else if (editor) {
        editor.chain().focus().setImage({ src: uploadedUrl, alt: file.name }).run();
      }
      setNotice({ type: 'ok', text: 'Image uploaded & saved to Media Library.' });
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Image upload failed' });
    }
  };

  const addLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes('link').href || '';
    const url = window.prompt('Link URL:', prev);
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().setLink({ href: url.trim() }).run();
  };

  const slashCommands: SlashCommand[] = [
    {
      id: 'h2',
      label: 'Heading 2',
      desc: 'Large section heading',
      icon: 'H2',
      action: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      id: 'h3',
      label: 'Heading 3',
      desc: 'Medium sub-heading',
      icon: 'H3',
      action: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      id: 'bullet',
      label: 'Bullet List',
      desc: 'Unordered list items',
      icon: '•',
      action: (ed) => ed.chain().focus().toggleBulletList().run(),
    },
    {
      id: 'number',
      label: 'Numbered List',
      desc: 'Ordered list items',
      icon: '1.',
      action: (ed) => ed.chain().focus().toggleOrderedList().run(),
    },
    {
      id: 'quote',
      label: 'Blockquote',
      desc: 'Highlight a quote or callout',
      icon: '❝',
      action: (ed) => ed.chain().focus().toggleBlockquote().run(),
    },
    {
      id: 'table',
      label: 'Table (3×3)',
      desc: 'Insert comparison table',
      icon: '▦',
      action: (ed) => ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
    {
      id: 'code',
      label: 'Code Block',
      desc: 'Preformatted code snippet',
      icon: '</>',
      action: (ed) => ed.chain().focus().toggleCodeBlock().run(),
    },
    {
      id: 'divider',
      label: 'Divider',
      desc: 'Horizontal rule separator',
      icon: '—',
      action: (ed) => ed.chain().focus().setHorizontalRule().run(),
    },
    {
      id: 'media',
      label: 'Media Library',
      desc: 'Pick an image from R2',
      icon: '🗂',
      action: () => openLibrary('inline'),
    },
    {
      id: 'image',
      label: 'Image (URL)',
      desc: 'Insert image from URL',
      icon: '🖼',
      action: () => insertImageByUrl(),
    },
  ];

  const filteredSlash = slashCommands.filter(
    (c) =>
      c.label.toLowerCase().includes(slashFilter) ||
      c.id.includes(slashFilter) ||
      c.desc.toLowerCase().includes(slashFilter)
  );

  const executeSlash = (cmd: SlashCommand) => {
    if (!editor) return;
    removeSlashTrigger();
    slashOpenRef.current = false;
    setSlashOpen(false);
    setSlashFilter('');
    setSlashPos(null);
    cmd.action(editor);
  };

  filteredSlashRef.current = filteredSlash;
  executeSlashRef.current = executeSlash;
  if (slashIndex >= filteredSlash.length && filteredSlash.length > 0) {
    slashIndexRef.current = 0;
  }

  const handleSave = async (nextStatus?: string) => {
    if (!title.trim()) {
      setNotice({ type: 'err', text: 'Title is required.' });
      return;
    }
    const finalStatus = nextStatus || status;
    setSaving(true);
    setNotice(null);
    try {
      const payload = {
        ...(mode === 'edit' ? { id: initialId } : {}),
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        dek: dek.trim(),
        content: editor ? editor.getHTML() : '',
        content_format: 'html',
        status: finalStatus,
        featured_image: featuredImage.trim(),
      };
      const res = await fetch('/api/newsroom/articles', {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Save failed');
      setStatus(finalStatus);
      setNotice({
        type: 'ok',
        text: finalStatus === 'published' ? 'Published successfully!' : 'Draft saved.',
      });
      if (mode === 'create' && data?.id) {
        window.location.href = `/newsroom/articles/${data.id}`;
      }
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Could not save article.' });
    } finally {
      setSaving(false);
    }
  };

  const btnStyle = (active = false): React.CSSProperties => ({
    padding: '5px 9px',
    border: active ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
    borderRadius: 6,
    background: active ? '#eff6ff' : '#fff',
    color: active ? '#1d4ed8' : '#0f172a',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 20, alignItems: 'start' }} className="tt-layout">
      {/* Main Gutenberg-style Canvas */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24, position: 'relative' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            const v = e.target.value;
            setTitle(v);
            if (mode === 'create' && !slugTouched) setSlug(slugify(v));
          }}
          placeholder="Add article title…"
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            fontSize: '2rem',
            fontWeight: 800,
            lineHeight: 1.15,
            color: '#0f172a',
            marginBottom: 14,
            background: 'transparent',
          }}
        />

        {/* Sticky Block Toolbar */}
        {editor && (
          <div
            style={{
              position: 'sticky',
              top: 10,
              zIndex: 20,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              padding: '8px 10px',
              marginBottom: 16,
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
            }}
          >
            <button type="button" style={btnStyle(editor.isActive('paragraph'))} onClick={() => editor.chain().focus().setParagraph().run()}>P</button>
            <button type="button" style={btnStyle(editor.isActive('heading', { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
            <button type="button" style={btnStyle(editor.isActive('heading', { level: 3 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
            <button type="button" style={btnStyle(editor.isActive('heading', { level: 4 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>H4</button>
            <span style={{ width: 1, background: '#cbd5e1', margin: '0 2px' }} />
            <button type="button" style={btnStyle(editor.isActive('bold'))} onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
            <button type="button" style={btnStyle(editor.isActive('italic'))} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
            <button type="button" style={btnStyle(editor.isActive('strike'))} onClick={() => editor.chain().focus().toggleStrike().run()}><s>S</s></button>
            <button type="button" style={btnStyle(editor.isActive('link'))} onClick={addLink}>Link</button>
            <span style={{ width: 1, background: '#cbd5e1', margin: '0 2px' }} />
            <button type="button" style={btnStyle(editor.isActive('bulletList'))} onClick={() => (editor.chain().focus() as any).toggleBulletList().run()}>• List</button>
            <button type="button" style={btnStyle(editor.isActive('orderedList'))} onClick={() => (editor.chain().focus() as any).toggleOrderedList().run()}>1. List</button>
            <button type="button" style={btnStyle(editor.isActive('blockquote'))} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
            <button type="button" style={btnStyle(editor.isActive('codeBlock'))} onClick={() => (editor.chain().focus() as any).toggleCodeBlock().run()}>Code</button>
            <button type="button" style={btnStyle(false)} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>Table</button>
            <button type="button" style={btnStyle(false)} onClick={() => editor.chain().focus().setHorizontalRule().run()}>—</button>
            <button type="button" style={btnStyle(false)} onClick={() => openLibrary('inline')}>Media Library</button>
            <button type="button" style={btnStyle(false)} onClick={() => fileInputRef.current?.click()}>Upload Img</button>
            <button type="button" style={btnStyle(false)} onClick={insertImageByUrl}>Img URL</button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImageUpload(f, 'inline');
                e.target.value = '';
              }}
            />
            <span style={{ width: 1, background: '#cbd5e1', margin: '0 2px' }} />
            <button type="button" style={btnStyle(false)} onClick={() => editor.chain().focus().undo().run()}>↺</button>
            <button type="button" style={btnStyle(false)} onClick={() => editor.chain().focus().redo().run()}>↻</button>
          </div>
        )}

        {/* Cursor-anchored Floating Slash Command Menu */}
        {slashOpen && filteredSlash.length > 0 && editor && slashPos && (
          <div
            role="listbox"
            aria-label="Insert block"
            style={{
              position: 'fixed',
              top: slashPos.top,
              left: slashPos.left,
              transform: slashPos.flipUp ? 'translateY(-100%)' : 'none',
              zIndex: 999,
              width: 290,
              maxHeight: 320,
              overflowY: 'auto',
              border: '2px solid #0f172a',
              borderRadius: 10,
              background: '#fff',
              boxShadow: '0 14px 32px rgba(15,23,42,0.18)',
              padding: 6,
              display: 'grid',
              gap: 3,
            }}
          >
            <div style={{ padding: '4px 8px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b' }}>
              Insert block • ↑↓ Enter • Esc
            </div>
            {filteredSlash.map((cmd, idx) => {
              const active = idx === (slashIndex < filteredSlash.length ? slashIndex : 0);
              return (
                <button
                  key={cmd.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => {
                    slashIndexRef.current = idx;
                    setSlashIndex(idx);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    executeSlash(cmd);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 9px',
                    border: active ? '1px solid #1d4ed8' : '1px solid transparent',
                    borderRadius: 7,
                    background: active ? '#eff6ff' : 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, background: active ? '#1d4ed8' : '#0f172a', color: active ? '#fff' : '#fde047', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                    {cmd.icon}
                  </span>
                  <span>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{cmd.label}</div>
                    <div style={{ fontSize: 10, color: '#64748b' }}>{cmd.desc}</div>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Rich Block Content Area */}
        <div className="tt-editor-content">
          <EditorContent editor={editor} />
        </div>

        <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
          <span>Type <code>/</code> to insert blocks</span>
          <span>{wordCount} words</span>
        </div>
      </div>

      {/* Right Settings Sidebar */}
      <aside style={{ display: 'grid', gap: 14 }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Publish</div>
          {notice && (
            <div style={{ padding: '8px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: notice.type === 'ok' ? '#dcfce7' : '#fee2e2', color: notice.type === 'ok' ? '#166534' : '#991b1b' }}>
              {notice.text}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              style={{ flex: 1, padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', color: '#0f172a', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              style={{ flex: 1, padding: '9px 12px', border: '1px solid #1d4ed8', borderRadius: 8, background: '#1d4ed8', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              {saving ? 'Saving…' : 'Publish'}
            </button>
          </div>
          {mode === 'edit' && viewUrl && (
            <a href={viewUrl} target="_blank" rel="noopener noreferrer" style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#1d4ed8', textDecoration: 'none' }}>
              View Live Post ↗
            </a>
          )}
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>URL Slug</label>
            <button
              type="button"
              onClick={() => {
                setSlug(slugify(title));
                setSlugTouched(false);
              }}
              style={{ padding: '2px 8px', border: '1px solid #cbd5e1', borderRadius: 5, background: '#f8fafc', fontSize: 11, fontWeight: 600, color: '#1d4ed8', cursor: 'pointer' }}
            >
              Auto from title
            </button>
          </div>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugTouched(true);
            }}
            placeholder="my-article-slug"
            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
          />
          <div style={{ fontSize: 11, color: '#64748b' }}>/insights/{slug || 'your-slug'}</div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Excerpt (SEO Summary)</label>
          <textarea
            rows={3}
            value={dek}
            onChange={(e) => setDek(e.target.value)}
            placeholder="1–2 sentence summary for Insights index and search engines…"
            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13, resize: 'vertical' }}
          />
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Featured Image</label>
          {featuredImage && (
            <img src={featuredImage} alt="" style={{ width: '100%', borderRadius: 6, border: '1px solid #e2e8f0' }} />
          )}
          <input
            type="text"
            value={featuredImage}
            onChange={(e) => setFeaturedImage(e.target.value)}
            placeholder="/_emdash/api/media/file/..."
            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 12 }}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={() => openLibrary('featured')}
              style={{ flex: 1, padding: '7px 10px', border: '1px solid #0f172a', borderRadius: 6, background: '#0f172a', color: '#fde047', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              Media Library
            </button>
            <label style={{ flex: 1, display: 'inline-block', textAlign: 'center', padding: '7px 10px', border: '1px dashed #94a3b8', borderRadius: 6, fontSize: 12, fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}>
              Upload New
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f, 'featured');
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </aside>

      {libraryOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setLibraryOpen(null)}
        >
          <div
            style={{ width: '100%', maxWidth: 820, maxHeight: '85vh', background: '#fff', borderRadius: 12, border: '2px solid #0f172a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <strong style={{ fontSize: 15, color: '#0f172a' }}>
                Media Library — {libraryOpen === 'featured' ? 'Select Featured Image' : 'Insert Image'}
              </strong>
              <button type="button" onClick={() => setLibraryOpen(null)} style={{ border: '1px solid #cbd5e1', borderRadius: 6, background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 13 }}>
                ✕ Close
              </button>
            </div>
            <div style={{ padding: '10px 18px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); fetchMediaLibrary(libraryQuery); } }}
                placeholder="Search filenames or alt text…"
                style={{ flex: 1, padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
              />
              <button type="button" onClick={() => fetchMediaLibrary(libraryQuery)} style={{ padding: '7px 14px', border: '1px solid #1d4ed8', borderRadius: 6, background: '#1d4ed8', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                Search
              </button>
            </div>
            <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
              {libraryLoading ? (
                <div style={{ textAlign: 'center', padding: 32, color: '#64748b', fontSize: 13 }}>Loading images…</div>
              ) : libraryItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 32, color: '#64748b', fontSize: 13 }}>No images found in Media Library.</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
                  {libraryItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectLibraryItem(item)}
                      style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 6, background: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <img src={item.src} alt={item.alt} style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 5, display: 'block', marginBottom: 6 }} />
                      <div style={{ fontSize: 11, color: '#0f172a', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.filename || item.alt || 'image'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .tt-editor-content .ProseMirror {
          min-height: 420px;
          outline: none;
          font-size: 16px;
          line-height: 1.75;
          color: #0f172a;
        }
        .tt-editor-content .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #94a3b8;
          pointer-events: none;
          height: 0;
        }
        .tt-editor-content .ProseMirror h2 { font-size: 1.6rem; font-weight: 800; margin: 1.6em 0 0.6em; border-bottom: 2px solid #0f172a; padding-bottom: 4px; }
        .tt-editor-content .ProseMirror h3 { font-size: 1.25rem; font-weight: 700; margin: 1.4em 0 0.5em; }
        .tt-editor-content .ProseMirror h4 { font-size: 1rem; font-weight: 700; text-transform: uppercase; color: #1d4ed8; margin: 1.2em 0 0.4em; }
        .tt-editor-content .ProseMirror ul { list-style: square; padding-left: 1.5rem; margin: 0.75rem 0; }
        .tt-editor-content .ProseMirror ol { list-style: decimal; padding-left: 1.5rem; margin: 0.75rem 0; }
        .tt-editor-content .ProseMirror blockquote { border-left: 4px solid #1d4ed8; padding: 8px 14px; background: #f8fafc; margin: 1rem 0; }
        .tt-editor-content .ProseMirror pre { background: #0f172a; color: #e2e8f0; padding: 12px 14px; border-radius: 6px; overflow-x: auto; font-size: 13px; }
        .tt-editor-content .ProseMirror img { max-width: 100%; border: 2px solid #0f172a; margin: 1rem 0; border-radius: 4px; }
        .tt-editor-content .ProseMirror table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
        .tt-editor-content .ProseMirror th { background: #0f172a; color: #fde047; padding: 8px 10px; text-align: left; border: 1px solid #0f172a; }
        .tt-editor-content .ProseMirror td { padding: 8px 10px; border: 1px solid #cbd5e1; }
        .tt-editor-content .ProseMirror a { color: #1d4ed8; text-decoration: underline; }
        @media (max-width: 900px) {
          .tt-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
