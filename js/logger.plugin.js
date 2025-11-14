/**
 * logger.plugin.js
 * * Um plugin de Logger modular e robusto em JavaScript puro.
 * Permite a criação de instâncias de logger por contexto (módulo/categoria)
 * e controle de nível de log global para depuração em produção/desenvolvimento.
 */

/**
 * Níveis de log com ordem de prioridade.
 * Somente logs com nível >= ao globalLevel serão exibidos.
 * @readonly
 * @enum {number}
 */
const LogLevel = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
    NONE: 4 // Desativa todos os logs
};

/**
 * Classe Logger
 *
 * @example
 * // Em um arquivo (ex: api.service.js)
 * import Logger from './logger.plugin.js';
 * const logger = new Logger('APIService');
 *
 * // Em outro arquivo (ex: auth.controller.js)
 * import Logger from './logger.plugin.js';
 * const logger = new Logger('AuthController');
 *
 * // Controle global (ex: no main.js)
 * Logger.setGlobalLevel('INFO'); // Oculta logs 'DEBUG' em todo o app
 * Logger.disable(); // Desativa todos
 */
class Logger {

    // --- Controle Estático Global ---

    /**
     * Define o nível de log global para todas as instâncias.
     * Útil para desativar logs 'DEBUG' em produção.
     * @type {number}
     */
    static #globalLevel = LogLevel.DEBUG;

    /**
     * Mapeia nomes de nível para seus valores numéricos.
     */
    static LogLevel = LogLevel;

    /**
     * Define o nível de log global.
     * @param {('DEBUG'|'INFO'|'WARN'|'ERROR'|'NONE')} levelName - O nome do nível.
     */
    static setGlobalLevel(levelName) {
        const level = LogLevel[levelName.toUpperCase()];
        if (level !== undefined) {
            this.#globalLevel = level;
            console.log(`%c[Logger]`, `color: purple; font-weight: bold;`, `Nível de log global definido para: ${levelName}`);
        } else {
            console.warn(`[Logger] Nível de log global inválido: ${levelName}`);
        }
    }

    /** Atalho para desativar todos os logs. */
    static disable() {
        this.setGlobalLevel('NONE');
    }

    /** Atalho para reativar logs no nível padrão (DEBUG). */
    static enable() {
        this.setGlobalLevel('DEBUG');
    }

    // --- Propriedades da Instância ---

    /** @type {string} */
    #category;

    /** @type {string} */
    #categoryStyle;

    /** @type {boolean} */
    #isActive;

    /**
     * Cria uma nova instância de Logger para um módulo específico.
     * @param {string} category - O nome do módulo/contexto (ex: 'API', 'Auth').
     * @param {object} [options] - Opções de configuração.
     * @param {boolean} [options.isActive=true] - Desativa esta instância específica.
     */
    constructor(category, options = {}) {
        this.#category = category || 'App';
        this.#isActive = options.isActive !== undefined ? options.isActive : true;
        this.#categoryStyle = this.#generateCategoryStyle(this.#category);
    }

    // --- Métodos de Log Públicos ---

    /**
     * Loga uma mensagem de nível DEBUG.
     * (Logs de baixo nível para depuração detalhada).
     */
    debug(...messages) {
        this.#logInternal(LogLevel.DEBUG, 'color: gray;', messages);
    }

    /**
     * Loga uma mensagem de nível INFO.
     * (Informações gerais do fluxo da aplicação).
     */
    info(...messages) {
        this.#logInternal(LogLevel.INFO, 'color: #007bff;', messages);
    }

    /**
     * Loga uma mensagem de nível WARN.
     * (Alertas sobre possíveis problemas ou fluxos inesperados).
     */
    warn(...messages) {
        this.#logInternal(LogLevel.WARN, 'color: #ffc107;', messages);
    }

    /**
     * Loga uma mensagem de nível ERROR.
     * (Erros capturados que não pararam a aplicação).
     */
    error(...messages) {
        this.#logInternal(LogLevel.ERROR, 'color: #dc3545;', messages);
    }

    // --- Métodos de Utilitários de Console ---

    /**
     * Exibe dados tabulares de forma clara.
     * @param {*} data - O array ou objeto a ser exibido.
     * @param {string[]} [columns] - Colunas a serem incluídas (opcional).
     */
    table(data, columns) {
        if (!this.#shouldLog(LogLevel.INFO)) return;
        
        console.groupCollapsed(`%c[${this.#category}] %cTabela:`, this.#categoryStyle, 'font-weight: normal;');
        console.table(data, columns);
        console.groupEnd();
    }

    /**
     * Loga um 'Assertion' que só é exibido se a condição for falsa.
     * @param {boolean} condition - A condição a ser verificada.
     */
    assert(condition, ...messages) {
        if (!this.#shouldLog(LogLevel.ERROR)) return;
        
        // O `console.assert` nativo já lida com a condição,
        // mas precisamos prefixar nossa mensagem.
        const assertionMessage = `[${this.#category}] Falha na Asserção:`;
        console.assert(condition, assertionMessage, ...messages);
    }

    /**
     * Mostra o stack trace completo de onde o método foi chamado.
     * @param {string} [label='Trace'] - Um rótulo para o trace.
     */
    trace(label = 'Trace') {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        
        console.groupCollapsed(`%c[${this.#category}] %cTrace: ${label}`, this.#categoryStyle, 'font-weight: normal;');
        console.trace(`Stack trace de '${this.#category}'`);
        console.groupEnd();
    }

    // --- Métodos de Tempo ---

    /**
     * Inicia um temporizador com um rótulo.
     * O rótulo é automaticamente prefixado com a categoria.
     * @param {string} label - O nome do temporizador.
     */
    time(label) {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        console.time(this.#getTimerLabel(label));
    }

    /**
     * Para um temporizador e loga o resultado.
     * @param {string} label - O nome do temporizador (deve ser o mesmo de `time`).
     */
    timeEnd(label) {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        console.timeEnd(this.#getTimerLabel(label));
    }

    // --- Métodos de Agrupamento ---

    /**
     * Cria um novo grupo de log recuado.
     * @param {string} label - O nome do grupo.
     */
    group(label = 'Grupo') {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        console.group(`%c[${this.#category}] %c${label}`, this.#categoryStyle, 'font-weight: normal;');
    }

    /**
     * Cria um novo grupo de log recuado e "fechado" (collapsed).
     * @param {string} label - O nome do grupo.
     */
    groupCollapsed(label = 'Grupo') {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        console.groupCollapsed(`%c[${this.#category}] %c${label}`, this.#categoryStyle, 'font-weight: normal;');
    }

    /**
     * Fecha o grupo de log atual.
     */
    groupEnd() {
        if (!this.#shouldLog(LogLevel.DEBUG)) return;
        console.groupEnd();
    }

    // --- Lógica Interna Privada ---

    /**
     * Verifica se uma mensagem deve ser logada com base nos níveis.
     * @param {LogLevel} level - O nível da mensagem.
     * @returns {boolean}
     */
    #shouldLog(level) {
        return this.#isActive && level >= Logger.#globalLevel;
    }

    /**
* Formata e envia a mensagem para o console nativo.
     * @param {LogLevel} level - O nível da mensagem.
     * @param {string} levelStyle - O estilo CSS para o nível.
     * @param {any[]} messages - Os argumentos a serem logados.
     */
    #logInternal(level, levelStyle, messages) {
        if (!this.#shouldLog(level)) {
            return;
        }

        const levelName = (Object.keys(LogLevel).find(key => LogLevel[key] === level) || 'LOG');
        const levelPrefix = `%c[${levelName.padEnd(5)}]`;
        const categoryPrefix = `%c[${this.#category}]`;

        // Seleciona o método de console correto
        const logMethod = 
            (level === LogLevel.ERROR && console.error) ||
            (level === LogLevel.WARN && console.warn) ||
            (level === LogLevel.INFO && console.info) ||
            console.log; // Default para debug e outros

        logMethod(
            `${categoryPrefix} ${levelPrefix}`,
            this.#categoryStyle,
            levelStyle,
            ...messages
        );
    }

    /**
     * Gera um estilo CSS HSL semi-único e consistente para a categoria.
     * @param {string} category - O nome da categoria.
     * @returns {string} - Uma string de estilo CSS.
     */
    #generateCategoryStyle(category) {
        let hash = 0;
        for (let i = 0; i < category.length; i++) {
            hash = category.charCodeAt(i) + ((hash << 5) - hash);
        }
        const h = hash % 360;
        return `color: hsl(${h}, 70%, 50%); font-weight: bold;`;
    }

    /**
     * Cria um rótulo de temporizador único para esta instância.
     * @param {string} label 
     * @returns {string}
     */
    #getTimerLabel(label) {
        return `${this.#category}::${label}`;
    }
}

export default Logger;