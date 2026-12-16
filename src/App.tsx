import { useEffect, useMemo, useState } from 'react';
import {
  JAVA_PROJECTS,
  filterProjects,
  resolveNextTheme,
  type StatusFilter,
  type ThemeMode
} from './utils/projects';
import { ThemeToggle } from './components/ThemeToggle';
import { ProjectSidebar } from './components/ProjectSidebar';
import { ProjectDetail } from './components/ProjectDetail';

const THEME_STORAGE_KEY = 'javaforge-theme';

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(JAVA_PROJECTS[0].id);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  const filteredProjects = useMemo(
    () => filterProjects(JAVA_PROJECTS, searchQuery, statusFilter),
    [searchQuery, statusFilter]
  );

  const selectedProject = useMemo(() => {
    return (
      filteredProjects.find((p) => p.id === selectedId) ??
      filteredProjects[0] ??
      JAVA_PROJECTS[0]
    );
  }, [filteredProjects, selectedId]);

  function handleToggleTheme() {
    setTheme((prev) => resolveNextTheme(prev));
  }

  function handleResetFilters() {
    setSearchQuery('');
    setStatusFilter('all');
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex items-center justify-between gap-8 border-b border-slate-200 bg-white px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900">
        <a
          href="/"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
        >
          JavaForge
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-400"
        >
          <span className="text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100">
            Projetos / {selectedProject.name}
          </span>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <ProjectSidebar
          projects={filteredProjects}
          selectedId={selectedProject.id}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onSelect={setSelectedId}
          onSearchChange={setSearchQuery}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={handleResetFilters}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ProjectDetail project={selectedProject} />
        </main>
      </div>
    </div>
  );
}
