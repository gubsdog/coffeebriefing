/* =========================================================
   CONFIGURAÇÃO DO FORMULÁRIO
   Marca, cores, contato e envio por e-mail.
   Preços, prazos e cupons ficam em js/pricing.js.
   ========================================================= */
window.BRIEFING_CONFIG = {
  marca: {
    nome: "Coffee Briefing",       // nome no topo, no PDF e no e-mail
    designer: "Gubbio",            // seu nome (aparece no orçamento e no PDF)
    email: "adsongubbio@gmail.com",// aparece para o cliente caso o envio automático falhe
    whatsapp: ""                   // opcional, ex.: "(11) 99999-9999"
  },

  cores: {
    destaque: "#a8521a",           // caramelo (tema claro)
    destaqueEscuro: "#d9884a"      // caramelo claro (tema escuro)
  },

  // URL do webhook do Make que recebe o briefing e envia o e-mail com o PDF
  // para adsongubbio@gmail.com. Vazio = o formulário funciona, mas não envia.
  webhookUrl: "https://hook.us2.make.com/t796d1hf8e193lhcnfkirwi7hvs3o6ly",

  // true = mostra na tela final um botão para baixar o SEU PDF (com o prompt).
  // Útil para testar. Coloque false antes de mandar o link para clientes.
  mostrarPdfInterno: false,

  // true = modo prévia (só para você visualizar): etapas clicáveis, nada obrigatório,
  // nada é enviado e um botão leva direto ao orçamento. Deixe false no site dos clientes.
  modoPrevia: false
};
