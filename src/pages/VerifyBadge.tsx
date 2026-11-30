import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { linkedInUrl, verifyBadgeToken } from '../community/badgePublic';
import { Certificate, type CertificateDetail } from '../components/community/Certificate';

export function VerifyBadge() {
  const params = useParams();
  const [search] = useSearchParams();
  const [state, setState] = useState<'checking' | 'valid' | 'invalid'>('checking');
  const [detail, setDetail] = useState<CertificateDetail | null>(null);
  const [verifyUrl, setVerifyUrl] = useState('');

  useEffect(() => {
    const token = (window.location.hash || '').replace(/^#/, '') || search.get('c') || '';
    if (!token) {
      setState('invalid');
      return;
    }
    const url = `${window.location.origin}/verify?c=${encodeURIComponent(token)}`;
    setVerifyUrl(url);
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
    <article className="page-wrap certificate-page mx-auto w-full max-w-3xl px-4 sm:px-6">
      <p className="eyebrow">Verify</p>
      <h1 className="display section-display mt-4 text-ice">Badge check</h1>
      {state === 'checking' ? <p>Checking the signature.</p> : null}
      {state === 'invalid' ? <Certificate valid={false} id="verify-invalid" /> : null}
      {state === 'valid' && detail ? (
        <Certificate valid id="verify-result" detail={detail}>
          <div className="certificate-actions">
            <a className="btn-accent" href={linkedInUrl({ name: detail.badge, issued: detail.issued, id: detail.id, verifyUrl })} target="_blank" rel="noopener noreferrer">Add to LinkedIn</a>
            <button type="button" className="btn-accent" onClick={() => { void navigator.clipboard.writeText(verifyUrl); }}>Copy link</button>
            <button type="button" className="btn-accent" onClick={() => window.print()}>Print or save PDF</button>
          </div>
        </Certificate>
      ) : null}
    </article>
  );
}
