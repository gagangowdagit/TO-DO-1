import { getAttachmentUrl } from "../services/TodoService";

const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In progress",
  "on-hold": "Hold",
  completed: "Completed",
};

function TodoItem({ todo, onDelete, onEdit, onStatusChange }) {
  return (
    <article className={`todo-card status-border-${todo.status}`}>
      <div className="todo-card-header">
        <span className={`status-pill status-${todo.status}`}>
          {STATUS_LABELS[todo.status] ?? todo.status}
        </span>
        <div className="todo-card-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={`Edit ${todo.subject}`}
            onClick={() => onEdit(todo.id)}
          >
            Edit
          </button>
          <button
            className="icon-button delete-button"
            type="button"
            aria-label={`Delete ${todo.subject}`}
            onClick={() => onDelete(todo.id)}
          >
            Delete
          </button>
        </div>
      </div>

      <h3 className="todo-subject">{todo.subject}</h3>
      {todo.description && <p className="todo-description">{todo.description}</p>}

      {todo.localFileName && (
        <a
          className="attachment-link"
          href={getAttachmentUrl(todo.attachmentId)}
          download={todo.localFileName}
        >
          <span aria-hidden="true">↗</span>
          {todo.localFileName}
        </a>
      )}

      <label className="status-control">
        <span>Update status</span>
        <select
          className="status-select"
          aria-label={`Status for ${todo.subject}`}
          value={todo.status}
          onChange={(event) =>
            onStatusChange(todo.id, { ...todo, status: event.target.value })
          }
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}

export default TodoItem;
