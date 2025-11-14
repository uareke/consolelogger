// main.js
// Importe o plugin Logger
import Logger from './logger.plugin.js';

console.log('%c--- Teste do Logger Plugin Carregado ---', 'color: green; font-size: 16px;');

// --- 1. Controle de Nível Global ---
// Tente mudar de 'DEBUG' para 'WARN' e veja os logs 'info' e 'debug' sumirem.
Logger.setGlobalLevel('NONE'); // Níveis: DEBUG, INFO, WARN, ERROR, NONE

// --- 2. Crie Instâncias por Módulo ---
// Note como cada um recebe uma cor única automaticamente.
const apiLogger = new Logger('APIService');
const authLogger = new Logger('Auth');
const uiLogger = new Logger('UI-Component');

// --- 3. Teste os Diferentes Níveis ---
apiLogger.debug('Dados de debug, ex: config da requisição', { headers: '...' });
apiLogger.info('Iniciando fetch de usuários...');
apiLogger.warn('A API demorou 300ms+ para responder.');
apiLogger.error('Falha ao buscar usuários', new Error('Network Error 500'));

authLogger.info('Usuário tentando login...');
authLogger.debug('Dados do formulário', { user: 'email@teste.com' });

// --- 4. Teste os Métodos Utilitários ---

// .table()
const users = [
    { id: 1, name: 'Alice', email: 'alice@email.com' },
    { id: 2, name: 'Bob', email: 'bob@email.com' }
];
apiLogger.groupCollapsed('Dados de Usuários (Tabela)');
apiLogger.table(users);
apiLogger.groupEnd();

// .time() e .timeEnd()
uiLogger.time('render-component');
// Simula um processamento
let a = 0;
for (let i = 0; i < 100000; i++) {
    a += i;
}
uiLogger.timeEnd('render-component');

// .assert()
uiLogger.groupCollapsed('Testes de Asserção');
uiLogger.info('Testando asserções... (só deve logar a falha)');
const userRole = 'guest';
uiLogger.assert(userRole === 'admin', 'Falha: Usuário deveria ser admin!', { userRole });
uiLogger.assert(1 === 1, 'Isso não vai aparecer');
uiLogger.groupEnd();

// .trace()
function fazAlgumaCoisa() {
    function outraCoisa() {
        authLogger.trace('Rastreando a chamada da função');
    }
    outraCoisa();
}
fazAlgumaCoisa();

// --- 5. Teste o Nível Global ---
console.log('%c--- Mudando Nível Global para ERROR ---', 'color: red; font-size: 16px;');
//Logger.setGlobalLevel('NONE');

apiLogger.debug('Este log DEBUG não deve aparecer.');
apiLogger.info('Este log INFO não deve aparecer.');
apiLogger.warn('Este log WARN não deve aparecer.');
apiLogger.error('Este log ERROR DEVE aparecer.');

console.log('%c--- Fim do Teste ---', 'color: green; font-size: 16px;');