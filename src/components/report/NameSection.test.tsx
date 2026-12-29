import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { configureAxe } from 'vitest-axe';
import type { DocumentsBySlot, Lang } from '../../core/types';
import { textIn } from '../../core/i18n';
import { TextContext } from '../../hooks/useText';
import { pack } from '../../services/api';
import { fixed, patchDoc, sample, withoutDoc } from '../../test/docs';
import { NameSection } from './NameSection';

const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } });
const show = (docs: DocumentsBySlot, lang: Lang = 'en') =>
  render(
    <TextContext value={textIn(lang)}>
      <NameSection form={sample.form} docs={docs} pack={pack} lang={lang} />
    </TextContext>,
  );
const row = (name: RegExp) => within(screen.getByRole('table')).getByRole('row', { name });

describe('NameSection', () => {
  it('is a real table with a row per place and says in words what differs', async () => {
    const { container } = show(sample.errorDocuments);
    expect(screen.getAllByRole('row')).toHaveLength(9); // header, form and seven documents
    expect(row(/Marksheet Differs/)).toHaveTextContent('Arav, should be Aarav');
    expect(row(/Income certificate/)).toHaveTextContent('आरव सुनील पाटील');
    expect(screen.getByText('One correction makes every name agree.')).toBeInTheDocument();
    expect(screen.getByText('Change “Arav Sunil Patil” to “Aarav Sunil Patil”.')).toBeInTheDocument();
    expect(screen.getByText('Issued by: Fictional University')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows unreadable names and missing files as such, a different date of birth, and initials for a person', () => {
    let docs = withoutDoc(patchDoc(fixed, 'domicile', { applicantName: null }), 'bonafide');
    docs = patchDoc(docs, 'aadhaar', { dateOfBirth: '2006-03-15' });
    docs = patchDoc(docs, 'marksheet', { applicantName: { original: 'A S Patil', english: 'A S Patil' } });
    show(docs);
    expect(row(/Domicile/)).toHaveTextContent('Name could not be read');
    expect(row(/Bonafide/)).toHaveTextContent('No file');
    expect(row(/Aadhaar/)).toHaveTextContent('15/03/2006 (differs from the form)');
    expect(screen.getByText(/Initials or a different order on: Marksheet/)).toBeInTheDocument();
    expect(screen.getByText(/Nothing to correct/)).toBeInTheDocument();
  });

  it('offers two ways when the Aadhaar is the odd one out', () => {
    const name = { original: 'Arav Sunil Kumar Patil', english: 'Arav Sunil Kumar Patil' };
    show(patchDoc(fixed, 'aadhaar', { applicantName: name }));
    expect(screen.getByText(/Your Aadhaar is the odd one out/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Match your Aadhaar: .*corrections$/ })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /match the rest: Aarav Sunil Patil 1 correction$/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Correct this yourself on the MahaDBT form.')).toBeInTheDocument();
  });

  it('marks extra and missing parts, and speaks Marathi', () => {
    let docs = patchDoc(fixed, 'marksheet', {
      applicantName: { original: 'Aarav Sunil Patil Rao', english: 'Aarav Sunil Patil Rao' },
    });
    docs = patchDoc(docs, 'bonafide', { applicantName: { original: 'Aarav Patil', english: 'Aarav Patil' } });
    show(docs, 'mr');
    expect(row(/गुणपत्रिका/)).toHaveTextContent('जास्तीचे: Rao');
    expect(row(/बोनाफाईड/)).toHaveTextContent('नाही');
    expect(screen.getByText('2 दुरुस्त्यांनी सर्व नावे जुळतील.')).toBeInTheDocument();
  });
});
