import React, { useState, useRef, useEffect } from 'react';

/**
 * Inline editable field. Renders as text normally, switches to input on click.
 * Calls onSave(newValue) on blur or Enter.
 */
export default function InlineEdit({
  value,
  onSave,
  placeholder = 'Click to edit...',
  multiline = false,
  className = '',
  inputClassName = '',
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');
  const ref = useRef(null);

  useEffect(() => { setDraft(value || ''); }, [value]);

  function startEdit() {
    setEditing(true);
    setTimeout(() => ref.current?.focus(), 0);
  }

  function commit() {
    setEditing(false);
    if (draft !== value) onSave(draft);
  }

  function handleKey(e) {
    if (!multiline && e.key === 'Enter') { e.preventDefault(); commit(); }
    if (e.key === 'Escape') { setDraft(value || ''); setEditing(false); }
  }

  const baseInputClass = `inline-edit-field ${inputClassName}`;

  if (editing) {
    return multiline ? (
      <textarea
        ref={ref}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKey}
        className={`${baseInputClass} resize-none min-h-[60px] ${className}`}
        placeholder={placeholder}
        rows={3}
      />
    ) : (
      <input
        ref={ref}
        type="text"
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKey}
        className={`${baseInputClass} ${className}`}
        placeholder={placeholder}
      />
    );
  }

  return (
    <span
      onClick={startEdit}
      className={`cursor-text hover:text-white/90 transition-colors ${className} ${!value ? 'text-white/25 italic' : ''}`}
      title="Click to edit"
    >
      {value || placeholder}
    </span>
  );
}
