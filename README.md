# 🚀 logger.plugin.js - Diga Adeus ao console.log() Básico!

Sério, seu console parece uma feira?

Um monte de `console.log` perdido, um `[object Object]` aqui, um "teste" ali? Você não sabe o que é erro, o que é info, ou de onde veio aquela mensagem.

Vamos dar um jeito nisso. Este plugin é um **Logger JS 100% Vanilla** que te dá contexto e controle.

---

## ✨ Por que usar isso?

### 🏷️ Contexto Automático
Crie uma instância:

```javascript
new Logger('API')
```

E ele automaticamente prefixa tudo pra você.

### 🎚️ Controle de Nível Global
Defina quanto ruído você quer ver.

### 🎨 Cores Automáticas
Cada categoria recebe uma cor única no console.

### 🛠️ Ferramentas Pro
`logger.table()`, `logger.time()`, `logger.assert()` e mais.

### 🍃 Leve e Puro
JavaScript 100% Vanilla. Só copiar, colar e usar.

---

## 🏁 Como Começar (em 2 passos)

### Passo 1: Copie o arquivo
Coloque `logger.plugin.js` na pasta de utils/scripts.

### Passo 2: Importe o módulo

No seu HTML:

```html
<script src="main.js" type="module"></script>
```

No seu JS:

```javascript
import Logger from './utils/logger.plugin.js';
```

---

## 🚀 O “Pulo do Gato”: Como Usar

### 1. Crie instâncias por módulo

```javascript
import Logger from '../utils/logger.plugin.js';
const logger = new Logger('APIService');

export function fetchCoisas() {
    logger.info('Buscando coisas...');
}
```

```javascript
import Logger from '../utils/logger.plugin.js';
const logger = new Logger('Auth');

export function login() {
    logger.warn('Usuário tentou logar sem senha!');
}
```

### 2. Use no dia a dia

```javascript
logger.debug('Debug');
logger.info('Iniciado');
logger.warn('Atenção');
logger.error('Erro!');
logger.table([{ id: 1 }, { id: 2 }]);
logger.time('loop');
for (let i = 0; i < 10000; i++) {}
logger.timeEnd('loop');
logger.assert(1 === 2, 'Erro!');
```

---

## 3. Controle Global

```javascript
import Logger from './utils/logger.plugin.js';

Logger.setGlobalLevel('DEBUG');

// Produção:
// Logger.setGlobalLevel('WARN');

// Modo pânico:
// Logger.setGlobalLevel('NONE');
```

---

## 📚 Guia Rápido (API)

### Níveis

- **DEBUG (0)** – Tudo  
- **INFO (1)** – Info, Warn, Error  
- **WARN (2)** – Warn, Error  
- **ERROR (3)** – Apenas erros  
- **NONE (4)** – Silêncio total  

### Métodos da Instância

```javascript
logger.debug()
logger.info()
logger.warn()
logger.error()
logger.table()
logger.trace()
logger.time()
logger.timeEnd()
logger.assert()
logger.group()
logger.groupCollapsed()
logger.groupEnd()
```

### Métodos Globais

```javascript
Logger.setGlobalLevel()
Logger.disable()
Logger.enable()
```

