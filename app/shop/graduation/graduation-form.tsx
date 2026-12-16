'use client';

import { type CSSProperties, type FormEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { graduationBackgrounds, graduationPalettes, graduationSchools, type GraduationPaletteId, type GraduationSchoolId } from '@/lib/graduation-schools';
import { badgeInk, bannerProofBackgrounds, graduationLayouts, type GraduationLayoutId } from '@/lib/graduation-layouts';
import master from '@/lib/graduation-master-lettering.json';
import s from './graduation.module.css';

type Product = 'banner' | 'yard';
type SelectedSchool = GraduationSchoolId | 'other' | '';
type Crop = { x: number; y: number; zoom: number };
type PhotoFrame = { canMoveX: boolean; canMoveY: boolean };
type Review = { graduate: string; school: string; year: string; manualArtwork: boolean; wording: string; palette: string; honorGrad: boolean; college: string; secondPhoto: boolean; layout: string };
function MasterInk({name, className, label}: {name: keyof typeof master; className?: string; label?: string}) {
  const {viewBox, paths} = master[name];
  return <svg viewBox={viewBox} preserveAspectRatio="none" className={className}
    role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
    {paths.map((item, i) => <path key={i} d={item.d} transform={item.transform ?? undefined}/>)}
  </svg>;
}
const center = { x: 50, y: 50, zoom: 100 };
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
function CropControls({label, crop, frame, onChange}: {label: string; crop: Crop; frame: PhotoFrame; onChange: (value: Crop) => void}) {
  const horizontal = frame.canMoveX || crop.zoom > 100;
  const vertical = frame.canMoveY || crop.zoom > 100;
  return <details className={s.crop}>
    <summary>Adjust {label.toLowerCase()} position</summary>
    <label>{label} zoom <input type="range" min="100" max="200" value={crop.zoom} aria-valuetext={`${crop.zoom}%`}
      onChange={e => onChange({...crop, zoom:Number(e.target.value)})}/></label>
    <label>{label} left / right <input type="range" min="0" max="100" value={crop.x} disabled={!horizontal}
      onChange={e => onChange({...crop, x:Number(e.target.value)})}/></label>
    <label>{label} up / down <input type="range" min="0" max="100" value={crop.y} disabled={!vertical}
      onChange={e => onChange({...crop, y:Number(e.target.value)})}/></label>
    {(!horizontal || !vertical) && <small>Zoom in to move the photo {(!horizontal && !vertical) ? 'in either direction' : !horizontal ? 'left or right' : 'up or down'}.</small>}
    <button className={s.clear} type="button" onClick={() => onChange(center)}>Reset {label.toLowerCase()} crop</button>
  </details>;
}

const position = ({x, y, zoom}: Crop): CSSProperties => ({
  objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
});

function usePhotoFrame(url: string) {
  const ref = useRef<HTMLImageElement>(null);
  const [frame, setFrame] = useState<PhotoFrame>({canMoveX:false, canMoveY:false});
  useLayoutEffect(() => {
    const img = ref.current;
    if (!url || !img) return;
    function refresh() {
      if (!img || !img.naturalWidth || !img.clientWidth || !img.clientHeight) return;
      const scale = Math.max(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight);
      const canMoveX = img.naturalWidth * scale - img.clientWidth > 1;
      const canMoveY = img.naturalHeight * scale - img.clientHeight > 1;
      setFrame(old => old.canMoveX === canMoveX && old.canMoveY === canMoveY ? old : {canMoveX, canMoveY});
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(img);
    img.addEventListener('load', refresh);
    refresh();
    return () => { observer.disconnect(); img.removeEventListener('load', refresh); };
  }, [url]);
  return [ref, frame] as const;
}

function FittedNames({first, last, yard = false}: {first: string; last: string; yard?: boolean}) {
  const slot = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const area = slot.current;
    const lines = text.current;
    if (!area || !lines) return;
    let lastWidth = -1;
    let lastHeight = -1;
    let active = true;
    function fit(force = false) {
      if (!area || !lines || !active) return;
      const w = area.clientWidth;
      const h = area.clientHeight;
      if (!w || !h || (!force && w === lastWidth && h === lastHeight)) return;
      lastWidth = w; lastHeight = h;
      function size(factor: number) {
        lines!.style.setProperty('--first-fit', `${w * .235 * factor}px`);
        lines!.style.setProperty('--last-fit', `${w * .146 * factor}px`);
      }
      const within = () => lines.scrollHeight <= h && lines.scrollWidth <= w + 1;
      size(1);
      if (within()) return;
      let lo = yard ? .11 : .20, hi = 1;
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        size(mid);
        if (within()) lo = mid;
        else hi = mid;
      }
      size(lo);
    }
    const observer = new ResizeObserver(() => fit());
    observer.observe(area);
    fit(true);
    void document.fonts.ready.then(() => fit(true));
    return () => { active = false; observer.disconnect(); };
  }, [first, last, yard]);
  return <div className={s.nameSlot} ref={slot}><div className={s.names} ref={text}>
    {first && <strong>{first}</strong>}{last && <b>{last}</b>}
  </div></div>;
}

export default function GraduationForm() {
  const [product, setProduct] = useState<Product>('banner');
  const [selection, setSelection] = useState<SelectedSchool>('');
  const [otherSchool, setOtherSchool] = useState('');
  const [palette, setPalette] = useState<GraduationPaletteId>('neutral');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [year, setYear] = useState('2027');
  const [wording, setWording] = useState('');
  const [bannerLayout, setBannerLayout] = useState<GraduationLayoutId>('regular');
  const [yardHonor, setYardHonor] = useState(false);
  const [photoRequired, setPhotoRequired] = useState(false);
  const [collegeBound, setCollegeBound] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  const [photoLayout, setPhotoLayout] = useState<'single' | 'overlap' | 'inset'>('single');
  const [crop, setCrop] = useState<Crop>(center);
  const [secondCrop, setSecondCrop] = useState<Crop>(center);
  const [review, setReview] = useState<Review | null>(null);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const wrapper = section.current;
    const figure = stage.current;
    if (!wrapper || !figure) return;
    const resize = () => wrapper.style.setProperty('--preview-height', `${figure.offsetHeight}px`);
    const observer = new ResizeObserver(resize);
    observer.observe(figure);
    resize();
    return () => observer.disconnect();
  }, []);

  const primary = useImage();
  const secondary = useImage();
  const schoolLogo = useImage();
  const collegeLogo = useImage();
  const [primaryImageRef, primaryFrame] = usePhotoFrame(primary.url);
  const isBanner = product === 'banner';
  const template = graduationLayouts[bannerLayout];
  const isCollegeLayout = isBanner && bannerLayout === 'college';
  const letterMaster = bannerLayout === 'honor' ? 'honor' : 'regular';
  const showCollegeLine = isCollegeLayout || collegeBound;
  const allowCollegeLogo = isCollegeLayout || (!isBanner && collegeBound);
  const honorGrad = isBanner ? bannerLayout === 'honor' : yardHonor;
  const [secondaryImageRef, secondaryFrame] = usePhotoFrame(isBanner || photoLayout === 'single' ? '' : secondary.url);
  const templatePortrait = isBanner ? template.portrait : undefined;
  const isOther = selection === 'other';
  const showSecond = !isBanner && photoLayout !== 'single';
  const selectedSchool = selection && !isOther ? graduationSchools[selection] : undefined;
  const artworkSchool = isOther ? undefined : selectedSchool ?? graduationSchools.apalachee;
  const customTheme = graduationPalettes[palette];
  const theme = artworkSchool ?? customTheme;
  const realSchool = isOther ? otherSchool.trim() : selectedSchool?.name ?? '';
  const previewSchool = isOther ? otherSchool.trim() || 'School not listed' : artworkSchool!.name;
  const hasName = Boolean(firstName.trim() || lastName.trim());
  const first = hasName ? firstName.trim() : 'Jordan';
  const last = hasName ? lastName.trim() : 'Taylor';
  const college = collegeName.trim();
  const extras = showCollegeLine || Boolean(wording.trim());
  const backgroundKey = isBanner && artworkSchool && 'bannerBackground' in artworkSchool
    ? artworkSchool.bannerBackground : theme.background;
  const backgroundUrl = backgroundKey ?
    (isBanner ? bannerProofBackgrounds[backgroundKey] : undefined) ?? graduationBackgrounds[backgroundKey].preview : '';
  const honorFrame = theme.frame === '#f6f8ff' ? theme.headline : theme.frame;
  const frame = {
    '--base': theme.base, '--accent': theme.accent,
    '--headline': theme.headline,
    '--frame': isBanner ? (honorGrad ? honorFrame : (isCollegeLayout ? theme.frame : '#fff')) : theme.frame,
    '--badge-ink': badgeInk(honorFrame),
    '--college-border': theme.base,
    '--background': backgroundUrl ? `url("${backgroundUrl}")` : 'none',
    '--background-filter': 'filter' in theme ? theme.filter ?? 'none' : 'none',
  } as CSSProperties;
  const activeImages = [primary, ...(showSecond ? [secondary] : []), ...(isOther ? [schoolLogo] : []), ...(allowCollegeLogo ? [collegeLogo] : [])];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firstName.trim() || !realSchool || !/^\d{4}$/.test(year) || (showCollegeLine && !college) ||
      activeImages.some(image => image.error || image.pending)) return;
    if (isBanner && !primary.url) {
      setPhotoRequired(true);
      return;
    }
    setPhotoRequired(false);
    setReview({ layout: isBanner ? template.name : 'Yard sign', graduate: [firstName.trim(), lastName.trim()].filter(Boolean).join(' '), school: realSchool, year,
      manualArtwork: isOther, wording: wording.trim(), palette: isOther ? customTheme.name : '',
      honorGrad, college: showCollegeLine ? college : '', secondPhoto: showSecond && Boolean(secondary.url) });
  }

  return <section ref={section} className={s.configure} id="personalize" aria-labelledby="product-title">
    <div className={s.left}>
      <div className={s.productNav} role="group" aria-label="Graduation products">
        <button type="button" aria-pressed={isBanner} onClick={() => {setProduct('banner'); setReview(null);}}>Banner · 36″ × 60″</button>
        <button type="button" aria-pressed={!isBanner} onClick={() => {setProduct('yard'); setReview(null);}}>Yard sign · 18″ × 24″</button>
      </div>
      <figure ref={stage} className={`${s.stage} ${previewCollapsed ? s.stageCollapsed : ''}`} id="artwork-preview">
        <div className={s.previewLabel}><span>{isBanner ? '60″ × 36″ BANNER' : '24″ × 18″ YARD SIGN'}</span><span>{selection ? 'LIVE PREVIEW' : 'SAMPLE DESIGN'}</span>
          <button type="button" className={s.previewToggle} aria-controls="graduation-artwork" aria-expanded={!previewCollapsed}
            onClick={() => setPreviewCollapsed(collapsed => !collapsed)}>{previewCollapsed ? 'Show preview' : 'Hide preview'}</button>
        </div>
        <div className={`${s.art} ${isBanner ? s.locked : s.yard}`} style={frame} id="graduation-artwork" data-graduation-art data-banner-layout={isBanner ? bannerLayout : undefined} data-yard-art={!isBanner ? '' : undefined} data-yard-honor={!isBanner && honorGrad ? '' : undefined} data-yard-college={!isBanner && collegeBound && collegeLogo.url ? '' : undefined}>
          {isBanner
            ? <div className={s.congrats} data-graduation-title role="img" aria-label="Congratulations!">
                <MasterInk className={s.masterShadow} name={`title-${letterMaster}`}/>
                <MasterInk className={s.masterTitle} name={`title-${letterMaster}`}/>
              </div>
            : <div className={s.congrats} role="img" aria-label="Congratulations!"><span/></div>}
          <div className={s.artCopy}>
            <FittedNames first={first} last={last} yard={!isBanner}/>
            <div className={s.classLine} data-graduation-class>
              {artworkSchool || (isOther && schoolLogo.url) ? <img className={s.schoolLogo} data-school-logo={isOther ? 'custom' : selection || 'apalachee'} src={artworkSchool?.logo ?? schoolLogo.url} alt={`${previewSchool} logo`}/> :
                <svg className={s.schoolLogo} viewBox="0 0 64 64" aria-hidden="true"><path d="M5 24 32 14l27 10-27 10L5 24Zm11 7v13c9 8 23 8 32 0V31M55 27v16" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              {isBanner
                ? <span className={s.templateClass} aria-label={`Class of ${year || '2027'}`} role="img">
                    <MasterInk className={s.masterClass} name={`class-${letterMaster}`}/>
                    {!year || year === '2027' ? <MasterInk className={s.masterYear} name={`year-${letterMaster}`}/> : <b className={s.customYear} aria-hidden="true">{year}</b>}
                  </span>
                : <span className={s.yardYear}>Class of <b>{year || '2027'}</b></span>}
            </div>
            {extras && <div className={s.artExtras}>
              {showCollegeLine && <div className={s.college} data-college-bound-line>
                <span>{college || 'College'} Bound</span>
              </div>}
              {wording.trim() && <span className={s.artWording}>{wording.trim()}</span>}
            </div>}
          </div>
          <div className={`${s.photoStack} ${showSecond ? s.dual : ''} ${showSecond && photoLayout === 'inset' ? s.inset : ''}`} style={templatePortrait}>
            <div className={`${s.photo} ${honorGrad ? s.photoWithHonor : ''}`} data-graduation-photo><div className={s.photoViewport}>{primary.url ? <img ref={primaryImageRef} src={primary.url} alt="Your selected graduate photo" style={position(crop)}/> :
              <svg viewBox="0 0 150 180" role="img" aria-label="Sample photo placeholder">
                <defs><linearGradient id="sample-slate" x2="0" y2="1"><stop stopColor="#8f9dab"/><stop offset="1" stopColor="#3f5267"/></linearGradient></defs>
                <rect width="150" height="180" fill="url(#sample-slate)"/>
                <circle cx="75" cy="79" r="27" fill="#bac3cb"/>
                <path d="M9 180c5-40 26-65 66-65s61 25 66 65" fill="#253247"/>
                <path d="M19 58 75 36l56 22-56 22zM45 68v18l30 12 30-12V68" fill="#111b2d"/>
                <path d="M123 61v32" stroke="var(--accent)" strokeWidth="3"/>
                <text x="75" y="157" textAnchor="middle" fontSize="10" letterSpacing="1.5" fontFamily="sans-serif" fill="#fff">YOUR PHOTO</text>
              </svg>}</div>{honorGrad && <span className={s.honor}>{isBanner ? <MasterInk name="badge-honor" label="Honor Grad"/> : 'Honor Grad'}</span>}</div>
            {showSecond && <div className={s.secondPhoto} data-graduation-second-photo>
              {secondary.url ? <img ref={secondaryImageRef} src={secondary.url} alt="Your selected second photo" style={position(secondCrop)}/> : <span>SECOND<br/>PHOTO</span>}
            </div>}
          </div>
          {((isCollegeLayout && (collegeLogo.url || !college)) || (!isBanner && collegeBound && collegeLogo.url)) &&
            <div className={s.collegePlate} data-college-logo-panel>
            {collegeLogo.url ? <img src={collegeLogo.url} alt="College logo"/> : <span aria-hidden="true">COLLEGE<br/>LOGO</span>}
          </div>}
        </div>
        <figcaption>{previewSchool}{isOther && !schoolLogo.url ? ' · Hue Graphics can add the school logo during proof review.' : ' · Layout preview. Hue Graphics will review the artwork before printing.'}</figcaption>
      </figure>
    </div>
    <div className={s.panel}>
      <p className={s.kicker}>{isBanner ? 'PHOTO BANNER' : 'QUOTE REQUEST ONLY'}</p>
      <h2 id="product-title">{isBanner ? 'Personalized graduation banner' : 'Personalized graduation yard sign'}</h2>
      <p>{isBanner ? '36″ × 60″ · 13 oz vinyl with grommets · Local pickup' : '18″ × 24″ · Pricing provided with a quote'}</p>
      <form onSubmit={submit} onChange={() => { setReview(null); setPhotoRequired(false); }}>
        {isBanner && <fieldset className={s.layoutPicker}>
          <legend>1. Choose a layout</legend>
          {Object.entries(graduationLayouts).map(([id, layout]) =>
            <label key={id} className={s.layoutChoice}>
              <input name="banner-layout" type="radio" value={id} checked={bannerLayout === id}
                onChange={() => setBannerLayout(id as GraduationLayoutId)}/>
              <span><strong>{layout.name}</strong><small>{layout.description}</small></span>
            </label>)}
        </fieldset>}
        <h3 className={s.formHeading}>{isBanner ? '2. Graduate details' : '1. Graduate details'}</h3>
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
        <h3 className={s.formHeading}>{isBanner ? '3. Add a photo' : '2. Add a photo'}</h3>
        <ImageField label="Graduate photo" image={primary} clear={() => {setCrop(center); setReview(null);}}/>
        {isBanner && photoRequired && <p className={s.error} role="alert">Add the graduate’s photo to review this banner.</p>}
        {primary.url && <CropControls label="Photo" crop={crop} frame={primaryFrame} onChange={value => { setCrop(value); setReview(null); }}/>}
        {!isBanner && <label>Photo layout <select value={photoLayout} onChange={e => setPhotoLayout(e.target.value as typeof photoLayout)}>
          <option value="single">One photo</option><option value="overlap">Two photos · overlap</option><option value="inset">Two photos · corner inset</option>
        </select></label>}
        {showSecond && <><ImageField label="Second photo" image={secondary} clear={() => {setSecondCrop(center);setReview(null);}}/>
          {secondary.url && <CropControls label="Second photo" crop={secondCrop} frame={secondaryFrame} onChange={value => { setSecondCrop(value); setReview(null); }}/>}</>}
        <fieldset className={s.addOns}>
          <legend>Special touches</legend>
          {!isBanner && <label className={s.toggle}><input type="checkbox" checked={yardHonor} onChange={e => setYardHonor(e.target.checked)}/> Add Honor Grad</label>}
          {!isCollegeLayout && <label className={s.toggle}><input type="checkbox" checked={collegeBound} onChange={e => setCollegeBound(e.target.checked)}/> Add college-bound line</label>}
          {showCollegeLine && <>
            <label>College name <input required pattern={".*\\S.*"} maxLength={60} value={collegeName} onChange={e => setCollegeName(e.target.value)} placeholder="Example: Georgia State"/></label>
            {allowCollegeLogo
              ? <ImageField label="College logo (optional)" image={collegeLogo} clear={() => setReview(null)}/>
              : <small>For a larger college logo beside the photo, choose the College Bound layout above.</small>}
          </>}
          <label>Custom wording (optional) <textarea rows={2} value={wording} maxLength={90} onChange={e => setWording(e.target.value)} placeholder="We’re proud of you!"/></label>
        </fieldset>
        <small>JPG, PNG or WebP up to 10 MB each. Photos and logos stay in this browser during the preview.</small>
        <button className={s.primary} type="submit">{isBanner ? 'Review sample banner' : 'Review sample quote request'}</button>
        <small>No confirmed 2027 price, checkout, file upload, or quote is sent in this preview.</small>
        {review && <div className={s.summary} role="status">
          <strong>{review.graduate} · {review.school} · Class of {review.year}</strong>
          {review.manualArtwork && <p>Custom school artwork for Hue review · {review.palette}.</p>}
          <p>Layout: {review.layout}{!isBanner && review.honorGrad ? ' · Honor Grad' : ''}</p>
          {review.college && <p>{review.college} Bound</p>}
          {review.secondPhoto && <p>Includes second photo.</p>}
          {review.wording && <p>{review.wording}</p>}
          <p>Preview only. Nothing was sent or ordered.</p>
        </div>}
      </form>
    </div>
  </section>;
}
