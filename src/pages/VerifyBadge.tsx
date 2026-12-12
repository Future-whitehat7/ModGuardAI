import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { tokenFromPaste } from '../community/badgePaste';
import { linkedInUrl, verifyBadgeToken } from '../community/badgePublic';
import { Certificate, type CertificateDetail } from '../components/community/Certificate';

export function VerifyBadge() {
  const params = useParams();
  const [search, setSearch] = useSearchParams();
  const [state, setState] = useState<'checking' | 'empty' | 'valid' | 'invalid'>('empty');
  const [detail, setDetail] = useState<CertificateDetail | null>(null);
  const [verifyUrl, setVerifyUrl] = useState('');
  const [paste, setPaste] = useState('');

  useEffect(() => {
    const token = (window.location.hash || '').replace(/^#/, '') || search.get('c') || '';
    if (!token) {
      setState('empty');
      setDetail(null);
      return;
    }
    const url = `${window.location.origin}/badge?c=${encodeURIComponent(token)}`;
    setVerifyUrl(url);
    setState('checking');
    void verifyBadgeToken(token).then((result) => {
      if (!result.valid) {
        setState('invalid');
        return;
      }
      setDetail(result.payload);
      setState('valid');
    }).catch(() => setState('invalid'));
  }, [search, params.id]);

  const onCheck = (event: FormEvent) => {
    event.preventDefault();
    const token = tokenFromPaste(paste);
    if (!token) return;
    setSearch({ c: token });
  };

  return (
    <article className="page-wrap certificate-page mx-auto w-full max-w-5xl px-4 sm:px-6">
      <h1 className="certificate-page-title">Verify a badge</h1>
      {state === 'checking' ? <p>Checking the signature.</p> : null}
      {state === 'empty' ? (
        <Certificate empty id="verify-empty">
          <form className="certificate-paste" onSubmit={onCheck}>
            <label>
              Badge link
              <input value={paste} onChange={(event) => setPaste(event.target.value)} placeholder="Paste a verify link or token" />
            </label>
            <button className="btn-accent" type="submit">Check</button>
          </form>
        </Certificate>
      ) : null}
      {state === 'invalid' ? <Certificate valid={false} id="verify-invalid" /> : null}
      {state === 'valid' && detail ? (
        <Certificate valid id="verify-result" detail={detail}>
          <a href={linkedInUrl({ name: detail.badge, issued: detail.issued, id: detail.id, verifyUrl })} target="_blank" rel="noopener noreferrer">Add to LinkedIn</a>
          <button type="button" onClick={() => { void navigator.clipboard.writeText(verifyUrl); }}>Copy link</button>
          <button type="button" onClick={() => window.print()}>Print or save PDF</button>
        </Certificate>
      ) : null}
    </article>
  );
}
