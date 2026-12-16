import { Search } from 'lucide-react';
import type { JavaProject, StatusFilter } from '../utils/projects';

interface ProjectSidebarProps {
  projects: JavaProject[];
  selectedId: string;
  searchQuery: string;
  statusFilter: StatusFilter;
  onSelect: (id: string) => void;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onResetFilters: () => void;
}

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'implemented', label: 'No repo' },
  { value: 'planned', label: 'Próximos' }
];

export function ProjectSidebar({
  projects,
  selectedId,
  searchQuery,
  statusFilter,
  onSelect,
  onSearchChange,
  onStatusFilterChange,
  onResetFilters
}: ProjectSidebarProps) {
  return (
    <aside
      aria-label="Lista de projetos Java"
      className="flex w-full flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:w-72 lg:shrink-0 lg:border-r lg:border-b-0"
    >
      <div className="space-y-4 border-b border-slate-200 p-4 dark:border-slate-800">
        <div>
          <label htmlFor="project-search" className="sr-only">
            Buscar projeto ou tecnologia
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por stack ou nome..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="Filtrar projetos por status"
          className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onStatusFilterChange(option.value)}
                aria-pressed={active}
                className={`min-h-[34px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3" aria-label="Projetos filtrados">
        {projects.length === 0 ? (
          <div className="space-y-3 px-2 py-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Nenhum projeto encontrado para esse filtro.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <ul className="space-y-1">
            {projects.map((project) => {
              const isSelected = project.id === selectedId;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(project.id)}
                    aria-current={isSelected ? 'page' : undefined}
                    className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 text-blue-950 dark:bg-blue-950/50 dark:text-blue-100'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {project.name}
                      </span>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          project.status === 'implemented'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {project.status === 'implemented' ? 'Ativo' : 'Planejado'}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {project.subtitle}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </aside>
  );
}
