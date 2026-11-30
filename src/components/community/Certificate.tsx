import type { ReactNode } from 'react';
import { reviewNote } from '../../community/reviewNote';

export interface CertificateDetail {
  name: string;
  badge: string;
  tier?: string;
  contribution?: string;
  review?: string;
  score?: number;
  total?: number;
  issued: string;
  id: string;
}

export function Certificate({
  valid,
  empty = false,
  detail,
  children,
  id,
}: {
  valid: boolean;
  empty?: boolean;
  detail?: CertificateDetail | null;
  children?: ReactNode;
  id?: string;
}) {
  const tier = detail?.tier || detail?.badge || 'Badge';
  return (
    <section className="certificate" id={id} aria-label={empty ? 'Check a badge' : valid ? 'Verified badge' : 'Badge not verified'}>
      <div className="certificate-frame">
        <img className="certificate-mark" src="/brand/modguard-mark-512.png" alt="" width={104} height={104} />
        <p className="certificate-word">ModGuard AI</p>
        {empty ? null : valid ? <p className="certificate-seal">Verified signature</p> : <p className="certificate-seal is-open">Not verified</p>}
        <h2 className="certificate-tier">{empty ? 'Check a ModGuard badge' : valid ? tier : 'Badge check'}</h2>
        {empty ? (
          <>
            <p className="certificate-line">Open a badge link, or paste one here to check it.</p>
            {children}
          </>
        ) : valid && detail ? (
          <>
            <p className="certificate-awarded">Awarded to</p>
            <p className="certificate-name">{detail.name}</p>
            {detail.contribution && detail.contribution !== tier ? <p className="certificate-line">{detail.contribution}</p> : null}
            <dl className="certificate-grid">
              <div>
                <dt>Credential ID</dt>
                <dd>{detail.id}</dd>
              </div>
              <div>
                <dt>Issued</dt>
                <dd>{detail.issued}</dd>
              </div>
              {typeof detail.score === 'number' && typeof detail.total === 'number' ? (
                <div>
                  <dt>Score</dt>
                  <dd>{detail.score} of {detail.total}</dd>
                </div>
              ) : null}
              <div>
                <dt>Record</dt>
                <dd>{reviewNote(detail.review)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="certificate-line">This link does not match a signature this site can confirm.</p>
        )}
        <p className="certificate-note">A ModGuard skill badge, not an accredited certification.</p>
      </div>
      {!empty && children ? <div className="certificate-actions">{children}</div> : null}
    </section>
  );
}
