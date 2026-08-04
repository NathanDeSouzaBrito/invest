export function ReviewPolicy() {
  return (
    <section
      aria-labelledby="review-policy-title"
      className="review-policy"
      id="politica-de-avaliacoes"
      tabIndex={-1}
    >
      <div className="review-policy-heading">
        <div>
          <p className="section-kicker">Transparência e segurança</p>
          <h2 id="review-policy-title">Política de avaliações</h2>
        </div>
        <span className="policy-version">Versão 1.0</span>
      </div>

      <p className="review-policy-intro">
        Ao enviar sua avaliação, você ajuda outras pessoas a conhecerem melhor o
        produto. Leia abaixo como tratamos esse conteúdo.
      </p>

      <div className="review-policy-topics">
        <article className="review-policy-topic">
          <span aria-hidden="true" className="policy-topic-number">01</span>
          <div>
            <h3>Moderação antes da publicação</h3>
            <p>
              Toda avaliação entra em análise. Podemos aprovar, reprovar ou
              solicitar ajustes quando o conteúdo não estiver de acordo com
              esta política.
            </p>
          </div>
        </article>

        <article className="review-policy-topic">
          <span aria-hidden="true" className="policy-topic-number">02</span>
          <div>
            <h3>Conteúdo respeitoso e relevante</h3>
            <p>
              Compartilhe sua experiência real com o investimento. Não envie
              conteúdo ofensivo, ilegal, publicitário ou informações de outras
              pessoas sem autorização.
            </p>
          </div>
        </article>

        <article className="review-policy-topic">
          <span aria-hidden="true" className="policy-topic-number">03</span>
          <div>
            <h3>Privacidade na sua opinião</h3>
            <p>
              Não inclua senhas, documentos, dados bancários ou qualquer dado
              pessoal sensível. Quando publicada, sua avaliação não exibirá
              dados que identifiquem você.
            </p>
          </div>
        </article>
      </div>

      <div className="review-policy-footer">
        <p>
          Seu aceite desta versão da política é registrado junto com o envio da
          avaliação.
        </p>
        <a href="#formulario-de-avaliacao">Voltar para a avaliação</a>
      </div>
    </section>
  )
}
