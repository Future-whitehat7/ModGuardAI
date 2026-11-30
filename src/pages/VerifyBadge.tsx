import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { verifyBadgeToken } from '../community/badgePublic';

export function VerifyBadge() {
  const params = useParams();
  const [search] = useSearchParams();
  const [state, setState] = useState<'checking' | 'valid' | 'invalid'>('checking');
  const [detail, setDetail] = useState<{ name: string; badge: string; score: number; total: number; issued: string; id: string } | null>(null);

  useEffect(() => {
    const token = (window.location.hash || '').replace(/^#/, '') || search.get('c') || '';
    if (!token) {
      setState('invalid');
      return;
    }
    void verifyBadgeToken(token).then((result) => {
      if (!result.valid) {
        setState('invalid');
        return;
      }
      setDetail(result.payload);
      setState('valid');
    }).catch(() => setState('invalid'));
  }, [search, params.id]);

  return (
    <article className="page-wrap mx-auto w-full max-w-3xl px-4 sm:px-6">
      <p className="eyebrow">Verify</p>
      <h1 className="display section-display mt-4 text-ice">Badge check</h1>
      {state === 'checking' ? <p>Checking the signature.</p> : null}
      {state === 'invalid' ? <p role="status">Invalid. This link does not carry a signature this site can confirm.</p> : null}
      {state === 'valid' && detail ? (
        <div className="badge-card" id="verify-result">
          <p className="eyebrow">Valid</p>
          <h2>{detail.badge}</h2>
          <p>{detail.name}</p>
          <p>{detail.score} of {detail.total}</p>
          <p>Issued {detail.issued}</p>
          <p>Credential {detail.id}</p>
          <p>A ModGuard skill badge, not an accredited certification.</p>
        </div>
      ) : null}
    </article>
  );
}
