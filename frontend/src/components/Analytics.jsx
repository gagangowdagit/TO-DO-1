const STATUS_LABELS = {
  pending: "Pending",
  "in-progress": "In progress",
  "on-hold": "Hold",
  completed: "Completed",
};

function Analytics({ sections, todos, loading, error }) {
  const completed = todos.filter((todo) => todo.status === "completed").length;
  const inProgress = todos.filter((todo) => todo.status === "in-progress").length;
  const onHold = todos.filter((todo) => todo.status === "on-hold").length;
  const pending = todos.filter((todo) => todo.status === "pending").length;
  const completionRate = todos.length
    ? Math.round((completed / todos.length) * 100)
    : 0;

  return (
    <section className="analytics-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">A CLEAR VIEW OF YOUR WORK</p>
          <h1>Analytics</h1>
          <p className="page-subtitle">See how your todos are moving across sections.</p>
        </div>
      </div>

      {loading ? (
        <p className="loading-state">Loading your analytics...</p>
      ) : (
        <>
          {error && <p className="error-message" role="alert">{error}</p>}
          <div className="analytics-cards">
            <article className="metric-card">
              <span className="metric-label">All todos</span>
              <strong>{todos.length}</strong>
              <span className="metric-footnote">Across {sections.length} sections</span>
            </article>
            <article className="metric-card metric-completed">
              <span className="metric-label">Completed</span>
              <strong>{completed}</strong>
              <span className="metric-footnote">Finished tasks</span>
            </article>
            <article className="metric-card metric-progress">
              <span className="metric-label">In progress</span>
              <strong>{inProgress}</strong>
              <span className="metric-footnote">Currently underway</span>
            </article>
            <article className="metric-card metric-hold">
              <span className="metric-label">On hold</span>
              <strong>{onHold}</strong>
              <span className="metric-footnote">Paused for now</span>
            </article>
            <article className="metric-card metric-pending">
              <span className="metric-label">Pending</span>
              <strong>{pending}</strong>
              <span className="metric-footnote">Ready when you are</span>
            </article>
          </div>

          <section className="panel completion-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">OVERALL PROGRESS</p>
                <h2>Completion rate</h2>
              </div>
              <strong className="completion-value">{completionRate}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Todo completion rate"
              aria-valuenow={completionRate}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span style={{ width: `${completionRate}%` }} />
            </div>
          </section>

          <section className="section-analytics">
            <div className="todo-section-heading">
              <h2>Progress by section</h2>
              <span>{sections.length} sections</span>
            </div>
            {sections.length ? (
              <div className="section-metrics-grid">
                {sections.map((section) => {
                  const sectionTodos = todos.filter(
                    (todo) => todo.sectionId === section.id,
                  );
                  const sectionCompleted = sectionTodos.filter(
                    (todo) => todo.status === "completed",
                  ).length;
                  const rate = sectionTodos.length
                    ? Math.round((sectionCompleted / sectionTodos.length) * 100)
                    : 0;

                  return (
                    <article className="section-metric" key={section.id}>
                      <div className="section-metric-heading">
                        <h3>{section.name}</h3>
                        <span>{sectionTodos.length} todos</span>
                      </div>
                      <div className="progress-track small-progress">
                        <span style={{ width: `${rate}%` }} />
                      </div>
                      <div className="section-metric-footer">
                        <span>{sectionCompleted} completed</span>
                        <strong>{rate}%</strong>
                      </div>
                      <div className="status-breakdown">
                        {Object.entries(STATUS_LABELS).map(([status, label]) => (
                          <span key={status}>
                            {label}
                            <strong>
                              {sectionTodos.filter((todo) => todo.status === status).length}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="empty-state">Add a section to start tracking progress.</p>
            )}
          </section>
        </>
      )}
    </section>
  );
}

export default Analytics;
