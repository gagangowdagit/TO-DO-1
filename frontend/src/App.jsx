import TodoList from "./components/TodoList";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <div className="app-card">
        <h1 className="app-title">Spring Boot + React Todo App</h1>
        <p className="app-subtitle">
          Organize your day with a clean, simple workspace.
        </p>
        <TodoList />
      </div>
    </div>
  );
}

export default App;