import { useEffect, useState } from "react";
import Analytics from "./components/Analytics";
import ImportantLinks from "./components/ImportantLinks";
import TodoList from "./components/TodoList";
import {
  createLink,
  createSection,
  createTodo,
  deleteLink,
  deleteTodo,
  getAllLinks,
  getAllSections,
  getAllTodos,
  deleteSection,
  renameSection,
  updateLink,
  updateTodo,
} from "./services/TodoService";
import "./App.css";

function App() {
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem("daybook-theme") === "dark" ? "dark" : "light",
  );
  const [activeView, setActiveView] = useState("todo");
  const [sections, setSections] = useState([]);
  const [todos, setTodos] = useState([]);
  const [links, setLinks] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("daybook-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    Promise.all([getAllSections(), getAllTodos(), getAllLinks()])
      .then(([sectionsResponse, todosResponse, linksResponse]) => {
        if (!active) return;
        const loadedSections = sectionsResponse.data;
        setSections(loadedSections);
        setTodos(todosResponse.data);
        setLinks(linksResponse.data);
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

  const handleRenameSection = async (id, name) => {
    setError("");
    try {
      const response = await renameSection(id, name);
      setSections((currentSections) =>
        currentSections.map((section) =>
          section.id === id ? response.data : section,
        ),
      );
      return true;
    } catch (requestError) {
      console.error("Failed to rename section", requestError);
      setError(
        requestError.response?.status === 409
          ? "A section with that name already exists."
          : "Could not rename the section. Please try again.",
      );
      return false;
    }
  };

  const handleDeleteSection = async (id) => {
    setError("");
    try {
      await deleteSection(id);
      const remainingSections = sections.filter((section) => section.id !== id);
      setSections(remainingSections);
      if (selectedSectionId === id) {
        setSelectedSectionId(remainingSections[0]?.id ?? "");
      }
      return true;
    } catch (requestError) {
      console.error("Failed to delete section", requestError);
      setError(
        requestError.response?.status === 409
          ? "This section still has todos or links. Move or delete them before deleting the section."
          : "Could not delete the section. Please try again.",
      );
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

  const handleAddLink = async (link) => {
    setError("");
    try {
      const response = await createLink(link);
      setLinks((currentLinks) => [...currentLinks, response.data]);
      return true;
    } catch (requestError) {
      console.error("Failed to add important link", requestError);
      setError(
        requestError.response?.status === 400
          ? "Enter a valid http or https link and choose an existing section."
          : "Could not save the link. Check that the backend is running and try again.",
      );
      return false;
    }
  };

  const handleUpdateLink = async (id, link) => {
    setError("");
    try {
      const response = await updateLink(id, link);
      setLinks((currentLinks) =>
        currentLinks.map((item) => item.id === id ? response.data : item),
      );
      return true;
    } catch (requestError) {
      console.error("Failed to update important link", requestError);
      setError(
        requestError.response?.status === 400
          ? "Enter a valid http or https link and choose an existing section."
          : "Could not update the link. Please try again.",
      );
      return false;
    }
  };

  const handleDeleteLink = async (id) => {
    setError("");
    try {
      await deleteLink(id);
      setLinks((currentLinks) => currentLinks.filter((link) => link.id !== id));
      return true;
    } catch (requestError) {
      console.error("Failed to delete important link", requestError);
      setError("Could not delete the link. Please try again.");
      return false;
    }
  };

  const handleUpdateTodo = async (
    id,
    updatedTodo,
    file,
    removeAttachment = false,
  ) => {
    setError("");
    try {
      const response = await updateTodo(id, updatedTodo, file, removeAttachment);
      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo.id === id ? response.data : todo,
        ),
      );
      return true;
    } catch (requestError) {
      console.error("Failed to update todo", requestError);
      setError("Could not update the todo. Please try again.");
      return false;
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
    <div className="app-shell" data-theme={theme}>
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
            className={activeView === "links" ? "active" : ""}
            type="button"
            onClick={() => setActiveView("links")}
          >
            Links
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
        <button
          className="theme-toggle"
          type="button"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          aria-pressed={theme === "dark"}
          onClick={() =>
            setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")
          }
        >
          <span className="theme-icon" aria-hidden="true">
            {theme === "dark" ? "☾" : "☀"}
          </span>
          <span className="theme-toggle-track" aria-hidden="true">
            <span className="theme-toggle-thumb" />
          </span>
          <span className="theme-name">
            {theme === "dark" ? "Dark" : "Light"}
          </span>
        </button>
      </header>

      <main>
        {activeView === "todo" ? (
          <TodoList
            sections={sections}
            todos={todos}
            links={links}
            selectedSectionId={selectedSectionId}
            onSelectSection={setSelectedSectionId}
            onAddSection={handleAddSection}
            onRenameSection={handleRenameSection}
            onDeleteSection={handleDeleteSection}
            onAddTodo={handleAddTodo}
            onDeleteTodo={handleDeleteTodo}
            onUpdateTodo={handleUpdateTodo}
            error={error}
            loading={loading}
          />
        ) : activeView === "links" ? (
          <ImportantLinks
            sections={sections}
            links={links}
            todos={todos}
            selectedSectionId={selectedSectionId}
            onSelectSection={setSelectedSectionId}
            onAddSection={handleAddSection}
            onRenameSection={handleRenameSection}
            onDeleteSection={handleDeleteSection}
            onAddLink={handleAddLink}
            onUpdateLink={handleUpdateLink}
            onDeleteLink={handleDeleteLink}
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
