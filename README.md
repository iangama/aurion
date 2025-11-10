AURION – Nível 17
=================

Descrição Geral
---------------
Aurion é um sistema full-stack de observabilidade distribuída desenvolvido com foco em microserviços, métricas e traces em tempo real.
Integra back-end Node.js, Prometheus, Jaeger e um front-end React unificado em um painel visual moderno.

Arquitetura
------------
• Gateway (Node.js / Express) – coordena as requisições entre serviços e expõe métricas Prometheus.
• Users Service – CRUD simples de usuários com métricas e rastreamento via OpenTelemetry.
• Orders Service – CRUD de pedidos com métricas e rastreamento distribuído.
• Prometheus – coleta e armazena métricas expostas pelos serviços.
• Jaeger – exibe traces distribuídos gerados pelos serviços (via OTLP HTTP).
• Web (React + Vite) – dashboard moderno para monitorar health, métricas e traces via API Gateway.

Tecnologias Principais
----------------------
- Node.js 20
- Express 4.19
- React 18 + Vite 5
- OpenTelemetry SDK 0.52.x
- Prometheus 2.55
- Jaeger All-in-One 1.57
- Docker Compose

Principais Funcionalidades
--------------------------
✓ Dashboard unificado de observabilidade.
✓ Health check e métricas Prometheus (/metrics).
✓ Rastreamento distribuído via Jaeger (OTLP).
✓ Integração de múltiplos serviços (users + orders).
✓ Testes de carga com autocannon.
✓ Infraestrutura totalmente containerizada.

Execução
---------
1. Crie o arquivo `.env` com as variáveis padrão (portas e OTEL endpoint).
2. Execute:
   docker compose -f infra/docker-compose.yml -p aurion up -d --build
3. Acesse:
   - Frontend: http://localhost:5173
   - Gateway API: http://localhost:8080
   - Prometheus: http://localhost:9091
   - Jaeger UI: http://localhost:16686

Comandos de Teste de Carga
--------------------------
docker compose -f infra/docker-compose.yml -p aurion exec gateway npm run load:users
docker compose -f infra/docker-compose.yml -p aurion exec gateway npm run load:orders:create
docker compose -f infra/docker-compose.yml -p aurion exec gateway npm run load:mix

Resultado Esperado
------------------
• Visualização de serviços Jaeger via gateway proxy.
• Métricas Prometheus acessíveis e atualizadas.
• Traces distribuídos gerados automaticamente.
• Painel React interativo e responsivo.
• Testes de carga bem-sucedidos, gerando dados para observabilidade.

Autor
------
Ian Gama (@iangama)
Estágio – Prodabel
Projeto de portfólio para progressão de níveis (Nível 17)
