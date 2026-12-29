import PageFrame from './PageFrame';

// Filler page: a small label, a title and a line of text.
export default function PlaceholderPage({ eyebrow, title, body }) {
  return (
    <PageFrame>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-headline">{title}</h1>
      <p className="page__placeholder">{body}</p>
    </PageFrame>
  );
}
