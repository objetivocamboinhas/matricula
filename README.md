# Rematrícula — com assinatura Autentique

O responsável preenche o formulário no navegador (dados do aluno, responsável legal, responsável financeiro, forma de pagamento, saúde e autorização de imagem) e, ao concluir, é levado direto para a página de assinatura do Autentique. O documento gerado contém o Contrato de Rematrícula, o Termo de Declaração de Saúde e o Termo de Autorização de Imagem.

## Como funciona

1. `public/index.html` — formulário que o responsável preenche
2. `server.js` — recebe as respostas, preenche o `template.html` e cria o documento no Autentique via API (GraphQL)
3. A API retorna o link de assinatura (`assina.ae/...`) e o navegador redireciona o responsável para assinar na hora

## Diferenças em relação ao formulário de Termo de Saúde/Imagem

- **Dados acadêmicos**: matrícula atual, série atual, série/turno para o próximo ano letivo
- **Responsável financeiro (contratante)**: pode ser diferente do responsável legal — o formulário mostra os campos extras só quando marcado como "diferente"
- **Forma de pagamento**: valor, parcelas, vencimento, forma de cobrança e dados bancários (quando débito automático)
- **Contrato de Prestação de Serviços Educacionais** incluído como primeira página do documento a assinar

⚠️ **O texto do contrato em `template.html` é um modelo genérico** com cláusulas comuns (objeto, valor/pagamento, reajuste, cancelamento, LGPD, foro). Revise com o jurídico/administrativo da escola antes de usar com validade jurídica real — cada instituição pode ter cláusulas específicas (multas, condições de bolsa, política de cancelamento, etc.).

## Rodando localmente

Requisitos: Node.js 18 ou superior.

```bash
npm install
cp .env.example .env   # no Windows: copy .env.example .env
# edite o .env e cole sua chave da API
npm start
```

Abra http://localhost:3000

### Chave da API

Gere em: https://painel.autentique.com.br/perfil/api e cole no `.env` em `AUTENTIQUE_TOKEN`.

### Modo de teste (sandbox)

Com `AUTENTIQUE_SANDBOX=true` no `.env`, os documentos criados **não consomem créditos**, mas são apagados em alguns dias e não têm validade jurídica. Use para testar. Quando estiver tudo certo, mude para `AUTENTIQUE_SANDBOX=false`.

## Hospedagem gratuita (Render)

1. Crie uma conta em https://render.com (grátis)
2. Suba este projeto para um repositório no GitHub (sem o arquivo `.env`!)
3. No Render: **New → Web Service** → conecte o repositório
4. Configure:
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: **Free**
5. Em **Environment**, adicione as variáveis `AUTENTIQUE_TOKEN` e `AUTENTIQUE_SANDBOX`
6. Pronto — o Render dá uma URL pública (ex.: `https://seu-app.onrender.com`) para enviar aos responsáveis

Observação do plano free do Render: o serviço "dorme" após 15 min sem uso e o primeiro acesso demora ~30 s para acordar.

## Personalizações

- **Textos do contrato e das listas de doenças/condições**: edite `public/index.html` (formulário) e `template.html` (documento)
- **Assinatura da escola também**: já incluída em `signers` no `server.js` (ajuste o e-mail se necessário)
- **Custo Autentique**: criação de documento R$ 0,06 + assinatura via link R$ 0,013 (grátis se o responsável assinar com login Google/Microsoft/Facebook). Plano free: até 20 documentos/mês sem custo.

## Segurança

- Nunca exponha o `AUTENTIQUE_TOKEN` no frontend nem no GitHub (o `.gitignore` já ignora o `.env`)
- O link de assinatura é exclusivo do signatário — o site apenas redireciona o próprio responsável
