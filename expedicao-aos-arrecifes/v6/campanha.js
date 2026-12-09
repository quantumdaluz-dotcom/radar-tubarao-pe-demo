(function (root) {
  'use strict';

  const fonte = 'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/';
  const dados = [
    ['tigre', 'Tubarão-tigre', 'Galeocerdo cuvier', 'Arrecifes de arenito', 'Listras escuras nos flancos, mais marcadas nos jovens.', 'Águas costeiras e mar aberto.', 'tiger-shark', '#109c9e'],
    ['cabeca-chata', 'Tubarão-cabeça-chata', 'Carcharhinus leucas', 'Estuário', 'Corpo robusto e focinho curto e arredondado.', 'Costa, estuários e rios.', 'bull-shark', '#547157'],
    ['galha-preta', 'Tubarão-galha-preta', 'Carcharhinus limbatus', 'Canal das correntes', 'Pontas escuras em várias nadadeiras.', 'Águas costeiras, baías e estuários.', 'blacktip-shark', '#158eab'],
    ['focinho-preto', 'Tubarão-focinho-preto', 'Carcharhinus acronotus', 'Banco de areia', 'Mancha escura na ponta do focinho.', 'Fundos de areia e recifes costeiros.', 'blacknose-shark', '#669973'],
    ['coralino', 'Tubarão-coralino', 'Carcharhinus perezii', 'Jardim de corais', 'Dorso cinza, ventre claro e nadadeiras de tom escuro.', 'Recifes e suas bordas.', 'caribbean-reef-shark', '#326d9e'],
    ['lixa', 'Tubarão-lixa', 'Ginglymostoma cirratum', 'Costão de pedras', 'Tem dois barbilhões junto à boca.', 'Fundos arenosos e fendas nos recifes.', 'nurse-shark', '#347963'],
    ['limao', 'Tubarão-limão', 'Negaprion brevirostris', 'Manguezal', 'Tom amarelado e duas nadadeiras dorsais de tamanho parecido.', 'Águas rasas, manguezais e baías.', 'lemon-shark', '#75844c'],
    ['martelo', 'Tubarão-martelo-recortado', 'Sphyrna lewini', 'Borda da plataforma', 'Cabeça larga, com um recorte no centro da borda frontal.', 'Águas costeiras e oceânicas.', 'scalloped-hammerhead', '#397d99'],
    ['azul', 'Tubarão-azul', 'Prionace glauca', 'Mar azul', 'Dorso azul e nadadeiras peitorais longas.', 'Mar aberto.', 'blue-shark', '#22558e'],
    ['baleia', 'Tubarão-baleia', 'Rhincodon typus', 'Mar de plâncton', 'Corpo com pintas claras. Filtra pequenos organismos da água.', 'Mares tropicais e subtropicais.', 'whale-shark', '#308b91']
  ];
  const especies = dados.map(([id, nome, cientifico, local, reconheca, habitat, perfil, nevoa], i) => ({
    id, nome, cientifico, local, reconheca, habitat, fonte: fonte + perfil + '/', nevoa,
    indice: i,
    oceano: i >= 8,
    prancha: i === 0 ? null : ['costeiros-a.png', 'costeiros-b.png', 'oceanicos.png'][Math.floor((i - 1) / 3)],
    linha: (i - 1) % 3
  }));
  const chave = 'radar-expedicao-campanha-1';
  const fases = ['arcos', 'canal', 'procurar'];
  const jpeg = /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i;

  function fotoValida(foto, id) {
    if (!foto || foto.id !== id || typeof foto.imagem !== 'string' || foto.imagem.length > 160000 || !jpeg.test(foto.imagem)) return null;
    return { id, imagem: foto.imagem, hora: typeof foto.hora === 'number' && Number.isFinite(foto.hora) ? foto.hora : 0,
      estrelas: Array.from({ length: 3 }, (_, i) => Boolean(foto.estrelas?.[i])) };
  }

  function normalizar(raw) {
    const capturas = [];
    for (const [i, especie] of especies.entries()) {
      const foto = fotoValida(raw?.capturas?.[i], especie.id);
      if (!foto) break;
      capturas.push(foto);
    }
    const atual = especies[capturas.length];
    const etapa = raw?.retomada?.id === atual?.id && fases.includes(raw?.retomada?.etapa) ? raw.retomada : null;
    return { capturas, retomada: etapa ? { id: atual.id, etapa: etapa.etapa } : null, bonus: fotoValida(raw?.bonus, 'tigre') };
  }

  function carregar(storage) {
    try { return normalizar(JSON.parse(storage.getItem(chave))); }
    catch { return normalizar(null); }
  }

  function salvar(storage, estado) {
    const atual = normalizar(estado);
    const anterior = carregar(storage);
    const salvo = anterior.capturas.length > atual.capturas.length ? anterior : atual;
    if (anterior.capturas.length === atual.capturas.length && fases.indexOf(anterior.retomada?.etapa) > fases.indexOf(atual.retomada?.etapa)) {
      salvo.retomada = anterior.retomada;
    }
    if (!salvo.bonus) salvo.bonus = anterior.bonus || atual.bonus;
    storage.setItem(chave, JSON.stringify(salvo));
    return salvo;
  }

  function config(base, especie) {
    if (!especie || especie.indice === 0) return base;
    const i = especie.indice;
    return { ...base,
      arcos: base.arcos.slice(0, i % 3 === 0 ? 2 : 1).map((a, n) => ({ ...a, z: 10 + 12 * n, f: i * 0.73 + n * 1.3 })),
      canal: { folga: 6, trechos: [
        { comp: 11 + i % 4, meia: especie.oceano ? 7 : 3.2, corrente: i % 2 ? 0.35 : 0.6, pedras: especie.oceano ? 0 : 1 },
        { comp: 12 + i % 3, meia: especie.oceano ? 7 : 2.8, corrente: 0.4 + (i % 3) * 0.15, pedras: especie.oceano ? 0 : 1 }
      ] },
      tempoAcompanhar: 3.8 + (i % 3) * 0.45,
      neblina: i === 1 ? 26 : especie.oceano ? 45 : base.neblina
    };
  }

  function carregarArte(doc, carregarImagem, base) {
    const imagens = new Map();
    const recortes = new Map();
    function imagem(nome) {
      if (!imagens.has(nome)) imagens.set(nome, carregarImagem(doc, nome, 12000).then(img => {
        if (!img) imagens.delete(nome);
        return img;
      }));
      return imagens.get(nome);
    }
    function cortar(img, x, y, w, h, alfa) {
      const cv = doc.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d'); ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      if (!alfa) return cv;
      const p = ctx.getImageData(0, 0, w, h).data;
      let x1 = w, y1 = h, x2 = -1, y2 = -1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 128) {
        x1 = Math.min(x1, i); x2 = Math.max(x2, i); y1 = Math.min(y1, j); y2 = Math.max(y2, j);
      }
      if (x2 < x1) throw Error('Imagem vazia');
      const sprite = doc.createElement('canvas');
      sprite.width = x2 - x1 + 7; sprite.height = y2 - y1 + 7;
      sprite.getContext('2d').drawImage(cv, x1, y1, x2 - x1 + 1, y2 - y1 + 1, 3, 3, x2 - x1 + 1, y2 - y1 + 1);
      return sprite;
    }
    return async function (especie) {
      if (!especie.prancha) return base;
      if (recortes.has(especie.id)) return recortes.get(especie.id);
      const [atlas, sprites] = await Promise.all([imagem('cenarios.jpg'), imagem(especie.prancha)]);
      if (!atlas || !sprites) throw Error('As imagens deste mergulho não carregaram');
      const i = especie.indice - 1, w = Math.floor(atlas.width / 3), h = Math.floor(atlas.height / 3);
      const linha = Math.floor(sprites.height / 3);
      const arte = { fundo: cortar(atlas, (i % 3) * w + 2, Math.floor(i / 3) * h + 2, w - 4, h - 4, false),
        tubarao: cortar(sprites, 0, especie.linha * linha, sprites.width, linha, true), listras: [] };
      recortes.set(especie.id, arte);
      return arte;
    };
  }

  const api = { especies, carregar, salvar, normalizar, config, carregarArte };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ExpCampanha = api;
})(typeof self !== 'undefined' ? self : this);
