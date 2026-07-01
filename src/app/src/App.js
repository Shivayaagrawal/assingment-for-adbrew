import { useState, useEffect, useMemo } from 'react';
import FlowingMenu from './components/FlowingMenu';
import RippleGrid from './components/RippleGrid';
import './App.css';

const API_URL = 'http://localhost:8000/todos/';

const MENU_IMAGES = [
  'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=160&fit=crop',
  'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=160&fit=crop',
  'https://images.unsplash.com/photo-1506784365847-bbad939e9335?w=400&h=160&fit=crop',
  'https://images.unsplash.com/photo-1434030214721-b6b5f392b456?w=400&h=160&fit=crop',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=160&fit=crop',
];

async function fetchTodos() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('Failed to load todos.');
  }

  return response.json();
}

async function createTodo(description) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ description }),
  });

  if (!response.ok) {
    throw new Error('Failed to create todo.');
  }

  return response.json();
}

async function deleteTodo(id) {
  const response = await fetch(`${API_URL}${id}/`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete todo.');
  }
}

function todosToMenuItems(todos) {
  return todos.map((todo, index) => ({
    key: todo.id,
    id: todo.id,
    link: '#',
    text: todo.description,
    image: MENU_IMAGES[index % MENU_IMAGES.length],
  }));
}

export function App() {
  const [todos, setTodos] = useState([]);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const menuItems = useMemo(() => todosToMenuItems(todos), [todos]);

  const loadTodos = async () => {
    setError('');

    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedDescription = description.trim();
    if (!trimmedDescription) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await createTodo(trimmedDescription);
      setDescription('');
      await loadTodos();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (todoId) => {
    setDeletingId(todoId);
    setError('');

    try {
      await deleteTodo(todoId);
      await loadTodos();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="App">
      <div className="app-background" aria-hidden="true">
        <RippleGrid
          enableRainbow={false}
          gridColor="#d8d4e0"
          rippleIntensity={0.05}
          gridSize={10}
          gridThickness={15}
          mouseInteraction
          mouseInteractionRadius={0.8}
          opacity={0.42}
          fadeDistance={1.5}
          vignetteStrength={2}
          glowIntensity={0.06}
          gridRotation={0}
        />
      </div>
      <div className="app-content">
      <svg className="glass-svg-filter" aria-hidden="true">
        <filter id="glass-distortion">
          <feTurbulence type="turbulence" baseFrequency="0.008" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="77" />
        </filter>
      </svg>
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-brand-name">Adbrew</span>
          <img
            className="app-logo"
            src={`${process.env.PUBLIC_URL}/adbrew-logo.svg`}
            alt=""
          />
        </div>
        <form className="todo-form" onSubmit={handleSubmit}>
          <label className="todo-form__label" htmlFor="todo">
            New task
          </label>
          <div className="todo-form__row">
            <input
              id="todo"
              className="todo-form__input"
              type="text"
              placeholder="What needs to get done?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <button className="glass-button" type="submit" disabled={isSubmitting}>
              <div className="glass-filter" />
              <div className="glass-overlay" />
              <div className="glass-specular" />
              <div className="glass-content">
                <span>{isSubmitting ? 'Adding...' : 'Add ToDo'}</span>
              </div>
            </button>
          </div>
        </form>
      </header>

      {error && <p className="app-status app-status--error">{error}</p>}

      <main className="app-main">
        {isLoading && <p className="app-status">Loading todos...</p>}
        {!isLoading && !error && todos.length === 0 && (
          <div className="app-empty">
            <p className="app-empty__title">No todos yet</p>
            <p className="app-empty__text">Add your first task above to see the flowing menu.</p>
          </div>
        )}
        {!isLoading && todos.length > 0 && (
          <FlowingMenu
            items={menuItems}
            onDelete={handleDelete}
            deletingId={deletingId}
            speed={12}
            textColor="#f4f0ff"
            bgColor="rgba(18, 15, 23, 0.55)"
            marqueeBgColor="#e8e0ff"
            marqueeTextColor="#120F17"
            borderColor="rgba(255, 255, 255, 0.18)"
          />
        )}
      </main>
      </div>
    </div>
  );
}

export default App;
