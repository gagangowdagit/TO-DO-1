import { useEffect, useState } from "react";
import Analytics from "./components/Analytics";
import TodoList from "./components/TodoList";
import {
  createSection,
  createTodo,
  deleteTodo,
  getAllSections,
  getAllTodos,
  updateTodo,
} from "./services/TodoService";
import "./App.css";

function App() {
  const [activeView, setActiveView] = useState("todo");
  const [sections, setSections] = useState([]);
  const [todos, setTodos] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getAllSections(), getAllTodos()])
      .then(([sectionsResponse, todosResponse]) => {
        if (!active) return;
        const loadedSections = sectionsResponse.data;
        setSections(loadedSections);
        setTodos(todosResponse.data);
        setSelectedSectionId(loadedSections[0]?.id ?? "");
      })
      .catch((requestError) => {
        console.error("Failed to load the todo workspace", requestError);
        if (active) {
          setError("Could not load your workspace. Check that the backend is running and try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddSection = async (name) => {
    setError("");
    try {
      const response = await createSection(name);
      setSections((currentSections) => [...currentSections, response.data]);
      setSelectedSectionId(response.data.id);
      return true;
    } catch (requestError) {
      console.error("Failed to add section", requestError);
      setError("Could not add that section. Please check the name and try again.");
      return false;
    }
  };

  const handleAddTodo = async (todo, file) => {
    setError("");
    try {
      const response = await createTodo(todo, file);
      setTodos((currentTodos) => [...currentTodos, response.data]);
      return true;
    } catch (requestError) {
      console.error("Failed to add todo", requestError);
      setError("Could not save the todo. Check that the backend is running and try again.");
      return false;
    }
  };

  const handleUpdateTodo = async (currentTodo, updatedTodo) => {
    setError("");
    try {
      const response = await updateTodo(currentTodo.id, updatedTodo);
      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo.id === currentTodo.id ? response.data : todo,
        ),
      );
    } catch (requestError) {
      console.error("Failed to update todo", requestError);
      setError("Could not update the todo. Please try again.");
    }
  };

  const handleDeleteTodo = async (id) => {
    setError("");
    try {
      await deleteTodo(id);
      setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
    } catch (requestError) {
      console.error("Failed to delete todo", requestError);
      setError("Could not delete the todo. Please try again.");
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Daybook home">
          <span className="brand-mark">D</span>
          <span>daybook</span>
        </a>
        <nav className="root-nav" aria-label="Main navigation">
          <button
            className={activeView === "todo" ? "active" : ""}
            type="button"
            onClick={() => setActiveView("todo")}
          >
            ToDo
          </button>
          <button
            className={activeView === "analytics" ? "active" : ""}
            type="button"
            onClick={() => setActiveView("analytics")}
          >
            Analytics
          </button>
        </nav>
        <span className="storage-label">
          <span className="storage-dot" />
          Saved locally
        </span>
      </header>

      <main>
        {activeView === "todo" ? (
          <TodoList
            sections={sections}
            todos={todos}
            selectedSectionId={selectedSectionId}
            onSelectSection={setSelectedSectionId}
            onAddSection={handleAddSection}
            onAddTodo={handleAddTodo}
            onDeleteTodo={handleDeleteTodo}
            onUpdateTodo={handleUpdateTodo}
            error={error}
            loading={loading}
          />
        ) : (
          <Analytics sections={sections} todos={todos} loading={loading} error={error} />
        )}
      </main>
    </div>
  );
}

export default App;
