function TodoItem({ todo, onDelete, onToggle }) {
  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <div className="todo-main">
        <h3 className={`todo-title ${todo.completed ? "completed" : ""}`}>
          {todo.title}
        </h3>

        {todo.description && <p className="todo-description">{todo.description}</p>}

        <span className={`todo-status ${todo.completed ? "completed" : ""}`}>
          {todo.completed ? "Completed" : "Pending"}
        </span>
      </div>

      <div className="todo-actions">
        <button className="action-btn toggle" onClick={() => onToggle(todo)}>
          Mark {todo.completed ? "Pending" : "Completed"}
        </button>

        <button className="action-btn delete" onClick={() => onDelete(todo.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default TodoItem;