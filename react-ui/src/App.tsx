import {useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, FileText, LayoutGrid, LoaderCircle, LogIn, LogOut, Mail, Moon, Shield, SlidersHorizontal, Sparkles, Sun, User, X} from 'lucide-react';
import type {Bridge, Field} from './bridge';
import {WorkspaceNavigation} from './WorkspaceNavigation';
import {DataStep} from './DataStep';
import {LearningStep} from './LearningStep';
import {ReviewStep} from './ReviewStep';
import {SessionSummary} from './SessionSummary';

const steps=['Datos','Aprendizajes','Revisión'];

export function App({bridge}:{bridge:Bridge}) {
    const state=useSyncExternalStore(bridge.subscribe,bridge.getSnapshot);
    const [step,setStep]=useState(0);
    const [errors,setErrors]=useState<Partial<Record<Field,string>>>({});
    const [notice,setNotice]=useState('');
    const scroll=useRef<HTMLElement>(null);

    useEffect(()=>{
        if (!['#/app','#/editor','#/sessions/new'].includes(window.location.hash)) return;
        bridge.prepare();
        const initial=bridge.getSnapshot();
        if (!initial.hasDocument && !initial.fields.duracion) bridge.setField('duracion','90 min');
    },[bridge]);
    useEffect(()=>{
        const reset=()=>{setStep(0);setErrors({});setNotice('');};
        window.addEventListener('spacelab:session-cleared',reset);
        return ()=>window.removeEventListener('spacelab:session-cleared',reset);
    },[]);
    useLayoutEffect(()=>{
        if (state.view !== 'wizard') return;
        scroll.current?.scrollTo({top:0,behavior:'instant'});
        document.getElementById('react-step-heading')?.focus({preventScroll:true});
    },[step,state.view]);
    useEffect(()=>{window.dispatchEvent(new CustomEvent('spacelab:frontend-navigate'));},[step,state.view]);

    function validate() {
        const failures=bridge.validate();
        setErrors(Object.fromEntries(failures.map(error=>[error.id.replace('input-',''),error.message])));
        if (!failures.length) return true;
        setStep(0);
        setNotice('Revisa los datos señalados para continuar.');
        requestAnimationFrame(()=>document.getElementById(`react-${failures[0].id.replace('input-','')}`)?.focus());
        return false;
    }
    function goTo(next:number) { if (next < step || validate()) {setStep(next);setNotice('');} }
    async function generate() {
        if (!validate()) return;
        setNotice('');
        const before=bridge.getSnapshot().generated;
        await bridge.generate();
        if (bridge.getSnapshot().generated === before) setNotice('La sesión todavía no se generó. Revisa el aviso, tu cuenta y las opciones seleccionadas.');
    }
    const planning=state.view === 'planning';
    const legacy=state.view==='legacy';
    return <><WorkspaceNavigation bridge={bridge} state={state}/>{!legacy && <div className="sl-app">
        <a className="sl-skip" href={planning ? '#planning-title' : '#react-step-heading'} onClick={event=>{event.preventDefault();document.getElementById(planning ? 'planning-title' : 'react-step-heading')?.focus();}}>Ir al generador</a>
        <div className="sl-workspace">
            <header className="sl-topbar">
                <span className="sl-mobile-brand"><BrandLogo/>Space<span>Lab</span></span>
                <div className="sl-breadcrumb"><span>Planificador</span><ChevronRight size={14}/><strong>{planning ? 'Unidades y experiencias' : state.linked ? 'Sesión vinculada' : 'Nueva sesión'}</strong></div>
                <div className="sl-topbar-actions">
                    {state.account.signedIn && <button type="button" className="sl-credits-chip" onClick={()=>bridge.openPlans()} title="Ver créditos de IA y planes"><Sparkles size={15} aria-hidden="true"/><span>{state.account.credits || '-- créditos'}</span></button>}
                    <button type="button" className="sl-icon-button" aria-label={state.theme==='dark' ? 'Usar tema claro' : 'Usar tema oscuro'} onClick={()=>bridge.toggleTheme()}>{state.theme==='dark' ? <Sun size={19}/> : <Moon size={19}/>}</button>
                    <Help/>
                    {state.account.signedIn ? (
                        <details className="command-menu sl-account-menu">
                            <summary className="sl-account" aria-label="Menú de cuenta">
                                <span className="sl-avatar" aria-hidden="true">{state.account.initials || state.account.name.slice(0,2).toUpperCase()}</span>
                                <span>{state.account.name}</span>
                                <ChevronDown size={15} aria-hidden="true"/>
                            </summary>
                            <div className="command-menu-panel" role="group" aria-label="Opciones de cuenta">
                                <p className="command-menu-heading">{state.account.plan || 'Plan docente'}</p>
                                <button type="button" className="btn btn-ghost" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');bridge.openProfile();}}><User size={17} aria-hidden="true"/> Mi perfil</button>
                                <button type="button" className="btn btn-ghost" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');bridge.showLegacy('home');}}><LayoutGrid size={17} aria-hidden="true"/> Mi espacio</button>
                                <button type="button" className="btn btn-ghost" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');bridge.openPlans();}}><Sparkles size={17} aria-hidden="true"/> Ver planes</button>
                                {state.account.isAdmin && <a className="btn btn-ghost account-admin-link" href="admin.html"><Shield size={17} aria-hidden="true"/> Panel Admin</a>}
                                <a className="btn btn-ghost" href="mailto:pabloclsa87@gmail.com"><Mail size={17} aria-hidden="true"/> Soporte</a>
                                <button type="button" className="btn btn-ghost" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');bridge.signOut();}}><LogOut size={17} aria-hidden="true"/> Cerrar sesión</button>
                            </div>
                        </details>
                    ) : (
                        <button type="button" className="sl-account" onClick={()=>bridge.signIn()}><LogIn size={18}/><span>{state.account.name}</span></button>
                    )}
                </div>
            </header>
            {planning ? <PlanningSurface/> : <><main className="sl-main" ref={scroll}>
                <div className="sl-page-width"><div className="sl-page-heading"><div><h1>{state.linked ? 'Sesión vinculada' : 'Planificar una sesión'}</h1><p>Configura el contexto, selecciona los aprendizajes y revisa tu sesión.</p></div><button className="sl-advanced-link btn-alternate" type="button" onClick={()=>bridge.showLegacy('advanced')}><SlidersHorizontal size={17}/><span>Modo avanzado</span></button></div>
                    <nav className="sl-stepper" aria-label="Pasos del generador">{steps.map((title,index)=><button type="button" key={title} className={`sl-step ${step===index ? 'current' : index<step ? 'done' : ''}`} aria-current={step===index ? 'step' : undefined} onClick={()=>goTo(index)}><span className="sl-step-number">{index<step ? <Check size={18}/> : index+1}</span><strong>{title}</strong></button>)}</nav>
                    {notice && <div className="sl-notice" role="alert">{notice}</div>}
                    <div className="sl-content-grid"><div className="sl-step-content">
                        {step===0 ? <DataStep state={state} bridge={bridge} errors={errors}/> : step===1 ? <LearningStep state={state} bridge={bridge}/> : <ReviewStep state={state} bridge={bridge}/>}
                        <div className="sl-trust-line"><FileText size={15}/><span>{state.hasDocument ? 'Tus cambios se guardan con el documento.' : 'Podrás guardar y exportar tu sesión cuando esté generada.'}</span></div>
                    </div><SessionSummary state={state}/></div>
                </div>
            </main>
            <footer className="sl-footer"><div><button type="button" className="sl-back-button btn-secondary" onClick={()=>goTo(step-1)} disabled={step===0 || state.busy}><ArrowLeft size={18}/>Anterior</button><span className="sl-footer-status"><span>PASO {step+1} DE 3</span><strong>{state.busy ? 'Preparando tu sesión…' : steps[step]}</strong></span><button type="button" className="sl-primary-button" disabled={state.busy} onClick={()=>step===2 ? void generate() : goTo(step+1)}>{state.busy ? <><LoaderCircle size={19} className="sl-spin"/>Generando…</> : step===2 ? <><Sparkles size={19}/>Generar mi sesión</> : <>Continuar<ArrowRight size={19}/></>}</button></div></footer></>}
        </div>
    </div>}</>;
}

// Keep the existing editor node and its event handlers: one draft, one save/AI flow.
function PlanningSurface() {
    const host=useRef<HTMLDivElement>(null);
    useLayoutEffect(()=>{
        const dialog=document.getElementById('planning-dialog');
        if (!dialog || !host.current) return;
        const parent=dialog.parentNode!;
        const next=dialog.nextSibling;
        host.current.appendChild(dialog);
        const title=dialog.querySelector<HTMLElement>('#planning-title');
        title?.setAttribute('tabindex','-1');
        title?.focus({preventScroll:true});
        return ()=>{parent.insertBefore(dialog,next?.parentNode===parent ? next : null);};
    },[]);
    return <div className="sl-planning-surface" ref={host}/>;
}

function BrandLogo() {
    return <img className="sl-brand-logo" src="assets/favicon.svg" alt="" width={40} height={40}/>;
}

function Help() {
    return <Dialog.Root><Dialog.Trigger asChild><button className="sl-icon-button" type="button" aria-label="Ayuda del generador"><CircleHelp size={20}/></button></Dialog.Trigger>
        <Dialog.Portal container={document.getElementById('react-preview-root')}><Dialog.Overlay className="sl-dialog-overlay"/><Dialog.Content className="sl-help-dialog"><Dialog.Close className="sl-drawer-close" aria-label="Cerrar ayuda"><X size={21}/></Dialog.Close><span className="sl-help-symbol"><Sparkles size={29}/></span><Dialog.Title>Ayuda del generador</Dialog.Title><Dialog.Description>El generador te acompaña en tres pasos. Tú mantienes las decisiones pedagógicas.</Dialog.Description><ol><li><strong>Datos.</strong> Define grupo, tema y tiempo.</li><li><strong>Aprendizajes.</strong> Revisa las referencias y aporta tus propuestas.</li><li><strong>Revisar y generar.</strong> Ajusta las opciones y crea la sesión con tu cuenta.</li></ol><p>La disponibilidad curricular varía por nivel. La generación requiere una cuenta y créditos; revisa siempre el resultado antes de compartirlo.</p><a className="sl-help-support" href="mailto:pabloclsa87@gmail.com"><Mail size={18} aria-hidden="true"/> Contactar con soporte</a></Dialog.Content></Dialog.Portal>
    </Dialog.Root>;
}
