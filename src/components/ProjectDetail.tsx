import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { JavaProject } from '../utils/projects';
import { PulsePaySimulator } from './PulsePaySimulator';

type DetailTab = 'overview' | 'endpoints' | 'simulator';

interface ProjectDetailProps {
  project: JavaProject;
}

const LOCAL_COMMANDS = `docker compose up -d
mvn test
mvn spring-boot:run`;

export function ProjectDetail({ project }: ProjectDetailProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copied, setCopied] = useState(false);

  const hasSimulator = project.id === 'pulsepay';

  useEffect(() => {
    if (!hasSimulator && activeTab === 'simulator') {
      setActiveTab('overview');
    }
  }, [hasSimulator, activeTab]);

  async function handleCopyCommands() {
    try {
      await navigator.clipboard.writeText(LOCAL_COMMANDS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="project-title"
      className="mx-auto w-full max-w-5xl space-y-6"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span
                className={`font-semibold ${
                  project.status === 'implemented'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {project.status === 'implemented' ? 'Serviço ativo' : 'Em especificação'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.focus}</span>
            </div>

            <h1
              id="project-title"
              className="font-display text-2xl font-bold tracking-tight text-balance text-slate-900 dark:text-white sm:text-3xl"
            >
              {project.name} — {project.subtitle}
            </h1>

            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {project.summary}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 pt-4 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <span className="text-slate-400 dark:text-slate-500">Stack:</span>
          {project.stack.map((tech, index) => (
            <span key={tech} className="inline-flex items-center gap-3">
              <span>{tech}</span>
              {index < project.stack.length - 1 && (
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  /
                </span>
              )}
            </span>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Endpoints REST</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {project.endpoints.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Arquivos do Serviço</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {project.repoFilesCount > 0 ? project.repoFilesCount : 'Especificação'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Versão da API</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {project.apiVersion}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div
          role="tablist"
          aria-label="Seções do projeto"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 px-4 pt-3 dark:border-slate-800"
        >
          {([
            { id: 'overview', label: 'Visão Geral' },
            { id: 'endpoints', label: 'Endpoints REST' },
            ...(hasSimulator
              ? [{ id: 'simulator' as const, label: 'Testar API (Simulador)' }]
              : [])
          ] as const).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Recursos e Garantias da API
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {project.capabilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {project.status === 'implemented' && (
                <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Execução local
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyCommands}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copiar comandos</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                    <code>{LOCAL_COMMANDS}</code>
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'endpoints' && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Método</th>
                    <th className="py-2.5 pr-4">Rota</th>
                    <th className="py-2.5">Responsabilidade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {project.endpoints.map((endpoint) => (
                    <tr
                      key={`${endpoint.method}-${endpoint.path}`}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {endpoint.method}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-900 dark:text-slate-100">
                        {endpoint.path}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">
                        {endpoint.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'simulator' && hasSimulator && <PulsePaySimulator />}
        </div>
      </div>
    </section>
  );
}
