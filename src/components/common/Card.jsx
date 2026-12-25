import '../../css/Card.css'

function Card({ title, children, className = '' }) {
  let cardClassName = className ? `card ${className}` : 'card'

  return (
    <section className={cardClassName}>
      {title && <h2 className="card-title">{title}</h2>}
      <div className="card-body">{children}</div>
    </section>
  )
}

export default Card
