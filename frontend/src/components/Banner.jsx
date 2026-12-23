// A wide photo with a heading, a line of text and optional content below it.
export default function Banner({ photo, title, text, children }) {
  return (
    <section className="banner">
      <img src={photo} alt="" />
      <div className="banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        {children}
      </div>
    </section>
  )
}
