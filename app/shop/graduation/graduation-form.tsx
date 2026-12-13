'use client';

import { type CSSProperties, type FormEvent, useEffect, useState } from 'react';
import s from './graduation.module.css';

const palettes = {
  'Navy & gold': ['#142745','#f7cd76','#1d54aa'],
  'Royal blue & white': ['#131939','#ffffff','#2360cb'],
  'Black & silver': ['#17202b','#e1eaf5','#77899b'],
  'Burgundy & cream': ['#250c11','#ffecb9','#a91832'],
  'Green & gold': ['#103d35','#f9d682','#11805a'],
} as const;
type Choice = 'banner' | 'yard';
type Palette = keyof typeof palettes;

export default function GraduationForm() {
  const [product,setProduct] = useState<Choice>('banner');
  const [productPalettes,setProductPalettes] = useState<Record<Choice,Palette>>({
    banner:'Burgundy & cream', yard:'Royal blue & white',
  });
  const palette = productPalettes[product];
  function setPalette(next:Palette) { setProductPalettes(old=>({...old,[product]:next})); }
  const [name,setName] = useState('');
  const [school,setSchool] = useState('');
  const [year,setYear] = useState('2027');
  const [wording,setWording] = useState('');
  const [colorNotes,setColorNotes] = useState('');
  const [date,setDate] = useState('');
  const [file,setFile] = useState<File|null>(null);
  const [photo,setPhoto] = useState('');
  const [error,setError] = useState('');
  const [summary,setSummary] = useState('');
  const nameParts = (name.trim() || 'Jordan Taylor').split(/\s+/);
  const firstName = nameParts.shift();
  const lastName = nameParts.join(' ');
  const isBanner = product === 'banner';
  useEffect(() => {
    if (!file) { setPhoto(''); return; }
    const url = URL.createObjectURL(file);
    setPhoto(url);
    return () => URL.revokeObjectURL(url);
  },[file]);
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !school.trim() || !date || !/^\d{4}$/.test(year)) { setError('Enter the graduate name, school, four-digit class year, and needed-by date.'); return; }
    if (error) return;
    setSummary(`${isBanner ? 'Sample banner details' : 'Sample yard-sign quote details'}: ${name.trim()} • ${school.trim()} • Class of ${year} • needed by ${date}.`);
  }
  return <section className={s.configure} id="personalize" aria-labelledby="product-title">
    <div className={s.left}>
      <div className={s.productNav} role="group" aria-label="Graduation products">
        <button type="button" aria-pressed={isBanner} onClick={()=>{setProduct('banner');setSummary('');}}>Banner · 36″ × 60″</button>
        <button type="button" aria-pressed={!isBanner} onClick={()=>{setProduct('yard');setSummary('');}}>Yard sign · 18″ × 24″</button>
      </div>
      <figure className={s.stage}>
        <div className={`${s.art} ${isBanner?'':s.yard}`} style={{'--base':palettes[palette][0],'--trim':palettes[palette][1],'--light':palettes[palette][2]} as CSSProperties}>
          {isBanner && <div className={s.grommets} aria-hidden="true"><i/><i/><i/><i/></div>}
          <div className={s.congrats}>Congratulations!</div>
          <div className={s.artCopy}>
            <div className={s.names}><strong>{firstName}</strong>{lastName && <b>{lastName}</b>}</div>
            <div className={s.classLine}><span className={s.schoolBadge} aria-hidden="true">{school.trim().split(/\s+/).slice(0,3).map(w=>w[0]).join('') || 'EHS'}</span><span>Class of <b>{year || '2027'}</b></span></div>
            <span className={s.schoolLine}>{school.trim() || 'Example High School'}{(isBanner || wording.trim()) && <> · {wording.trim().slice(0,90) || 'We’re proud of you!'}</>}</span>
          </div>
          <div className={s.photo}>{photo ? <img src={photo} alt="Your selected photo, visible only in this browser"/> : <svg viewBox="0 0 130 150" role="img" aria-label="Illustrated sample graduate"><rect width="130" height="150" rx="11" fill="#e6c37e"/><circle cx="65" cy="67" r="25" fill="#f2d8a4"/><path d="M12 150c4-32 21-49 53-49s49 17 53 49" fill="#23365b"/><path d="M21 48 65 32l44 16-44 16zM40 57v14l25 9 25-9V57z" fill="#17253f"/><path d="M101 53v24" stroke="#792f3d" strokeWidth="3"/></svg>}</div>
        </div>
        <figcaption>Layout preview only. Hue will review the artwork before printing.</figcaption>
      </figure>
    </div>
    <div className={s.panel}>
      <p className={s.kicker}>{isBanner?'PHOTO BANNER':'QUOTE REQUEST ONLY'}</p>
      <h2 id="product-title">{isBanner?'Personalized graduation banner':'Personalized graduation yard sign'}</h2>
      <p>{isBanner?'36″ × 60″ · 13 oz vinyl with grommets · Local pickup':'18″ × 24″ · Pricing provided with a quote'}</p>
      <form onSubmit={submit} onChange={()=>setSummary('')}>
        <div className={s.fields}>
          <label>Graduate name <input required maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="Jordan Taylor"/></label>
          <label>School name <input required maxLength={75} value={school} onChange={e=>setSchool(e.target.value)} placeholder="Example High School"/></label>
          <label>Class year <input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={year} onChange={e=>setYear(e.target.value)}/></label>
          <label>Needed-by date <input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
          <label>Preview colors <select value={palette} onChange={e=>setPalette(e.target.value as Palette)}>{Object.keys(palettes).map(p=><option key={p}>{p}</option>)}</select></label>
          <label>School colors / notes <input maxLength={120} value={colorNotes} onChange={e=>setColorNotes(e.target.value)} placeholder="Specify any colors not shown"/></label>
        </div>
        <label>Custom wording <textarea rows={2} value={wording} maxLength={240} onChange={e=>setWording(e.target.value)} placeholder="We’re proud of you!"/></label>
        <label>Graduate photo <input type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-help" onChange={e=>{
          const f=e.target.files?.[0];
          const valid=f && ['image/jpeg','image/png','image/webp'].includes(f.type) && f.size>0 && f.size<=10*1024*1024;
          setError(f && !valid ? 'Choose a JPG, PNG, or WebP photo under 10 MB.' : '');
          setFile(valid ? f : null);
          if(f&&!valid) e.target.value='';
        }}/></label>
        <small id="photo-help">JPG, PNG or WebP up to 10 MB. The file stays in this browser during the preview.</small>
        {file && <button className={s.clear} type="button" onClick={e=>{const input=e.currentTarget.closest('form')?.querySelector('input[type=file]') as HTMLInputElement|null;if(input) input.value='';setFile(null);setError('');setSummary('');}}>Remove photo</button>}
        {error && <p role="alert" className={s.error}>{error}</p>}
        <button className={s.primary} type="submit">{isBanner?'Review sample banner':'Review sample quote request'}</button>
        <small>No confirmed 2027 price, checkout, photo upload, or quote is sent in this preview.</small>
        {summary && <div className={s.summary} role="status"><strong>{summary}</strong><br/>{palette}{colorNotes.trim() ? ' · '+colorNotes.trim() : ''}{wording.trim() ? ' · '+wording.trim() : ''}<br/>Preview only. Nothing was sent or ordered.</div>}
      </form>
    </div>
  </section>;
}
