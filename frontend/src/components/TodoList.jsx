import { useEffect, useState } from "react";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

import {
  getAllTodos,
  createTodo,
  deleteTodo,
  updateTodo,
} from "../services/TodoService";

function TodoList() {
  const [todos, setTodos] = useState([]);

  const loadTodos = () => {
    getAllTodos()
      .then((res) => setTodos(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const addTodo = (todo) => {
    createTodo(todo).then(loadTodos);
  };

  const removeTodo = (id) => {
    deleteTodo(id).then(loadTodos);
  };

  const toggleTodo = (todo) => {
    updateTodo(todo.id, {
      ...todo,
      completed: !todo.completed,
    }).then(loadTodos);
  };

  return (
    <div>
      <TodoForm onAdd={addTodo} />

      <div className="todo-list">
        {todos.length === 0 ? (
          <p className="empty-state">No tasks yet. Add your first one above.</p>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onDelete={removeTodo}
              onToggle={toggleTodo}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default TodoList;