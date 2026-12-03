(() => {
  const pagina = el('pagina-visitas');
  const tela = el('tela-visitas');
  const registro = el('dialogo-visita');
  const conta = el('dialogo-conta');
  const menu = [...document.querySelectorAll('[data-radar-tela]')];
  const praias = {
    boa: {nome:'Boa Viagem', cidade:'Recife', ponto:[-8.1229,-34.8901], contexto:true},
    pina: {nome:'Pina', cidade:'Recife', ponto:[-8.1005,-34.884], contexto:true},
    piedade: {nome:'Piedade', cidade:'Jaboatão dos Guararapes', ponto:trechosBanho.piedade.ponto, contexto:true},
    candeias: {nome:'Candeias', cidade:'Jaboatão dos Guararapes', ponto:trechosBanho.candeias.ponto, contexto:true},
    olinda: {nome:'Del Chifre', cidade:'Olinda', ponto:trechosBanho.olinda.ponto, contexto:true},
    paiva: {nome:'Praia do Paiva', cidade:'Cabo de Santo Agostinho', ponto:trechosBanho.paiva.ponto, contexto:true},
    outra: {nome:'Outra praia de Pernambuco'}
  };
  const nomeArquivo = 'Cal%C3%A7ad%C3%A3o_e_ciclovia_da_Praia_de_Boa_Viagem_-_Recife%2C_Pernambuco%2C_Brasil.jpg';
  const fotoPublica = `https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/${nomeArquivo}/960px-${nomeArquivo}`;
  const fotoOriginal = `https://upload.wikimedia.org/wikipedia/commons/b/bd/${nomeArquivo}`;
  const creditoFoto = `https://commons.wikimedia.org/wiki/File:${nomeArquivo}`;
  const exemplo = {id:'exemplo', praia:'boa', amostra:true};
  const chaveVisitas = 'rtpe-demo-visitas';
  const chaveConsultas = 'rtpe-demo-consultas';
  const chaveConta = 'rtpe-demo-conta';
  const chaveAtivacoes = 'rtpe-demo-ativacoes';
  const dataVisita = new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Fortaleza'});
  const pinoVisita = L.layerGroup().addTo(mapa);
  let visitas = ler(localStorage,chaveVisitas,[]);
  let consultas = ler(localStorage,chaveConsultas,[]);
  let metodoConta = ler(sessionStorage,chaveConta,'');
  let ativacoes = ler(sessionStorage,chaveAtivacoes,0);
  let jornada;
  let aba = 'visitas';
  let telaAtual = 'mapa';
  let rascunho;
  let pedidoFoto = 0;
  let pedidoGps = 0;

  function ler(armazenamento, chave, padrao){
    try { return JSON.parse(armazenamento.getItem(chave)) ?? padrao; }
    catch { return padrao; }
  }
  function gravar(armazenamento, chave, valor){
    try { armazenamento.setItem(chave,JSON.stringify(valor)); return true; }
    catch { return false; }
  }
  function seguro(texto){
    return String(texto).replace(/[&<>"']/g, caractere => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[caractere]);
  }
  function icone(id){
    return `<svg aria-hidden="true"><use href="#vis-${id}"/></svg>`;
  }
  function mostrarTela(id){
    telaAtual = id;
    const noMapa = id === 'mapa';
    if(!noMapa){ mostrarPainel(false); mostrarGeo(false); }
    el('tela-mapa').hidden = !noMapa;
    tela.hidden = noMapa;
    const destino = ['perfil','sobre','fontes'].includes(id) ? 'perfil' : noMapa ? 'mapa' : 'historico';
    for(const botao of menu){
      if(botao.dataset.radarTela === destino) botao.setAttribute('aria-current','page');
      else botao.removeAttribute('aria-current');
    }
    if(noMapa){
      mapa.invalidateSize({pan:false});
      return;
    }
    const render = {historico:historico, visita:detalheVisita, whatsapp:previaWhatsApp, compartilhar:paginaPublica, perfil:perfil, sobre:sobre, fontes:fontes};
    pagina.innerHTML = render[id]();
    carregarFotoPublica(pagina);
    tela.scrollTop = 0;
    pagina.focus({preventScroll:true});
  }
  function carregarFotoPublica(raiz){
    for(const imagem of raiz.querySelectorAll('img[data-foto-publica]')){
      imagem.onerror = () => {
        if(imagem.src !== fotoOriginal){ imagem.src = fotoOriginal; return; }
        imagem.onerror = null;
        imagem.alt = 'Foto de exemplo indisponível';
      };
      imagem.src = fotoPublica;
    }
  }
  function quadro(entrada){
    const foto = entrada.amostra ? 'data-foto-publica' : `src="${seguro(entrada.foto)}"`;
    const alt = entrada.amostra ? 'Calçadão e ciclovia de Boa Viagem' : 'Foto guardada da visita';
    return `<span class="quadro-foto"><img ${foto} alt="${alt}"></span>`;
  }
  function creditos(){
    return `<a href="${creditoFoto}" target="_blank" rel="noopener">Foto de A. Júnior</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a> · enquadramento recortado`;
  }
  function nomeLocal(entrada){
    const praia = praias[entrada.praia];
    return [praia.nome,praia.cidade].filter(Boolean).join(' · ');
  }
  function dataLocal(entrada){
    return entrada.data ? dataVisita.format(entrada.data) : 'Exemplo de visita';
  }
  function paginaVoltar(acao, rotulo){
    return `<button type="button" class="texto-visita" data-vis-acao="${acao}">‹ ${rotulo}</button>`;
  }
  function historico(){
    const entradas = [...visitas, exemplo];
    const anteriores = ler(localStorage,'rtpe-consultas-orla',[]).filter(nome => !consultas.some(item => item.nome === nome));
    const conteudo = aba === 'visitas' ? `<div class="lista-visitas">${entradas.map(entrada => `<button type="button" class="entrada-visita" data-visita-id="${seguro(entrada.id)}">${quadro(entrada)}<span class="dados-foto"><strong>${seguro(praias[entrada.praia].nome)}</strong><span>${seguro([dataLocal(entrada),praias[entrada.praia].cidade].filter(Boolean).join(' · '))}${entrada.amostra && entrada.data ? ' · Foto de exemplo' : ''}</span></span></button>`).join('')}</div>` :
      `<div class="bloco-visita">${consultas.length || anteriores.length ? `<ul>${consultas.map(item => `<li>${seguro(item.nome)} <small>· ${seguro(dataVisita.format(item.data))}</small></li>`).join('')}${anteriores.map(nome => `<li>${seguro(nome)}</li>`).join('')}</ul>` : '<p>Ao ativar uma camada ou buscar uma praia, a consulta aparece aqui.</p>'}</div>`;
    return `<div class="cabeca-visitas"><h1>Histórico</h1><button type="button" class="acao entrada-foto" data-vis-acao="registrar">${icone('camera')} Registrar visita</button></div>
      <div class="estado-aba" aria-label="Tipo de histórico"><button type="button" data-aba-visita="visitas" aria-pressed="${aba === 'visitas'}">Minhas visitas</button><button type="button" data-aba-visita="consultas" aria-pressed="${aba === 'consultas'}">Consultas</button></div>${conteudo}`;
  }
  function contexto(entrada){
    if(!praias[entrada.praia].contexto) return '';
    const praia = praias[entrada.praia];
    const nomeCatalogo = entrada.praia === 'paiva' ? 'Paiva' : praia.nome;
    const caso = incidentesCemit.find(item => item.praia === nomeCatalogo);
    const exemploRegistro = caso ? `<p><strong>Ocorrência registrada nesta praia</strong></p><p>${seguro(caso.data.split('-').reverse().join('/'))} · ${seguro(caso.referencia)}. Espécie sem identificação no registro usado.</p>` : '';
    return `<div class="bloco-visita contexto-visita"><h2>Conheça este trecho</h2>
      ${exemploRegistro}<p>A posição da visita indica onde a foto foi registrada. Consulte o arquivo oficial para entender o contexto da região.</p>
      <p><a href="${cemit}" target="_blank" rel="noopener">Consultar registros do CEMIT</a></p></div>`;
  }
  function detalheVisita(){
    const praia = praias[jornada.praia];
    const temPonto = Boolean(jornada.gps || praia.ponto);
    const local = jornada.gps ? `GPS com precisão estimada de ${Math.ceil(jornada.gps[2])} m` : praia.ponto ? 'Local registrado pela praia escolhida' : 'Praia sem ponto no mapa nesta demonstração';
    return `${paginaVoltar('historico','Minhas visitas')}<h1>${seguro(praia.nome)}</h1><p>${seguro([praia.cidade,dataLocal(jornada)].filter(Boolean).join(' · '))}</p>
      <figure>${quadro(jornada)}${jornada.amostra ? `<figcaption>Foto de exemplo. ${creditos()}</figcaption>` : ''}</figure>
      <p class="nota-visita">${local}</p>
      <div class="acoes-visita">${temPonto ? `<button type="button" class="acao entrada-foto" data-vis-acao="ver-mapa">${icone('pin')} Ver no mapa</button>` : ''}<button type="button" class="primario-visita" data-vis-acao="whatsapp">${icone('compartilhar')} Compartilhar no WhatsApp</button></div>
      ${contexto(jornada)}`;
  }
  function enderecoExemplo(){
    const url = new URL(location.pathname,location.origin);
    url.searchParams.set('visita','exemplo');
    const revisao = new URLSearchParams(location.search).get('v');
    if(revisao && /^[a-f0-9]{7,40}$/i.test(revisao)) url.searchParams.set('v',revisao);
    return url.href;
  }
  function previaWhatsApp(){
    const link = enderecoExemplo();
    const texto = `Veja uma visita de exemplo em Boa Viagem no Radar Tubarão PE.\n${link}`;
    return `${paginaVoltar('visita','Voltar à visita')}<h1>Prévia do WhatsApp</h1>
      <div class="mensagem-visita">${quadro(jornada)}<strong>${seguro(nomeLocal(jornada))}</strong><span>Minha visita pelo Radar Tubarão PE</span></div>
      <p>${jornada.amostra && jornada.praia === 'boa' ? 'O link de exemplo abre uma página de Boa Viagem.' : 'Sua foto e localização ficam no aparelho. O link de teste abre a visita de exemplo em Boa Viagem.'}</p>
      <div class="acoes-visita"><a class="primario-visita" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${icone('enviar')} Abrir WhatsApp com exemplo</a><a class="acao" href="${seguro(link)}" target="_blank" rel="noopener">Ver página do destinatário</a></div>`;
  }
  function paginaPublica(){
    return `<h1>Uma visita em Boa Viagem</h1><p>Recife, Pernambuco · Exemplo de compartilhamento</p>
      <figure>${quadro(exemplo)}<figcaption>${creditos()}</figcaption></figure>
      ${contexto(exemplo)}<div class="acoes-visita"><button type="button" class="primario-visita" data-vis-acao="mapa">${icone('mapa')} Explorar o mapa</button></div>`;
  }
  function itemPerfil(acao, simbolo, titulo, legenda){
    return `<button type="button" class="linha-perfil" data-vis-acao="${acao}">${icone(simbolo)}<span>${titulo}<small>${legenda}</small></span><b aria-hidden="true">›</b></button>`;
  }
  function perfil(){
    const nome = localStorage.getItem('rtpe-nome-orla') || 'Visitante do Radar';
    return `<h1>Perfil</h1><div class="perfil-cartao"><svg class="avatar-visita" aria-hidden="true"><use href="#vis-pessoa"/></svg>
      <div><h2>${metodoConta ? `Olá, ${seguro(nome)}` : 'Bem-vindo ao Radar'}</h2><p>${metodoConta ? `Conta de demonstração · ${metodoConta === 'google' ? 'Google' : 'E-mail'}` : 'Você está explorando como visitante.'}</p></div>
      <button type="button" class="acao" data-vis-acao="${metodoConta ? 'sair' : 'entrar'}">${metodoConta ? 'Sair da conta de teste' : 'Entrar'}</button></div>
      ${itemPerfil('historico','tempo','Minhas visitas','Fotos e consultas salvas')}
      ${itemPerfil('sobre','info','Sobre o Radar','Conheça o projeto')}
      ${itemPerfil('fontes','book','Fontes dos dados','Consulte a origem das informações')}`;
  }
  function sobre(){
    return `${paginaVoltar('perfil','Voltar ao perfil')}<h1>Sobre o Radar</h1><div class="bloco-visita contexto-visita"><h2>Radar Tubarão PE</h2>
      <p>O Radar reúne registros históricos de incidentes com tubarões, informações costeiras e serviços da orla de Pernambuco. No mapa, você pode conhecer a praia e guardar suas visitas.</p>
      <p>Os registros históricos trazem a precisão de localização disponível na fonte. As condições de teste na demonstração são indicadas nas fichas.</p></div>
      ${itemPerfil('fontes','book','Fontes dos dados','Veja quem publicou cada informação')}`;
  }
  function fontes(){
    const grupos = [
      ['Incidentes e orientação','CEMIT, SEMAS-PE',cemit,'Histórico de ocorrências e materiais de prevenção.'],
      ['Leitura do mar','Centro de Hidrografia da Marinha',fonteMare,'Tábua de marés e referências náuticas.'],
      ['Chuva e qualidade da água','APAC',fonteChuva,'Estações de chuva. O boletim da CPRH identifica data e ponto de coleta.'],
      ['Balneabilidade','CPRH',fonteBalneabilidade,'Qualidade sanitária nos pontos monitorados.'],
      ['Sinalização, estrutura e acesso','Projeto Orla Parque',`${anexoOrla}#page=60`,'Referências municipais, com fonte indicada em cada ficha.'],
      ['Espécies de tubarão','NOAA Fisheries','https://www.fisheries.noaa.gov/new-england-mid-atlantic/atlantic-highly-migratory-species/shark-identification-cooperative-shark-0','Referência científica de identificação.'],
      ['Mapa-base','OpenStreetMap','https://www.openstreetmap.org/copyright','Mapa colaborativo. Barracas também usam guias e fichas públicas.']
    ];
    return `${paginaVoltar('perfil','Voltar ao perfil')}<h1>Fontes dos dados</h1>
      ${grupos.map(([titulo,nome,link,descricao]) => `<div class="bloco-visita"><h2>${titulo}</h2><p>${descricao}</p><p><a href="${link}" target="_blank" rel="noopener">${nome}</a></p></div>`).join('')}
      <div class="bloco-visita"><h2>Fotos e visitas</h2><p>Suas fotos são registros pessoais. A imagem de exemplo vem do Wikimedia Commons.</p><p>${creditos()}</p></div>`;
  }
  function marcarConsulta(nome){
    consultas = [{nome,data:Date.now()},...consultas.filter(item => item.nome !== nome)].slice(0,14);
    gravar(localStorage,chaveConsultas,consultas);
  }
  function abrirConta(){
    el('form-conta-email').hidden = true;
    if(registro.open) registro.close();
    conta.showModal();
  }
  function entrar(metodo){
    metodoConta = metodo;
    gravar(sessionStorage,chaveConta,metodo);
    conta.close();
    if(telaAtual === 'perfil') mostrarTela('perfil');
  }
  function aviso(id, mensagem){
    el(id).textContent = mensagem;
    el(id).hidden = !mensagem;
  }
  function abrirRegistro(){
    mostrarPainel(false);
    mostrarGeo(false);
    el('form-visita').reset();
    rascunho = {};
    pedidoFoto++;
    pedidoGps++;
    el('quadro-foto').hidden = true;
    el('foto-visita').onerror = null;
    el('foto-visita').removeAttribute('src');
    el('salvar-visita').disabled = true;
    el('gps-visita').disabled = false;
    aviso('status-foto','');
    aviso('status-gps-visita','');
    registro.showModal();
  }
  function fotoPronta(dados){
    Object.assign(rascunho,dados);
    const imagem = el('foto-visita');
    imagem.onerror = null;
    imagem.removeAttribute('data-foto-publica');
    if(dados.amostra){
      imagem.setAttribute('data-foto-publica','');
      carregarFotoPublica(registro);
    } else imagem.src = dados.foto;
    el('quadro-foto').hidden = false;
    el('salvar-visita').disabled = false;
    aviso('status-foto',dados.amostra ? 'Foto de exemplo do calçadão de Boa Viagem.' : 'Foto pronta para salvar.');
  }
  function reduzirFoto(arquivo){
    return new Promise((resolve,reject) => {
      const url = URL.createObjectURL(arquivo);
      const imagem = new Image();
      imagem.onerror = () => { URL.revokeObjectURL(url); reject(Error('Imagem indisponível')); };
      imagem.onload = () => {
        try {
          const escala = Math.min(1,1200 / Math.max(imagem.naturalWidth,imagem.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1,Math.round(imagem.naturalWidth * escala));
          canvas.height = Math.max(1,Math.round(imagem.naturalHeight * escala));
          const pincel = canvas.getContext('2d');
          pincel.fillStyle = '#fff';
          pincel.fillRect(0,0,canvas.width,canvas.height);
          pincel.drawImage(imagem,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL('image/jpeg',.8));
        } catch(erro){ reject(erro); }
        finally { URL.revokeObjectURL(url); }
      };
      imagem.src = url;
    });
  }
  async function escolherFoto(evento){
    const arquivo = evento.target.files[0];
    if(!arquivo) return;
    const pedido = ++pedidoFoto;
    el('salvar-visita').disabled = true;
    aviso('status-foto','Preparando a foto…');
    try {
      const foto = await reduzirFoto(arquivo);
      if(pedido === pedidoFoto && registro.open) fotoPronta({foto,amostra:false});
    } catch {
      if(pedido !== pedidoFoto || !registro.open) return;
      aviso('status-foto','Escolha uma foto em formato JPG, PNG ou WebP.');
      el('salvar-visita').disabled = !(rascunho.foto || rascunho.amostra);
    }
  }

  const seletorPraia = el('praia-visita');
  for(const [id,praia] of Object.entries(praias)) seletorPraia.add(new Option(nomeLocal({praia:id}),id));
  seletorPraia.onchange = () => {
    pedidoGps++;
    delete rascunho.gps;
    el('gps-visita').disabled = false;
    aviso('status-gps-visita','');
  };
  el('registrar-visita').onclick = abrirRegistro;
  registro.querySelector('[data-fechar-visita]').onclick = () => registro.close();
  el('tirar-foto').onchange = escolherFoto;
  el('escolher-foto').onchange = escolherFoto;
  el('foto-exemplo').onclick = () => {
    pedidoFoto++;
    seletorPraia.value = 'boa';
    seletorPraia.onchange();
    fotoPronta({foto:null,amostra:true});
  };
  el('gps-visita').onclick = () => {
    if(!navigator.geolocation){ aviso('status-gps-visita','Localização indisponível. Escolha a praia para continuar.'); return; }
    const pedido = ++pedidoGps;
    delete rascunho.gps;
    el('gps-visita').disabled = true;
    aviso('status-gps-visita','Buscando sua localização…');
    function retornarGps(mensagem){
      el('gps-visita').disabled = false;
      aviso('status-gps-visita',mensagem);
    }
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if(pedido !== pedidoGps || !registro.open) return;
      if(coords.accuracy > 100){ retornarGps('O GPS está impreciso. Escolha a praia para salvar.'); return; }
      const ponto = [coords.latitude,coords.longitude];
      const praia = praias[seletorPraia.value];
      if(!praia.ponto || mapa.distance(ponto,praia.ponto) > 2100){ retornarGps('A posição não está próxima da referência selecionada. Confira a praia ou guarde apenas a referência.'); return; }
      rascunho.gps = [...ponto,coords.accuracy];
      retornarGps(`Posição aproximada capturada. Precisão estimada de ${Math.ceil(coords.accuracy)} m.`);
    }, () => {
      if(pedido === pedidoGps && registro.open) retornarGps('Localização indisponível. Escolha a praia para continuar.');
    }, {enableHighAccuracy:true,timeout:12000,maximumAge:0});
  };
  el('form-visita').onsubmit = evento => {
    evento.preventDefault();
    if(!rascunho.foto && !rascunho.amostra) return;
    const entrada = {...rascunho,id:crypto.randomUUID(),praia:seletorPraia.value,data:Date.now()};
    const novas = [entrada,...visitas];
    if(!gravar(localStorage,chaveVisitas,novas)){
      aviso('status-foto','O navegador não conseguiu guardar a foto. Libere espaço ou escolha uma foto menor.');
      return;
    }
    visitas = novas;
    jornada = entrada;
    aba = 'visitas';
    registro.close();
    mostrarTela('historico');
  };

  for(const botao of menu) botao.onclick = () => mostrarTela(botao.dataset.radarTela);
  pagina.addEventListener('click',evento => {
    const botao = evento.target.closest('button');
    if(!botao) return;
    const {visitaId, abaVisita, visAcao} = botao.dataset;
    if(visitaId){
      const entrada = [exemplo,...visitas].find(item => item.id === visitaId);
      if(entrada){ jornada = entrada; mostrarTela('visita'); }
      return;
    }
    if(abaVisita){
      aba = abaVisita;
      mostrarTela('historico');
      pagina.querySelector(`[data-aba-visita="${aba}"]`).focus({preventScroll:true});
      return;
    }
    if(!visAcao) return;
    if(visAcao === 'registrar'){ abrirRegistro(); return; }
    if(visAcao === 'entrar'){ abrirConta(); return; }
    if(visAcao === 'sair'){
      metodoConta = '';
      ativacoes = 0;
      gravar(sessionStorage,chaveConta,'');
      gravar(sessionStorage,chaveAtivacoes,0);
      mostrarTela('perfil');
      return;
    }
    if(visAcao === 'ver-mapa'){
      mostrarTela('mapa');
      pinoVisita.clearLayers();
      const ponto = jornada.gps?.slice(0,2) || praias[jornada.praia].ponto;
      if(jornada.gps) L.circle(ponto,{radius:jornada.gps[2],color:'#087662',fillOpacity:.15}).addTo(pinoVisita).bindTooltip('Posição aproximada da visita');
      mapa.setView(ponto,jornada.gps ? 17 : 15);
      return;
    }
    mostrarTela(visAcao);
  });
  el('cartoes').addEventListener('click',evento => {
    const botao = evento.target.closest('[data-camada]');
    if(!botao || botao.getAttribute('aria-pressed') !== 'true') return;
    marcarConsulta(botao.getAttribute('aria-label'));
    if(metodoConta) return;
    ativacoes++;
    gravar(sessionStorage,chaveAtivacoes,ativacoes);
    if(ativacoes >= 2) abrirConta();
  });
  el('busca').addEventListener('submit', () => {
    if(/^boa\s+viagem$/i.test(el('praia').value.trim())) marcarConsulta('Busca por Boa Viagem');
  });
  conta.addEventListener('cancel',evento => evento.preventDefault());
  conta.querySelector('[data-conta="google"]').onclick = () => entrar('google');
  function abrirEmail(rotulo){
    el('form-conta-email').hidden = false;
    el('confirmar-conta-demo').textContent = rotulo;
    el('exemplo-email').focus();
  }
  el('conta-email').onclick = () => abrirEmail('Simular entrada com e-mail');
  el('criar-conta').onclick = () => abrirEmail('Simular criação de conta');
  el('form-conta-email').onsubmit = evento => {
    evento.preventDefault();
    el('form-conta-email').reset();
    entrar('email');
  };
  if(new URLSearchParams(location.search).get('visita') === 'exemplo') mostrarTela('compartilhar');
  else if(ativacoes >= 2 && !metodoConta) abrirConta();
})();
