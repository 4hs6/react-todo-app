import { useEffect, useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    return savedTodos ? JSON.parse(savedTodos) : [];
  });
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  let filterTodos = todos;

  if (filter === 'active') {
    filterTodos = todos.filter((todo) => !todo.completed);
  }
  if (filter === 'completed') {
    filterTodos = todos.filter((todo) => todo.completed);
  }
  function handleAddTodo(text) {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
    };
    setTodos((todos) => [...todos, newTodo]);
  }

  function handleDeleteTodo(id) {
    setTodos((todos) => todos.filter((todo) => todo.id !== id));
  }

  function handleToggle(id) {
    setTodos((todos) =>
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function handleEdit(id, newText) {
    setTodos((todos) =>
      todos.map((todo) => (todo.id === id ? { ...todo, text: newText } : todo))
    );
    setEditingId(null);
  }

  function handleClearCompleted() {
    setTodos((todos) => todos.filter((todo) => !todo.completed));
  }

  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.completed).length;
  const activeTodos = totalTodos - completedTodos;
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);
  return (
    <div className="app">
      <h1>📝 Todo App 🧠</h1>

      <div className="container">
        <TodoForm onHandleTodo={handleAddTodo} />

        <TodoList
          todos={filterTodos}
          onHandleToggle={handleToggle}
          onHandleDeleteTodo={handleDeleteTodo}
          onSetEditingId={setEditingId}
          onHandleEdit={handleEdit}
          editingId={editingId}
        />

        <div className="actions">
          <Filter filter={filter} onSetFilter={setFilter} />
        </div>
      </div>

      <footer className="stats">
        {completedTodos > 0 && (
          <button onClick={handleClearCompleted}>Clear Completed</button>
        )}
        <p>
          Total: {totalTodos} | Active: {activeTodos} | Completed:{' '}
          {completedTodos}
        </p>
      </footer>
    </div>
  );
}

function TodoForm({ onHandleTodo }) {
  const [text, setText] = useState('');
  return (
    <div className="add-form">
      <input
        type="text"
        placeholder="Enter your tasks for today"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            if (!text) return;
            onHandleTodo(text);
            setText('');
          }
        }}
      />
      <button
        onClick={() => {
          if (!text) return;
          onHandleTodo(text);
          setText('');
        }}
      >
        Submit
      </button>
    </div>
  );
}

function TodoList({
  todos,
  onHandleToggle,
  onHandleDeleteTodo,
  onSetEditingId,
  onHandleEdit,
  editingId,
}) {
  return (
    <div className="list">
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <TodoItem
              todo={todo}
              onHandleToggle={onHandleToggle}
              onHandleDeleteTodo={onHandleDeleteTodo}
              onSetEditingId={onSetEditingId}
              onHandleEdit={onHandleEdit}
              editingId={editingId}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
function TodoItem({
  todo,
  onHandleToggle,
  onHandleDeleteTodo,
  onHandleEdit,
  onSetEditingId,
  editingId,
}) {
  const [editText, setEditText] = useState(todo.text);
  const isEditing = editingId === todo.id;
  return (
    <div className="todo-item">
      <div className="todo-left">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onHandleToggle(todo.id)}
        />

        {isEditing ? (
          <input
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onHandleEdit(todo.id, editText);
              if (e.key === 'Escape') {
                onSetEditingId(null);
                setEditText(todo.text);
              }
            }}
          />
        ) : (
          <span className={todo.completed ? 'completed' : ''}>{todo.text}</span>
        )}
      </div>

      <div className="todo-actions">
        {isEditing ? (
          <button onClick={() => onHandleEdit(todo.id, editText)}>Save</button>
        ) : (
          !todo.completed && (
            <button onClick={() => onSetEditingId(todo.id)}>Edit</button>
          )
        )}

        <button onClick={() => onHandleDeleteTodo(todo.id)}>✕</button>
      </div>
    </div>
  );
}

function Filter({ filter, onSetFilter }) {
  return (
    <>
      <button onClick={() => onSetFilter('all')}>All</button>
      <button onClick={() => onSetFilter('active')}>Active</button>
      <button onClick={() => onSetFilter('completed')}>Completed</button>
    </>
  );
}
