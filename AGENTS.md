# Regras do Projeto — Padrão VL Tech Studio

Este repositório segue o **Padrão Oficial de Engenharia e Design da VL Tech** para sites e landing pages interativas de alta conversão e estética Awwwards.

## Regras Obrigatórias

1. **Briefing & Assets Antes de Codar:**
   - No início de qualquer novo projeto (ou seção grande), **sempre** valide com o usuário: nomes exatos e cargos permitidos, links reais (WhatsApp/redes/domínio), logos, fotos reais, vídeos e referências visuais antes de escrever código.
   - Nunca invente números de WhatsApp (`5511999999999`), URLs fictícias ou biografias não autorizadas.
2. **Ativar a Skill do Projeto:**
   - Sempre leia `.agents/skills/vl-tech-web-studio/SKILL.md` antes de criar/refatorar seções interativas, animações GSAP, cenas 3D (Three.js/CSS 3D) ou adaptar referências da **21st.dev**.
3. **Performance Real 60/120fps:**
   - Use `position: sticky` nativo + GSAP `scrub` (evite `ScrollTrigger pin` com `<iframe>`).
   - Use `body { overflow-x: clip }` (nunca `overflow-x: hidden`, que quebra `sticky`).
   - Zero `filter: blur()` animado, zero `getBoundingClientRect()` em `scroll`/`mousemove`/`rAF`, *idle sleep* e `IntersectionObserver` + `visibilitychange` em todos os loops `rAF`/WebGL.
4. **Padrão Blindado (AppSec):**
   - Zero `<script>` inline (use `js/boot-flag.js`), CSP estrito sem `'unsafe-inline'` em `script-src`, hashes SRI `sha384` em todas as CDNs, `sandbox` em `<iframe>`, zero `innerHTML` em JS, `.vercelignore` protegendo arquivos internos e `target="_blank" rel="noopener noreferrer"` em todos os links externos.
5. **Assinatura Oficial VL Tech:**
   - Mantenha a barra `.vl-tech-credit-bar` ("Created by VL Tech") após o `</footer>` em todas as páginas, sem alterar o footer do cliente.
6. **Auditoria Final (Segurança 5/5 + Pré-Entrega 10/10):**
   - Antes do deploy, valide os 5 pilares de segurança (Auth/RBAC/IDOR, Argon2id/bcrypt >= 12, Rate Limiting 429, RLS em 100% das tabelas e criptografia/env secrets) e os 10 itens pré-entrega (pixels após 1ª interação, WebP + lazy loading, zero CLS, meta tags/canonical por página, Open Graph, JSON-LD, responsividade total, zero vestígios de IA/placeholders, Lighthouse/PageSpeed e checklist final).
7. **Referências Visuais (21st.dev & Profetize.ai):**
   - Ao desenhar seções e interações, busque referências inspiradas em **21st.dev** (componentes/motion) e **Profetize.ai** (estrutura de seções e conversão), convertendo sempre para a arquitetura modular VL Tech sem colar `.tsx` solto nem inventar links/códigos inexistentes.
