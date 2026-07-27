export default function PageLayout({ heading, children }) {
  return (
    <section aria-labelledby="page-title">
      {heading}
      {children}
    </section>
  );
}
