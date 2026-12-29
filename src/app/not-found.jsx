import Link from 'next/link';
import PageFrame from '../components/page/PageFrame';

export default function NotFound() {
  return (
    <PageFrame>
      <h1 className="page-headline">That page doesn’t exist.</h1>
      <Link className="chip" href="/">
        Back home
      </Link>
    </PageFrame>
  );
}
