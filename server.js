require('dotenv').config();
const express = require('express');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const path = require('path');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const limiteEnvio = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' },
});

const TEMPLATE = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const API_URL = 'https://api.autentique.com.br/v2/graphql';

// Escapa HTML para evitar que dados do formulário quebrem o documento
const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const simNao = (v) => (v === 'sim' ? 'SIM' : 'NÃO');
const seNao = (v, texto) => (v === 'sim' && texto && String(texto).trim() ? texto : '—');
const lista = (v) => (Array.isArray(v) && v.length ? v.join(', ') : '—');
const ou = (v) => (v && String(v).trim() ? v : '—');
const dataBr = (v) => {
  if (!v) return '—';
  const [ano, mes, dia] = String(v).split('-');
  return dia && mes && ano ? `${dia}/${mes}/${ano}` : v;
};

function montarDados(b) {
  const finMesmo = b.fin_mesmo === 'sim';

  return {
    // Dados do aluno
    aluno_nomealuno: b.aluno_nomealuno,
    aluno_nascimento: dataBr(b.aluno_nascimento),
    aluno_sexo: b.aluno_sexo,
    aluno_matriculaanterior: ou(b.aluno_matriculaanterior),
    aluno_serieatual: ou(b.aluno_serieatual),
    aluno_serienova: b.aluno_serienova,
    aluno_turno: b.aluno_turno,
    aluno_tiposg: ou(b.aluno_tiposg),
    aluno_planodesaude: ou(b.aluno_planodesaude),
    aluno_planotipo: ou(b.aluno_planotipo),
    aluno_planonumero: ou(b.aluno_planonumero),
    aluno_medico: ou(b.aluno_medico),
    aluno_medicotel: ou(b.aluno_medicotel),
    // Responsável legal
    respa_nome: b.respa_nome,
    respa_rg: b.respa_rg,
    respa_expedidor: b.respa_expedidor,
    respa_cpf: b.respa_cpf,
    respa_telefone: b.respa_telefone,
    respa_email: b.respa_email,
    respa_endereco: b.respa_endereco,
    respa_cidade: b.respa_cidade,
    respa_cep: b.respa_cep,
    respa_uf: b.respa_uf,
    // Responsável financeiro (contratante) — repete os dados do legal se for o mesmo
    fin_nome: finMesmo ? b.respa_nome : b.fin_nome,
    fin_cpf: finMesmo ? b.respa_cpf : b.fin_cpf,
    fin_rg: finMesmo ? b.respa_rg : b.fin_rg,
    fin_expedidor: finMesmo ? b.respa_expedidor : b.fin_expedidor,
    fin_profissao: finMesmo ? '—' : ou(b.fin_profissao),
    fin_telefone: finMesmo ? b.respa_telefone : b.fin_telefone,
    fin_email: finMesmo ? b.respa_email : b.fin_email,
    fin_endereco: finMesmo ? b.respa_endereco : b.fin_endereco,
    fin_cidade: finMesmo ? b.respa_cidade : b.fin_cidade,
    fin_cep: finMesmo ? b.respa_cep : b.fin_cep,
    fin_uf: finMesmo ? b.respa_uf : b.fin_uf,
    // Pagamento
    pagamento_valor: b.pagamento_valor,
    pagamento_parcelas: b.pagamento_parcelas,
    pagamento_vencimento: b.pagamento_vencimento,
    pagamento_forma: b.pagamento_forma,
    pagamento_desconto: simNao(b.pagamento_desconto),
    debito_banco: ou(b.debito_banco),
    debito_agencia: ou(b.debito_agencia),
    debito_conta: ou(b.debito_conta),
    debito_titular: ou(b.debito_titular),
    // Contatos de emergência
    parentesco1_nome: b.parentesco1_nome,
    parentesco1_tipo: b.parentesco1_tipo,
    parentesco1_tel: b.parentesco1_tel,
    parentesco2_nome: ou(b.parentesco2_nome),
    parentesco2_tipo: ou(b.parentesco2_tipo),
    parentesco2_tel: ou(b.parentesco2_tel),
    // Saúde
    aluno_febre: ou(b.aluno_febre),
    aluno_febreremedio: ou(b.aluno_febreremedio),
    medicamentosn: simNao(b.medicamentosn),
    aluno_medicamento: seNao(b.medicamentosn, b.aluno_medicamento),
    tratamentosn: simNao(b.tratamentosn),
    tratamento_qual: seNao(b.tratamentosn, b.tratamento_qual),
    alergicosn: simNao(b.alergicosn),
    alergico_texto: seNao(b.alergicosn, b.alergico_texto),
    doencacontagiosasn: simNao(b.doencacontagiosasn),
    doencas_contagiosas: b.doencacontagiosasn === 'sim' ? lista(b.doencas_contagiosas) : '—',
    doenca_outras: seNao(b.doencacontagiosasn, b.doenca_outras),
    doencas_quando: seNao(b.doencacontagiosasn, b.doencas_quando),
    doencacongenitasn: simNao(b.doencacongenitasn),
    doencacongenita_qual: seNao(b.doencacongenitasn, b.doencacongenita_qual),
    doencacronicasn: simNao(b.doencacronicasn),
    doencas_cronicas: b.doencacronicasn === 'sim' ? lista(b.doencas_cronicas) : '—',
    insulinasn: simNao(b.insulinasn),
    cronica_outras: seNao(b.doencacronicasn, b.cronica_outras),
    condicaoespecialsn: simNao(b.condicaoespecialsn),
    condicoes: b.condicaoespecialsn === 'sim' ? lista(b.condicoes) : '—',
    condicao_especificar: seNao(b.condicaoespecialsn, b.condicao_especificar),
    atendimentosn: simNao(b.atendimentosn),
    atendimentos: b.atendimentosn === 'sim' ? lista(b.atendimentos) : '—',
    atendimento_tempo: seNao(b.atendimentosn, b.atendimento_tempo),
    outras_informacoes: ou(b.outras_informacoes),
    hospital_preferencia: ou(b.hospital_preferencia),
    atividadefisicasn: b.atividadefisicasn === 'sim' ? 'POSSUI' : 'NÃO POSSUI',
    // Termo de autorização de imagem
    autoriza: b.autoriza === 'sim' ? 'AUTORIZO' : 'NÃO AUTORIZO',
    marca_autorizo: b.autoriza === 'sim' ? 'X' : '  ',
    marca_nao_autorizo: b.autoriza === 'sim' ? '  ' : 'X',
    // Data por extenso
    getdate: 'Niterói, ' + new Date().toLocaleDateString('pt-BR', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo',
    }),
  };
}

function preencherTemplate(dados) {
  let html = TEMPLATE;
  for (const [chave, valor] of Object.entries(dados)) {
    html = html.split('{{' + chave + '}}').join(esc(valor));
  }
  return html;
}

app.post('/api/enviar', limiteEnvio, async (req, res) => {
  try {
    const b = req.body || {};
    const finMesmo = b.fin_mesmo === 'sim';

    const obrigatorios = [
      'aluno_nomealuno', 'aluno_nascimento', 'aluno_sexo', 'aluno_serienova', 'aluno_turno',
      'respa_nome', 'respa_cpf', 'respa_rg', 'respa_expedidor', 'respa_telefone', 'respa_email',
      'respa_endereco', 'respa_cidade', 'respa_cep', 'respa_uf',
      'pagamento_valor', 'pagamento_parcelas', 'pagamento_vencimento', 'pagamento_forma', 'pagamento_desconto',
      'parentesco1_nome', 'parentesco1_tipo', 'parentesco1_tel', 'autoriza', 'aceite_contrato',
    ];
    if (!finMesmo) {
      obrigatorios.push(
        'fin_nome', 'fin_cpf', 'fin_rg', 'fin_expedidor', 'fin_telefone', 'fin_email',
        'fin_endereco', 'fin_cidade', 'fin_cep', 'fin_uf',
      );
    }
    if (b.pagamento_forma === 'Débito automático em conta') {
      obrigatorios.push('debito_banco', 'debito_agencia', 'debito_conta', 'debito_titular');
    }
    for (const campo of obrigatorios) {
      if (!b[campo] || !String(b[campo]).trim()) {
        return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios (' + campo + ').' });
      }
    }

    const html = preencherTemplate(montarDados(b));
    const sandbox = process.env.AUTENTIQUE_SANDBOX === 'true';
    const nomeAssinante = finMesmo ? b.respa_nome : b.fin_nome;

    const operations = JSON.stringify({
      query: `mutation($document: DocumentInput!, $signers: [SignerInput!]!, $file: Upload!) {
        createDocument(sandbox: ${sandbox}, document: $document, signers: $signers, file: $file) {
          id
          signatures { public_id name link { short_link } }
        }
      }`,
      variables: {
        document: { name: 'Contrato de Rematrícula - ' + b.aluno_nomealuno },
        signers: [
          // Sem "email": a API retorna o link de assinatura, que abrimos
          // direto no navegador do responsável (assina na hora). Com
          // "email" preenchido, o Autentique NÃO devolve esse link — por
          // isso o responsável fica só com o link direto.
          { name: nomeAssinante, action: 'SIGN' },
          { name: 'Instituto Cultural Autor da Vida LTDA', email: 'contratos@objetivocamboinhas.com.br', action: 'SIGN' },
        ],
        file: null,
      },
    });

    const form = new FormData();
    form.append('operations', operations);
    form.append('map', JSON.stringify({ file: ['variables.file'] }));
    form.append('file', new Blob([html], { type: 'text/html' }), 'rematricula.html');

    const resposta = await fetch(API_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.AUTENTIQUE_TOKEN },
      body: form,
    });
    const json = await resposta.json();

    if (json.errors) {
      console.error('Erro Autentique:', JSON.stringify(json.errors));
      return res.status(502).json({ erro: 'Falha ao criar o documento no Autentique. Tente novamente.' });
    }

    // Busca especificamente o link do responsável que assina (não o da escola).
    const assinaturas = json.data.createDocument.signatures || [];
    const assinatura = assinaturas.find((s) => s.name === nomeAssinante && s.link && s.link.short_link);
    if (!assinatura) {
      return res.status(502).json({ erro: 'O link de assinatura não foi retornado.' });
    }

    console.log('Documento criado:', json.data.createDocument.id, sandbox ? '(sandbox)' : '');
    res.json({ link: assinatura.link.short_link });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro interno no servidor.' });
  }
});

const porta = process.env.PORT || 3000;
app.listen(porta, () => {
  console.log('Servidor rodando em http://localhost:' + porta);
  if (!process.env.AUTENTIQUE_TOKEN) console.warn('ATENÇÃO: defina AUTENTIQUE_TOKEN no arquivo .env');
});
