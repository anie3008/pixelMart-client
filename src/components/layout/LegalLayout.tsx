type LegalSection = {
  heading: string;
  paragraphs: string[];
};

type LegalLayoutProps = {
  title: string;
  updatedNote: string;
  intro: string;
  sections: LegalSection[];
};

export function LegalLayout({ title, updatedNote, intro, sections }: LegalLayoutProps) {
  return (
    <main className="page-container legal-page">
      <div className="page-header">
        <p className="home-eyebrow">PixelMart legal</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{updatedNote}</p>
      </div>

      <div className="surface legal-content">
        <p className="legal-intro">{intro}</p>
        <div className="form-feedback form-feedback-error legal-review-note" role="note">
          <strong>Draft for owner and legal review:</strong> This MVP policy summarizes how
          PixelMart currently works. It is not legal advice and must be reviewed by the
          PixelMart owner and a qualified legal professional before being treated as a
          final policy.
        </div>

        {sections.map((section) => (
          <section key={section.heading} className="legal-section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
