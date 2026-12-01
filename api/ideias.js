import { handler, metodo, exigirAdmin, exigirAcessoCliente, HttpError, getRedis, keys, texto, novoId, lerCorpoBruto } from '../lib/base.js';
import { salvarArquivo, lerArquivo, apagarArquivo } from '../lib/arquivos.js';
import { SCRIPT_PONTE } from '../lib/cronograma-html.js';
import { avisarCliente } from '../lib/push.js';
import { FORMATOS } from '../public/js/regras.js';

// Banco de ideias do cliente. A Vie cadastra e edita; o cliente pode sugerir novas.
// Também pode ter um banco de ideias pronto em HTML (como o cronograma interativo),
// que aparece dentro do portal, com as caixinhas salvas no portal.
export default handler(async (req, res, usuario) => {
  metodo(req, 'GET', 'POST');
  const clienteId = String(req.query.cliente || '');
  await exigirAcessoCliente(usuario, clienteId);
  const redis = getRedis();
  const chave = keys.ideias(clienteId);
  const ideias = (await redis.get(chave)) || [];
  const admin = usuario.role === 'admin';
  const chaveHtml = keys.ideiasHtml(clienteId);

  // ---------- Banco de ideias em HTML ----------
  if (req.query.html || req.query.interativo) {
    const html = await redis.get(chaveHtml);
    if (req.method === 'GET' && req.query.html) return res.status(200).json(html);

    if (req.method === 'GET') {
      if (!html) throw new HttpError(404, 'Este cliente não tem banco de ideias em HTML.');
      const arquivo = await lerArquivo(html.arquivoId);
      let conteudo = arquivo.conteudo;
      // Dentro do portal, liga as caixinhas do HTML ao que fica salvo no portal.
      if (req.query.portal) {
        const t = conteudo.toString('utf8');
        const fim = t.search(/<\/body>/i);
        conteudo = Buffer.from(fim >= 0 ? t.slice(0, fim) + SCRIPT_PONTE + t.slice(fim) : t + SCRIPT_PONTE, 'utf8');
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      // Roda isolado do portal: não acessa a sessão nem os dados de ninguém.
      res.setHeader('Content-Security-Policy', 'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(conteudo);
    }

    // Envio (ou troca) do arquivo.
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
      exigirAdmin(usuario);
      const conteudo = await lerCorpoBruto(req);
      if (!conteudo.length) throw new HttpError(400, 'Arquivo vazio.');
      if (conteudo.length > 4 * 1024 * 1024) throw new HttpError(413, 'Arquivo acima de 4 MB. Deixe as imagens fora do HTML (com links) ou comprima-as.');
      if (!/<html|<!doctype html|<body|<div/i.test(conteudo.subarray(0, 5000).toString('utf8'))) throw new HttpError(400, 'Envie o arquivo .html do banco de ideias.');
      const nome = texto(req.query.nome || 'banco-de-ideias.html', 150).replace(/[^\w.\- ()À-ú]/g, '_');
      const arquivoId = await salvarArquivo(clienteId, nome, 'text/html', conteudo);
      if (html) await apagarArquivo(html.arquivoId);
      const novo = { arquivoId, nome, tamanho: conteudo.length, enviadoEm: new Date().toISOString(), enviadoPor: usuario.nome, marcas: html?.marcas || {} };
      await redis.set(chaveHtml, novo);
      await avisarCliente(clienteId, { titulo: 'Banco de ideias atualizado 💡', corpo: 'Tem ideias novas para você conferir no portal.', url: `/#/c/${encodeURIComponent(clienteId)}/ideias` });
      return res.status(200).json(novo);
    }

    const corpo = req.body || {};
    if (!html) throw new HttpError(404, 'Este cliente não tem banco de ideias em HTML.');
    if (corpo.acao === 'marcar-html') {
      const marca = texto(corpo.chave, 60);
      if (!/^[\w-]+$/.test(marca)) throw new HttpError(400, 'Caixinha inválida.');
      html.marcas = { ...(html.marcas || {}), [marca]: !!corpo.feito };
      await redis.set(chaveHtml, html);
      return res.status(200).json(html);
    }
    if (corpo.acao === 'remover-interativo') {
      exigirAdmin(usuario);
      await apagarArquivo(html.arquivoId);
      await redis.del(chaveHtml);
      return res.status(200).json(null);
    }
    throw new HttpError(400, 'Ação desconhecida.');
  }

  if (req.method === 'GET') return res.status(200).json(ideias);

  const corpo = req.body || {};
  let resultado = ideias;
  switch (corpo.acao) {
    case 'salvar': {
      const ideia = limpar(corpo.ideia || {});
      const i = ideias.findIndex((x) => x.id === ideia.id);
      if (i >= 0) {
        const anterior = ideias[i];
        if (!admin && !(anterior.origem === 'cliente' && anterior.autor === usuario.email)) {
          throw new HttpError(403, 'Só a equipe Vie edita as ideias do banco.');
        }
        resultado = ideias.map((x) => (x.id === ideia.id ? { ...anterior, ...ideia } : x));
      } else {
        const nova = { ...ideia, id: novoId('i'), origem: admin ? 'vie' : 'cliente', autor: usuario.email, autorNome: usuario.nome, criadoEm: new Date().toISOString() };
        resultado = [nova, ...ideias];
      }
      break;
    }
    case 'excluir': {
      const alvo = ideias.find((x) => x.id === corpo.id);
      if (!alvo) throw new HttpError(404, 'Ideia não encontrada.');
      if (!admin && !(alvo.origem === 'cliente' && alvo.autor === usuario.email)) throw new HttpError(403, 'Só a equipe Vie remove ideias do banco.');
      resultado = ideias.filter((x) => x.id !== corpo.id);
      break;
    }
    default:
      throw new HttpError(400, 'Ação desconhecida.');
  }
  await redis.set(chave, resultado);
  res.status(200).json(resultado);
});

function limpar(i) {
  if (!String(i.titulo || '').trim()) throw new HttpError(400, 'Dê um título para a ideia.');
  return {
    ...(i.id ? { id: String(i.id) } : {}),
    formato: FORMATOS[i.formato] ? i.formato : 'reel',
    pilarId: i.pilarId ? texto(i.pilarId, 40) : null,
    titulo: texto(i.titulo, 300).trim(),
    gancho: texto(i.gancho, 2000),
    roteiro: texto(i.roteiro, 10000),
    referencias: (Array.isArray(i.referencias) ? i.referencias : [])
      .filter((r) => /^https?:\/\//i.test(r?.url || ''))
      .slice(0, 20)
      .map((r) => ({ rotulo: texto(r.rotulo || 'Referência', 80), url: texto(r.url, 1000) })),
    usadaEm: /^\d{4}-\d{2}$/.test(i.usadaEm || '') ? i.usadaEm : null,
  };
}
