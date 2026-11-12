import type { GuideCopy } from "@/lib/product-page";

export function ProductGuide({ slug, guide }: { slug: string; guide: GuideCopy }) {
  return (
    <section className={`product-guide guide-${slug}`} id="use-cases">
      <div className="section-heading">
        <p className="eyebrow">{guide.label}</p>
        <h2>{guide.title}</h2>
      </div>
      <ol className="guide-items">
        {guide.items.map((item, index) => (
          <li key={item.title}>
            <span className="eyebrow">0{index + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
      <div className="product-faq">
        <h3>进一步了解</h3>
        <div>
          {guide.questions.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
