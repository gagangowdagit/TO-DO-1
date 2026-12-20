import { useEffect, useRef, useState } from "react";

function LinkForm({ sections, sectionId, initialLink, onSave, onCancel }) {
  const isEditing = Boolean(initialLink);
  const [selectedSectionId, setSelectedSectionId] = useState(
    initialLink?.sectionId ?? sectionId,
  );
  const [title, setTitle] = useState(initialLink?.title ?? "");
  const [url, setUrl] = useState(initialLink?.url ?? "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const saved = await onSave({
        ...(initialLink ? { id: initialLink.id } : {}),
        sectionId: selectedSectionId,
        title: title.trim(),
        url: url.trim(),
      });
      if (saved && !isEditing) {
        setTitle("");
        setUrl("");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="link-form" onSubmit={handleSubmit}>
      {isEditing && (
        <label className="field">
          <span>Section</span>
          <select
            className="input-field"
            value={selectedSectionId}
            onChange={(event) => setSelectedSectionId(event.target.value)}
          >
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>Link title</span>
        <input
          className="input-field"
          placeholder="e.g. Project dashboard"
          maxLength="120"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Web address</span>
        <input
          className="input-field"
          type="url"
          placeholder="https://example.com"
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
      </label>
      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Save link" : "Add link"}
        </button>
        {isEditing && (
          <button
            className="secondary-button"
            type="button"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function LinkCard({ link, sections, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [copyState, setCopyState] = useState("");
  const copyTimer = useRef(null);
  const sectionName = sections.find(
    (section) => section.id === link.sectionId,
  )?.name;

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const handleCopy = async () => {
    setCopyState("");
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }
      await navigator.clipboard.writeText(link.url);
      setCopyState("Copied!");
      copyTimer.current = window.setTimeout(() => setCopyState(""), 1800);
    } catch (error) {
      console.error("Could not copy important link", error);
      setCopyState("Copy failed. Check clipboard permissions.");
    }
  };

  const handleSave = async (updatedLink) => {
    const saved = await onUpdate(link.id, updatedLink);
    if (saved) setIsEditing(false);
    return saved;
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${link.title}"?`)) return;
    await onDelete(link.id);
  };

  if (isEditing) {
    return (
      <article className="important-link-card link-edit-card">
        <LinkForm
          sections={sections}
          sectionId={link.sectionId}
          initialLink={link}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className="important-link-card">
      <div className="important-link-card-heading">
        <div className="link-title-group">
          <span className="link-mark" aria-hidden="true">↗</span>
          <div>
            <h3>{link.title}</h3>
            <p>{sectionName}</p>
          </div>
        </div>
        <div className="link-management-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={`Edit ${link.title}`}
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
          <button
            className="icon-button delete-button"
            type="button"
            aria-label={`Delete ${link.title}`}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>
      <div className="link-primary-actions">
        <button className="link-action copy-link-button" type="button" onClick={handleCopy}>
          <span aria-hidden="true">▢</span>
          Copy
        </button>
        <a
          className="link-action open-link-button"
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">↗</span>
          Open
        </a>
      </div>
      {copyState && (
        <p
          className={`copy-feedback ${copyState.startsWith("Copy failed") ? "copy-error" : ""}`}
          role="status"
        >
          {copyState}
        </p>
      )}
    </article>
  );
}

function ImportantLinks({
  sections,
  links,
  todos,
  selectedSectionId,
  onSelectSection,
  onAddSection,
  onRenameSection,
  onDeleteSection,
  onAddLink,
  onUpdateLink,
  onDeleteLink,
  error,
  loading,
}) {
  const [sectionName, setSectionName] = useState("");
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingSectionId, setRenamingSectionId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [isRenamingSection, setIsRenamingSection] = useState(false);
  const contextMenuRef = useRef(null);
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );
  const sectionLinks = links.filter(
    (link) => link.sectionId === selectedSectionId,
  );

  useEffect(() => {
    if (!contextMenu) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!contextMenuRef.current?.contains(event.target)) {
        setContextMenu(null);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setContextMenu(null);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [contextMenu]);

  const openSectionMenu = (event, section) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    setContextMenu({
      section,
      x: Math.min(event.clientX || rect.left, window.innerWidth - 200),
      y: Math.min(event.clientY || rect.bottom, window.innerHeight - 190),
    });
  };

  const handleRenameSubmit = async (event) => {
    event.preventDefault();
    const name = renameValue.trim();
    if (!name) return;

    setIsRenamingSection(true);
    try {
      const renamed = await onRenameSection(renamingSectionId, name);
      if (renamed) setRenamingSectionId(null);
    } finally {
      setIsRenamingSection(false);
    }
  };

  const startRenamingSection = () => {
    setRenameValue(contextMenu.section.name);
    setRenamingSectionId(contextMenu.section.id);
    setContextMenu(null);
  };

  const hasSectionContents = (sectionId) => (
    todos.some((todo) => todo.sectionId === sectionId)
    || links.some((link) => link.sectionId === sectionId)
  );

  const handleDeleteSection = async () => {
    const { section } = contextMenu;
    if (hasSectionContents(section.id)) return;
    if (!window.confirm(`Delete the empty section "${section.name}"?`)) return;

    setContextMenu(null);
    await onDeleteSection(section.id);
  };

  const handleAddSection = async (event) => {
    event.preventDefault();
    const name = sectionName.trim();
    if (!name) return;

    setIsAddingSection(true);
    try {
      const added = await onAddSection(name);
      if (added) setSectionName("");
    } finally {
      setIsAddingSection(false);
    }
  };

  return (
    <div className="workspace-layout links-workspace">
      <aside className="section-sidebar">
        <div className="sidebar-heading">Links</div>
        <nav className="section-nav" aria-label="Link sections">
          {sections.map((section) => {
            const count = links.filter((link) => link.sectionId === section.id).length;
            return (
              <button
                className={`section-link ${section.id === selectedSectionId ? "active" : ""}`}
                key={section.id}
                type="button"
                onClick={() => {
                  setContextMenu(null);
                  onSelectSection(section.id);
                }}
                onContextMenu={(event) => openSectionMenu(event, section)}
              >
                <span>{section.name}</span>
                <span className="section-count">{count}</span>
              </button>
            );
          })}
        </nav>
        <form className="section-add-form" onSubmit={handleAddSection}>
          <label className="sr-only" htmlFor="new-link-section">
            New shared section name
          </label>
          <input
            id="new-link-section"
            className="section-input"
            placeholder="New section"
            maxLength="80"
            value={sectionName}
            onChange={(event) => setSectionName(event.target.value)}
          />
          <button
            className="add-section-button"
            type="submit"
            aria-label="Add shared section"
            disabled={isAddingSection}
          >
            +
          </button>
        </form>
        <p className="shared-section-note">
          These sections are shared with your ToDo workspace.
        </p>
      </aside>

      {contextMenu && (
        <div
          ref={contextMenuRef}
          className="section-context-menu"
          role="menu"
          aria-label={`${contextMenu.section.name} section actions`}
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setContextMenu(null);
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={startRenamingSection}
          >
            Rename
          </button>
          <button
            type="button"
            role="menuitem"
            className="context-delete"
            disabled={hasSectionContents(contextMenu.section.id)}
            title={
              hasSectionContents(contextMenu.section.id)
                ? "Move or delete this section's todos and links first"
                : undefined
            }
            onClick={handleDeleteSection}
          >
            Delete
          </button>
          {hasSectionContents(contextMenu.section.id) && (
            <p className="context-menu-note">Move or delete its todos and links first</p>
          )}
        </div>
      )}

      {renamingSectionId && (
        <div
          className="dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isRenamingSection) {
              setRenamingSectionId(null);
            }
          }}
        >
          <form
            className="section-rename-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-link-section-title"
            onSubmit={handleRenameSubmit}
          >
            <p className="eyebrow">SECTION SETTINGS</p>
            <h2 id="rename-link-section-title">Rename section</h2>
            <label className="field" htmlFor="rename-link-section-input">
              <span>Section name</span>
              <input
                id="rename-link-section-input"
                className="input-field"
                maxLength="80"
                required
                autoFocus
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
              />
            </label>
            <div className="form-actions">
              <button
                className="primary-button"
                type="submit"
                disabled={isRenamingSection}
              >
                {isRenamingSection ? "Saving..." : "Save name"}
              </button>
              <button
                className="secondary-button"
                type="button"
                disabled={isRenamingSection}
                onClick={() => setRenamingSectionId(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="workspace-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">YOUR SAVED DESTINATIONS</p>
            <h1>Links</h1>
            <p className="page-subtitle">
              {selectedSection
                ? `${sectionLinks.length} ${sectionLinks.length === 1 ? "link" : "links"} in ${selectedSection.name}`
                : "Save the web addresses you reach for most."}
            </p>
          </div>
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}
        {loading ? (
          <p className="loading-state">Loading your saved links...</p>
        ) : selectedSection ? (
          <>
            <div className="panel link-add-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">SAVE FOR LATER</p>
                  <h2>Add a link</h2>
                </div>
              </div>
              <LinkForm
                key={`new-${selectedSection.id}`}
                sections={sections}
                sectionId={selectedSection.id}
                onSave={onAddLink}
              />
            </div>

            <div className="todo-section-heading">
              <h2>{selectedSection.name} links</h2>
              <span>{sectionLinks.length} saved</span>
            </div>
            {sectionLinks.length ? (
              <div className="important-links-grid">
                {sectionLinks.map((link) => (
                  <LinkCard
                    key={link.id}
                    link={link}
                    sections={sections}
                    onUpdate={onUpdateLink}
                    onDelete={onDeleteLink}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">↗</span>
                <h3>No saved links here yet</h3>
                <p>Add a useful destination above. The URL stays tucked away in the card.</p>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">↗</span>
            <h3>Create a section for your links</h3>
            <p>Add a shared section to start organizing saved destinations.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default ImportantLinks;
