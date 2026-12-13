'use client';

import { type CSSProperties, type FormEvent, useEffect, useState } from 'react';
import { graduationBackgrounds, graduationSchools, neutralGraduationTheme, type GraduationSchoolId } from '@/lib/graduation-schools';
import s from './graduation.module.css';

type Product = 'banner' | 'yard';
type SelectedSchool = GraduationSchoolId | 'other' | '';
type Review = { graduate: string; school: string; year: string; manualArtwork: boolean; wording: string; colorNotes: string };
const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function GraduationForm() {
  const [product, setProduct] = useState<Product>('banner');
  const [selection, setSelection] = useState<SelectedSchool>('');
  const [otherSchool, setOtherSchool] = useState('');
  const [name, setName] = useState('');
  const [year, setYear] = useState('2027');
  const [wording, setWording] = useState('');
  const [colorNotes, setColorNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState('');
  const [cropX, setCropX] = useState(50);
  const [cropY, setCropY] = useState(50);
  const [photoError, setPhotoError] = useState('');
  const [review, setReview] = useState<Review | null>(null);
  const isBanner = product === 'banner';
  const isOther = selection === 'other';
  const selectedSchool = selection && !isOther ? graduationSchools[selection] : undefined;
  const artworkSchool = isOther ? undefined : selectedSchool ?? graduationSchools.apalachee;
  const theme = artworkSchool ?? neutralGraduationTheme;
  const realSchool = isOther ? otherSchool.trim() : selectedSchool?.name ?? '';
  const previewSchool = isOther ? otherSchool.trim() || 'School not listed' : artworkSchool!.name;
  const [first, ...remaining] = (name.trim() || 'Jordan Taylor').split(/\s+/);
  const last = remaining.join(' ');
  const frame = {
    '--base': theme.base, '--accent': theme.accent, '--headline': theme.headline, '--frame': theme.frame,
    '--background': artworkSchool ? `url("${graduationBackgrounds[artworkSchool.background].preview}")` : 'none',
    '--first-size': `${Math.max(2.1, Math.min(13.8, 82 / Math.max(1, first.length)))}cqw`,
    '--last-size': `${Math.max(1.75, Math.min(8.1, 94 / Math.max(1, last.length)))}cqw`,
  } as CSSProperties;

  useEffect(() => {
    if (!file) { setPhoto(''); return; }
    const url = URL.createObjectURL(file);
    setPhoto(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !realSchool || !/^\d{4}$/.test(year) || photoError) return;
    setReview({ graduate: name.trim(), school: realSchool, year, manualArtwork: isOther,
      wording: wording.trim(), colorNotes: isOther ? colorNotes.trim() : '' });
  }

  return <section className={s.configure} id="personalize" aria-labelledby="product-title">
    <div className={s.left}>
      <div className={s.productNav} role="group" aria-label="Graduation products">
        <button type="button" aria-pressed={isBanner} onClick={() => {setProduct('banner'); setReview(null);}}>Banner · 36″ × 60″</button>
        <button type="button" aria-pressed={!isBanner} onClick={() => {setProduct('yard'); setReview(null);}}>Yard sign · 18″ × 24″</button>
      </div>
      <figure className={s.stage} id="artwork-preview">
        <div className={s.previewLabel}><span>{isBanner ? '60″ × 36″ BANNER' : '24″ × 18″ YARD SIGN'}</span><span>{selection ? 'LIVE PREVIEW' : 'SAMPLE DESIGN'}</span></div>
        <div className={`${s.art} ${isBanner ? '' : s.yard}`} style={frame} data-graduation-art>
          {isBanner && <div className={s.grommets} aria-hidden="true"><i/><i/><i/><i/></div>}
          <div className={s.congrats} role="img" aria-label="Congratulations!"><span/></div>
          <div className={s.artCopy}>
            <div className={s.names}><strong>{first}</strong>{last && <b>{last}</b>}</div>
            <div className={s.classLine}>
              {artworkSchool ? <img className={s.schoolLogo} src={artworkSchool.logo} alt={`${artworkSchool.name} logo`}/> :
                <svg className={s.schoolLogo} viewBox="0 0 64 64" aria-hidden="true"><path d="M5 24 32 14l27 10-27 10L5 24Zm11 7v13c9 8 23 8 32 0V31M55 27v16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              <span>Class of <b>{year || '2027'}</b></span>
            </div>
            {wording.trim() && <span className={s.artWording}>{wording.trim()}</span>}
          </div>
          <div className={s.photo} data-graduation-photo>{photo ? <img src={photo} alt="Your selected graduate photo" style={{ objectPosition: `${cropX}% ${cropY}%` }}/> :
            <svg viewBox="0 0 150 180" role="img" aria-label="Sample photo placeholder">
              <defs><linearGradient id="sample-slate" x2="0" y2="1"><stop stopColor="#8f9dab"/><stop offset="1" stopColor="#3f5267"/></linearGradient></defs>
              <rect width="150" height="180" fill="url(#sample-slate)"/>
              <circle cx="75" cy="79" r="27" fill="#bac3cb"/>
              <path d="M9 180c5-40 26-65 66-65s61 25 66 65" fill="#253247"/>
              <path d="M19 58 75 36l56 22-56 22zM45 68v18l30 12 30-12V68" fill="#111b2d"/>
              <path d="M123 61v32" stroke="var(--accent)" strokeWidth="3"/>
              <text x="75" y="157" textAnchor="middle" fontSize="10" letterSpacing="1.5" fontFamily="sans-serif" fill="#fff">YOUR PHOTO</text>
            </svg>}</div>
        </div>
        <figcaption>{previewSchool}{isOther ? ' · Hue Graphics will add your school’s logo and colors to your proof.' : ' · Layout preview. Hue Graphics will review the artwork before printing.'}</figcaption>
      </figure>
    </div>
    <div className={s.panel}>
      <p className={s.kicker}>{isBanner ? 'PHOTO BANNER' : 'QUOTE REQUEST ONLY'}</p>
      <h2 id="product-title">{isBanner ? 'Personalized graduation banner' : 'Personalized graduation yard sign'}</h2>
      <p>{isBanner ? '36″ × 60″ · 13 oz vinyl with grommets · Local pickup' : '18″ × 24″ · Pricing provided with a quote'}</p>
      <form onSubmit={submit} onChange={() => setReview(null)}>
        <div className={s.fields}>
          <label className={s.wide}><span id="graduation-school-label">School</span> <select aria-labelledby="graduation-school-label" required value={selection} onChange={e => setSelection(e.target.value as SelectedSchool)}>
            <option value="" disabled>Select the graduate’s school</option>
            {Object.entries(graduationSchools).map(([id, school]) => <option key={id} value={id}>{school.name}</option>)}
            <option value="other">School not listed</option>
          </select></label>
          {isOther && <>
            <label>School name <input required pattern={".*\\S.*"} maxLength={90} value={otherSchool} onChange={e => setOtherSchool(e.target.value)} placeholder="Enter the full school name"/></label>
            <label>School colors (optional) <input maxLength={120} value={colorNotes} onChange={e => setColorNotes(e.target.value)} placeholder="Example: navy and gold"/></label>
            <p className={`${s.wide} ${s.schoolHelp}`}>Hue Graphics will add your school’s logo and colors to your proof.</p>
          </>}
          <label>Graduate name <input required pattern={".*\\S.*"} maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Jordan Taylor"/></label>
          <label>Class year <input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={year} onChange={e => setYear(e.target.value)}/></label>
        </div>
        <label>Custom wording (optional) <textarea rows={2} value={wording} maxLength={90} onChange={e => setWording(e.target.value)} placeholder="We’re proud of you!"/></label>
        <label>Graduate photo <input type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-help" onChange={e => {
          const f = e.target.files?.[0];
          const valid = f && photoTypes.includes(f.type) && f.size > 0 && f.size <= 10 * 1024 * 1024;
          setPhotoError(f && !valid ? 'Choose a JPG, PNG, or WebP photo up to 10 MB.' : '');
          setFile(valid ? f : null);
          if (f && !valid) e.target.value = '';
        }}/></label>
        <small id="photo-help">JPG, PNG or WebP up to 10 MB. The photo stays in this browser during the preview.</small>
        {file && <details className={s.crop}>
          <summary>Adjust photo position</summary>
          <label>Photo left / right <input type="range" min="0" max="100" value={cropX} onChange={e => setCropX(Number(e.target.value))}/></label>
          <label>Photo up / down <input type="range" min="0" max="100" value={cropY} onChange={e => setCropY(Number(e.target.value))}/></label>
        </details>}
        {file && <button className={s.clear} type="button" onClick={e => {
          const input = e.currentTarget.closest('form')?.querySelector<HTMLInputElement>('input[type=file]');
          if (input) input.value = '';
          setFile(null); setCropX(50); setCropY(50); setPhotoError(''); setReview(null);
        }}>Remove photo</button>}
        {photoError && <p role="alert" className={s.error}>{photoError}</p>}
        <a className={s.backToArt} href="#artwork-preview">View artwork ↑</a>
        <button className={s.primary} type="submit">{isBanner ? 'Review sample banner' : 'Review sample quote request'}</button>
        <small>No confirmed 2027 price, checkout, photo upload, or quote is sent in this preview.</small>
        {review && <div className={s.summary} role="status">
          <strong>{review.graduate} · {review.school} · Class of {review.year}</strong>
          {review.manualArtwork && <p>Hue Graphics to add school artwork{review.colorNotes ? ` · ${review.colorNotes}` : ''}.</p>}
          {review.wording && <p>{review.wording}</p>}
          <p>Preview only. Nothing was sent or ordered.</p>
        </div>}
      </form>
    </div>
  </section>;
}
