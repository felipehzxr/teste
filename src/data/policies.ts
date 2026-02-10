export interface PolicySection {
  title: string;
  content: string;
}

export interface PolicyData {
  slug: string;
  title: string;
  sections: PolicySection[];
  lastUpdate: string;
}

export const policies: PolicyData[] = [
  {
    slug: "politica-de-privacidade",
    title: "Política de Privacidade",
    lastUpdate: "Fevereiro de 2026",
    sections: [
      {
        title: "1. Informações que Coletamos",
        content: "Coletamos as informações que você nos fornece diretamente, como nome, e-mail, endereço de entrega e dados de pagamento ao realizar sua compra. Cuidamos dos seus dados com o mesmo carinho que cuidamos da sua beleza."
      },
      {
        title: "2. Como Usamos suas Informações",
        content: "Utilizamos suas informações para processar pedidos, enviar novidades sobre lançamentos e promoções exclusivas, melhorar nossos serviços e personalizar sua experiência de compra com recomendações pensadas especialmente para você."
      },
      {
        title: "3. Proteção de Dados",
        content: "Implementamos medidas de segurança técnicas e organizacionais para proteger suas informações pessoais contra acesso não autorizado, alteração, divulgação ou destruição. Sua privacidade é nossa prioridade."
      },
      {
        title: "4. Compartilhamento de Informações",
        content: "Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros para fins de marketing. Compartilhamos dados apenas com parceiros necessários para processar seu pedido, como transportadoras e processadores de pagamento."
      },
      {
        title: "5. Cookies",
        content: "Utilizamos cookies para melhorar sua experiência de navegação, analisar o tráfego do site e personalizar conteúdo com sugestões de produtos que combinam com seu perfil. Você pode gerenciar suas preferências de cookies através do seu navegador."
      },
      {
        title: "6. Seus Direitos",
        content: "Você tem direito de acessar, corrigir ou excluir seus dados pessoais a qualquer momento. Entre em contato conosco através do e-mail contato@boticario.com.br para exercer seus direitos."
      },
      {
        title: "7. Atualizações desta Política",
        content: "Podemos atualizar esta política periodicamente. Recomendamos que você revise esta página regularmente para se manter informada sobre nossas práticas de privacidade."
      }
    ]
  },
  {
    slug: "termos-de-uso",
    title: "Termos de Uso",
    lastUpdate: "Fevereiro de 2026",
    sections: [
      {
        title: "1. Aceitação dos Termos",
        content: "Ao acessar e usar nosso site, você concorda com estes Termos de Uso. Se não concordar com qualquer parte destes termos, pedimos que não utilize nossos serviços."
      },
      {
        title: "2. Uso do Site",
        content: "Você concorda em usar nosso site apenas para fins legais e de maneira que não infrinja os direitos de terceiros ou restrinja seu uso por outras pessoas."
      },
      {
        title: "3. Conta da Usuária",
        content: "Você é responsável por manter a confidencialidade de suas informações de conta e por todas as atividades que ocorram sob sua conta. Recomendamos o uso de senhas fortes e únicas."
      },
      {
        title: "4. Propriedade Intelectual",
        content: "Todo o conteúdo do site, incluindo textos, imagens, logos e marcas, são de propriedade do O Boticário ou licenciados para nós. É proibida a reprodução sem autorização prévia por escrito."
      },
      {
        title: "5. Preços e Pagamentos",
        content: "Os preços exibidos estão sujeitos a alterações sem aviso prévio. Reservamo-nos o direito de corrigir eventuais erros de preço e cancelar pedidos afetados por tais inconsistências."
      },
      {
        title: "6. Limitação de Responsabilidade",
        content: "Não nos responsabilizamos por danos indiretos, incidentais ou consequenciais decorrentes do uso ou impossibilidade de uso do site ou dos produtos adquiridos."
      },
      {
        title: "7. Modificações",
        content: "Reservamo-nos o direito de modificar estes termos a qualquer momento. As alterações entram em vigor imediatamente após a publicação no site."
      }
    ]
  },
  {
    slug: "politica-de-envio",
    title: "Política de Envio",
    lastUpdate: "Fevereiro de 2026",
    sections: [
      {
        title: "1. Prazo de Envio",
        content: "Após a confirmação do pagamento, seu pedido será preparado com carinho e despachado em até 2 dias úteis. O prazo de entrega varia de acordo com a sua região e a transportadora."
      },
      {
        title: "2. Frete Grátis",
        content: "Oferecemos frete grátis para todo o Brasil em compras promocionais! O prazo médio de entrega é de 7 a 15 dias úteis, dependendo da sua localidade."
      },
      {
        title: "3. Rastreamento",
        content: "Após o envio, você receberá um e-mail com o código de rastreamento para acompanhar seu pedido em tempo real. Assim você sabe exatamente quando sua encomenda chegará!"
      },
      {
        title: "4. Endereço de Entrega",
        content: "É muito importante fornecer um endereço de entrega correto e completo. Não nos responsabilizamos por entregas não realizadas devido a informações incorretas ou incompletas."
      },
      {
        title: "5. Tentativas de Entrega",
        content: "Serão realizadas até 3 tentativas de entrega. Caso não haja sucesso, o pedido retornará ao nosso centro de distribuição e entraremos em contato para resolver a situação."
      },
      {
        title: "6. Atrasos",
        content: "Em casos excepcionais como greves ou condições climáticas adversas, os prazos de entrega podem sofrer alterações. Fique tranquila que manteremos você informada sobre qualquer ocorrência."
      }
    ]
  },
  {
    slug: "politica-de-reembolso",
    title: "Política de Reembolso",
    lastUpdate: "Fevereiro de 2026",
    sections: [
      {
        title: "1. Direito de Arrependimento",
        content: "Conforme o Código de Defesa do Consumidor, você tem até 7 dias após o recebimento do produto para solicitar o reembolso, sem necessidade de justificativa. Queremos que você se sinta segura em suas compras!"
      },
      {
        title: "2. Condições para Reembolso",
        content: "O produto deve estar em perfeitas condições, lacrado, sem uso, com etiquetas e embalagem original. Produtos abertos, usados ou com sinais de uso não serão aceitos para reembolso."
      },
      {
        title: "3. Como Solicitar",
        content: "Entre em contato conosco através do e-mail contato@boticario.com.br informando o número do pedido e o motivo da solicitação. Nossa equipe responderá com carinho em até 48 horas úteis."
      },
      {
        title: "4. Processo de Devolução",
        content: "Após a aprovação, enviaremos as instruções para devolução do produto. O frete de devolução será por nossa conta quando o motivo for arrependimento dentro dos 7 dias."
      },
      {
        title: "5. Prazo de Reembolso",
        content: "O reembolso será processado em até 10 dias úteis após recebermos e verificarmos o produto devolvido. O valor será estornado na mesma forma de pagamento utilizada na compra."
      },
      {
        title: "6. Produtos com Defeito",
        content: "Produtos com defeito de fabricação podem ser devolvidos para reembolso integral ou substituição em até 30 dias após o recebimento. Estamos aqui para garantir sua satisfação!"
      }
    ]
  },
  {
    slug: "trocas-e-devolucoes",
    title: "Trocas e Devoluções",
    lastUpdate: "Fevereiro de 2026",
    sections: [
      {
        title: "1. Prazo para Troca",
        content: "Você pode solicitar a troca do produto em até 30 dias após o recebimento, desde que esteja lacrado, em perfeitas condições, sem uso e com a embalagem original."
      },
      {
        title: "2. Motivos para Troca",
        content: "Aceitamos trocas por fragrância ou linha de produto diferente, sujeito à disponibilidade em estoque. Também realizamos trocas em casos de defeito de fabricação."
      },
      {
        title: "3. Como Solicitar a Troca",
        content: "Entre em contato pelo e-mail contato@boticario.com.br com o número do pedido, foto do produto e o motivo da troca. Nossa equipe responderá com todo carinho em até 48 horas."
      },
      {
        title: "4. Frete da Troca",
        content: "Em caso de troca por defeito, o frete é por nossa conta. Para trocas por preferência pessoal (fragrância, linha), a cliente é responsável pelo frete de envio."
      },
      {
        title: "5. Primeira Troca Grátis",
        content: "Oferecemos a primeira troca grátis para você experimentar sem preocupação! Basta solicitar dentro do prazo de 30 dias e seguir as instruções enviadas por e-mail."
      },
      {
        title: "6. Produtos Não Aceitos para Troca",
        content: "Não aceitamos trocas de produtos abertos, usados, danificados pela cliente ou fora da embalagem original. Produtos em promoção podem ter condições especiais."
      },
      {
        title: "7. Prazo de Envio do Novo Produto",
        content: "Após recebermos e aprovarmos o produto devolvido, o novo item será enviado em até 3 dias úteis. Você receberá um novo código de rastreamento para acompanhar sua entrega."
      }
    ]
  }
];

export function getPolicyBySlug(slug: string): PolicyData | undefined {
  return policies.find(policy => policy.slug === slug);
}
