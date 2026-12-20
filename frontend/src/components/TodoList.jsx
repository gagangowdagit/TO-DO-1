import { useState } from "react";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

function TodoList({
  sections,
  todos,
  selectedSectionId,
  onSelectSection,
  onAddSection,
  onAddTodo,
  onDeleteTodo,
  onUpdateTodo,
  error,
  loading,
}) {
  const [sectionName, setSectionName] = useState("");
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState(null);
  const selectedSection = sections.find(
    (section) => section.id === selectedSectionId,
  );
  const sectionTodos = todos.filter(
    (todo) => todo.sectionId === selectedSectionId,
  );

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
                onClick={() => onSelectSection(section.id)}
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
