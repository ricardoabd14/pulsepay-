import { useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  createInitialSimulatorState,
  simulateConcurrencyConflict,
  simulateCreateUser,
  simulateTransfer,
  type SimApiResponse,
  type SimulatorState,
  type UserType
} from '../utils/pulsepaySimulator';

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

export function PulsePaySimulator() {
  const [simState, setSimState] = useState<SimulatorState>(createInitialSimulatorState);
  const [lastResponse, setLastResponse] = useState<SimApiResponse | null>(null);

  // Transfer form state
  const [payerId, setPayerId] = useState<string>(simState.users[0]?.id ?? '');
  const [payeeId, setPayeeId] = useState<string>(simState.users[1]?.id ?? '');
  const [transferAmount, setTransferAmount] = useState<string>('150.00');
  const [idempotencyKey, setIdempotencyKey] = useState<string>('req-001');

  // Create user form state
  const [fullName, setFullName] = useState<string>('');
  const [document, setDocument] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [userType, setUserType] = useState<UserType>('COMMON');
  const [initialBalance, setInitialBalance] = useState<string>('200.00');

  function handleTransferSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(transferAmount);
    const { nextState, response } = simulateTransfer(simState, {
      payerId,
      payeeId,
      amount: parsedAmount,
      idempotencyKey
    });
    setSimState(nextState);
    setLastResponse(response);
  }

  function handleCreateUserSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedBalance = initialBalance.trim() === '' ? 0 : Number(initialBalance);
    const { nextState, response } = simulateCreateUser(simState, {
      fullName,
      document,
      email,
      userType,
      initialBalance: parsedBalance
    });
    setSimState(nextState);
    setLastResponse(response);

    if (response.status === 201) {
      setFullName('');
      setDocument('');
      setEmail('');
      setInitialBalance('0.00');
    }
  }

  function handleReset() {
    const fresh = createInitialSimulatorState();
    setSimState(fresh);
    setPayerId(fresh.users[0].id);
    setPayeeId(fresh.users[1].id);
    setTransferAmount('150.00');
    setIdempotencyKey('req-001');
    setLastResponse(null);
  }

  function handleRunScenario(
    scenario: 'valid' | 'idempotency' | 'merchant' | 'insufficient' | 'conflict'
  ) {
    const commonUser = simState.users.find((u) => u.userType === 'COMMON') ?? simState.users[0];
    const merchantUser =
      simState.users.find((u) => u.userType === 'MERCHANT') ?? simState.users[1] ?? simState.users[0];

    if (!commonUser || !merchantUser) return;

    if (scenario === 'conflict') {
      const { nextState, response } = simulateConcurrencyConflict(simState);
      setSimState(nextState);
      setLastResponse(response);
      return;
    }

    let targetPayer = commonUser.id;
    let targetPayee = merchantUser.id;
    let targetAmount = 150;
    let targetKey = 'req-001';

    if (scenario === 'valid') {
      targetKey = `req-${simState.seq + 1}`;
    } else if (scenario === 'idempotency') {
      const lastWithKey = simState.transactions.find((t) => Boolean(t.idempotencyKey));
      targetKey = lastWithKey?.idempotencyKey ?? 'req-001';
    } else if (scenario === 'merchant') {
      targetPayer = merchantUser.id;
      targetPayee = commonUser.id;
      targetAmount = 50;
      targetKey = `req-err-${simState.seq + 1}`;
    } else if (scenario === 'insufficient') {
      targetAmount = 9999;
      targetKey = `req-saldo-${simState.seq + 1}`;
    }

    setPayerId(targetPayer);
    setPayeeId(targetPayee);
    setTransferAmount(targetAmount.toFixed(2));
    setIdempotencyKey(targetKey);

    const { nextState, response } = simulateTransfer(simState, {
      payerId: targetPayer,
      payeeId: targetPayee,
      amount: targetAmount,
      idempotencyKey: targetKey
    });
    setSimState(nextState);
    setLastResponse(response);
  }

  const inputClass =
    'min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900';

  const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-300';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Simulador Interativo da PulsePay API
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Execute os endpoints em memória usando as mesmas regras de negócio, validações e retornos ProblemDetail do backend Java.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reiniciar dados</span>
        </button>
      </div>

      <div className="border-t border-b border-slate-200 py-4 dark:border-slate-800">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Cenários rápidos de demonstração:
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleRunScenario('valid')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Transferência válida (201)
          </button>
          <button
            type="button"
            onClick={() => handleRunScenario('idempotency')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Testar idempotência (replay)
          </button>
          <button
            type="button"
            onClick={() => handleRunScenario('merchant')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Erro Lojista (422)
          </button>
          <button
            type="button"
            onClick={() => handleRunScenario('insufficient')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Saldo insuficiente (422)
          </button>
          <button
            type="button"
            onClick={() => handleRunScenario('conflict')}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Conflito @Version (409)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <form onSubmit={handleTransferSubmit} className="space-y-4">
          <div className="border-b border-slate-200 pb-2 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Realizar Transferência
            </h3>
            <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              POST /api/v1/transfers
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="sim-payer" className={labelClass}>
                Pagador (payerId)
              </label>
              <select
                id="sim-payer"
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                className={inputClass}
              >
                {simState.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.fullName} ({user.userType}) · {formatCurrency(user.balance)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-payee" className={labelClass}>
                Recebedor (payeeId)
              </label>
              <select
                id="sim-payee"
                value={payeeId}
                onChange={(e) => setPayeeId(e.target.value)}
                className={inputClass}
              >
                {simState.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.fullName} ({user.userType}) · {formatCurrency(user.balance)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="sim-amount" className={labelClass}>
                Valor (R$)
              </label>
              <input
                id="sim-amount"
                type="number"
                step="0.01"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-idempotency" className={labelClass}>
                Header Idempotency-Key
              </label>
              <input
                id="sim-idempotency"
                type="text"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                placeholder="ex: req-001"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enviar transferência
          </button>
        </form>

        <form onSubmit={handleCreateUserSubmit} className="space-y-4">
          <div className="border-b border-slate-200 pb-2 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Cadastrar Novo Usuário
            </h3>
            <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              POST /api/v1/users
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="sim-fullname" className={labelClass}>
                Nome completo
              </label>
              <input
                id="sim-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex: Maria Oliveira"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-document" className={labelClass}>
                CPF/CNPJ (11 ou 14 dígitos)
              </label>
              <input
                id="sim-document"
                type="text"
                value={document}
                onChange={(e) => setDocument(e.target.value)}
                placeholder="98765432100"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-1">
              <label htmlFor="sim-email" className={labelClass}>
                E-mail
              </label>
              <input
                id="sim-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@email.com"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-usertype" className={labelClass}>
                Tipo de conta
              </label>
              <select
                id="sim-usertype"
                value={userType}
                onChange={(e) => setUserType(e.target.value as UserType)}
                className={inputClass}
              >
                <option value="COMMON">COMMON</option>
                <option value="MERCHANT">MERCHANT</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sim-balance" className={labelClass}>
                Saldo inicial (R$)
              </label>
              <input
                id="sim-balance"
                type="number"
                step="0.01"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Criar usuário
          </button>
        </form>
      </div>

      <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Última Resposta HTTP
        </h3>
        {lastResponse ? (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {lastResponse.endpoint}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span
                className={`font-mono font-semibold ${
                  lastResponse.status >= 200 && lastResponse.status < 300
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-700 dark:text-red-400'
                }`}
              >
                HTTP {lastResponse.status} {lastResponse.statusText}
              </span>
              {lastResponse.idempotentReplay && (
                <>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    Idempotência acionada: nenhum novo débito realizado
                  </span>
                </>
              )}
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              <code>{JSON.stringify(lastResponse.body, null, 2)}</code>
            </pre>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Envie uma transferência ou cadastre um usuário acima para inspecionar o status HTTP e o JSON de resposta.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-6 xl:grid-cols-2 dark:border-slate-800">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Contas e Saldos em Memória ({simState.users.length})
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3">Titular</th>
                  <th className="py-2 pr-3">Tipo</th>
                  <th className="py-2 pr-3 text-right">@Version</th>
                  <th className="py-2 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {simState.users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="py-2.5 pr-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {user.fullName}
                      </p>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {user.document}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {user.userType}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      v{user.version}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatCurrency(user.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Extrato de Transações ({simState.transactions.length})
          </h3>
          {simState.transactions.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Nenhuma transferência registrada ainda. Experimente enviar R$ 150,00 de Ana Silva para Loja do João.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3">Origem → Destino</th>
                    <th className="py-2 pr-3">Idempotency-Key</th>
                    <th className="py-2 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {simState.transactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                        {tx.payerName} → {tx.payeeName}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {tx.idempotencyKey ?? '—'}
                      </td>
                      <td className="py-2.5 text-right font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                        {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
