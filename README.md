# Blog de Xandekk

Meu diário de programação — migrado de Jekyll (Ruby) para uma arquitetura estática moderna com **React, TypeScript, Vite, Tailwind CSS e Markdown**, preservando integralmente o design inspirado no tema Chirpy, todos os artigos, imagens, URLs permanentes, busca, comentários via Giscus e SEO completo para **GitHub Pages**.

## Recursos

- **Conteúdo em Markdown puro** (`content/posts/` e `content/pages/`) sem Ruby, Jekyll ou Liquid.
- **URLs permanentes preservadas**: `/`, `/posts/:slug/`, `/categories/:slug/`, `/tags/:slug/`, `/archives/`, `/about/`.
- **Pré-renderização estática (SSG)** no build para cada rota com `<title>`, `<meta description>`, `<link rel="canonical">`, Open Graph, Twitter Cards e dados estruturados **Schema.org JSON-LD**.
- **SEO & Sindicação**: geração automática de `sitemap.xml`, `feed.xml` (Atom), `robots.txt` e `404.html`.
- **Tema claro e escuro** persistente e sincronizado automaticamente com os comentários **Giscus**.
- **Busca instantânea**, paginação, sumário (TOC) interativo, destaque de sintaxe (incluindo GDScript) com botão copiar código, embeds responsivos do YouTube (`::youtube[ID]`) e lightbox de imagens.

## Como adicionar um novo artigo

Crie um arquivo Markdown em `content/posts/` seguindo o padrão `AAAA-MM-DD-slug-do-artigo.md`:

```markdown
---
title: "Título do Artigo"
date: 2026-07-12
categories: [TypeBubbleX]
tags: [typebubblex, godot-engine, devlogs]
description: "Resumo opcional para SEO e listagem."
image:
  path: /assets/img/minha-capa.png
  alt: "Descrição da imagem"
---

Escreva o conteúdo em Markdown aqui.

Para incorporar um vídeo do YouTube, use:

::youtube[ID_DO_VIDEO]
```

Ao salvar o arquivo, o blog atualiza automaticamente listagens, paginação, categorias, tags, arquivos, busca, `sitemap.xml` e `feed.xml`.

## Comandos

```bash
npm install      # Instala as dependências
npm run dev      # Servidor de desenvolvimento em http://localhost:3000
npm run build    # Type-check + build Vite + pré-renderização estática + validação de links/imagens
npm run preview  # Pré-visualiza a pasta dist/ localmente
npm run lint     # Valida TypeScript e scripts de build
```

## Publicação no GitHub Pages

O workflow `.github/workflows/pages-deploy.yml` compila e publica automaticamente a pasta `dist/` no GitHub Pages usando Node.js 22.

- **Domínio personalizado (`xandekk.com`)**: `VITE_BASE_PATH` usa `/` por padrão e `public/CNAME` garante a preservação do domínio em `dist/CNAME`.
- **Subcaminho de repositório**: caso deseje publicar em `https://<usuario>.github.io/<repo>/`, defina `VITE_BASE_PATH=/<repo>/`.
