'use client';

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from 'react';
import { graduationBackgrounds, graduationPalettes, graduationSchools, type GraduationPaletteId, type GraduationSchoolId } from '@/lib/graduation-schools';
import s from './graduation.module.css';

type Product = 'banner' | 'yard';
type SelectedSchool = GraduationSchoolId | 'other' | '';
type Crop = { x: number; y: number };
type Review = { graduate: string; school: string; year: string; manualArtwork: boolean; wording: string; palette: string; honorGrad: boolean; college: string; secondPhoto: boolean };
const center = { x: 50, y: 50 };
const formats = ['image/jpeg', 'image/png', 'image/webp'];
const accept = formats.join(',');

function useImage() {
  const [file, setFile] = useState<File | null>(null);
  const [ready, setReady] = useState<{ file: File; url: string } | null>(null);
  const [failed, setFailed] = useState<File | null>(null);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    let active = true;
    image.src = url;
    image.decode().then(() => {
      if (active) setReady({file, url});
    }, () => {
      if (active) setFailed(file);
    });
    return () => { active = false; URL.revokeObjectURL(url); };
  }, [file]);
  const url = ready?.file === file ? ready?.url ?? '' : '';
  return {
    url, filename: file?.name ?? '', pending: Boolean(file && !url && failed !== file),
    error: invalid ? 'Choose a JPG, PNG, or WebP image up to 10 MB.' :
      file && failed === file ? 'This image could not be opened. Choose another file or remove it.' : '',
    pick(input: HTMLInputElement) {
      const next = input.files?.[0] ?? null;
      const good = Boolean(next && formats.includes(next.type) && next.size > 0 && next.size <= 10 * 1024 * 1024);
      if (next && !good) input.value = '';
      setInvalid(Boolean(next && !good));
      setFile(good ? next : null);
      setFailed(null);
    },
    clear() {
      setFile(null); setInvalid(false); setFailed(null);
    },
  };
}

type ImageInput = ReturnType<typeof useImage>;
function ImageField({label, image, clear}: {label: string; image: ImageInput; clear?: () => void}) {
  const ref = useRef<HTMLInputElement>(null);
  return <div className={s.imageField}>
    <label>{label}<input ref={ref} type="file" accept={accept}
      onChange={e => image.pick(e.currentTarget)}/></label>
    {image.error && <p className={s.error} role="alert">{image.error}</p>}
    {image.pending && <small role="status">Opening image…</small>}
    {image.url && <small>Selected: {image.filename}</small>}
    {(image.url || image.error || image.pending) && <button className={s.clear} type="button" onClick={() => { if (ref.current) ref.current.value = ''; image.clear(); clear?.(); }}>Remove {label.toLowerCase().replace(' (optional)', '')}</button>}
  </div>;
}
function CropControls({label, crop, onChange}: {label: string; crop: Crop; onChange: (value: Crop) => void}) {
  return <details className={s.crop}>
    <summary>Adjust {label.toLowerCase()} position</summary>
    <label>{label} left / right <input type="range" min="0" max="100" value={crop.x} onChange={e => onChange({...crop, x:Number(e.target.value)})}/></label>
    <label>{label} up / down <input type="range" min="0" max="100" value={crop.y} onChange={e => onChange({...crop, y:Number(e.target.value)})}/></label>
  </details>;
}
const position = ({x, y}: Crop) => ({objectPosition: `${x}% ${y}%`});

export default function GraduationForm() {
  const [product, setProduct] = useState<Product>('banner');
  const [selection, setSelection] = useState<SelectedSchool>('');
  const [otherSchool, setOtherSchool] = useState('');
  const [palette, setPalette] = useState<GraduationPaletteId>('neutral');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [year, setYear] = useState('2027');
  const [wording, setWording] = useState('');
  const [honorGrad, setHonorGrad] = useState(false);
  const [collegeBound, setCollegeBound] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  const [photoLayout, setPhotoLayout] = useState<'single' | 'overlap' | 'inset'>('single');
  const [crop, setCrop] = useState<Crop>(center);
  const [secondCrop, setSecondCrop] = useState<Crop>(center);
  const [review, setReview] = useState<Review | null>(null);
  const primary = useImage();
  const secondary = useImage();
  const schoolLogo = useImage();
  const collegeLogo = useImage();
  const isBanner = product === 'banner';
  const isOther = selection === 'other';
  const showSecond = photoLayout !== 'single';
  const selectedSchool = selection && !isOther ? graduationSchools[selection] : undefined;
  const artworkSchool = isOther ? undefined : selectedSchool ?? graduationSchools.apalachee;
  const customTheme = graduationPalettes[palette];
  const theme = artworkSchool ?? customTheme;
  const realSchool = isOther ? otherSchool.trim() : selectedSchool?.name ?? '';
  const previewSchool = isOther ? otherSchool.trim() || 'School not listed' : artworkSchool!.name;
  const first = firstName.trim() || 'Jordan';
  const last = firstName.trim() ? lastName.trim() : lastName.trim() || 'Taylor';
  const college = collegeName.trim();
  const extras = collegeBound || Boolean(wording.trim());
  const compact = collegeBound && Boolean(wording.trim());
  const frame = {
    '--base': theme.base, '--accent': theme.accent, '--headline': theme.headline, '--frame': theme.frame,
    '--background': theme.background ? `url("${graduationBackgrounds[theme.background].preview}")` : 'none',
    '--background-filter': 'filter' in theme ? theme.filter ?? 'none' : 'none',
    '--first-size': `${Math.max(1.55, Math.min(compact ? 9.8 : 13.8, 81 / Math.max(1, first.length)))}cqw`,
    '--last-size': `${Math.max(1.45, Math.min(compact ? 6.8 : 8.1, 80 / Math.max(1, last.length)))}cqw`,
  } as CSSProperties;
  const activeImages = [primary, ...(showSecond ? [secondary] : []), ...(isOther ? [schoolLogo] : []), ...(collegeBound ? [collegeLogo] : [])];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !realSchool || !/^\d{4}$/.test(year) || (collegeBound && !college) ||
      activeImages.some(image => image.error || image.pending)) return;
    setReview({ graduate: [firstName.trim(), lastName.trim()].filter(Boolean).join(' '), school: realSchool, year,
      manualArtwork: isOther, wording: wording.trim(), palette: isOther ? customTheme.name : '',
      honorGrad, college: collegeBound ? college : '', secondPhoto: showSecond && Boolean(secondary.url) });
  }

  return <section className={s.configure} id="personalize" aria-labelledby="product-title">
    <div className={s.left}>
      <div className={s.productNav} role="group" aria-label="Graduation products">
        <button type="button" aria-pressed={isBanner} onClick={() => {setProduct('banner'); setReview(null);}}>Banner · 36″ × 60″</button>
        <button type="button" aria-pressed={!isBanner} onClick={() => {setProduct('yard'); setReview(null);}}>Yard sign · 18″ × 24″</button>
      </div>
      <figure className={s.stage} id="artwork-preview">
        <div className={s.previewLabel}><span>{isBanner ? '60″ × 36″ BANNER' : '24″ × 18″ YARD SIGN'}</span><span>{selection ? 'LIVE PREVIEW' : 'SAMPLE DESIGN'}</span></div>
        <div className={`${s.art} ${isBanner ? '' : s.yard} ${compact ? s.compact : ''}`} style={frame} data-graduation-art>
          {isBanner && <div className={s.grommets} aria-hidden="true"><i/><i/><i/><i/></div>}
          <div className={s.congrats} role="img" aria-label="Congratulations!"><span/></div>
          <div className={s.artCopy}>
            <div className={s.names}><strong>{first}</strong>{last && <b>{last}</b>}</div>
            <div className={s.classLine}>
              {artworkSchool || (isOther && schoolLogo.url) ? <img className={s.schoolLogo} src={artworkSchool?.logo ?? schoolLogo.url} alt={`${previewSchool} logo`}/> :
                <svg className={s.schoolLogo} viewBox="0 0 64 64" aria-hidden="true"><path d="M5 24 32 14l27 10-27 10L5 24Zm11 7v13c9 8 23 8 32 0V31M55 27v16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              <span>Class of <b>{year || '2027'}</b></span>
            </div>
            {extras && <div className={s.artExtras}>
              {collegeBound && <div className={s.college}>
                {collegeLogo.url && <img src={collegeLogo.url} alt="College logo"/>}
                <span>{college || 'College'} Bound</span>
              </div>}
              {wording.trim() && <span className={s.artWording}>{wording.trim()}</span>}
            </div>}
          </div>
          <div className={`${s.photoStack} ${showSecond ? s.dual : ''} ${photoLayout === 'inset' ? s.inset : ''}`}>
            <div className={`${s.photo} ${honorGrad ? s.photoWithHonor : ''}`} data-graduation-photo>{primary.url ? <img src={primary.url} alt="Your selected graduate photo" style={position(crop)}/> :
              <svg viewBox="0 0 150 180" role="img" aria-label="Sample photo placeholder">
                <defs><linearGradient id="sample-slate" x2="0" y2="1"><stop stopColor="#8f9dab"/><stop offset="1" stopColor="#3f5267"/></linearGradient></defs>
                <rect width="150" height="180" fill="url(#sample-slate)"/>
                <circle cx="75" cy="79" r="27" fill="#bac3cb"/>
                <path d="M9 180c5-40 26-65 66-65s61 25 66 65" fill="#253247"/>
                <path d="M19 58 75 36l56 22-56 22zM45 68v18l30 12 30-12V68" fill="#111b2d"/>
                <path d="M123 61v32" stroke="var(--accent)" strokeWidth="3"/>
                <text x="75" y="157" textAnchor="middle" fontSize="10" letterSpacing="1.5" fontFamily="sans-serif" fill="#fff">YOUR PHOTO</text>
              </svg>}{honorGrad && <span className={s.honor}>Honor Grad</span>}</div>
            {showSecond && <div className={s.secondPhoto} data-graduation-second-photo>
              {secondary.url ? <img src={secondary.url} alt="Your selected second photo" style={position(secondCrop)}/> : <span>SECOND<br/>PHOTO</span>}
            </div>}
          </div>
        </div>
        <figcaption>{previewSchool}{isOther && !schoolLogo.url ? ' · Hue Graphics can add the school logo during proof review.' : ' · Layout preview. Hue Graphics will review the artwork before printing.'}</figcaption>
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
            {Object.entries(graduationSchools).sort(([,a],[,b]) => a.name.localeCompare(b.name)).map(([id, school]) => <option key={id} value={id}>{school.name}</option>)}
            <option value="other">School not listed</option>
          </select></label>
          {isOther && <fieldset className={`${s.wide} ${s.addOns}`}>
            <legend>Customize your school</legend>
            <label>School name <input required pattern={".*\\S.*"} maxLength={90} value={otherSchool} onChange={e => setOtherSchool(e.target.value)} placeholder="Enter the full school name"/></label>
            <label>School color preset <select value={palette} onChange={e => setPalette(e.target.value as GraduationPaletteId)}>
              {Object.entries(graduationPalettes).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
            </select></label>
            <ImageField label="School logo (optional)" image={schoolLogo} clear={() => setReview(null)}/>
            <small>Transparent PNG looks best. If you don’t have the logo, Hue Graphics can add it at proof review.</small>
          </fieldset>}
          <label>First name <input required pattern={".*\\S.*"} maxLength={36} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Jordan"/></label>
          <label>Last name (optional) <input maxLength={42} value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Taylor"/></label>
          <label>Class year <input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={year} onChange={e => setYear(e.target.value)}/></label>
        </div>
        <ImageField label="Graduate photo" image={primary} clear={() => {setCrop(center); setReview(null);}}/>
        {primary.url && <CropControls label="Photo" crop={crop} onChange={setCrop}/>}
        <label>Photo layout <select value={photoLayout} onChange={e => setPhotoLayout(e.target.value as typeof photoLayout)}>
          <option value="single">One photo</option><option value="overlap">Two photos · overlap</option><option value="inset">Two photos · corner inset</option>
        </select></label>
        {showSecond && <><ImageField label="Second photo" image={secondary} clear={() => {setSecondCrop(center);setReview(null);}}/>
          {secondary.url && <CropControls label="Second photo" crop={secondCrop} onChange={setSecondCrop}/>}</>}
        <fieldset className={s.addOns}>
          <legend>Special touches</legend>
          <label className={s.toggle}><input type="checkbox" checked={honorGrad} onChange={e => setHonorGrad(e.target.checked)}/> Add Honor Grad</label>
          <label className={s.toggle}><input type="checkbox" checked={collegeBound} onChange={e => setCollegeBound(e.target.checked)}/> Add college-bound line</label>
          {collegeBound && <>
            <label>College name <input required pattern={".*\\S.*"} maxLength={60} value={collegeName} onChange={e => setCollegeName(e.target.value)} placeholder="Example: Georgia State"/></label>
            <ImageField label="College logo (optional)" image={collegeLogo} clear={() => setReview(null)}/>
          </>}
          <label>Custom wording (optional) <textarea rows={2} value={wording} maxLength={90} onChange={e => setWording(e.target.value)} placeholder="We’re proud of you!"/></label>
        </fieldset>
        <small>JPG, PNG or WebP up to 10 MB each. Photos and logos stay in this browser during the preview.</small>
        <a className={s.backToArt} href="#artwork-preview">View artwork ↑</a>
        <button className={s.primary} type="submit">{isBanner ? 'Review sample banner' : 'Review sample quote request'}</button>
        <small>No confirmed 2027 price, checkout, file upload, or quote is sent in this preview.</small>
        {review && <div className={s.summary} role="status">
          <strong>{review.graduate} · {review.school} · Class of {review.year}</strong>
          {review.manualArtwork && <p>Custom school artwork for Hue review · {review.palette}.</p>}
          {review.honorGrad && <p>Honor Grad</p>}
          {review.college && <p>{review.college} Bound</p>}
          {review.secondPhoto && <p>Includes second photo.</p>}
          {review.wording && <p>{review.wording}</p>}
          <p>Preview only. Nothing was sent or ordered.</p>
        </div>}
      </form>
    </div>
  </section>;
}
