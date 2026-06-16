# ClipDiário

Sistema de clipping diário de notícias brasileiras com painel do operador e jornalzinho público.

## Estrutura

```
clipdiario/
├── netlify.toml                   # Configuração do Netlify
├── package.json
├── public/
│   ├── index.html                 # Redireciona para edição mais recente
│   ├── admin/
│   │   └── index.html             # Painel do operador (protegido por chave)
│   └── edicao/
│       └── index.html             # Jornalzinho público
└── netlify/
    └── functions/
        ├── buscar-noticias.js     # Busca na GNews API
        ├── salvar-clipping.js     # Salva edição do dia (Netlify Blobs)
        ├── ler-clipping.js        # Lê uma edição por data
        └── listar-edicoes.js      # Lista todas as edições
```

## URLs

| Endereço | O quê |
|---|---|
| `seusite.netlify.app/` | Redireciona para a edição mais recente |
| `seusite.netlify.app/edicao/2025-06-16` | Edição de um dia específico |
| `seusite.netlify.app/admin/` | Painel do operador |

## Deploy no Netlify

### 1. Crie o repositório no GitHub

```bash
git init
git add .
git commit -m "ClipDiário inicial"
gh repo create clipdiario --public --push --source=.
```

### 2. Conecte ao Netlify

- Acesse [app.netlify.com](https://app.netlify.com)
- "Add new site" → "Import an existing project" → GitHub
- Selecione o repositório
- **Build command:** (deixe vazio)
- **Publish directory:** `public`
- Clique em **Deploy**

### 3. Configure as variáveis de ambiente

No painel do Netlify: **Site configuration → Environment variables**

| Variável | Valor | Onde obter |
|---|---|---|
| `GNEWS_API_KEY` | Sua chave da GNews | [gnews.io](https://gnews.io) — plano gratuito inclui 100 req/dia |
| `ADMIN_KEY` | Uma senha forte | Invente uma: `minhachave2025` |

### 4. Habilite o Netlify Blobs

O Netlify Blobs é ativado automaticamente quando você faz o primeiro deploy com as functions. Não precisa configurar nada extra — o storage é gratuito e incluído em todos os planos.

### 5. Acesse o painel

```
https://seusite.netlify.app/admin/
```

Quando solicitado, insira a `ADMIN_KEY` que você configurou.

---

## Como usar

### Operador (redação)

1. Abra `/admin/`
2. Selecione a fonte (G1, Folha, Valor, etc.)
3. Digite uma palavra-chave opcional
4. Clique em **Buscar**
5. Marque as notícias que farão parte do clipping
6. Ajuste o título da edição (opcional)
7. Clique em **Publicar edição**
8. Copie o link gerado e compartilhe

### Leitores

- **Edição de hoje:** `https://seusite.netlify.app/` ou `/edicao/`
- **Edição anterior:** `/edicao/2025-06-15` (qualquer data no formato YYYY-MM-DD)
- A barra superior do jornalzinho mostra as últimas 14 edições para navegar

---

## Limites do plano gratuito

| Recurso | Limite gratuito | Comportamento do sistema |
|---|---|---|
| GNews API | 100 req/dia | Cada busca = 1 req |
| Netlify Functions | 125.000 invocações/mês | ~4.000/dia, suficiente |
| Netlify Blobs | 10 GB storage | ~90 dias de histórico |
| Netlify bandwidth | 100 GB/mês | Suficiente para clipping interno |

---

## Personalização

### Trocar o nome do veículo

Em `public/edicao/index.html` e `public/admin/index.html`, procure por `ClipDiário` e substitua.

### Adicionar proteção de senha no `/admin/`

O sistema já pede a `ADMIN_KEY` na primeira visita e salva no `localStorage`. Para proteção mais robusta, crie um arquivo `public/admin/_redirects` com autenticação Netlify Identity.

### Adicionar novas fontes de mídia

Em `public/admin/index.html`, na tag `<select id="fonte">`, adicione:
```html
<option value="seuportal.com.br">Nome do Portal</option>
```

O domínio deve ser o mesmo da URL das notícias que aparece no GNews.
