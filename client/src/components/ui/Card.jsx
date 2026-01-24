export default function Card({ title, right, children, className = "" }) {
  return (
    <section className={`card ${className}`.trim()}>
      {(title || right) && (
        <header className="cardHeader">
          <h3 className="cardTitle">{title}</h3>
          {right ? <div>{right}</div> : null}
        </header>
      )}
      <div className="cardBody">{children}</div>
    </section>
  );
}
