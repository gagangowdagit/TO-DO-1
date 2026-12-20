import { useEffect, useRef, useState } from "react";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

function TodoList({
  sections,
  todos,
  links,
  selectedSectionId,
  onSelectSection,
  onAddSection,
  onRenameSection,
  onDeleteSection,
  onAddTodo,
  onDeleteTodo,
  onUpdateTodo,
  error,
  loading,
}) {
  const [sectionName, setSectionName] = useState("");
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingSectionId, setRenamingSectionId] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [isRenamingSection, setIsRenamingSection] = useState(false);
  const contextMenuRef = useRef(null);
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );
  const sectionTodos = todos.filter(
    (todo) => todo.sectionId === selectedSectionId,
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

  const handleSaveTodo = async (todo, file, removeAttachment) => {
    const saved = await onUpdateTodo(todo.id, todo, file, removeAttachment);
    if (saved) setEditingTodoId(null);
    return saved;
  };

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

  const handleDeleteSection = async () => {
    const { section } = contextMenu;
    const hasTodos = todos.some((todo) => todo.sectionId === section.id);
    const hasLinks = links.some((link) => link.sectionId === section.id);
    if (hasTodos || hasLinks) return;
    if (!window.confirm(`Delete the empty section "${section.name}"?`)) return;

    setContextMenu(null);
    await onDeleteSection(section.id);
  };

  return (
    <div className="workspace-layout">
      <aside className="section-sidebar">
        <div className="sidebar-heading">Your sections</div>
        <nav className="section-nav" aria-label="Todo sections">
          {sections.map((section) => {
            const count = todos.filter(
              (todo) => todo.sectionId === section.id,
            ).length;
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
          <label className="sr-only" htmlFor="new-section">
            New section name
          </label>
          <input
            id="new-section"
            className="section-input"
            placeholder="New section"
            maxLength="80"
            value={sectionName}
            onChange={(event) => setSectionName(event.target.value)}
          />
          <button
            className="add-section-button"
            type="submit"
            aria-label="Add section"
            disabled={isAddingSection}
          >
            +
          </button>
        </form>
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
            disabled={
              todos.some((todo) => todo.sectionId === contextMenu.section.id)
              || links.some((link) => link.sectionId === contextMenu.section.id)
            }
            title={
              todos.some((todo) => todo.sectionId === contextMenu.section.id)
                || links.some((link) => link.sectionId === contextMenu.section.id)
                ? "Move or delete this section's todos and links first"
                : undefined
            }
            onClick={handleDeleteSection}
          >
            Delete
          </button>
          {(todos.some((todo) => todo.sectionId === contextMenu.section.id)
            || links.some((link) => link.sectionId === contextMenu.section.id)) && (
            <p className="context-menu-note">Move or delete its todos and links first</p>
          )}
        </div>
      )}

      {renamingSectionId && (
        <div className="dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isRenamingSection) {
            setRenamingSectionId(null);
          }
        }}>
          <form
            className="section-rename-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-section-title"
            onSubmit={handleRenameSubmit}
          >
            <p className="eyebrow">SECTION SETTINGS</p>
            <h2 id="rename-section-title">Rename section</h2>
            <label className="field" htmlFor="rename-section-input">
              <span>Section name</span>
              <input
                id="rename-section-input"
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
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>{selectedSection?.name ?? "ToDo"}</h1>
            <p className="page-subtitle">
              {sectionTodos.length} {sectionTodos.length === 1 ? "todo" : "todos"} in this section
            </p>
          </div>
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}
        {loading ? (
          <p className="loading-state">Loading your workspace...</p>
        ) : selectedSection ? (
          <>
            <div className="panel add-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">CAPTURE A TASK</p>
                  <h2>Add a todo</h2>
                </div>
              </div>
              <TodoForm
                sectionId={selectedSection.id}
                onAdd={onAddTodo}
              />
            </div>

            <div className="todo-section-heading">
              <h2>Tasks</h2>
              <span>{sectionTodos.length} total</span>
            </div>
            {sectionTodos.length ? (
              <div className="todo-grid">
                {sectionTodos.map((todo) => (
                  editingTodoId === todo.id ? (
                    <article className="todo-card edit-todo-card" key={todo.id}>
                      <TodoForm
                        key={`edit-${todo.id}`}
                        sectionId={todo.sectionId}
                        sections={sections}
                        initialTodo={todo}
                        onSave={handleSaveTodo}
                        onCancel={() => setEditingTodoId(null)}
                      />
                    </article>
                  ) : (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      onDelete={onDeleteTodo}
                      onEdit={setEditingTodoId}
                      onStatusChange={onUpdateTodo}
                    />
                  )
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h3>This section is clear</h3>
                <p>Add a todo above to get started.</p>
              </div>
            )}
          </>
        ) : (
          <p className="empty-state">No sections are available yet.</p>
        )}
      </section>
    </div>
  );
}

export default TodoList;
