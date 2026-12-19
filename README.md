# Team Ribeiro — Treinador Samuel Ribeiro

Landing page institucional e de alta conversão desenvolvida para o treinador **Samuel Ribeiro** e sua equipe **Team Ribeiro** ([@treinador_samuelribeiro](https://www.instagram.com/treinador_samuelribeiro/)).

O projeto segue o padrão de performance 60/120fps e segurança blindada (CSP estrito, SRI `sha384`, zero `innerHTML`, zero `<script>` inline, WebP otimizado e JSON-LD).

---

## Destaques & Funcionalidades

- **Hero Cinematográfico:** Vídeo em loop otimizado (`faststart`, sem áudio) com fallback para iOS/Low Power Mode e métricas de autoridade.
- **Metodologia & Planilha no App:** Demonstração visual da periodização individualizada, RPE e progressão de cargas.
- **Módulo 3D Interativo (Three.js WebGL):**
  - Análise cinemática 360° do Levantamento Terra (*Deadlift*) nas 3 fases (Setup, Tração e Lockout).
  - Presets de câmera (3D, Lateral, Frontal), scrubber manual, vetores de força, execução contínua independente de Hz (`dt`), HUD ocultável (`localStorage` + tecla `H`), pré-compilação de shaders, pausa automática fora da tela/aba oculta e fallback visual sem WebGL.
- **Planos de Consultoria (Checkout Prime Coaching):**
  - **Plano Bronze** (Trimestral — R$ 540 / até 3x com juros)
  - **Plano Silver** (Semestral — R$ 900 / até 6x com juros)
  - **Plano Gold VIP** (Anual — R$ 1.600 / até 12x com juros)
- **Resultados Antes & Depois:** Carrossel 3D interativo com 6 casos reais e slider comparativo.
- **Objetivos & Feedbacks:** Cards clicáveis para WhatsApp por objetivo e galeria de 8 relatos reais com Lightbox acessível por teclado.
- **FAQ Interativo:** Accordion de dúvidas frequentes.

---

## Tecnologias & Segurança

- **HTML5 Semântico + SEO + Open Graph + JSON-LD**
- **Tailwind CSS compilado estaticamente** (`css/tailwind.min.css`, zero runtime CDN) + Design System (`css/style.css`)
- **JavaScript ES6+ sem `innerHTML`** (`js/boot-flag.js`, `js/biomechanics3d.js`, `js/main.js`)
- **GSAP 3.12.5 + ScrollTrigger**, **Three.js r128 + OrbitControls** e **Lucide 0.469.0** via `cdn.jsdelivr.net` com integridade **SRI `sha384`**
- **Headers de Segurança (`vercel.json`)**: CSP estrito sem `'unsafe-inline'` em `script-src`, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`.

---

## Estrutura de Arquivos

```text
TRteam/
├── assets/
│   ├── images/
│   │   ├── coach/            # Retrato Samuel Ribeiro (WebP) e capa OG (JPG)
│   │   ├── feedbacks/        # Prints reais de alunos otimizados em WebP
│   │   ├── objetivos/        # Cards de objetivos em WebP
│   │   └── transformacoes/   # 6 pares de Antes e Depois em WebP
│   ├── logo/                 # Logo oficial (WebP) e favicon (PNG)
│   └── videos/               # Vídeo hero em loop otimizado (MP4)
├── css/
│   ├── sections/
│   │   └── vl-tech-credit-bar.css
│   ├── style.css
│   └── tailwind.min.css
├── js/
│   ├── biomechanics3d.js
│   ├── boot-flag.js
│   └── main.js
├── scripts/
│   └── dev-server.mjs        # Servidor local loopback com headers CSP
├── index.html
├── vercel.json
├── .vercelignore
└── .gitignore
```

---

## Como Executar Localmente

```bash
node scripts/dev-server.mjs
```

Acesse `http://127.0.0.1:4173`.

---

## Treinador Samuel Ribeiro

- **Instagram:** [@treinador_samuelribeiro](https://www.instagram.com/treinador_samuelribeiro/)
- **WhatsApp:** [+55 (35) 9865-7628](https://wa.me/553598657628)

© 2026 Team Ribeiro. Todos os direitos reservados.
