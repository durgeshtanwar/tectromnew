import React, { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';

interface SectionItem {
  kind: 'block' | 'form';
  slug: string;
}

interface Props {
  mode: 'create' | 'edit';
  initialId?: string;
  initialTitle?: string;
  initialSlug?: string;
  initialSeoTitle?: string;
  initialSeoDescription?: string;
  initialBodyHtml?: string;
  initialSectionsJson?: string;
  initialStatus?: string;
  availableBlocks: Array<{ slug: string; title: string; block_type: string }>;
  availableForms: Array<{ slug: string; title: string }>;
}

const TEMPLATES = [
  { id: 'standard', label: 'Standard Reading Page', desc: 'Clean centered editorial layout (About, Legal, Info).' },
  { id: 'landing', label: 'Landing Page', desc: 'Full-width hero header + ordered blocks & inquiry forms.' },
  { id: 'service', label: 'Service Showcase', desc: 'Asymmetric split header + deliverables & conversion band.' },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function parseSectionsAndTemplate(raw?: string): { template: string; sections: SectionItem[] } {
  try {
    const arr = JSON.parse(raw || '[]');
    if (!Array.isArray(arr)) return { template: 'standard', sections: [] };
    let template = 'standard';
    const sections: SectionItem[] = [];
    for (const s of arr) {
      if (s?.kind === 'meta' && s?.slug) template = String(s.slug);
      else if ((s?.kind === 'block' || s?.kind === 'form') && s?.slug) {
        sections.push({ kind: s.kind, slug: String(s.slug) });
      }
    }
    return { template, sections };
  } catch {
    return { template: 'standard', sections: [] };
  }
}

export default function PageEditor({
  mode,
  initialId = '',
  initialTitle = '',
  initialSlug = '',
  initialSeoTitle = '',
  initialSeoDescription = '',
  initialBodyHtml = '',
  initialSectionsJson = '[]',
  initialStatus = 'published',
  availableBlocks,
  availableForms,
}: Props) {
  const initialParsed = parseSectionsAndTemplate(initialSectionsJson);
  const [id, setId] = useState(initialId);
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [slugTouched, setSlugTouched] = useState(mode === 'edit' || Boolean(initialSlug));
  const [seoTitle, setSeoTitle] = useState(initialSeoTitle);
  const [seoDescription, setSeoDescription] = useState(initialSeoDescription);
  const [status, setStatus] = useState(initialStatus || 'published');
  const [template, setTemplate] = useState(initialParsed.template);
  const [sections, setSections] = useState<SectionItem[]>(initialParsed.sections);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [addKind, setAddKind] = useState<'block' | 'form'>('block');
  const [addSlug, setAddSlug] = useState(availableBlocks[0]?.slug || availableForms[0]?.slug || '');
  const [libOpen, setLibOpen] = useState(false);
  const [libItems, setLibItems] = useState<Array<{ id: string; src: string; filename: string; alt: string }>>([]);
  const [libLoading, setLibLoading] = useState(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState('');
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashPos, setSlashPos] = useState<{ top: number; left: number; flipUp: boolean } | null>(null);
  const slashRangeRef = useRef<{ from: number; to: number } | null>(null);
  const slashOpenRef = useRef(false);
  const slashIndexRef = useRef(0);
  const filteredSlashRef = useRef<Array<{ id: string; label: string; desc: string; icon: string; action: (ed: any) => void }>>([]);
  const executeSlashRef = useRef<(cmd: { id: string; label: string; desc: string; icon: string; action: (ed: any) => void }) => void>(() => {});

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
    const to = selection.from;
    const from = to - (query.length + 1);
    slashRangeRef.current = { from, to };
    try {
      const coords = ed.view.coordsAtPos(to);
      const menuW = 280;
      const menuH = 290;
      const left = Math.max(12, Math.min(coords.left, window.innerWidth - menuW - 12));
      const flipUp = window.innerHeight - coords.bottom < menuH && coords.top > menuH;
      const top = flipUp ? Math.max(12, coords.top - 8) : Math.min(window.innerHeight - 20, coords.bottom + 8);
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
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }) as any,
      Link.configure({ openOnClick: false }) as any,
      Image.configure({ inline: false }) as any,
      Placeholder.configure({ placeholder: 'Write page content… type "/" for blocks, or attach sections below.' }) as any,
    ],
    content: initialBodyHtml || '',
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
    onUpdate: ({ editor: ed }) => updateSlashState(ed),
    onSelectionUpdate: ({ editor: ed }) => updateSlashState(ed),
    onBlur: () => {
      window.setTimeout(() => {
        slashOpenRef.current = false;
        slashRangeRef.current = null;
        setSlashOpen(false);
        setSlashPos(null);
      }, 150);
    },
  });

  const openLibrary = async () => {
    setLibOpen(true);
    setLibLoading(true);
    try {
      const res = await fetch('/api/newsroom/media?limit=60');
      const data = await res.json();
      setLibItems(Array.isArray(data?.items) ? data.items : []);
    } catch {
      setLibItems([]);
    } finally {
      setLibLoading(false);
    }
  };

  const slashCommands = [
    { id: 'h2', label: 'Heading 2', desc: 'Large section heading', icon: 'H2', action: (ed: any) => ed.chain().focus().toggleHeading({ level: 2 }).run() },
    { id: 'h3', label: 'Heading 3', desc: 'Medium sub-heading', icon: 'H3', action: (ed: any) => ed.chain().focus().toggleHeading({ level: 3 }).run() },
    { id: 'h4', label: 'Heading 4', desc: 'Small label heading', icon: 'H4', action: (ed: any) => ed.chain().focus().toggleHeading({ level: 4 }).run() },
    { id: 'bullet', label: 'Bullet List', desc: 'Unordered list items', icon: '•', action: (ed: any) => ed.chain().focus().toggleBulletList().run() },
    { id: 'number', label: 'Numbered List', desc: 'Ordered list items', icon: '1.', action: (ed: any) => ed.chain().focus().toggleOrderedList().run() },
    { id: 'quote', label: 'Blockquote', desc: 'Highlight a quote', icon: '❝', action: (ed: any) => ed.chain().focus().toggleBlockquote().run() },
    { id: 'divider', label: 'Divider', desc: 'Horizontal rule', icon: '—', action: (ed: any) => ed.chain().focus().setHorizontalRule().run() },
    { id: 'media', label: 'Media Library', desc: 'Pick an image from R2', icon: '🗂', action: () => openLibrary() },
  ];

  const filteredSlash = slashCommands.filter(
    (c) =>
      c.label.toLowerCase().includes(slashFilter) ||
      c.id.includes(slashFilter) ||
      c.desc.toLowerCase().includes(slashFilter)
  );

  const executeSlash = (cmd: (typeof slashCommands)[number]) => {
    if (!editor) return;
    if (slashRangeRef.current) {
      const { from, to } = slashRangeRef.current;
      slashRangeRef.current = null;
      editor.chain().focus().deleteRange({ from, to }).run();
    }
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

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next);
  };

  const addSection = () => {
    if (!addSlug) return;
    setSections((prev) => [...prev, { kind: addKind, slug: addSlug }]);
  };

  const handleSave = async (nextStatus?: string) => {
    if (!title.trim()) {
      setNotice({ type: 'err', text: 'Page title is required.' });
      return;
    }
    setSaving(true);
    setNotice(null);
    const finalStatus = nextStatus || status;
    const finalSlug = slug.trim() || slugify(title);
    const sectionsPayload = [{ kind: 'meta', slug: template }, ...sections];
    try {
      const res = await fetch('/api/newsroom/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: id || undefined,
          title: title.trim(),
          slug: finalSlug,
          seo_title: seoTitle.trim(),
          seo_description: seoDescription.trim(),
          body_html: editor ? editor.getHTML() : '',
          sections: sectionsPayload,
          status: finalStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save page');
      setId(data.id);
      setSlug(data.slug);
      setStatus(finalStatus);
      setNotice({ type: 'ok', text: finalStatus === 'published' ? 'Page published!' : 'Draft saved.' });
      if (mode === 'create' && data?.id) {
        window.location.href = `/newsroom/pages/${data.id}`;
      }
    } catch (err: any) {
      setNotice({ type: 'err', text: err?.message || 'Save failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Delete this page permanently?')) return;
    await fetch('/api/newsroom/pages', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    window.location.href = '/newsroom/pages';
  };

  const tb = (active = false): React.CSSProperties => ({
    padding: '5px 9px',
    border: active ? '1px solid #1d4ed8' : '1px solid #cbd5e1',
    borderRadius: 6,
    background: active ? '#eff6ff' : '#fff',
    color: active ? '#1d4ed8' : '#0f172a',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 20, alignItems: 'start' }} className="pg-layout">
      {/* Main Canvas */}
      <div style={{ display: 'grid', gap: 18 }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              const v = e.target.value;
              setTitle(v);
              if (mode === 'create' && !slugTouched) setSlug(slugify(v));
            }}
            placeholder="Add page title…"
            style={{ width: '100%', border: 'none', outline: 'none', fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: 14, background: 'transparent' }}
          />
          {editor && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, marginBottom: 14, background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8 }}>
              <button type="button" style={tb(editor.isActive('paragraph'))} onClick={() => editor.chain().focus().setParagraph().run()}>P</button>
              <button type="button" style={tb(editor.isActive('heading', { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
              <button type="button" style={tb(editor.isActive('heading', { level: 3 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
              <button type="button" style={tb(editor.isActive('heading', { level: 4 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>H4</button>
              <button type="button" style={tb(editor.isActive('bold'))} onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
              <button type="button" style={tb(editor.isActive('italic'))} onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
              <button type="button" style={tb(editor.isActive('bulletList'))} onClick={() => (editor.chain().focus() as any).toggleBulletList().run()}>• List</button>
              <button type="button" style={tb(editor.isActive('orderedList'))} onClick={() => (editor.chain().focus() as any).toggleOrderedList().run()}>1. List</button>
              <button type="button" style={tb(editor.isActive('blockquote'))} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
              <button type="button" style={tb(false)} onClick={openLibrary}>Media Library</button>
            </div>
          )}
          <div className="pg-editor-content">
            <EditorContent editor={editor} />
          </div>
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
                width: 280,
                maxHeight: 300,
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
                    <span style={{ width: 26, height: 26, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, background: active ? '#1d4ed8' : '#0f172a', color: active ? '#fff' : '#fde047', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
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
        </div>

        {/* Ordered Section Builder */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Page Sections (Blocks &amp; Forms)</div>
          <p style={{ margin: '0 0 12px', fontSize: 12, color: '#64748b' }}>
            Attach reusable blocks or inquiry forms and reorder them cleanly.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <select
              value={addKind}
              onChange={(e) => {
                const k = e.target.value as 'block' | 'form';
                setAddKind(k);
                setAddSlug(k === 'block' ? availableBlocks[0]?.slug || '' : availableForms[0]?.slug || '');
              }}
              style={{ padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
            >
              <option value="block">Block</option>
              <option value="form">Form</option>
            </select>
            <select
              value={addSlug}
              onChange={(e) => setAddSlug(e.target.value)}
              style={{ flex: 1, minWidth: 180, padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}
            >
              {(addKind === 'block' ? availableBlocks : availableForms).map((it) => (
                <option key={it.slug} value={it.slug}>
                  {it.title} ({it.slug})
                </option>
              ))}
            </select>
            <button type="button" onClick={addSection} style={{ padding: '7px 14px', border: '1px solid #0f172a', borderRadius: 6, background: '#0f172a', color: '#fde047', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              + Add Section
            </button>
          </div>

          {sections.length === 0 ? (
            <div style={{ padding: 14, border: '1px dashed #cbd5e1', borderRadius: 8, fontSize: 12, color: '#64748b' }}>
              No attached sections yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {sections.map((s, idx) => (
                <div key={`${s.kind}-${s.slug}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: 8, background: '#f8fafc' }}>
                  <div>
                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 4, background: s.kind === 'form' ? '#fef3c7' : '#dbeafe', color: '#0f172a', marginRight: 8 }}>
                      {s.kind}
                    </span>
                    <strong style={{ fontSize: 13 }}>{s.slug}</strong>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" onClick={() => moveSection(idx, -1)} style={tb(false)}>↑</button>
                    <button type="button" onClick={() => moveSection(idx, 1)} style={tb(false)}>↓</button>
                    <button type="button" onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))} style={tb(false)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Publish, Template, URL & SEO */}
      <aside style={{ display: 'grid', gap: 14 }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 13 }}>Publish</strong>
          {notice && (
            <div style={{ padding: '7px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: notice.type === 'ok' ? '#dcfce7' : '#fee2e2', color: notice.type === 'ok' ? '#166534' : '#991b1b' }}>
              {notice.text}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" disabled={saving} onClick={() => handleSave('draft')} style={{ flex: 1, padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7, background: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
              Save Draft
            </button>
            <button type="button" disabled={saving} onClick={() => handleSave('published')} style={{ flex: 1, padding: '8px 10px', border: '1px solid #1d4ed8', borderRadius: 7, background: '#1d4ed8', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
              {saving ? 'Saving…' : 'Publish'}
            </button>
          </div>
          {id && slug && (
            <a href={`/${slug}`} target="_blank" rel="noopener noreferrer" style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#1d4ed8', textDecoration: 'none' }}>
              View Live Page ↗
            </a>
          )}
          {id && (
            <button type="button" onClick={handleDelete} style={{ padding: '6px 10px', border: '1px solid #fecaca', borderRadius: 6, background: '#fef2f2', color: '#991b1b', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              Delete Page
            </button>
          )}
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 13 }}>Page Template</strong>
          <select value={template} onChange={(e) => setTemplate(e.target.value)} style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13 }}>
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
          <div style={{ fontSize: 11, color: '#64748b' }}>
            {TEMPLATES.find((t) => t.id === template)?.desc}
          </div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 13 }}>URL &amp; SEO</strong>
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
            placeholder="page-slug"
            style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 12 }}
          />
          <div style={{ fontSize: 11, color: '#64748b' }}>/{slug || 'page-slug'}</div>
          <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="SEO Title" style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 12 }} />
          <textarea rows={3} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="Meta description" style={{ width: '100%', padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 12 }} />
        </div>
      </aside>

      {libOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setLibOpen(false)}>
          <div style={{ width: '100%', maxWidth: 780, maxHeight: '80vh', background: '#fff', borderRadius: 12, border: '2px solid #0f172a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Select Image from R2 Media Library</strong>
              <button type="button" onClick={() => setLibOpen(false)} style={tb(false)}>✕ Close</button>
            </div>
            <div style={{ padding: 16, overflowY: 'auto' }}>
              {libLoading ? (
                <div style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>Loading…</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                  {libItems.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        editor?.chain().focus().setImage({ src: it.src, alt: it.alt || '' }).run();
                        setLibOpen(false);
                      }}
                      style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 5, background: '#f8fafc', cursor: 'pointer', textAlign: 'left' }}
                    >
                      <img src={it.src} alt={it.alt} style={{ width: '100%', height: 84, objectFit: 'cover', borderRadius: 4, display: 'block', marginBottom: 4 }} />
                      <div style={{ fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.filename}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .pg-editor-content .ProseMirror { min-height: 360px; outline: none; font-size: 15px; line-height: 1.75; }
        .pg-editor-content .ProseMirror h2 { font-size: 1.5rem; font-weight: 800; margin: 1.3em 0 0.45em; border-bottom: 2px solid #0f172a; padding-bottom: 4px; }
        .pg-editor-content .ProseMirror h3 { font-size: 1.2rem; font-weight: 700; margin: 1.1em 0 0.35em; }
        .pg-editor-content .ProseMirror ul { list-style: square; padding-left: 1.4rem; }
        .pg-editor-content .ProseMirror ol { list-style: decimal; padding-left: 1.4rem; }
        .pg-editor-content .ProseMirror blockquote { border-left: 4px solid #1d4ed8; padding: 8px 14px; background: #f8fafc; margin: 1rem 0; }
        .pg-editor-content .ProseMirror img { max-width: 100%; border: 2px solid #0f172a; margin: 0.75rem 0; }
        @media (max-width: 900px) { .pg-layout { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
